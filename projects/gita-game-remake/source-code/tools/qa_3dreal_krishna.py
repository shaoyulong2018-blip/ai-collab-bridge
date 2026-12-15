import json, threading, http.server, socketserver, functools, os, time, sys
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-krishna"
PORT=8974
os.makedirs(OUT,exist_ok=True)
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
EXPECTED=[
 "俱卢之野，黎明。全胜蒙天眼，替失明的持国王看着这片战场——你听到的每一个字，都是他转述的。",
 "两边都是我的族人。老师，真的要打吗？",
 "先别问打不打。吹响你的法螺——让两军，也让你自己，听清这一刻。",
 "你要的，我照办了——战车就停在两军之间。看吧，看清你要面对的是谁。",
 "对面阵中：白须的毗湿摩、授业的德罗纳、还有从小一起长大的堂兄弟们。点认他们——一个一个来。",
 "我的手在抖……甘迪瓦滑下去了。口干，心乱，我站不稳了。"]
R={"pageerrors":[],"request_failures":[],"bytes":0,"lines":[],"checks":{},"poses":{},"kposes":{}}
def ck(n,v): R["checks"][n]=bool(v)
def save(): open(f"{OUT}/test-report.json","w").write(json.dumps(R,ensure_ascii=False,indent=1))
def log(*a): print(*a,flush=True)
def near(v,t,tol=0.07): return abs(v-t)<=tol
CLOSE_A="""() => { const api=window.__GITA3D__; api.camera.position.set(1.95,2.95,2.5); api.camera.lookAt(0.92,2.3,0.42); api.renderer.render(api.scene,api.camera); }"""
CLOSE_K="""() => { const api=window.__GITA3D__; api.camera.position.set(-1.9,3.05,2.3); api.camera.lookAt(-0.82,2.92,-0.35); api.renderer.render(api.scene,api.camera); }"""
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    pg.on("pageerror",lambda e:R["pageerrors"].append(str(e)[:300]))
    pg.on("requestfailed",lambda r:R["request_failures"].append(r.url+" :: "+(r.failure or "")))
    def on_resp(r):
        try:
            cl=r.headers.get("content-length")
            if cl: R["bytes"]+=int(cl)
        except Exception: pass
    pg.on("response",on_resp)
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=120000)
    bones=pg.evaluate("__GITA3D__.bones()")
    ck("arjuna_bones_found",len(bones)>=60 and "BowPivot" in bones and "Head" in bones)
    kbones=pg.evaluate("__GITA3D__.kbones()")
    R["kbones_count"]=len(kbones)
    ck("krishna_bones_found",len(kbones)>=50 and "Head" in kbones and "Neck" in kbones)
    log("krishna bones:",len(kbones))
    # probe: skinned height & feet on deck
    kb=pg.evaluate("""() => { const api=window.__GITA3D__; const g=api.groups().krishna; const b=api.kbox(); return {h:b.h, minY:b.minY, maxY:b.maxY, gy:g.position.y, dy:b.minY-g.position.y}; }""")
    R["kbox"]=kb; log("kbox:",kb)
    ck("krishna_height_2_3",near(kb["h"],2.3,0.05))
    ck("krishna_feet_on_deck",abs(kb["dy"])<0.01)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1500)
    R["lines"].append(pg.inner_text("#lineText"))
    # line 1: Arjuna looks at Krishna (regression)
    pg.evaluate("document.getElementById('nextBtn').click()")
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headYaw+0.55)<0.06",timeout=60000)
    R["lines"].append(pg.inner_text("#lineText"))
    R["poses"]["line1"]=pg.evaluate("__GITA3D__.pose()")
    ck("line1_arjuna_yaw",near(R["poses"]["line1"]["headYaw"],-0.55))
    R["kposes"]["line1"]=pg.evaluate("__GITA3D__.kpose()")
    ck("line1_krishna_neutral",near(R["kposes"]["line1"]["headYaw"],0) and near(R["kposes"]["line1"]["headPitch"],0))
    # line 2: Krishna speaks -> head turn + single nod (poll to catch nod minimum)
    pg.evaluate("document.getElementById('nextBtn').click()")
    R["lines"].append(pg.inner_text("#lineText"))
    # SwiftShader 约 0.3fps、游戏时钟被 dt 钳 0.05/帧拖慢约 70 倍：用 wait_for_function 长超时等姿态真到位
    pg.wait_for_function("__GITA3D__.kpose().headYaw>0.32",timeout=240000)
    yaw_seen=pg.evaluate("__GITA3D__.kpose().headYaw")
    nod_shot=False; min_pitch=0.0
    try:
        pg.wait_for_function("__GITA3D__.kpose().headPitch<-0.095",timeout=360000)
        min_pitch=pg.evaluate("__GITA3D__.kpose().headPitch")
        pg.evaluate(CLOSE_K); pg.screenshot(path=f"{OUT}/krishna-nod-close.png"); nod_shot=True
    except Exception as e:
        log("nod wait failed:",e)
    # 继续采样到包络回落，记录全程最小 pitch
    t0=time.time()
    while time.time()-t0<300:
        kp=pg.evaluate("__GITA3D__.kpose()")
        if kp["headPitch"]<min_pitch: min_pitch=kp["headPitch"]
        if min_pitch<-0.08 and kp["headPitch"]>-0.03: break
        pg.wait_for_timeout(800)
    R["kposes"]["line2"]={"headYaw":yaw_seen,"minHeadPitch":min_pitch,"nod_shot":nod_shot}
    log("line2 krishna:",R["kposes"]["line2"])
    ck("line2_krishna_yaw",near(yaw_seen,0.36,0.06))
    ck("line2_krishna_nod",min_pitch<-0.08 and min_pitch>-0.20)
    ck("line2_nod_screenshot",nod_shot)
    pg.evaluate(CLOSE_K); pg.screenshot(path=f"{OUT}/krishna-look-arjuna-close.png")
    pg.screenshot(path=f"{OUT}/krishna-line2-wide.png")
    # line 3: Krishna still speaking, yaw kept, no second nod (pitch back near 0)
    pg.evaluate("document.getElementById('nextBtn').click()")
    pg.wait_for_function("__GITA3D__.kpose().headYaw>0.30 && Math.abs(__GITA3D__.kpose().headPitch)<0.04",timeout=60000)
    R["lines"].append(pg.inner_text("#lineText"))
    R["kposes"]["line3"]=pg.evaluate("__GITA3D__.kpose()")
    ck("line3_krishna_yaw_kept",near(R["kposes"]["line3"]["headYaw"],0.36,0.06))
    ck("line3_krishna_no_nod",near(R["kposes"]["line3"]["headPitch"],0,0.05))
    # line 4: narration, Krishna back to neutral; Arjuna neutral too
    pg.evaluate("document.getElementById('nextBtn').click()")
    pg.wait_for_function("Math.abs(__GITA3D__.kpose().headYaw)<0.06",timeout=60000)
    R["lines"].append(pg.inner_text("#lineText"))
    R["kposes"]["line4"]=pg.evaluate("__GITA3D__.kpose()")
    ck("line4_krishna_neutral",near(R["kposes"]["line4"]["headYaw"],0) and near(R["kposes"]["line4"]["headPitch"],0))
    # line 5: Arjuna bow head (regression)
    pg.evaluate("document.getElementById('nextBtn').click()")
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.32)<0.06",timeout=60000)
    R["lines"].append(pg.inner_text("#lineText"))
    R["poses"]["line5"]=pg.evaluate("__GITA3D__.pose()")
    ck("line5_arjuna_bowhead",near(R["poses"]["line5"]["headPitch"],-0.32))
    R["lines_match"]=R["lines"]==EXPECTED; ck("lines_match",R["lines_match"])
    log("lines_match:",R["lines_match"])
    R["info_dialogue"]=pg.evaluate("""() => { const api=window.__GITA3D__; api.renderer.render(api.scene,api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    # finale: Arjuna raise bow (regression); Krishna neutral
    pg.evaluate("document.getElementById('nextBtn').click()")
    pg.wait_for_function("Math.abs(__GITA3D__.pose().bowRaise-0.55)<0.06",timeout=60000)
    st=pg.evaluate("__GITA3D__.getState()")
    ck("finale_state",st in ("finale","drive"))
    R["kposes"]["finale"]=pg.evaluate("__GITA3D__.kpose()")
    ck("finale_krishna_neutral",near(R["kposes"]["finale"]["headYaw"],0) and near(R["kposes"]["finale"]["headPitch"],0))
    # drive
    t0=time.time(); state=""
    while time.time()-t0<40:
        state=pg.evaluate("__GITA3D__.getState()")
        if state=="drive": break
        pg.wait_for_timeout(500)
    ck("drive_state_reached",state=="drive")
    pg.mouse.move(195,500); pg.mouse.down()
    t0=time.time(); d={}
    while time.time()-t0<150:
        pg.wait_for_timeout(2500); d=pg.evaluate("__GITA3D__.drive()")
        if d["speed"]>1.0: break
    ck("pointer_hold_drives",d.get("holding") and d.get("speed",0)>0.5)
    pg.mouse.up()
    pg.evaluate("__GITA3D__.setHold(true, 0)")
    t0=time.time(); arrived=""; last=None
    while time.time()-t0<900:
        pg.wait_for_timeout(4000); last=pg.evaluate("__GITA3D__.drive()"); st=pg.evaluate("__GITA3D__.getState()")
        if st=="arrive": arrived=st; break
        if not pg.evaluate("document.getElementById('ending').classList.contains('hide')"): arrived="ending"; break
    pg.evaluate("__GITA3D__.setHold(false, 0)")
    ck("arrive_triggered",arrived in ("arrive","ending"))
    log("arrive:",arrived,last)
    t0=time.time(); ending=False
    while time.time()-t0<90:
        ending=pg.evaluate("!document.getElementById('ending').classList.contains('hide')")
        if ending: break
        pg.wait_for_timeout(600)
    ck("ending_visible",ending)
    pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/ending.png")
    R["kposes"]["done"]=pg.evaluate("__GITA3D__.kpose()")
    ck("done_krishna_neutral",near(R["kposes"]["done"]["headYaw"],0) and near(R["kposes"]["done"]["headPitch"],0))
    R["info_end"]=pg.evaluate("""() => { const api=window.__GITA3D__; api.renderer.render(api.scene,api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    ck("triangles_under_800k",R["info_end"]["triangles"]<800000)
    b.close()
ck("no_pageerrors",len(R["pageerrors"])==0)
R["hard_request_failures"]=[f for f in R["request_failures"] if "ERR_ABORTED" not in f]
ck("no_request_failures",len(R["hard_request_failures"])==0)
R["total_mb"]=round(R["bytes"]/1048576,2)
R["all_pass"]=all(R["checks"].values())
save()
log(json.dumps({"checks":R["checks"],"all_pass":R["all_pass"],"total_mb":R["total_mb"],"kbox":R.get("kbox"),"kposes":R["kposes"],"info_dialogue":R.get("info_dialogue"),"info_end":R.get("info_end"),"pageerrors":R["pageerrors"],"request_failures":R["request_failures"]},ensure_ascii=False,indent=1))
sys.exit(0 if R["all_pass"] else 2)
