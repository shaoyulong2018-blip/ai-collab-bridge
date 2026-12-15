import json, threading, http.server, socketserver, functools, os, time, sys
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-act45"
PORT=8976
os.makedirs(OUT,exist_ok=True)
EXP=json.load(open(f"{OUT}/expected.json",encoding="utf-8"))
EXPECTED=EXP["armies"]["zh"]+EXP["bowdown"]["zh"]+EXP["heart"]["zh"]+EXP["action"]["zh"]+EXP["mind"]["zh"]
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
R={"pageerrors":[],"request_failures":[],"bytes":0,"lines":[],"checks":{},"poses":{},"kposes":{},"voice_src":{}}
def ck(n,v): R["checks"][n]=bool(v)
def save(): open(f"{OUT}/test-report.json","w").write(json.dumps(R,ensure_ascii=False,indent=1))
def log(*a): print(*a,flush=True)
def near(v,t,tol=0.07): return abs(v-t)<=tol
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
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=180000)
    acts=pg.evaluate("__GITA3D__.acts()")
    R["acts"]=acts; ck("acts_6_6_8_3_3",acts==[6,6,8,3,3])
    log("acts:",acts)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    def cur(): return pg.inner_text("#lineText")
    def nxt():
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(350)
    R["lines"].append(cur())
    # ---- ACT 1 regression (spot) ----
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headYaw+0.55)<0.06",timeout=120000)
    ck("a1_line1_arjuna_yaw",near(pg.evaluate("__GITA3D__.pose()")["headYaw"],-0.55))
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("__GITA3D__.kpose().headYaw>0.30",timeout=180000)
    ck("a1_line2_krishna_turns",True)
    min_pitch=0.0; t0=time.time()
    while time.time()-t0<240:
        kp=pg.evaluate("__GITA3D__.kpose()")
        if kp["headPitch"]<min_pitch: min_pitch=kp["headPitch"]
        if min_pitch<-0.08: break
        pg.wait_for_timeout(400)
    R["k_nod_min_pitch"]=min_pitch; ck("a1_line2_krishna_nod",min_pitch<-0.08)
    log("nod min pitch:",min_pitch)
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.32)<0.06",timeout=120000)
    ck("a1_line5_arjuna_bowhead",near(pg.evaluate("__GITA3D__.pose()")["headPitch"],-0.32))
    # ---- ACT 2 regression (spot) ----
    for _ in range(4): nxt(); R["lines"].append(cur())
    pg.wait_for_function("__GITA3D__.pose().bowLower>0.78",timeout=120000)
    ck("a2_line3_bow_fully_lowered",True)
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    # ---- ACT 3 regression (spot) ----
    nxt()
    ck("act3_reached",pg.evaluate("__GITA3D__.getAct()")==2)
    R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.26)<0.07",timeout=120000)
    ck("a3_line2_look_down_garment",near(pg.evaluate("__GITA3D__.pose()")["headPitch"],-0.26))
    for _ in range(5): nxt(); R["lines"].append(cur())
    # ---- ACT 4 action ----
    nxt()
    ck("act4_reached",pg.evaluate("__GITA3D__.getAct()")==3 and pg.evaluate("__GITA3D__.getState()")=="dialogue")
    ck("act4_label",pg.inner_text("#actLabel").strip()=="第四幕 · 行动本身")
    R["lines"].append(cur())
    R["voice_src"]["act4_line0"]=pg.evaluate("document.getElementById('voice').src")
    ck("act4_voice_action01","action-01.mp3" in R["voice_src"]["act4_line0"])
    pg.evaluate("document.getElementById('langBtn').click()"); pg.wait_for_timeout(400)
    ck("act4_line0_en_matches",cur()==EXP["action"]["en"][0])
    ck("act4_label_en",pg.inner_text("#actLabel").strip()=="Act IV · Action Alone")
    pg.evaluate("document.getElementById('langBtn').click()"); pg.wait_for_timeout(400)
    ck("act4_line0_zh_back",cur()==EXP["action"]["zh"][0])
    pg.wait_for_function("__GITA3D__.kpose().headYaw>0.30",timeout=120000)
    ck("act4_krishna_turns",True)
    pg.wait_for_timeout(600); pg.screenshot(path=f"{OUT}/act4-line0.png")
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.26)<0.07",timeout=120000)
    R["poses"]["a4_line2"]=pg.evaluate("__GITA3D__.pose()")
    ck("a4_line2_look_down_arrows",near(R["poses"]["a4_line2"]["headPitch"],-0.26))
    ck("a4_line2_bow_still_lowered",R["poses"]["a4_line2"]["bowLower"]>0.78)
    btn=pg.inner_text("#nextBtn"); ck("a4_last_btn_pick",btn.strip()=="拾回散落的箭 ▾")
    pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/act4-line2.png")
    # ---- pick interaction ----
    nxt()
    pg.wait_for_function("__GITA3D__.interact().state==='pick'",timeout=30000)
    ck("pick_state_entered",True)
    ck("pick_hint_shown",pg.evaluate("document.getElementById('pickHint').classList.contains('show')"))
    pg.wait_for_timeout(3500)
    pg.screenshot(path=f"{OUT}/act4-pick-arrows.png")
    for i in range(3):
        pos=None
        for _try in range(20):
            pos=pg.evaluate(f"__GITA3D__.arrowScreen({i})")
            if pos and not pos["behind"] and 0<pos["x"]<390 and 0<pos["y"]<844: break
            pg.wait_for_timeout(600)
        log("arrow",i,"screen",pos)
        ck(f"arrow{i}_onscreen",bool(pos) and not pos["behind"])
        pg.mouse.click(pos["x"],pos["y"])
        pg.wait_for_timeout(900)
        got=pg.evaluate("__GITA3D__.interact().picked")
        ck(f"arrow{i}_picked",got==i+1)
    pg.wait_for_function("__GITA3D__.getAct()===4 && __GITA3D__.getState()==='dialogue'",timeout=30000)
    ck("pick_done_enters_act5",True)
    # ---- ACT 5 mind ----
    ck("act5_label",pg.inner_text("#actLabel").strip()=="第五幕 · 心的战场")
    R["lines"].append(cur())
    R["voice_src"]["act5_line0"]=pg.evaluate("document.getElementById('voice').src")
    ck("act5_voice_mind01","mind-01.mp3" in R["voice_src"]["act5_line0"])
    pg.wait_for_function("__GITA3D__.scene.fog.far>65",timeout=180000)
    R["fog_far_act5"]=pg.evaluate("__GITA3D__.scene.fog.far")
    ck("act5_fog_lifted",R["fog_far_act5"]>65)
    log("fog far act5:",R["fog_far_act5"])
    pg.wait_for_timeout(600); pg.screenshot(path=f"{OUT}/act5-line0.png")
    nxt(); R["lines"].append(cur())
    # ---- breath interaction ----
    nxt()
    pg.wait_for_function("__GITA3D__.interact().state==='breath'",timeout=30000)
    ck("breath_state_entered",True)
    ck("breath_tip_text",pg.inner_text("#breathTip").strip()=="跟着光圈的节奏，轻点四次——吸气，停，呼气，安住。")
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.30)<0.07",timeout=120000)
    R["poses"]["breath"]=pg.evaluate("__GITA3D__.pose()")
    ck("breath_arjuna_still_head",near(R["poses"]["breath"]["headPitch"],-0.30))
    ck("breath_bow_lowered",R["poses"]["breath"]["bowLower"]>0.78)
    pg.wait_for_timeout(900); pg.screenshot(path=f"{OUT}/act5-breath.png")
    for i in range(4):
        pg.mouse.click(195,422); pg.wait_for_timeout(650)
        ck(f"breath_tap{i+1}",pg.evaluate("__GITA3D__.interact().breath")==i+1)
    pg.wait_for_function("__GITA3D__.getState()==='dialogue' && __GITA3D__.getLine()===2",timeout=30000)
    ck("breath_done_line2",True)
    R["lines"].append(cur())
    R["voice_src"]["act5_line2"]=pg.evaluate("document.getElementById('voice').src")
    ck("act5_voice_mind03","mind-03.mp3" in R["voice_src"]["act5_line2"])
    pg.evaluate("document.getElementById('langBtn').click()"); pg.wait_for_timeout(400)
    ck("act5_line2_en_matches",cur()==EXP["mind"]["en"][2])
    pg.evaluate("document.getElementById('langBtn').click()"); pg.wait_for_timeout(400)
    # ---- all 26 lines verbatim ----
    R["lines_match"]=R["lines"]==EXPECTED; ck("all_26_lines_verbatim",R["lines_match"])
    log("lines_match:",R["lines_match"],"got",len(R["lines"]),"expected",len(EXPECTED))
    if not R["lines_match"]:
        for i in range(max(len(R["lines"]),len(EXPECTED))):
            g=R["lines"][i] if i<len(R["lines"]) else "<missing>"
            e=EXPECTED[i] if i<len(EXPECTED) else "<extra>"
            if g!=e: log("DIFF line",i,"got:",str(g)[:50],"exp:",str(e)[:50])
    R["info_dialogue"]=pg.evaluate("""() => { const api=window.__GITA3D__; api.renderer.render(api.scene,api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    # ---- finale & drive & ending ----
    nxt()
    pg.wait_for_function("Math.abs(__GITA3D__.pose().bowRaise-0.55)<0.06 && __GITA3D__.pose().bowLower<0.06",timeout=120000)
    ck("finale_bow_raised",True)
    t0=time.time(); state=""
    while time.time()-t0<90:
        state=pg.evaluate("__GITA3D__.getState()")
        if state=="drive": break
        pg.wait_for_timeout(500)
    ck("drive_state_reached",state=="drive")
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
    ck("ending_act5_copy","第五幕完成" in etxt and "宇宙相" in etxt and "破晓" in etxt and "2D 原版" in etxt)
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
log(json.dumps({"checks":R["checks"],"all_pass":R["all_pass"],"total_mb":R["total_mb"],"info_dialogue":R.get("info_dialogue"),"info_end":R.get("info_end"),"pageerrors":R["pageerrors"],"hard_request_failures":R["hard_request_failures"]},ensure_ascii=False,indent=1))
sys.exit(0 if R["all_pass"] else 2)
