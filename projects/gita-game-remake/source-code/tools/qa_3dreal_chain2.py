import json, threading, http.server, socketserver, functools, os, time, sys
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-act45"
PORT=8978
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
R={"pageerrors":[],"checks":{},"segments":{}}
def ck(n,v): R["checks"][n]=bool(v); log("ck",n,bool(v))
def save(): open(f"{OUT}/test-report-chain.json","w").write(json.dumps(R,ensure_ascii=False,indent=1))
def log(*a): print(*a,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    pg.on("pageerror",lambda e:R["pageerrors"].append(str(e)[:300]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=180000)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    def nxt():
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(300)
    def state(): return pg.evaluate("__GITA3D__.getState()")
    def lock_js(i):
        return """async () => { const t0=Date.now();
      while(__GITA3D__.getState()!=='breakthrough' && Date.now()-t0<45000) await new Promise(r=>setTimeout(r,25));
      if(__GITA3D__.getState()!=='breakthrough') return {seen:false};
      const line0=__GITA3D__.getLine(), lock0=__GITA3D__.interact().lock, lit0=__GITA3D__.interact().lit;
      document.getElementById('nextBtn').click();
      const st1=__GITA3D__.getState(), line1=__GITA3D__.getLine();
      await new Promise(r=>setTimeout(r,500));
      const fl=parseFloat(getComputedStyle(document.getElementById('chakraFlash')).opacity);
      const dots=document.querySelectorAll('.ckDot'); const tr=getComputedStyle(dots[%d]).transform;
      return {seen:true, lock:lock0, lit:lit0, stateAfterClick:st1, lineSame:line1===line0, flashOpacity:fl, dotTransform:tr}; }""" % i
    def breakthrough(i):
        res=pg.evaluate(lock_js(i))
        ck(f"s{i+1}_breakthrough_seen",res["seen"])
        if not res["seen"]: return False
        if i in (0,4): pg.screenshot(path=f"{OUT}/chain2-s{i+1}-breakthrough-mid.png")
        ck(f"s{i+1}_lock_atomic",res["lock"]==True and res["stateAfterClick"]=="breakthrough" and res["lineSame"]==True)
        ck(f"s{i+1}_anim_mid_flash",res["flashOpacity"]>0.08)
        import re as _re
        m=_re.search(r"matrix\(([-0-9.]+)",res["dotTransform"] or "")
        ck(f"s{i+1}_anim_mid_bloom",bool(m) and float(m.group(1))>1.25)
        ck(f"s{i+1}_lit_count",res["lit"]==i+1)
        dot=pg.evaluate(f"__GITA3D__.chakraDot({i})")
        ck(f"s{i+1}_dot_lit",dot and dot["lit"] and dot["bg"]!="")
        ck(f"s{i+1}_flash_running",pg.evaluate("__GITA3D__.chakraFlash()")["run"])
        t0=time.time(); ok=False
        while time.time()-t0<90:
            if state()=="drive": ok=True; break
            pg.wait_for_timeout(200)
        ck(f"s{i+1}_drive_reached",ok)
        return ok
    def drive_segment(i):
        inter=pg.evaluate("__GITA3D__.interact()")
        ck(f"s{i+1}_drive_kind",inter["kind"]==("final" if i==4 else "inter"))
        if i<4:
            pg.wait_for_function("__GITA3D__.pose().bowLower>0.78",timeout=60000)
            ck(f"s{i+1}_interdrive_bow_lowered",True)
            pg.evaluate("__GITA3D__.setHold(true, 0)")
            ok=False; t0=time.time()
            while time.time()-t0<700:
                if state()=="dialogue" and pg.evaluate("__GITA3D__.getAct()")==i+1: ok=True; break
                pg.wait_for_timeout(1500)
            pg.evaluate("__GITA3D__.setHold(false, 0)")
            ck(f"s{i+1}_arrive_next_act",ok)
            z=pg.evaluate("__GITA3D__.drive()")["z"]; R["segments"][f"after_s{i+1}"]=z
            ck(f"s{i+1}_rig_advanced",abs(z-(-20*(i+1)))<7)
            log("after seg",i+1,"z:",z)
        else:
            pg.wait_for_function("Math.abs(__GITA3D__.pose().bowRaise-0.55)<0.06",timeout=60000)
            ck("s5_finaldrive_bow_raised",True)
            pg.evaluate("__GITA3D__.setHold(true, 0)")
            ok=False; t0=time.time()
            while time.time()-t0<700:
                if not pg.evaluate("document.getElementById('ending').classList.contains('hide')"): ok=True; break
                pg.wait_for_timeout(1500)
            pg.evaluate("__GITA3D__.setHold(false, 0)")
            ck("s5_ending_visible",ok)
    for _ in range(5): nxt()
    nxt()  # last line -> completeStation
    breakthrough(0); drive_segment(0)
    ck("act2_label",pg.inner_text("#actLabel").strip()=="第二幕 · 放下弓")
    for _ in range(5): nxt()
    nxt(); breakthrough(1); drive_segment(1)
    for _ in range(7): nxt()
    nxt(); breakthrough(2); drive_segment(2)
    ck("act4_label",pg.inner_text("#actLabel").strip()=="第四幕 · 行动本身")
    nxt(); nxt()
    nxt()  # -> pick
    pg.wait_for_function("__GITA3D__.interact().state==='pick'",timeout=30000)
    pg.wait_for_timeout(3000)
    for i in range(3):
        pos=None
        for _try in range(24):
            pos=pg.evaluate(f"__GITA3D__.arrowScreen({i})")
            if pos and not pos["behind"] and 0<pos["x"]<390 and 0<pos["y"]<844: break
            pg.wait_for_timeout(600)
        pg.mouse.click(pos["x"],pos["y"]); pg.wait_for_timeout(900)
        ck(f"arrow{i}_picked",pg.evaluate("__GITA3D__.interact().picked")==i+1)
    breakthrough(3); drive_segment(3)
    ck("act5_label",pg.inner_text("#actLabel").strip()=="第五幕 · 心的战场")
    nxt()
    nxt()  # -> breath
    pg.wait_for_function("__GITA3D__.interact().state==='breath'",timeout=30000)
    for i in range(4):
        pg.mouse.click(195,422); pg.wait_for_timeout(650)
    pg.wait_for_function("__GITA3D__.getState()==='dialogue' && __GITA3D__.getLine()===2",timeout=30000)
    nxt()  # last line -> completeStation
    breakthrough(4); drive_segment(4)
    etxt=pg.inner_text("#ending")
    ck("ending_station5_copy","第五站完成" in etxt and "脉轮已通五" in etxt and "脉轮已通 5 / 7" in etxt and "宇宙相" in etxt and "破晓" in etxt)
    ck("lit_5_at_end",pg.evaluate("__GITA3D__.interact()")["lit"]==5)
    pg.wait_for_timeout(500); pg.screenshot(path=f"{OUT}/chain-ending.png")
    R["info_end"]=pg.evaluate("""() => { const api=window.__GITA3D__; api.renderer.render(api.scene,api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    ck("triangles_under_800k",R["info_end"]["triangles"]<800000)
    b.close()
ck("no_pageerrors",len(R["pageerrors"])==0)
R["all_pass"]=all(R["checks"].values())
save()
log(json.dumps({"all_pass":R["all_pass"],"failed":{k:v for k,v in R["checks"].items() if not v},"segments":R["segments"],"info_end":R.get("info_end"),"pageerrors":R["pageerrors"]},ensure_ascii=False,indent=1))
sys.exit(0 if R["all_pass"] else 2)
