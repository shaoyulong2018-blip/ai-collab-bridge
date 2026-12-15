import json, threading, http.server, socketserver, functools, os, time, sys
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-act23"
PORT=8975
os.makedirs(OUT,exist_ok=True)
EXP=json.load(open(f"{OUT}/expected.json",encoding="utf-8"))
EXPECTED=EXP["armies"]["zh"]+EXP["bowdown"]["zh"]+EXP["heart"]["zh"]
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
R={"pageerrors":[],"request_failures":[],"bytes":0,"lines":[],"checks":{},"poses":{},"kposes":{},"voice_src":{}}
def ck(n,v): R["checks"][n]=bool(v)
def save(): open(f"{OUT}/test-report.json","w").write(json.dumps(R,ensure_ascii=False,indent=1))
def log(*a): print(*a,flush=True)
def near(v,t,tol=0.07): return abs(v-t)<=tol
CLOSE_A="""() => { const api=window.__GITA3D__; api.camera.position.set(2.6,2.9,3.4); api.camera.lookAt(0.88,2.2,0.42); api.renderer.render(api.scene,api.camera); }"""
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
    acts=pg.evaluate("__GITA3D__.acts()")
    R["acts"]=acts; ck("acts_6_6_8",acts==[6,6,8])
    log("acts:",acts)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    def cur(): return pg.inner_text("#lineText")
    def nxt(): pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(350)
    R["lines"].append(cur())
    # ---- ACT 1 regression ----
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headYaw+0.55)<0.06",timeout=90000)
    R["poses"]["a1_line1"]=pg.evaluate("__GITA3D__.pose()")
    ck("a1_line1_arjuna_yaw",near(R["poses"]["a1_line1"]["headYaw"],-0.55))
    ck("a1_line1_bow_neutral",near(R["poses"]["a1_line1"]["bowLower"],0,0.03) and near(R["poses"]["a1_line1"]["bowRaise"],0,0.03))
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("__GITA3D__.kpose().headYaw>0.32",timeout=240000)
    min_pitch=0.0; t0=time.time()
    while time.time()-t0<420:
        kp=pg.evaluate("__GITA3D__.kpose()")
        if kp["headPitch"]<min_pitch: min_pitch=kp["headPitch"]
        if min_pitch<-0.08:
            pg.evaluate(CLOSE_K); pg.screenshot(path=f"{OUT}/act1-krishna-nod.png")
            if kp["headPitch"]>-0.03: break
        pg.wait_for_timeout(700)
    R["k_nod_min_pitch"]=min_pitch
    ck("a1_line2_krishna_nod",min_pitch<-0.08)
    log("nod min pitch:",min_pitch)
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.32)<0.06",timeout=90000)
    R["poses"]["a1_line5"]=pg.evaluate("__GITA3D__.pose()")
    ck("a1_line5_arjuna_bowhead",near(R["poses"]["a1_line5"]["headPitch"],-0.32))
    btn=pg.inner_text("#nextBtn"); ck("a1_last_btn_nextact",btn.strip()=="进入下一幕 ▾")
    # ---- ACT 2 bowdown ----
    nxt()
    ck("act2_reached",pg.evaluate("__GITA3D__.getAct()")==1 and pg.evaluate("__GITA3D__.getState()")=="dialogue")
    ck("act2_label",pg.inner_text("#actLabel").strip()=="第二幕 · 放下弓")
    R["lines"].append(cur())
    R["voice_src"]["act2_line0"]=pg.evaluate("document.getElementById('voice').src")
    ck("act2_voice_bowdown01","bowdown-01.mp3" in R["voice_src"]["act2_line0"])
    pg.wait_for_function("__GITA3D__.pose().bowLower>0.22",timeout=90000)
    R["poses"]["a2_line0"]=pg.evaluate("__GITA3D__.pose()")
    ck("a2_line0_bow_starts_lowering",near(R["poses"]["a2_line0"]["bowLower"],0.30,0.09))
    pg.screenshot(path=f"{OUT}/act2-line0.png")
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("__GITA3D__.pose().bowLower>0.78",timeout=90000)
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.30)<0.07",timeout=90000)
    R["poses"]["a2_line3"]=pg.evaluate("__GITA3D__.pose()")
    ck("a2_line3_bow_fully_lowered",R["poses"]["a2_line3"]["bowLower"]>0.78)
    ck("a2_line3_head_down",near(R["poses"]["a2_line3"]["headPitch"],-0.30))
    pg.evaluate(CLOSE_A); pg.screenshot(path=f"{OUT}/act2-bow-lowered-close.png")
    pg.wait_for_timeout(600); pg.screenshot(path=f"{OUT}/act2-line3-wide.png")
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.38)<0.07",timeout=90000)
    R["poses"]["a2_line4"]=pg.evaluate("__GITA3D__.pose()")
    ck("a2_line4_deep_bow_head",near(R["poses"]["a2_line4"]["headPitch"],-0.38))
    ck("a2_line4_krishna_looks",pg.evaluate("__GITA3D__.kpose()")["headYaw"]<0.1)
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("__GITA3D__.kpose().headYaw>0.30",timeout=90000)
    R["kposes"]["a2_line5"]=pg.evaluate("__GITA3D__.kpose()")
    ck("a2_line5_krishna_turns",R["kposes"]["a2_line5"]["headYaw"]>0.30)
    # ---- ACT 3 heart ----
    nxt()
    ck("act3_reached",pg.evaluate("__GITA3D__.getAct()")==2 and pg.evaluate("__GITA3D__.getState()")=="dialogue")
    ck("act3_label",pg.inner_text("#actLabel").strip()=="第三幕 · 不灭之心")
    R["lines"].append(cur())
    R["voice_src"]["act3_line0"]=pg.evaluate("document.getElementById('voice').src")
    ck("act3_voice_heart01","heart-01.mp3" in R["voice_src"]["act3_line0"])
    # language toggle: EN line must match 2D en text, then back to zh
    pg.evaluate("document.getElementById('langBtn').click()"); pg.wait_for_timeout(400)
    en_txt=cur(); ck("act3_line0_en_matches",en_txt==EXP["heart"]["en"][0])
    pg.evaluate("document.getElementById('langBtn').click()"); pg.wait_for_timeout(400)
    ck("act3_line0_zh_back",cur()==EXP["heart"]["zh"][0])
    pg.screenshot(path=f"{OUT}/act3-line0.png")
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.26)<0.07",timeout=90000)
    R["poses"]["a3_line2"]=pg.evaluate("__GITA3D__.pose()")
    ck("a3_line2_look_down_garment",near(R["poses"]["a3_line2"]["headPitch"],-0.26))
    ck("a3_line2_bow_still_lowered",R["poses"]["a3_line2"]["bowLower"]>0.78)
    pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/act3-line2-garmentline.png")
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headYaw+0.45)<0.07",timeout=90000)
    R["poses"]["a3_line3"]=pg.evaluate("__GITA3D__.pose()")
    ck("a3_line3_arjuna_looks_krishna",near(R["poses"]["a3_line3"]["headYaw"],-0.45))
    nxt(); R["lines"].append(cur())
    R["voice_src"]["act3_line4"]=pg.evaluate("document.getElementById('voice').src")
    ck("act3_voice_steady01","steady-01.mp3" in R["voice_src"]["act3_line4"])
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    R["lines_match"]=R["lines"]==EXPECTED; ck("all_20_lines_verbatim",R["lines_match"])
    log("lines_match:",R["lines_match"],"got",len(R["lines"]),"expected",len(EXPECTED))
    if not R["lines_match"]:
        for i,(g,e) in enumerate(zip(R["lines"],EXPECTED)):
            if g!=e: log("DIFF line",i,"got:",g[:40],"exp:",e[:40])
    R["info_dialogue"]=pg.evaluate("""() => { const api=window.__GITA3D__; api.renderer.render(api.scene,api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    # ---- finale: bow rises again ----
    nxt()
    pg.wait_for_function("Math.abs(__GITA3D__.pose().bowRaise-0.55)<0.06 && __GITA3D__.pose().bowLower<0.06",timeout=90000)
    R["poses"]["finale"]=pg.evaluate("__GITA3D__.pose()")
    ck("finale_bow_raised_from_lowered",near(R["poses"]["finale"]["bowRaise"],0.55) and R["poses"]["finale"]["bowLower"]<0.06)
    st=pg.evaluate("__GITA3D__.getState()"); ck("finale_state",st in ("finale","drive"))
    # ---- drive to ending ----
    t0=time.time(); state=""
    while time.time()-t0<60:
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
    etxt=pg.inner_text("#ending")
    ck("ending_tbc_copy","未完待续" in etxt and "后面各幕" in etxt and "2D 原版" in etxt)
    pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/ending.png")
    R["info_end"]=pg.evaluate("""() => { const api=window.__GITA3D__; api.renderer.render(api.scene,api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    ck("triangles_under_800k",R["info_end"]["triangles"]<800000)
    b.close()
ck("no_pageerrors",len(R["pageerrors"])==0)
R["hard_request_failures"]=[f for f in R["request_failures"] if "ERR_ABORTED" not in f]
ck("no_request_failures",len(R["hard_request_failures"])==0)
R["total_mb"]=round(R["bytes"]/1048576,2)
R["all_pass"]=all(R["checks"].values())
save()
log(json.dumps({"checks":R["checks"],"all_pass":R["all_pass"],"total_mb":R["total_mb"],"poses":R["poses"],"info_dialogue":R.get("info_dialogue"),"info_end":R.get("info_end"),"pageerrors":R["pageerrors"],"hard_request_failures":R["hard_request_failures"]},ensure_ascii=False,indent=1))
sys.exit(0 if R["all_pass"] else 2)
