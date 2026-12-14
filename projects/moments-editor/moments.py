"""Draft-only reference gateway. Registration, authentication and providers belong to the host."""
import hashlib
import json
from contextlib import closing
from dataclasses import dataclass
from datetime import datetime, timezone, timedelta
from pathlib import Path
import re
import sqlite3
from uuid import uuid4
from zoneinfo import ZoneInfo
from fastapi import FastAPI, Request, HTTPException
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse

from contracts import Invocation
from habits import choose, habits, PRODUCT
from daily import summarize

SKILL = "bf.content.moments-editor"
ROUTE = f"/v1/skills/{SKILL}/invoke"
SYSTEM = Path(__file__).with_name("editor.zh.md").read_text(encoding="utf-8")
GRANTS = {"install":"manage", "disable":"manage", "uninstall":"manage",
           "plan":"planner", "due":"planner", "copy":"writer", "hold":"writer", "cut":"editor"}
READ = {"due", "view", "profile", "daily"}

@dataclass(frozen=True)
class Context:
    # The author is the subject of a validated grant, not necessarily the calling service.
    tenant_id: str
    store_id: str
    agent_id: str
    user_id: str
    grants: frozenset[str]
    def key(self):
        ids=[self.tenant_id,self.store_id,self.agent_id,self.user_id,SKILL]
        guard(all(isinstance(i,str) and i.strip() for i in ids),"scope_required",403)
        return encode(ids)

def guard(ok,code,status=409):
    if not ok:
        raise HTTPException(status, code)

def encode(obj):
    return json.dumps(obj,ensure_ascii=False,sort_keys=True,separators=(",",":"))

def digest(obj):
    return hashlib.sha256(encode(obj).encode()).hexdigest()

def new_state():
    return dict(iid=uuid4().hex, enabled=False, settings=None, consent=None,
                samples=[], days=[], recent=[], jobs={}, attempted=[], self_reported={}, decisions={}, generation=0)

def frame(s, now):
    cfg=s["settings"]
    loc=now.astimezone(ZoneInfo(cfg["timezone"]))
    day=loc.date().isoformat()
    hm=loc.strftime("%H:%M")
    slots=[x for x in cfg["slots"] if x["write"]<=hm] if loc.isoweekday() in cfg["weekdays"] else []
    return loc, day, (day+"."+slots[-1]["write"] if slots else None), bool(slots and hm>=slots[-1]["remind"])

def validate_copy(w,e,s):
    txt=w["text"]
    sources=e["facts"]
    guard(set(w["fact_ids"])<=sources.keys(),"unknown_evidence")
    facts=" ".join(sources[i] for i in w["fact_ids"])
    nums=lambda x:set(re.findall(r"\d+(?:[.,]\d+)?",x))
    guard(nums(txt)<=nums(facts),"unsourced_number")
    all_copy = txt + "\n" + w["brief"]
    compact = re.sub(r"[\W_]+","",all_copy).casefold()
    guard(not any(x in all_copy or (re.sub(r"[\W_]+","",x) and
              re.sub(r"[\W_]+","",x).casefold() in compact)
              for x in s["settings"]["avoid"]),"author_exclusion")
    if e["primary"] in PRODUCT:
        guard(not re.search("治疗|疗效|医美|热玛吉|超声刀|牙周|水光针|修复神经|经络疏通|疏通.{0,6}经络|调理.{0,6}神经|消炎|治愈|替代手术",compact),"cosmetic_review")
    guard(not re.search(r"稳赚|躺赚|包治|保证见效|保证收益|零风险|稳赚不赔|根治",compact),"claim_review")
    guard(e["on"]!="evergreen" or not re.search("今天|昨天|刚刚|今早|刚才|今晚|明天",txt),"stale_time")
    guard(not w["direct_invite"] or e["allow_invite"],"unexpected_invite")
    guard(not ("invite" in w["moves"] or w["ending"]=="invite") or w["direct_invite"],"bad_invite_label")
    guard(e["primary"]=="result" or "result" not in w["moves"],"result_leak")
    if e["primary"]=="life":
        guard(not w["direct_invite"] and not set(w["moves"]) & (PRODUCT|{"invite","result"})
              and not re.search("购买|下单|代理|加我|咨询|进账|收入|私聊|优惠",txt),"keep_life_personal")
    else:
        guard(e["primary"] in w["moves"],"missing_primary")
    if e["primary"]=="result":
        guard(not re.search(r"\d|[¥￥$]|[一二三四五六七八九十百千万元]+元|美金|美元|人民币",txt),"omit_amount")
    if e["primary"]=="use":
        guard(e["use_confirmed"],"use_unconfirmed")
    guard(bool(w["brief"])==(e["medium"]=="video"),"check_cut_brief")
    norm=lambda v:re.sub(r"[\W_]+","",v).casefold()
    guard(norm(txt) and not any(norm(txt)==norm(p["text"]) for p in s["samples"]),"repeated_post")
    guard(not any(norm(txt)==norm(p.get("text","")) for p in s["recent"]),"repeated_draft")

def writing_input(s,j):
    k=j["event"]["primary"]
    cue=j["event"]["cue"]
    by_kind=[p for p in s["samples"] if p["primary"]==k]
    same=[p for p in by_kind if p["cue"]==cue]
    profile=habits(s["samples"],s["days"])
    return {"job_id":j["job_id"],"revision":j["revision"],"state":"writing","system":SYSTEM,
            "data":{"event":j["event"],"profile":profile,
                    "examples":[p["text"] for p in (same or by_kind)[-4:]],
                    "recent_openings":[r.get("text","")[:18] for r in s["recent"][-5:]],
                    "revision_note":j.get("note",""),
                    "settings":{k:s["settings"][k] for k in ("avoid","preferences")}}}

def preview(j):
    out={k:j[k] for k in ("job_id","revision","state")}
    if j["state"] in ("review","prepared","self_reported"):
        out.update(text=j["writing"]["text"],assets=j["final_assets"],primary=j["event"]["primary"],
                   audience_ref=j["audience_ref"],channel=j["channel"],published_verified=False)
    return out

def run(s,q,now):
    a=q["action"]
    if a=="install":
        return {"state":"enabled" if s["enabled"] else "installed"}
    if a=="configure":
        if s["settings"] and s["settings"]["timezone"]!=q["settings"]["timezone"]:
            # Historical clock labels must be re-normalized by the host after a timezone change.
            for sample in s["samples"]:
                sample["local_at"]=None
            s.update(days=[],recent=[],self_reported={})
        s.update(settings=q["settings"],consent=q["consent_ref"],enabled=False,jobs={},attempted=[])
        return {"state":"configured_disabled"}
    if a=="disable":
        s.update(enabled=False,jobs={},attempted=[])
        return {"state":"disabled"}
    if a=="enable":
        guard(s["settings"] and s["consent"],"consent_and_settings_required")
        s["enabled"]=True
        return {"state":"enabled"}
    if a in ("revoke","uninstall"):
        return {"state":"removed"}
    guard(s["enabled"] and s["consent"],"disabled",403)
    loc,day,slot,notify=frame(s,now)
    if a=="daily":
        return summarize(s,loc,slot,digest([s["iid"],day,"moments"]))
    if a=="learn":
        posts={x["post_id"]:x for x in s["samples"]}
        for x in q["samples"]:
            guard(not x["local_at"] or x["local_at"]<=loc.strftime("%Y-%m-%dT%H:%M"),"future_post")
            posts[x["post_id"]]=x
        guard(all(d<day for d in q["complete_days"]),"unfinished_day")
        s["samples"]=sorted(posts.values(),key=lambda x:x["local_at"] or "")[-180:]
        # A full calendar selection is supplied on each import. Drop truncated days.
        valid=[d for d in set(q["complete_days"]) if sum((p["local_at"] or "")[:10]==d for p in posts.values())
               ==sum((p["local_at"] or "")[:10]==d for p in s["samples"])]
        s["days"]=sorted(valid)[-90:]
    if a in ("learn","profile"):
        return {"profile":habits(s["samples"],s["days"]),"decisions":s["decisions"]}
    j=s["jobs"].get(slot)
    if a=="due":
        ready=bool(j and j["state"]=="review" and notify)
        at=s["settings"]["report_time"] or s["settings"]["slots"][0]["remind"]
        return {"slot":slot,"state":j["state"] if j else ("need_event" if slot else "waiting"),
                "report_due":loc.strftime("%H:%M")>=at,"report_key":digest([s["iid"],day,"moments"]),
                "review_due":ready,"reminder_key":digest([s["iid"],slot,j["job_id"],j["revision"]]) if ready else None}
    guard(slot,"outside_slot")
    if a=="view":
        return preview(j) if j else {"state":"empty"}
    if a=="plan":
        if j:
            return writing_input(s,j) if j["state"]=="writing" else {"state":j["state"],"duplicate":True}
        if slot not in s["attempted"]:
            s["attempted"]=s["attempted"][-3:]+[slot]
        candidates=[c for c in q["candidates"] if c["primary"]!="life"
                    or not any(x["role"] in ("poster","proof","demo") for x in c["assets"])]
        # Do not count the same post twice when an adoption has a matching reported post.
        seen={r["event_id"] for r in s["recent"]}
        history=[{"event_id":p["post_id"],"primary":p["primary"],"day":p["local_at"][:10]}
                 for p in s["samples"] if p["local_at"] and p["post_id"] not in seen]
        history=sorted(history+s["recent"],key=lambda x:x["day"])
        # An unmet review expires at the next slot. Never schedule the same event twice.
        earlier=[dict(day=day,event_id=item["event"]["event_id"],primary=item["event"]["primary"])
                 for key,item in s["jobs"].items() if key.startswith(day+".") and key<slot
                 and item["state"] in ("writing","review","editing","hold")]
        e=choose(candidates,s["samples"],s["days"],history+earlier,day,slot[-5:],s["settings"].get("daily_product_cap",1))
        if not e:
            return {"state":"hold","reason":"no_eligible_event"}
        j=dict(job_id=uuid4().hex,revision=1,state="writing",event=e,
               audience_ref=s["settings"]["audience_ref"],channel=s["settings"]["channel"])
        s["jobs"]={k:v for k,v in s["jobs"].items() if k.startswith(day+".")}
        s["jobs"][slot]=j
        return writing_input(s,j)
    guard(j and j["job_id"]==q["job_id"] and j["revision"]==q["revision"],"stale_revision")
    e=j["event"]
    if a=="hold":
        guard(j["state"] in ("writing","editing"),"closed")
        j.update(state="hold",reason=q["reason"])
        return preview(j)
    if a=="copy":
        guard(j["state"]=="writing" and q["checked"],"copy_needs_check")
        validate_copy(q["writing"],e,s)
        j.update(writing=q["writing"],final_assets=e["assets"],state="review")
        if e["medium"]=="video":
            j.update(state="editing",final_assets=[])
            return {**preview(j),"brief":j["writing"]["brief"],"refs":e["assets"],
                    "fact_ids":j["writing"]["fact_ids"]}
        return preview(j)
    if a=="cut":
        guard(j["state"]=="editing","not_editing")
        guard(q["matched"] and q["redacted"] and q["rights_ok"] and
              set(q["fact_ids"])==set(j["writing"]["fact_ids"]),"cut_not_verified")
        guard(e["primary"]!="life" or q["asset"]["role"] not in ("poster","proof","demo"),"life_media")
        j.update(final_assets=[q["asset"]],state="review")
        return {"state":"review","job_id":j["job_id"],"revision":j["revision"]}
    if a=="review":
        guard(j["state"] in ("writing","editing","review","prepared","hold"),"closed")
        decision=q["decision"]
        if decision=="rewrite":
            guard(q["note"],"note_required")
            s["recent"]=[r for r in s["recent"] if r["event_id"]!=e["event_id"]]
            j.update(note=q["note"],revision=j["revision"]+1,state="writing",final_assets=[])
            j.pop("writing",None)
        else:
            if decision=="adopt":
                guard(j["state"]=="review","review_required")
            j["state"]="prepared" if decision=="adopt" else "skipped"
            s["recent"]=[r for r in s["recent"] if r["event_id"]!=e["event_id"]][-59:]
            s["recent"].append(dict(day=day,event_id=e["event_id"],primary=e["primary"],
                                    text=j.get("writing",{}).get("text",""),decision=decision))
        key=e["primary"]+"."+decision
        s["decisions"][key]=s["decisions"].get(key,0)+1
        return preview(j)
    if a=="record":
        guard(j["state"]=="prepared" and j["channel"]=="personal","not_personal_prepared")
        try:
            t=datetime.fromisoformat(q["local_at"])
        except ValueError:
            raise HTTPException(422,"bad_date")
        guard(t.date()==loc.date() and slot[-5:]<=q["local_at"][-5:]<=loc.strftime("%H:%M"),"invalid_time")
        w=j["writing"]
        row=dict(post_id=e["event_id"],local_at=q["local_at"],primary=e["primary"],cue=e["cue"],
                 medium=e["medium"],roles=[x["role"] for x in j["final_assets"]],
                 **{k:w[k] for k in ("text","moves","ending","direct_invite")})
        records=s.setdefault("self_reported",{})
        s["self_reported"]={k:v for k,v in records.items() if v>=(loc.date()-timedelta(days=1)).isoformat()}
        s["self_reported"][e["event_id"]]=day
        j["state"]="self_reported"
        if e["source"]=="brand_official":
            return preview(j)
        posts={x["post_id"]:x for x in s["samples"]}
        posts[row["post_id"]]=row
        ordered=sorted(posts.values(),key=lambda p:p["local_at"] or "")
        s["samples"]=ordered[-180:]
        lost={(x["local_at"] or "")[:10] for x in ordered[:-180]}
        s["days"]=[x for x in s["days"] if x not in lost]
        return preview(j)
    raise HTTPException(422,"unknown_action")

def create_app(db_path, resolve, clock=lambda:datetime.now(timezone.utc)):
    """resolve(request, body) -> Context from verified session + per-action private gateway.
    No public identity headers. Do not mount without scoped author & asset checks.
    """
    api=FastAPI(title="Bululu Moments Editor (draft only)",version="1.0.0")
    with closing(sqlite3.connect(db_path)) as db:
        db.execute("CREATE TABLE IF NOT EXISTS installs(scope TEXT PRIMARY KEY, state TEXT NOT NULL)")
        db.execute("""CREATE TABLE IF NOT EXISTS seen(scope TEXT, rid TEXT, fingerprint TEXT,
           generation INTEGER, answer TEXT, PRIMARY KEY(scope,rid))""")
        db.commit()

    @api.exception_handler(RequestValidationError)
    async def invalid(req,err):
        return JSONResponse(status_code=422, content={"detail":"invalid_request"})

    @api.post(ROUTE)
    def invoke(body:Invocation,request:Request):
        q=body.operation.model_dump()
        a=q["action"]
        who=resolve(request,body)
        guard(isinstance(who,Context),"unauthorized",401)
        guard(GRANTS.get(a,"owner") in who.grants,"forbidden",403)
        scope=who.key()
        now=clock()
        guard(now.tzinfo is not None,"clock_required",500)
        with closing(sqlite3.connect(db_path,timeout=5)) as db, db:
            db.execute("BEGIN IMMEDIATE")
            row=db.execute("SELECT state FROM installs WHERE scope=?",(scope,)).fetchone()
            guard(row or a=="install","not_installed",404)
            s=json.loads(row[0]) if row else new_state()
            guard(a=="install" or q["installation_id"]==s["iid"],"wrong_installation",403)
            if a not in READ:
                old=db.execute("SELECT fingerprint,generation,answer FROM seen WHERE scope=? AND rid=?",
                               (scope,body.request_id)).fetchone()
                if old:
                    guard(old[0]==digest(q),"request_id_conflict")
                    guard(old[1]==s["generation"] and old[2],"stale_request")
                    cached=json.loads(old[2])
                    if "slot" in cached:
                        guard(frame(s,now)[2]==cached["slot"],"expired")
                    return cached
            result=run(s,q,now)
            answer={"skill_id":SKILL,"version":"1.0.0","installation_id":s["iid"],**result}
            if a in ("plan","copy","hold","cut","review","record"):
                answer["slot"]=frame(s,now)[2]
            if a in READ:
                return answer
            if a in ("uninstall","revoke"):
                db.execute("DELETE FROM installs WHERE scope=?",(scope,))
                db.execute("DELETE FROM seen WHERE scope=?",(scope,))
                return answer
            s["generation"]+=1
            db.execute("INSERT OR REPLACE INTO installs VALUES(?,?)",(scope,encode(s)))
            db.execute("UPDATE seen SET answer=NULL WHERE scope=? AND answer IS NOT NULL",(scope,))
            db.execute("INSERT INTO seen VALUES(?,?,?,?,?)",(scope,body.request_id,digest(q),s["generation"],encode(answer)))
            return answer
    return api
