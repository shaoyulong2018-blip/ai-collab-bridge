import json, threading, http.server, socketserver, functools, os, time, sys
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-act45"
PORT=8977
os.makedirs(OUT,exist_ok=True)
EXP=json.load(open(f"{OUT}/expected.json",encoding="utf-8"))
EXPECTED=EXP["armies"]["zh"]+EXP["bowdown"]["zh"]+EXP["heart"]["zh"]+EXP["action"]["zh"]+EXP["mind"]["zh"]
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
R={"pageerrors":[],"request_failures":[],"bytes":0,"lines":[],"checks":{},"poses":{},"segments":{}}
def ck(n,v): R["checks"][n]=bool(v); log("ck",n,bool(v))
def save(): open(f"{OUT}/test-report-chain.json","w").write(json.dumps(R,ensure_ascii=False,indent=1))
def log(*a): print(*a,flush=True)
def near(v,t,tol=0.07): return abs(v-t)<=tol
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    pg.on("pageerror",lambda e:R["pageerrors"].append(str(e)[:300]))
    pg.on("requestfailed",lambda r:R["request_failures"].append(r.url+" :: "+(r.failure or "")))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=180000)
    ck("acts_6_6_8_3_3",pg.evaluate("__GITA3D__.acts()")==[6,6,8,3,3])
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    def cur(): return pg.inner_text("#lineText")
    def nxt():
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(350)
    def state(): return pg.evaluate("__GITA3D__.getState()")
    def wait_state(want,timeout_s):
        t0=time.time()
        while time.time()-t0<timeout_s:
            if state()==want: return True
            pg.wait_for_timeout(200)
        return False
    def breakthrough(i):
        # poll fast, screenshot at first detection (mid-animation), verify lock/lit/flash
        t0=time.time(); seen=False
        while time.time()-t0<60:
            if state()=="breakthrough": seen=True; break
            pg.wait_for_timeout(120)
        ck(f"s{i+1}_breakthrough_state",seen)
        if not seen: return False
        if i in (0,4):
            pg.screenshot(path=f"{OUT}/chain-s{i+1}-breakthrough-a.png")
            pg.wait_for_timeout(700)
            pg.screenshot(path=f"{OUT}/chain-s{i+1}-breakthrough-b.png")
        inter=pg.evaluate("__GITA3D__.interact()")
        ck(f"s{i+1}_lit_count",inter["lit"]==i+1)
        ck(f"s{i+1}_input_locked",inter["lock"]==True)
        dot=pg.evaluate(f"__GITA3D__.chakraDot({i})")
        ck(f"s{i+1}_dot_lit_bloom",dot and dot["lit"] and dot["bg"]!="")
        fl=pg.evaluate("__GITA3D__.chakraFlash()")
        ck(f"s{i+1}_flash_running",fl["run"])
        line_before=pg.evaluate("__GITA3D__.getLine()")
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(300)
        ck(f"s{i+1}_lock_blocks_next",state()=="breakthrough" and pg.evaluate("__GITA3D__.getLine()")==line_before)
        return wait_state("drive",90)
    def drive_segment(i):
        inter=pg.evaluate("__GITA3D__.interact()")
        want_kind="final" if i==4 else "inter"
        ck(f"s{i+1}_drive_kind",inter["kind"]==want_kind)
        if i<4:
            pg.wait_for_function("__GITA3D__.pose().bowLower>0.78",timeout=60000)
            ck(f"s{i+1}_interdrive_bow_stays_lowered",True)
        else:
            pg.wait_for_function("Math.abs(__GITA3D__.pose().bowRaise-0.55)<0.06",timeout=60000)
            ck("s5_finaldrive_bow_raised",True)
        pg.evaluate("__GITA3D__.setHold(true, 0)")
        if i<4:
            ok=False; t0=time.time()
            while time.time()-t0<700:
                if state()=="dialogue" and pg.evaluate("__GITA3D__.getAct()")==i+1: ok=True; break
                pg.wait_for_timeout(1500)
            pg.evaluate("__GITA3D__.setHold(false, 0)")
            ck(f"s{i+1}_arrive_next_act",ok)
            z=pg.evaluate("__GITA3D__.drive()")["z"]
            R["segments"][f"after_s{i+1}"]=z
            ck(f"s{i+1}_rig_advanced",abs(z-(-20*(i+1)))<7)
            log("after seg",i+1,"rig z:",z)
        else:
            ok=False; t0=time.time()
            while time.time()-t0<700:
                if not pg.evaluate("document.getElementById('ending').classList.contains('hide')"): ok=True; break
                pg.wait_for_timeout(1500)
            pg.evaluate("__GITA3D__.setHold(false, 0)")
            ck("s5_ending_visible",ok)
    # ---------- ACT 1 ----------
    R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headYaw+0.55)<0.06",timeout=120000)
    ck("a1_line1_arjuna_yaw",near(pg.evaluate("__GITA3D__.pose()")["headYaw"],-0.55))
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("__GITA3D__.kpose().headYaw>0.30",timeout=180000)
    min_pitch=0.0; t0=time.time()
    while time.time()-t0<240:
        kp=pg.evaluate("__GITA3D__.kpose()")
        if kp["headPitch"]<min_pitch: min_pitch=kp["headPitch"]
        if min_pitch<-0.08: break
        pg.wait_for_timeout(400)
    R["k_nod_min_pitch"]=min_pitch; ck("a1_line2_krishna_nod",min_pitch<-0.08)
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.32)<0.06",timeout=120000)
    ck("a1_line5_arjuna_bowhead",near(pg.evaluate("__GITA3D__.pose()")["headPitch"],-0.32))
    nxt()
    ck("s1_drive_reached",breakthrough(0))
    drive_segment(0)
    # ---------- ACT 2 ----------
    ck("act2_label",pg.inner_text("#actLabel").strip()=="第二幕 · 放下弓")
    R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("__GITA3D__.pose().bowLower>0.78",timeout=120000)
    ck("a2_line3_bow_fully_lowered",True)
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt()
    ck("s2_drive_reached",breakthrough(1))
    drive_segment(1)
    # ---------- ACT 3 ----------
    R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.26)<0.07",timeout=120000)
    ck("a3_line2_look_down_garment",near(pg.evaluate("__GITA3D__.pose()")["headPitch"],-0.26))
    for _ in range(5): nxt(); R["lines"].append(cur())
    nxt()
    ck("s3_drive_reached",breakthrough(2))
    drive_segment(2)
    # ---------- ACT 4 ----------
    ck("act4_label",pg.inner_text("#actLabel").strip()=="第四幕 · 行动本身")
    R["lines"].append(cur())
    ck("act4_voice_action01","action-01.mp3" in pg.evaluate("document.getElementById('voice').src"))
    nxt(); R["lines"].append(cur())
    nxt(); R["lines"].append(cur())
    btn=pg.inner_text("#nextBtn"); ck("a4_last_btn_pick",btn.strip()=="拾回散落的箭 ▾")
    nxt()
    pg.wait_for_function("__GITA3D__.interact().state==='pick'",timeout=30000)
    pg.wait_for_timeout(3500)
    pg.screenshot(path=f"{OUT}/chain-act4-pick.png")
    for i in range(3):
        pos=None
        for _try in range(24):
            pos=pg.evaluate(f"__GITA3D__.arrowScreen({i})")
            if pos and not pos["behind"] and 0<pos["x"]<390 and 0<pos["y"]<844: break
            pg.wait_for_timeout(600)
        pg.mouse.click(pos["x"],pos["y"]); pg.wait_for_timeout(900)
        ck(f"arrow{i}_picked",pg.evaluate("__GITA3D__.interact().picked")==i+1)
    ck("s4_drive_reached",breakthrough(3))
    drive_segment(3)
    # ---------- ACT 5 ----------
    ck("act5_label",pg.inner_text("#actLabel").strip()=="第五幕 · 心的战场")
    R["lines"].append(cur())
    ck("act5_voice_mind01","mind-01.mp3" in pg.evaluate("document.getElementById('voice').src"))
    pg.wait_for_function("__GITA3D__.scene.fog.far>65",timeout=180000)
    ck("act5_fog_lifted",pg.evaluate("__GITA3D__.scene.fog.far")>65)
    nxt(); R["lines"].append(cur())
    nxt()
    pg.wait_for_function("__GITA3D__.interact().state==='breath'",timeout=30000)
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headPitch+0.30)<0.07",timeout=120000)
    ck("breath_arjuna_still_head",near(pg.evaluate("__GITA3D__.pose()")["headPitch"],-0.30))
    pg.wait_for_timeout(600); pg.screenshot(path=f"{OUT}/chain-act5-breath.png")
    for i in range(4):
        pg.mouse.click(195,422); pg.wait_for_timeout(650)
    pg.wait_for_function("__GITA3D__.getState()==='dialogue' && __GITA3D__.getLine()===2",timeout=30000)
    R["lines"].append(cur())
    ck("act5_voice_mind03","mind-03.mp3" in pg.evaluate("document.getElementById('voice').src"))
    R["lines_match"]=R["lines"]==EXPECTED; ck("all_26_lines_verbatim",R["lines_match"])
    log("lines_match:",R["lines_match"],"got",len(R["lines"]))
    if not R["lines_match"]:
        for i in range(max(len(R["lines"]),len(EXPECTED))):
            g=R["lines"][i] if i<len(R["lines"]) else "<missing>"
            e=EXPECTED[i] if i<len(EXPECTED) else "<extra>"
            if g!=e: log("DIFF line",i,"got:",str(g)[:50],"exp:",str(e)[:50])
    nxt()
    ck("s5_drive_reached",breakthrough(4))
    drive_segment(4)
    # ---------- ending ----------
    etxt=pg.inner_text("#ending")
    ck("ending_station5_copy","第五站完成" in etxt and "脉轮已通五" in etxt and "脉轮已通 5 / 7" in etxt and "宇宙相" in etxt and "破晓" in etxt)
    ck("lit_5_at_end",pg.evaluate("__GITA3D__.interact()")["lit"]==5)
    pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/chain-ending.png")
    R["info_end"]=pg.evaluate("""() => { const api=window.__GITA3D__; api.renderer.render(api.scene,api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    ck("triangles_under_800k",R["info_end"]["triangles"]<800000)
    b.close()
ck("no_pageerrors",len(R["pageerrors"])==0)
R["hard_request_failures"]=[f for f in R["request_failures"] if "ERR_ABORTED" not in f]
ck("no_request_failures",len(R["hard_request_failures"])==0)
R["all_pass"]=all(R["checks"].values())
save()
log(json.dumps({"all_pass":R["all_pass"],"failed":{k:v for k,v in R["checks"].items() if not v},"segments":R["segments"],"info_end":R.get("info_end"),"pageerrors":R["pageerrors"]},ensure_ascii=False,indent=1))
sys.exit(0 if R["all_pass"] else 2)
