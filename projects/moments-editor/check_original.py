"""Run against a trusted extraction of the original Bululu-Flow reference model.
Only synthetic, ephemeral fixtures. Does not provision or modify a real employee.
"""
from contextlib import closing
from datetime import datetime, timezone
import importlib.util
from pathlib import Path
import sys
from tempfile import TemporaryDirectory
from fastapi.testclient import TestClient
from moments import Context, ROUTE, create_app

def author_context(model,db,verified_session,entry,author_id):
    # For the offline reference model only. Real gateways must also check live consent,
    # employee binding and entitlements. Never map manager rights to author rights.
    scope=model.route(db,verified_session,entry)
    if not isinstance(scope,tuple) or len(scope)!=3:
        return None
    row=model._access(db,model.digest(verified_session),scope,"view",model.NOW)
    if not row or row["uid"]!=author_id or row["role"]!="owner":
        return None
    return Context(str(row["tid"]),str(row["sid"]),row["aid"],row["uid"],frozenset({"owner"}))

def run_check(model):
    with TemporaryDirectory() as t, closing(model.connect(t+"/original.db",True)) as db:
        model.seed(db,4)
        def login(i):
            return model.verified_login(db,("wechat","oa-1",f"wx-{i}"),"app")
        staff,owner,manager,reader=map(login,(1,2,3,4))
        db.execute("INSERT INTO staff VALUES(?,1)",("user-1",))
        db.execute("INSERT INTO role_template VALUES(?,1,?)",("demo.private-assistant","这里是你的私人助理"))
        args=(db,staff,"local-example","user-2","测试助理","demo.private-assistant",1)
        tid,entry=model.provision(*args)
        assert model.provision(*args)==(tid,entry)
        scope=model.route(db,owner,entry)
        assert scope[0]==tid
        def resolve(session,alias=entry,author_id="user-2"):
            return author_context(model,db,session,alias,author_id)
        context=resolve(owner)
        assert context.user_id=="user-2" and context.agent_id==scope[2]
        assert resolve(staff) is None and resolve(owner,author_id="user-1") is None
        for i,session,role in [(3,manager,"manager"),(4,reader,"reader")]:
            key=model.invite(db,owner,scope,role,"demo")
            assert model.redeem(db,key,("wechat","oa-1",f"wx-{i}"),"demo")
            assert model.allowed(db,session,scope,"view")
            assert resolve(session) is None

        current=Context(context.tenant_id,context.store_id,context.agent_id,context.user_id,frozenset({"manage"}))
        api=create_app(t+"/drafts.db",lambda *_:current,lambda:datetime(2026,3,20,10,tzinfo=timezone.utc))
        with TestClient(api) as http:
            iid=None
            def send(a,code=200,**kwargs):
                payload=dict(action=a,**kwargs)
                if iid:
                    payload["installation_id"]=iid
                r=http.post(ROUTE,json=dict(request_id=a,version="1.0.0",operation=payload))
                assert r.status_code==code,(a,r.status_code)
                return r.json()
            iid=send("install")["installation_id"]
            current=resolve(owner)
            send("configure",settings=dict(timezone="UTC",slots=[dict(write="08:00",remind="09:00")],
                                            audience_ref="friends"),consent_ref="test")
            send("enable")
            assert send("daily")["report_due"]
            for other in (manager,reader,staff):
                current=resolve(other)
                send("daily",401)
                send("view",401)
            current=resolve(owner,"alias-2-1")
            send("daily",404)
            db.execute("UPDATE grant_scope SET active=0 WHERE uid=? AND tid=?",("user-2",tid))
            current=resolve(owner)
            send("daily",401)
    print("PASS · original role template, repeated provision, employee and author binding, daily report, manager/reader/staff isolation, other employee, grant revocation")

if __name__=="__main__":
    source=Path(sys.argv[1]).resolve()/"model.py"
    spec=importlib.util.spec_from_file_location("original_model",source)
    model=importlib.util.module_from_spec(spec)
    spec.loader.exec_module(model)
    run_check(model)
