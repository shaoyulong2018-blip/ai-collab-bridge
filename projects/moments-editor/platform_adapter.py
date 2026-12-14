"""Offline adapter for the fields in the platform's v2 receipt. Host supplies scoped inputs.
The host owns row locking, visibility filtering, storage, account binding and dispatch.
"""
from datetime import datetime
from contracts import Sample, Asset
from moments import digest

TEMPLATE="personal-assistant"
PROFILE="personal"

def authorized_samples(rows):
    """Input is already deduplicated, redacted and confirmed by the private host."""
    return [Sample.model_validate(x).model_dump() for x in rows if x.get("source","author")=="author"]

def daily_fields(instance_id, snapshot, base, previous=None, *, owner_allowed):
    """base = existing host report regenerated WITHOUT moments. Never append to a merged body.
    Returns a row candidate, or None on no change. Only for the private author's view.
    """
    if not owner_allowed or snapshot["visibility"]!="owner_only" or not snapshot["report_due"]:
        raise PermissionError("private report only")
    key=(instance_id,snapshot["day"])
    if not instance_id or any((x["instance_id"],x["date"])!=key for x in [base,previous] if x is not None):
        raise ValueError("wrong report key")
    if "moments" in base["stats"]:
        raise ValueError("fresh host base required")
    if previous and datetime.fromisoformat(previous["generated_at"])>datetime.fromisoformat(snapshot["as_of"]):
        raise ValueError("older snapshot")
    review="打开本人审稿卡查看正文与最终素材。" if snapshot["review_ref"] else "暂无待审稿。"
    if snapshot["review_ref"]:
        review+=snapshot["action"]
    today=snapshot["today"]
    action=f'已写 {today["written"]} 条，当前待审 {today["ready"]} 条，已采用 {today["adopted"]} 条，本人反馈已发表 {today["self_reported"]} 条。'
    segments=[("截至",snapshot["as_of"]),("已做",action),
              ("建议","".join([snapshot["headline"],snapshot["why"]])),
              ("待审",review),("还缺什么",snapshot["missing"]),
              ("上次结果",snapshot["previous_summary"]),("下步安排",snapshot["next_step"])]
    info=dict(today=today,yesterday=snapshot["yesterday"],review_ref=snapshot["review_ref"],
              section_version=digest([snapshot["report_key"],segments[1:]]))
    stats={**base["stats"],"moments":info}
    if previous is not None and previous["stats"]==stats:
        return None
    zh="\n".join(label+"　"+value for label,value in segments)
    en=(f'Moments · {snapshot["as_of"]}\nWritten {today["written"]}, awaiting review {today["ready"]}, '
        f'adopted {today["adopted"]}, marked posted by you {today["self_reported"]}.\n'
        'Open your private assistant for the full note in Chinese.')
    return dict(instance_id=instance_id,date=key[1],body_zh=(base["body_zh"]+"\n\n"+zh).strip(),
                body_en=(base["body_en"]+"\n\n"+en).strip(),growth_zh=base["growth_zh"],
                growth_en=base["growth_en"],stats=stats,generated_at=snapshot["as_of"])

def normalize_ticket(ticket, saved, resolve_and_check):
    """Only for a receipt already authenticated by the host. Never dereference an arbitrary URL.
    saved is the private registry entry for the accepted ticket/order. It includes a mapping
    from native fact refs to our local fact keys. A callback verifies the final media bytes,
    consent, rights and redaction and returns an opaque, scoped Asset or None.
    """
    if not ticket.get("ticket_id") or not ticket.get("order_id") or any(
            ticket[k]!=saved[k] for k in ("ticket_id","order_id")) or ticket["skill_version"]!=saved["version"]:
        raise ValueError("wrong_ticket")
    out={k:saved[k] for k in ("skill_id","version","installation_id","job_id","revision")}
    if ticket["state"] in ("missing_assets","editing","queued"):
        return dict(out,state=ticket["state"])
    if ticket["state"]!="done" or ticket.get("missing")!=[] or not ticket.get("output_ref"):
        raise ValueError("incomplete_ticket")
    if ticket.get("auth_check",{}).get("assets_within_install_set") is not True:
        raise PermissionError("invalid assets")
    mapping=saved["fact_map"]
    if not mapping or set(ticket["fact_refs"])!=set(mapping) or len(ticket["fact_refs"])!=len(mapping):
        raise ValueError("wrong_facts")
    checked=resolve_and_check(saved,ticket["output_ref"])
    if not checked:
        raise PermissionError("media check failed")
    return dict(out,state="done",asset=Asset.model_validate(checked).model_dump(),
                fact_ids=[mapping[x] for x in ticket["fact_refs"]],redacted=True,rights_ok=True)
