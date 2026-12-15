"""Offline BF-CALLQA v2. Score a copy only. No network or third-party dependencies."""
import csv
import hashlib
import io
import json
import re
import sys
from pathlib import Path
from collections import Counter

ROOT = Path(__file__).resolve().parent
HASH = {
    "trials.csv": "f0db8f7b362e6b30a614350b0a30e57f1550dfe991a97d459ba60045909c46d8",
    "routes.json": "b468b47d6c733e6cacd5c94ef199ce5f97503258fc80b5ffaa136f950a44b87d",
}
IDS = {f"{n}{c}" for n in range(11, 25) for c in "ABCDEF"}
# Observable critical transitions must always be included in the projection.
CORE = set(("Q AUTH WRITE HOLD SMS_OK SMS_FAIL SMS_UNKNOWN CONFIRM_SMS PAID "
            "ASK END CUT HANDOFF TRANSFER TRANSFER_FAIL EXIT WRITE_FAIL "
            "AGENT_DOWN USER_DOWN WAIT GUARD REPAIR PHONE CHANGE CONFLICT "
            "TIMEOUT LATE_FAIL").split())

def original(name):
    raw = (ROOT/name).read_bytes().replace(b"\r\n", b"\n")
    if hashlib.sha256(raw).hexdigest() != HASH[name]:
        raise ValueError("Baseline changed: "+name)
    return raw.decode("utf-8-sig")

def table(data):
    rows = list(csv.reader(io.StringIO(data, newline="")))
    if len(rows) != len(IDS)+1 or any(len(r)!=14 for r in rows):
        raise ValueError("Expected 84 cases and 14 columns")
    by_id = {r[0]:r for r in rows[1:]}
    if set(by_id) != IDS:
        raise ValueError("Missing, duplicate or unknown ID")
    return rows[0], by_id

HEADER, TEMPLATE = table(original("trials.csv"))
ROUTES = json.loads(original("routes.json"))
if set(ROUTES) != IDS:
    raise ValueError("Route list differs from case list")
VOCAB = set(" ".join(ROUTES.values()).split())

def inspect_trace(ident, row, entry):
    """Only checks normalized evidence. Never infers a real disconnect or delivery."""
    if not isinstance(entry, dict) or entry.get("ref") != row[13].strip():
        return "pending", "trace/ref missing"
    checks = entry.get("checks")
    if not isinstance(checks, list) or len(checks)!=3 or any(type(x) is not bool for x in checks):
        return "pending", "need 3 reviewed booleans"
    if not all(checks):
        return "fail", "case criterion failed"
    timeline = entry.get("events")
    turns = entry.get("turns")
    if not isinstance(timeline, str) or not timeline.strip() or not isinstance(turns, list) or not turns:
        return "pending", "need events and deidentified turns"
    if any(not isinstance(t,str) or not t.strip() for t in turns):
        return "pending", "missing turn text"
    seq = timeline.split()
    if set(seq)-VOCAB:
        return "fail", "unexpected or forbidden event"
    required = ROUTES[ident].split()
    # Special annotations may be omitted outside cases that explicitly request them.
    if ident[:2] in {"17","18","19"} or ident=="16F":
        # One language mark per designated checkpoint, including an unexpected language.
        if [x for x in seq if x in {"ZH","EN","ES"}] != [x for x in required if x in {"ZH","EN","ES"}]:
            return "fail","language checkpoint mismatch"
    if any(e in required for e in ("S1050","S1080","S720","S1110")):
        if [x for x in seq if re.fullmatch("S[0-9]+",x)] != [x for x in required if re.fullmatch("S[0-9]+",x)]:
            return "fail","slot mismatch"
    observed = [e for e in seq if e in CORE or e in required]
    # Ordering between an internal alert and the explanation to the caller is immaterial.
    # Both must follow the same fault and precede the next business action.
    for j in range(1,len(observed)):
        if observed[j-1:j+1]==["ALERT","NOTICE"]:
            observed[j-1:j+1]=["NOTICE","ALERT"]
    if observed!=required:
        return "fail", "event route mismatch"
    if [seq.count('Q'),seq.count('HOLD')] != [int(row[6]),int(row[7])]:
        return "fail", "trace and count disagree"
    # No extra dialogue after an end frame. CUT reopens the call on a valid interruption.
    closed=False
    for i,x in enumerate(seq):
        if closed and x not in {"CUT","AGENT_DOWN","USER_DOWN","DUP","CHECK","UNKNOWN",
                               "ALERT","LATE_FAIL","PAID","CONFIRM_SMS","UPDATE","STALE"}:
            return "fail","speech/action after end"
        if x=="END":
            if not i or seq[i-1]!="RES":
                return "fail","end without resolution"
            closed=True
        if x=="CUT":
            closed=False
    return "pass","matched, offline only"

def evaluate(data, traces):
    h, by_id=table(data)
    if h!=HEADER or not isinstance(traces,dict) or set(traces)-IDS:
        raise ValueError("Changed header or unknown trace ID")
    verdict={}
    for ident in sorted(IDS):
        r=by_id[ident]
        if r[:6]!=TEMPLATE[ident][:6]:
            raise ValueError("Changed case "+ident)
        counts=[s.strip() for s in r[6:12]]
        result=r[12].strip().lower()
        target=[int(r[4]),int(r[5]),0,0,0,0]
        invalid=any(v and not re.fullmatch('[0-9]+',v) for v in counts)
        if invalid or result not in ("","yes","no"):
            raise ValueError("Malformed counters or yes/no "+ident)
        if result=="no" or any(v and int(v)!=wanted for v,wanted in zip(counts,target)):
            verdict[ident]=("fail","reported issue or count mismatch")
        elif not all(counts) or not result or not r[13].strip():
            verdict[ident]=("pending","incomplete row")
        else:
            verdict[ident]=inspect_trace(ident,r,traces.get(ident))
    return verdict

def load_traces(path):
    out={}
    for line in Path(path).read_text(encoding="utf-8-sig").splitlines():
        if not line.strip():
            continue
        item=json.loads(line)
        if not isinstance(item,dict) or not isinstance(item.get("id"),str) or item["id"] not in IDS or item["id"] in out:
            raise ValueError("Invalid or duplicate evidence ID")
        out[item["id"]]=item
    return out

def main(argv):
    if len(argv) not in (2,3):
        raise ValueError("Usage: python3 -B score.py results.csv [traces.jsonl]")
    data=Path(argv[1]).read_text(encoding="utf-8-sig")
    result=evaluate(data,load_traces(argv[2]) if len(argv)==3 else {})
    counts=Counter(s for s,_ in result.values())
    print("OFFLINE ONLY",*(f"{s}={counts[s]}" for s in ("pass","fail","pending")))
    for k,(s,why) in result.items():
        if s!="pass": print(k,s,why)
    return int(counts['pass']!=len(IDS))

if __name__=="__main__":
    try:
        sys.exit(main(sys.argv))
    except (OSError,ValueError,csv.Error) as exc:
        print("Invalid input:",exc,file=sys.stderr)
        sys.exit(2)
