"""One owner-only section of the host employee's report. No transport or second inbox."""
from collections import Counter
from datetime import timedelta
from habits import LABELS

RATIONALE = {
    "life": "这条日常可以单独分享，配一句话就够了。",
    "use": "这次有你确认过的使用过程，我把重点放在你做了什么。",
    "intro": "有核对过的介绍素材，这次只围绕其中一个细节。",
    "result": "你确认了这次的新成果，文案里不列金额，也不推算收益。"
}
GAPS = {"fact_check":"还有细节需要核实", "missing_assets":"还缺能对上文字的镜头",
        "rights":"素材使用范围还没确认", "provider_unavailable":"制作暂时没有完成"}

def summarize(s, loc, slot, report_key):
    day = loc.date().isoformat()
    yday = (loc.date()-timedelta(days=1)).isoformat()
    cfg = s["settings"]
    at = cfg.get("report_time") or cfg["slots"][0]["remind"]
    rows = {k:j for k,j in s["jobs"].items() if k.startswith(day+".")}
    active = rows.get(slot)
    current = active["state"] if active else None
    ticked = bool(slot and slot in s.get("attempted",[]))
    rest = loc.isoweekday() not in cfg["weekdays"]
    yesterday = [r for r in s["recent"] if r["day"]==yday and r["decision"]=="adopt"]
    posted = {r["post_id"] for r in s["samples"] if (r["local_at"] or "")[:10]==yday}
    posted.update(k for k,v in s.get("self_reported",{}).items() if v==yday)
    previous = dict(adopted=len(yesterday),
                    self_reported=sum(r["event_id"] in posted for r in yesterday))
    if previous["adopted"]:
        last = f"昨天你采用了 {len(yesterday)} 条，其中 {previous['self_reported']} 条有本人发表记录。"
    else:
        last = "昨天在这里没有采用记录。"
    counts = Counter(j["state"] for j in rows.values())
    items = Counter(LABELS[j["event"]["primary"]] for j in rows.values() if "writing" in j)
    work = dict(selected=len(rows), by_category=dict(items), written=sum(items.values()),
                ready=int(current=="review"), editing=int(current=="editing"),
                adopted=counts["prepared"]+counts["self_reported"],
                self_reported=counts["self_reported"], skipped=counts["skipped"],
                expired=sum(k!=slot and j["state"] in ("editing","writing","review","hold")
                            for k,j in rows.items()))
    why = ""
    todo = "暂时不用操作。"
    review = None
    missing = "暂无需要补充的材料。"
    if active:
        kind = active["event"]["primary"]
        label = LABELS[kind]
        why = RATIONALE[kind] if current in ("review","prepared","self_reported") else ""
        if current == "review":
            headline = f"我给你备好了一条{label}，等你看。"
            missing = "材料齐了，等你看这一版。"
            todo = "看完这版，合适就点采用。也可以告诉我怎么改，或今天不发。"
            review = {k:active[k] for k in ("job_id","revision")}
        elif current == "prepared":
            headline = "这条你已采用，我还没有收到发表记录。"
            todo = "想发的话，请在微信核对可见范围后发表。" if active["channel"]=="personal" else "企业微信任务未启用。"
        elif current == "self_reported":
            headline = "已记下你反馈的发表时间。"
        elif current == "skipped":
            headline = "按你的决定，这条今天不发。"
        elif current == "hold":
            headline = "这条先留着。"
            missing = GAPS[active["reason"]] + "。"
            todo = "我不会把未核对的内容送给你采用。"
        elif current == "editing":
            headline = "文案已写好，还在等核对后的成片。"
            missing = "等最终视频通过核对。"
        else:
            headline = f"已选好一条{label}，文案还在准备。"
    elif rest:
        headline = "今天按你的安排休更。"
    elif not slot:
        headline = "还没到你设定的出稿时间。"
    elif ticked:
        headline = "今天这轮没有合适的素材，我建议先不发。"
        why = "我没有拿旧素材凑今天的内容。"
        missing = "暂时没有符合条件的新素材。"
        todo = "有想分享的小事，随手给我一张照片或一句话就好。"
    else:
        headline = "这轮还没收到选稿结果，我暂时无法确认素材情况。"
        missing = "待核对。"
    later = [x["write"] for x in cfg["slots"] if x["write"]>loc.strftime("%H:%M")] if not rest else []
    following = f"今天 {later[0]} 再看一轮素材。" if later else "明天继续向你汇报。"
    return dict(report_key=report_key, section="moments", visibility="owner_only", day=day,
                as_of=loc.isoformat(timespec="minutes"), timezone=cfg["timezone"],
                report_time=at, report_due=loc.strftime("%H:%M")>=at,
                yesterday=previous, previous_summary=last, today=work, headline=headline,
                why=why, action=todo, missing=missing, next_step=following, review_ref=review,
                notification_preview="私人助理的今日汇报已准备好。")
