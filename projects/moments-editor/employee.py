"""Private host-side orchestration example. All functions injected by trusted host services.
No credentials, worker loop, new employee directory, direct messages or publishing.
"""
from pydantic import ValidationError
from contracts import Sample, Writing

def classify(source, infer):
    """Accept a vetted redacted record from the host. infer must use classify.zh.md."""
    if source.get("source","author")!="author":
        return None
    labels=infer(source.copy())
    if not isinstance(labels,dict) or labels.get("hold"):
        return None
    locked=("post_id","local_at","text","medium")
    try:
        return Sample.model_validate({**labels,**{k:source.get(k) for k in locked}}).model_dump()
    except ValidationError:
        return None

def identity(payload):
    return {k:payload[k] for k in ("job_id","revision")}

def draft_copy(call, candidates, generate, verify):
    """call(action, **kwargs) runs under the proper service grant for each operation."""
    j=call("plan",candidates=candidates)
    if j["state"]!="writing":
        return j
    key=identity(j)
    raw=generate(j["system"],j["data"],key)
    if raw is None:
        return call("hold",**key,reason="provider_unavailable")
    if not isinstance(raw,dict) or raw.get("hold"):
        return call("hold",**key,reason="fact_check")
    try:
        w=Writing.model_validate(raw).model_dump()
    except ValidationError:
        return call("hold",**key,reason="fact_check")
    if not verify(j["data"]["event"],w):
        return call("hold",**key,reason="fact_check")
    return call("copy",**key,writing=w,checked=True)

def submit_edit_order(draft, enqueue_once):
    """Adapter maps the minimal payload to the host's own edit order schema."""
    if draft.get("state")!="editing" or not draft.get("refs"):
        raise ValueError("edit_order_not_ready")
    minimal={k:draft[k] for k in ("skill_id","version","installation_id","job_id",
                                   "revision","brief","refs","fact_ids")}
    return enqueue_once(minimal)

def edit_status(call, order, receipt, verify_private_cut):
    """Private receipt must be matched against a stored order; browser input is not trusted."""
    keys=("skill_id","version","installation_id","job_id","revision")
    if any(receipt.get(k)!=order[k] for k in keys):
        raise ValueError("wrong_order")
    key=identity(order)
    state=receipt["state"]
    if state in ("queued","editing"):
        return {"state":"editing",**key}
    if state=="missing_assets":
        return call("hold",**key,reason="missing_assets")
    if state!="done":
        return call("hold",**key,reason="provider_unavailable")
    if (not receipt.get("rights_ok") or not receipt.get("redacted")
        or not verify_private_cut(order,receipt)):
        return call("hold",**key,reason="rights")
    return call("cut",**key,asset=receipt["asset"],fact_ids=receipt["fact_ids"],
                rights_ok=True,redacted=True,matched=True)

def deliver_draft(owner_call, report):
    """Resolve on owner login; stale report links never open another slot's draft."""
    ref=report["review_ref"]
    if not ref:
        return None
    card=owner_call("view")
    if card.get("state")!="review" or identity(card)!=ref:
        return None
    return card

def set_schedule(owner_call, settings, consent_ref):
    """Used after the host's normal save. Activation is always separate."""
    return owner_call("configure",settings=settings,consent_ref=consent_ref)

def report_section(planner_call, private_report_call, merge_section_once):
    """Update one section using a stable key. The existing report service owns delivery."""
    due=planner_call("due")
    if not due["report_due"]:
        return None
    report=private_report_call("daily")
    if report["report_due"] and due["report_key"]==report["report_key"]:
        merge_section_once(report["report_key"],report)
        return report
    return None
