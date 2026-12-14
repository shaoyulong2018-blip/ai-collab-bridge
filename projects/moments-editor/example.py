"""Offline fictional call sequence. Only temporary local data. No production provider."""
import json
from datetime import datetime, timezone
from tempfile import TemporaryDirectory
from uuid import uuid4
from fastapi.testclient import TestClient

from employee import (classify, set_schedule, draft_copy, submit_edit_order,
                      edit_status, report_section, deliver_draft, identity)
from platform_adapter import daily_fields
from moments import Context, ROUTE, create_app, GRANTS

def example():
    with TemporaryDirectory() as root:
        now=datetime(2026,3,20,1,30,tzinfo=timezone.utc)
        current=None
        api=create_app(root+"/sandbox.db",lambda *_:current,lambda:now)
        with TestClient(api) as web:
            iid=None
            def call(a,**kw):
                # Test harness only. Production uses separate, authenticated service identities.
                nonlocal current
                current=Context("demo-org","demo-space","demo-agent","demo-author",
                                frozenset([GRANTS.get(a,"owner")]))
                op=dict(action=a,**kw)
                if iid:
                    op["installation_id"]=iid
                r=web.post(ROUTE,json=dict(version="1.0.0",request_id=uuid4().hex,operation=op))
                r.raise_for_status()
                return r.json()
            iid=call("install")["installation_id"]
            settings=dict(timezone="Asia/Shanghai",slots=[dict(write="09:00",remind="09:30")],
                          report_time="09:30",audience_ref="friends-demo",avoid=["包治","保证见效","热玛吉","稳赚"],
                          preferences="日常尽量短，避免像店铺通知。")
            set_schedule(call,settings,"demo-consent")
            call("enable")
            row=classify(dict(post_id="history-a",local_at=None,text="小小一束🌿",medium="photo"),
                         lambda _:dict(primary="life",roles=["scene"],cue="flowers",ending="emoji",moves=["life"]))
            call("learn",samples=[row])
            ev=dict(event_id="event-a",on="2026-03-20",primary="life",cue="flowers",
                    facts={"f1":"给花束试了三条丝带，还是选了第一条。"},medium="video",
                    assets=[dict(ref="raw-demo",role="scene",sha256="a"*64)],
                    cleared=True,redacted=True,rights_ok=True)
            def stub(system,data,key):
                return dict(text="换了三条丝带\n还是第一条顺眼",fact_ids=["f1"],
                            moves=["life"],ending="plain",direct_invite=False,
                            brief="用 raw-demo。先看初选，再切两次试色，回到第一条打结。保留环境声，取结作封面。")
            draft=draft_copy(call,[ev],stub,lambda data,w:data==ev or data["facts"]==ev["facts"])
            orders={}
            def enqueue_once(item):
                return orders.setdefault((iid,item["job_id"],item["revision"]),item)
            order=submit_edit_order(draft,enqueue_once)
            assert "examples" not in order and "text" not in order
            assert submit_edit_order(draft,enqueue_once)==order and len(orders)==1
            receipt={k:order[k] for k in ("skill_id","version","installation_id","job_id","revision","fact_ids")}
            receipt.update(state="done",asset=dict(ref="mock-cut",role="scene",sha256="b"*64),
                           rights_ok=True,redacted=True)
            edit_status(call,order,receipt,lambda a,b:b["asset"]["ref"]=="mock-cut")
            summaries={}
            for _ in range(2):
                report=report_section(call,call,lambda k,v:summaries.update({k:v}))
            base=dict(instance_id="demo",date=report["day"],body_zh="",body_en="",growth_zh="",
                      growth_en="",stats={"messages":0})
            native=daily_fields("demo",report,base,owner_allowed=True)
            assert daily_fields("demo",report,base,native,owner_allowed=True) is None
            card=deliver_draft(call,report)
            assert len(summaries)==1 and card["text"]==stub(None,None,None)["text"]
            call("review",**identity(card),decision="adopt")
            assert deliver_draft(call,report) is None
            after=report_section(call,call,lambda k,v:summaries.update({k:v}))
            assert len(summaries)==1 and after["today"]["adopted"]==1 and after["today"]["self_reported"]==0
            print(json.dumps(dict(simulation=True,before=report["headline"],draft=card["text"],
                                  after=after["headline"],counts=after["today"],daily_row=native),ensure_ascii=False,indent=2))

if __name__=="__main__":
    example()
