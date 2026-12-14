"""Observation-level learning for a single author. No network, images or OCR."""
from collections import Counter
from datetime import datetime, timedelta
from statistics import median
import re

LABELS = {"life": "生活日常", "use": "亲自使用", "intro": "产品介绍", "result": "成果分享"}
PRODUCT = {"use", "intro"}
EMOJI = re.compile(r"[\U0001F000-\U0001FAFF\u2600-\u27BF]")

def top(counter):
    return dict(counter.most_common())

def habits(posts, complete_days=()):
    """Only a unique published post counts. Attachments and draft approvals never count."""
    ordered = sorted({x["post_id"]: x for x in posts}.values(), key=lambda x: x["local_at"] or "")
    groups = {k: [] for k in LABELS}
    days = {}
    for x in ordered:
        groups[x["primary"]].append(x)
        if x["local_at"]:
            days.setdefault(x["local_at"][:10], []).append(x)
    summary = {}
    for k, rows in groups.items():
        if not rows:
            continue
        texts = [x["text"] for x in rows]
        summary[k] = dict(
            n=len(rows), median_chars=median(len(t.replace("\n","")) for t in texts),
            median_lines=median(t.count("\n")+1 for t in texts),
            with_emoji=sum(bool(EMOJI.search(t)) for t in texts),
            hours=top(Counter(x["local_at"][11:13] for x in rows if x["local_at"])),
            cues=top(Counter(x["cue"] for x in rows)),
            sequences=top(Counter(" → ".join(x["moves"]) for x in rows)),
            media=top(Counter(x["medium"] for x in rows)),
            roles=top(Counter(" → ".join(x["roles"]) or "none" for x in rows)),
            endings=top(Counter(x["ending"] for x in rows)),
            direct_invites=sum(x["direct_invite"] for x in rows)
        )
    # Only days explicitly marked complete can inform within-day ordering or cadence.
    complete = sorted(set(complete_days))
    patterns, next_kind, intervals = Counter(), Counter(), []
    for d in complete:
        rows = days.get(d, [])
        patterns[" → ".join(x["primary"] for x in rows) or "quiet"] += 1
        for before, after in zip(rows, rows[1:]):
            next_kind[before["primary"]+"→"+after["primary"]] += 1
            gap = datetime.fromisoformat(after["local_at"]) - datetime.fromisoformat(before["local_at"])
            if gap > timedelta(0):
                intervals.append(int(gap.total_seconds()//60))
    ready = len(complete) >= 7 and sum(len(days.get(d, [])) for d in complete) >= 12
    return dict(posts=len(ordered), timed_posts=sum(map(len,days.values())), observed_days=len(days), by_type=summary,
                complete_days=len(complete), days=top(patterns), transitions=top(next_kind),
                gap_minutes=median(intervals) if intervals else None,
                use_timing=ready, stage="observed_rhythm" if ready else "examples_only")

def choose(candidates, samples, complete, recent, day, hhmm, cap=1):
    """Never turn a generic business day into a product-only schedule by filling holes."""
    past = [x for x in recent if x["day"] <= day and x.get("decision")!="skip"]
    yesterday = (datetime.fromisoformat(day)-timedelta(days=1)).date().isoformat()
    today = [x["primary"] for x in past if x["day"] == day]
    last = past[-1]["primary"] if past and past[-1]["day"]>=yesterday else None
    used = {x["event_id"] for x in recent}
    profile = habits(samples, complete)
    learned = profile["use_timing"]
    hour = int(hhmm[:2])
    scored = []
    for c in candidates:
        k = c["primary"]
        if c["event_id"] in used or c["on"] not in (day, "evergreen"):
            continue
        if not c["cleared"] or not c["redacted"] or not c["rights_ok"]:
            continue
        if k == "result" and (not c["result_verified"] or c["on"] == "evergreen"):
            continue
        if c["on"] == "evergreen" and k != "intro":
            continue
        if k == "use" and not c["use_confirmed"]:
            continue
        if k in PRODUCT and (sum(x in PRODUCT for x in today) >= cap or (cap==1 and last in PRODUCT)):
            continue
        if (k in today and (k not in PRODUCT or cap<=1)) or (k=="result" and last=="result"):
            continue
        evidence = profile["by_type"].get(k, {})
        same_event = evidence.get("cues",{}).get(c["cue"], 0)
        # Eligibility before preference. Scores rank real events, never create targets.
        score = 3 if c["on"] == day else 0
        score += min(2, same_event) + int(k=="life" and not today)
        score -= sum(x["primary"] == k for x in past[-3:])
        if learned:
            rows = [s for s in samples if s["primary"] == k and s["local_at"] and s["local_at"][:10] in complete]
            near = sum(min(abs(int(s["local_at"][11:13])-hour),24-abs(int(s["local_at"][11:13])-hour)) <= 1 for s in rows)
            if near >= 2:
                score += 2 * near / len(rows)
            if today:
                count = profile["transitions"].get(today[-1]+"→"+k, 0)
                if count >= 2:
                    score += min(2, count/2)
        scored.append((score, c))
    return max(scored, key=lambda x: x[0])[1] if scored else None
