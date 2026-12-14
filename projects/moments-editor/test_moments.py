"""Offline tests. Fictional data, injected clock and sessions. No notification or post."""
import unittest
from dataclasses import replace
from tempfile import TemporaryDirectory
from datetime import datetime, timezone, timedelta
from uuid import uuid4

from fastapi.testclient import TestClient
from moments import create_app, ROUTE, Context
from habits import choose

DAY="2026-03-20"
SETTINGS=dict(timezone="Asia/Shanghai",audience_ref="test-friends",
              slots=[dict(write="09:00",remind="09:30")],report_time="09:30",
              avoid=["全网首个","包好"])
ASSET=dict(ref="clip01",sha256="a"*64,role="scene")
def event(kind="life",key="evt",**kw):
    return dict(dict(event_id=key,on=DAY,primary=kind,cue="break",
                     facts={"a":"窗台上开了两朵白花"},cleared=True,redacted=True,rights_ok=True),**kw)
def sample(key="post",kind="life",at="2026-03-15T12:00",**kw):
    return dict(dict(post_id=key,primary=kind,cue="break",text="窗边的小花",moves=[kind],
                     local_at=at,medium="text",ending="plain"),**kw)
def writing(text="开了两朵白花",kind="life",**kw):
    return dict(dict(text=text,fact_ids=["a"],moves=[kind],ending="plain"),**kw)
def version(r):
    return {k:r[k] for k in ["job_id","revision"]}

class Offline(unittest.TestCase):
    def setUp(self):
        self.tmp=TemporaryDirectory()
        self.addCleanup(self.tmp.cleanup)
        self.now=datetime(2026,3,20,1,10,tzinfo=timezone.utc)
        self.user=Context("tenant","store","agent","owner",frozenset(["owner","manage","editor","planner","writer"]))
        self.api=create_app(self.tmp.name+"/demo.sqlite",lambda req,b:self.user,lambda:self.now)
        self.web=TestClient(self.api)
        self.addCleanup(self.web.close)
        self.iid=self.call("install",rid="init")["installation_id"]

    def call(self,a,code=200,rid=None,**kw):
        op=dict(action=a)
        if a!="install":
            op["installation_id"]=self.iid
        op.update(kw)
        r=self.web.post(ROUTE,json=dict(version="1.0.0",request_id=rid or uuid4().hex,operation=op))
        self.assertEqual(r.status_code,code,(a,r.text[:210]))
        return r.json()

    def start(self,**settings):
        self.call("configure",consent_ref="permission-A",settings={**SETTINGS,**settings})
        self.call("enable")
    def plan(self,*ev,**kw):
        return self.call("plan",candidates=list(ev or [event()]),**kw)
    def copy(self,j,w=None,code=200,**kw):
        return self.call("copy",code,writing=w or writing(),checked=True,**version(j),**kw)

    def test_install_idempotence_and_consent(self):
        self.assertEqual(self.iid,self.call("install",rid="init")["installation_id"])
        self.call("enable",409)
        self.call("daily",403)
        self.call("configure",422,consent_ref="permission-A",settings={**SETTINGS,"report_time":"25:99"})
        self.call("configure",422,settings=SETTINGS)
        self.start()
        self.call("disable")
        self.call("view",403)
        self.call("daily",403)
        self.call("enable")
        self.assertEqual(self.call("view")["state"],"empty")

    def test_no_external_actions_or_identity(self):
        self.start()
        self.call("publish",422)
        self.call("learn",422,samples=[],user_id="fake")
        self.call("configure",422,settings={**SETTINGS,"auto_publish":True},consent_ref="A")
        self.call("configure",422,settings={**SETTINGS,"slots":[dict(write="16:00",remind="15:59")]},consent_ref="A")

    def test_binding_tenant_store_agent_owner(self):
        self.start()
        self.call("learn",samples=[sample()])
        first=self.iid
        one=self.user
        for k in ["tenant_id","store_id","agent_id","user_id"]:
            self.user=replace(one,**{k:"different"})
            self.call("daily",404)
            self.iid=self.call("install",rid="init")["installation_id"]
            self.assertNotEqual(self.iid, first)
            self.start()
            self.call("view",403,installation_id=first)
            self.assertEqual(self.call("profile")["profile"]["posts"],0)
            self.assertEqual(self.plan()["data"]["examples"],[])
        self.user=one
        self.iid=first
        self.assertEqual(self.call("profile")["profile"]["posts"],1)

    def test_manager_cannot_review_or_read(self):
        self.start()
        self.copy(self.plan())
        self.user=replace(self.user,grants=frozenset(["manage"]))
        for action in ("daily","profile","view","due"):
            self.call(action,403)

    def test_revoke_uninstall_reset(self):
        self.start()
        for a in ("revoke","uninstall"):
            self.call("learn",samples=[sample()])
            self.call(a)
            self.call("profile",404)
            old=self.iid
            self.iid=self.call("install",rid="init")["installation_id"]
            self.assertNotEqual(old,self.iid)
            self.start()
            self.assertEqual(self.call("profile")["profile"]["posts"],0)

    def test_schedule_daily_and_adoption(self):
        self.start()
        self.now-=timedelta(minutes=25)
        self.call("plan",409,candidates=[])
        self.assertFalse(self.call("due")["report_due"])
        self.now+=timedelta(minutes=25)
        j=self.plan(rid="write")
        self.assertEqual(j,self.plan(rid="write"))
        self.call("plan",409,rid="write",candidates=[])
        self.assertEqual(self.plan()["job_id"],j["job_id"])
        self.copy(j)
        self.call("plan",409,rid="write",candidates=[event()])
        self.assertFalse(self.call("due")["review_due"])
        self.now+=timedelta(minutes=20)
        d=self.call("due")
        self.assertTrue(d["report_due"] and d["review_due"])
        self.assertEqual(d["reminder_key"],self.call("due")["reminder_key"])
        r=self.call("daily")
        self.assertEqual(r["review_ref"],version(j))
        self.assertNotIn("白花",str(r))
        self.assertEqual(r["report_key"],d["report_key"])
        a=self.call("review",decision="adopt",**version(j))
        self.assertEqual(a["state"],"prepared")
        self.assertFalse(a["published_verified"])
        self.assertEqual(self.call("profile")["profile"]["posts"],0)
        self.assertFalse(self.call("due")["review_due"])
        self.assertEqual(self.call("daily")["today"]["self_reported"],0)
        self.assertEqual(self.call("daily")["report_key"],r["report_key"])
        self.call("record",422,matches_approved=False,local_at=DAY+"T09:30",**version(j))
        self.call("record",409,matches_approved=True,local_at=DAY+"T09:31",**version(j))
        self.call("record",matches_approved=True,local_at=DAY+"T09:30",**version(j))
        self.assertEqual(self.call("profile")["profile"]["posts"],1)
        self.now+=timedelta(days=1)
        today=self.call("daily")
        self.assertNotEqual(today["report_key"],r["report_key"])
        self.assertEqual(today["yesterday"],{"adopted":1,"self_reported":1})
        self.assertIsNone(today["review_ref"])

    def test_no_material_and_rest_still_report(self):
        self.start()
        self.now+=timedelta(hours=1)
        self.assertIn("还没收到",self.call("daily")["headline"])
        self.assertEqual(self.call("plan",candidates=[])["state"],"hold")
        self.assertIn("先不发",self.call("daily")["headline"])
        self.start(weekdays=[2,4])
        d=self.call("daily")
        self.assertTrue(d["report_due"])
        self.assertIn("休更",d["headline"])
        self.assertFalse(self.call("due")["review_due"])

    def test_skip_is_not_post_and_cannot_duplicate(self):
        self.start(slots=SETTINGS["slots"]+[dict(write="12:20",remind="12:25")])
        r=self.copy(self.plan())
        self.call("review",decision="skip",**version(r))
        self.call("review",409,decision="adopt",**version(r))
        self.assertEqual(self.call("profile")["profile"]["posts"],0)
        self.now+=timedelta(hours=4)
        self.assertEqual(self.plan()["state"],"hold")
        self.assertEqual(self.plan(event(key="fresh"))["state"],"writing")
        self.assertEqual(self.call("daily")["today"]["skipped"],1)

    def test_expiration_next_slot(self):
        self.start(slots=SETTINGS["slots"]+[dict(write="12:20",remind="12:25")])
        j=self.copy(self.plan())
        self.now+=timedelta(hours=4)
        self.assertEqual(self.call("view")["state"],"empty")
        self.call("review",409,decision="adopt",**version(j))
        self.assertEqual(self.call("daily")["today"]["expired"],1)
        self.assertEqual(self.plan()["state"],"hold")

    def test_regenerate_after_approval(self):
        self.start()
        j=self.copy(self.plan())
        self.call("review",decision="adopt",**version(j))
        self.call("review",decision="rewrite",note="写短一点",**version(j))
        self.call("review",409,decision="adopt",**version(j))
        latest=self.plan()
        self.assertEqual(latest["data"]["revision_note"],"写短一点")
        self.assertEqual(latest["revision"],2)
        self.assertEqual(self.call("daily")["today"]["adopted"],0)
        self.assertEqual(self.copy(latest,writing("两朵白花"))["state"],"review")

    def test_video_cut_and_rewrite(self):
        self.start()
        j=self.plan(event(medium="video",assets=[ASSET]))
        w=writing(brief="先给窗台全景，再切花朵。保留自然声，封面取花。")
        ed=self.copy(j,w)
        self.assertEqual(ed["state"],"editing")
        self.assertIsNone(self.call("daily")["review_ref"])
        self.call("review",409,decision="adopt",**version(j))
        ok=dict(asset={**ASSET,"ref":"done","sha256":"f"*64},fact_ids=["a"],matched=True,redacted=True,rights_ok=True)
        for bad in (dict(matched=False),dict(fact_ids=["other"]),dict(redacted=False),dict(rights_ok=False),
                    dict(asset={**ASSET,"role":"poster"})):
            self.call("cut",409,**version(j),**{**ok,**bad})
        self.call("review",decision="rewrite",note="不要加片尾",**version(j))
        self.call("cut",409,**version(j),**ok)
        j=self.plan()
        self.copy(j,w)
        self.call("cut",**version(j),**ok)
        self.assertEqual(self.call("view")["assets"],[ok["asset"]])
        self.assertEqual(self.call("daily")["review_ref"],version(j))

    def test_hold_does_not_look_prepared(self):
        self.start()
        j=self.plan(event(medium="video",assets=[ASSET]))
        self.copy(j,writing(brief="用同一盆白花的短镜头"))
        self.call("hold",reason="missing_assets",**version(j))
        self.assertIsNone(self.call("daily")["review_ref"])
        self.assertIn("还缺",self.call("daily")["missing"])
        self.call("review",409,decision="adopt",**version(j))

    def test_private_scope_date_and_authorization(self):
        self.start()
        for bad in (event(cleared=False),event(rights_ok=False),event(redacted=False),
                    event(on="2026-03-19"),event("result"),event("use"),event(on="evergreen"),
                    event("result",on="evergreen",result_verified=True),
                    event(medium="photo",assets=[{**ASSET,"role":"poster"}])):
            self.assertEqual(self.plan(bad)["state"],"hold")
        self.assertEqual(self.plan(event("use",use_confirmed=True))["state"],"writing")

    def test_evidence_life_is_personal(self):
        self.start()
        self.call("learn",samples=[sample()])
        j=self.plan()
        for w in (writing("购买找我"),writing("窗边的小花！"),writing("开了99朵白花"),
                  writing(fact_ids=["x"]),writing("留下联系方式",direct_invite=True),
                  writing("全网首个"),writing("包 好"),writing(moves=["intro"]),writing("后台又有进账了")):
            self.copy(j,w,409)
        self.call("copy",409,writing=writing(),checked=False,**version(j))
        self.assertEqual(self.copy(j)["state"],"review")

    def test_cosmetic_restrictions_and_numbers(self):
        self.start()
        j=self.plan(event("intro",on="evergreen",facts={"a":"白色外盒"}))
        for line in ("调理眼周神经","替代手术","保 证 见 效","等于热玛吉","治疗牙周","今天拆封","十五次包治"):
            self.copy(j,writing(line,"intro"),409)
        self.assertEqual(self.copy(j,writing("白色的外盒","intro"))["state"],"review")

    def test_result_money_and_promise(self):
        self.start()
        j=self.plan(event("result",result_verified=True,facts={"a":"收到通知，虚构测试数字 123"}))
        for t in ("又赚了123","收入三百元","大家都能稳赚"):
            self.copy(j,writing(t,"result"),409)
        self.assertEqual(self.copy(j,writing("收到通知啦","result"))["state"],"review")

    def test_unique_posts_and_missing_time(self):
        self.start()
        r=self.call("learn",samples=[sample(),sample(),sample("new","intro",None)])["profile"]
        self.assertEqual((r["posts"],r["timed_posts"],r["observed_days"]),(2,1,1))
        self.assertFalse(r["use_timing"])
        self.assertEqual(r["by_type"]["intro"]["hours"],{})
        self.call("learn",409,samples=[sample(at="2026-03-23T00:01")])
        self.call("learn",409,samples=[],complete_days=[DAY])

    def test_timing_needs_complete_days(self):
        self.start()
        rows=[]
        days=[f"2026-03-{i:02}" for i in range(1,8)]
        for d in days[:6]:
            rows.extend([sample(d+"a","intro",d+"T10:10"),sample(d+"b","life",d+"T15:30")])
        self.assertFalse(self.call("learn",samples=rows)["profile"]["use_timing"])
        r=self.call("learn",samples=[],complete_days=days)["profile"]
        self.assertTrue(r["use_timing"])
        self.assertEqual(r["transitions"],{"intro→life":6})
        self.assertEqual(r["days"]["quiet"],1)
        self.assertEqual(r["gap_minutes"],320)
        self.start(timezone="America/Los_Angeles")
        self.assertEqual(self.call("profile")["profile"]["timed_posts"],0)

    def test_mix_and_cooldown(self):
        ads=event("intro")
        me=event("use",key="me",use_confirmed=True)
        life=event(key="flowers")
        def pick(past,candidates):
            return choose(candidates,[],[],past,DAY,"09:00")
        y=dict(event_id="prev",day="2026-03-19",primary="intro")
        self.assertIsNone(pick([y],[me]))
        self.assertEqual(pick([y],[ads,life]),life)
        self.assertEqual(pick([{**y,"day":"2026-03-18"}],[ads]),ads)
        self.assertIsNone(pick([{**y,"day":DAY},dict(event_id="x",day=DAY,primary="life")],[me]))
        self.assertEqual(pick([{**y,"decision":"skip"}],[me]),me)

    def test_invitation_and_lecture_examples_stay_distinct(self):
        self.start()
        self.call("learn",samples=[sample("x","intro",None,text="来看花展吧",cue="invite"),
                                   sample("y","intro",None,text="老师拿起一枝花",cue="talk")])
        data=self.plan(event("intro",cue="talk"))["data"]
        self.assertEqual(data["examples"],["老师拿起一枝花"])

    def test_clock_uses_local_day(self):
        self.start(timezone="America/Los_Angeles")
        r=self.call("daily")
        self.assertEqual(r["day"],"2026-03-19")
        self.assertEqual(self.plan()["state"],"hold")
        self.assertEqual(self.plan(event(on="2026-03-19"))["state"],"writing")

    def test_native_report_and_idempotence(self):
        from platform_adapter import daily_fields
        self.start()
        self.now+=timedelta(minutes=30)
        j=self.copy(self.plan())
        d=self.call("daily")
        base=dict(instance_id="demo",date=DAY,body_zh="原摘要",body_en="Original",stats={"calls":2},
                  growth_zh="原成长记录",growth_en="Growth")
        r=daily_fields("demo",d,base,owner_allowed=True)
        self.assertEqual(r["stats"]["calls"],2)
        self.assertEqual(r["growth_zh"],base["growth_zh"])
        self.assertEqual(len(r["body_zh"].splitlines()[-7:]),7)
        self.assertNotIn("白花",str(r))
        self.now+=timedelta(minutes=15)
        self.assertIsNone(daily_fields("demo",self.call("daily"),base,r,owner_allowed=True))
        self.call("review",decision="adopt",**version(j))
        v=daily_fields("demo",self.call("daily"),base,r,owner_allowed=True)
        self.assertEqual(v["stats"]["moments"]["today"]["adopted"],1)
        self.assertEqual(v["stats"]["moments"]["today"]["self_reported"],0)
        self.assertEqual(v["body_zh"].count("原摘要"),1)
        with self.assertRaises(PermissionError):
            daily_fields("demo",d,base,owner_allowed=False)
        with self.assertRaises(ValueError):
            daily_fields("elsewhere",d,base,owner_allowed=True)
        with self.assertRaises(ValueError):
            daily_fields("demo",d,base,v,owner_allowed=True)

    def test_native_receipt_requires_extra_media_checks(self):
        from platform_adapter import normalize_ticket
        saved=dict(skill_id="bf.content.moments-editor",version="1.0.0",installation_id="i",
                   job_id="j",revision=1,ticket_id="test",order_id="test-order",fact_map={"fact:a":"a"})
        raw=dict(ticket_id="test",order_id="test-order",skill_version="1.0.0",fact_refs=["fact:a"],
                 auth_check={"assets_within_install_set":True},missing=[],state="done",output_ref="demo/proof.mp4")
        with self.assertRaises(PermissionError):
            normalize_ticket(raw,saved,lambda *_:None)
        with self.assertRaises(ValueError):
            normalize_ticket({**raw,"order_id":"stale"},saved,lambda *_:ASSET)
        with self.assertRaises(ValueError):
            normalize_ticket({**raw,"fact_refs":["else"]},saved,lambda *_:ASSET)
        self.assertEqual(normalize_ticket(raw,saved,lambda *_:ASSET)["fact_ids"],["a"])
        m=normalize_ticket({**raw,"state":"missing_assets"},saved,lambda *_:None)
        self.assertEqual(m["state"],"missing_assets")

    def test_no_brand_learning_even_after_report(self):
        from platform_adapter import authorized_samples
        self.start()
        self.assertEqual(authorized_samples([sample(source="brand_official")]),[])
        self.call("learn",422,samples=[sample(source="brand_official")])
        content=event("intro",source="brand_official")
        jt=self.copy(self.plan(content),writing("品牌分享了窗台上的白花","intro"))
        self.call("review",decision="adopt",**version(jt))
        self.call("record",matches_approved=True,local_at=DAY+"T09:10",**version(jt))
        self.assertEqual(self.call("profile")["profile"]["posts"],0)
        self.now+=timedelta(days=1)
        self.assertEqual(self.call("daily")["yesterday"]["self_reported"],1)

    def test_per_install_product_cap(self):
        self.start(daily_product_cap=0)
        self.assertEqual(self.plan(event("intro"))["state"],"hold")
        self.start(daily_product_cap=2,slots=SETTINGS["slots"]+[dict(write="12:20",remind="12:25")])
        jt=self.copy(self.plan(event("intro")),writing("窗台上那盆白花","intro"))
        self.call("review",decision="adopt",**version(jt))
        self.now+=timedelta(hours=4)
        self.assertEqual(self.plan(event("use",key="evtB",use_confirmed=True))["state"],"writing")

if __name__=="__main__":
    unittest.main()
