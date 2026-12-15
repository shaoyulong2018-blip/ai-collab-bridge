import threading, http.server, socketserver, functools, os, time, json
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-act45"
PORT=8979
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
errs=[]
def log(*a): print(*a,flush=True)
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=180000)
    cdp=pg.context.new_cdp_session(pg)
    cdp.send("Animation.enable")
    cdp.send("Animation.setPlaybackRate",{"playbackRate":0.12})
    log("playbackRate set 0.12")
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    def nxt():
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(300)
    def state(): return pg.evaluate("__GITA3D__.getState()")
    def breakthrough_shots(i):
        t0=time.time(); seen=False
        while time.time()-t0<60:
            if state()=="breakthrough": seen=True; break
            pg.wait_for_timeout(120)
        log("station",i+1,"breakthrough seen:",seen)
        if not seen: return
        pg.wait_for_timeout(3000)  # ~0.36s anim time: flash near peak, bloom rising
        pg.screenshot(path=f"{OUT}/animviz-s{i+1}-mid1.png")
        pg.wait_for_timeout(3500)  # ~0.78s anim time: bloom ~peak, beam mid-flight
        pg.screenshot(path=f"{OUT}/animviz-s{i+1}-mid2.png")
        t0=time.time()
        while time.time()-t0<90:
            if state()=="drive": break
            pg.wait_for_timeout(200)
    def drive_segment(i,last=False):
        pg.evaluate("__GITA3D__.setHold(true, 0)")
        t0=time.time(); ok=False
        while time.time()-t0<700:
            if last:
                if not pg.evaluate("document.getElementById('ending').classList.contains('hide')"): ok=True; break
            else:
                if state()=="dialogue" and pg.evaluate("__GITA3D__.getAct()")==i+1: ok=True; break
            pg.wait_for_timeout(1500)
        pg.evaluate("__GITA3D__.setHold(false, 0)")
        log("segment",i+1,"arrived:",ok)
    for _ in range(5): nxt()
    nxt(); breakthrough_shots(0); drive_segment(0)
    for _ in range(5): nxt()
    nxt(); breakthrough_shots(1); drive_segment(1)
    for _ in range(7): nxt()
    nxt(); breakthrough_shots(2); drive_segment(2)
    nxt(); nxt(); nxt()
    pg.wait_for_function("__GITA3D__.interact().state==='pick'",timeout=30000)
    pg.wait_for_timeout(3000)
    for i in range(3):
        pos=None
        for _try in range(24):
            pos=pg.evaluate(f"__GITA3D__.arrowScreen({i})")
            if pos and not pos["behind"] and 0<pos["x"]<390 and 0<pos["y"]<844: break
            pg.wait_for_timeout(600)
        pg.mouse.click(pos["x"],pos["y"]); pg.wait_for_timeout(900)
    breakthrough_shots(3); drive_segment(3)
    nxt(); nxt()
    pg.wait_for_function("__GITA3D__.interact().state==='breath'",timeout=30000)
    for i in range(4):
        pg.mouse.click(195,422); pg.wait_for_timeout(650)
    pg.wait_for_function("__GITA3D__.getState()==='dialogue' && __GITA3D__.getLine()===2",timeout=30000)
    nxt(); breakthrough_shots(4); drive_segment(4,last=True)
    log("pageerrors:",errs)
    b.close()
log(" ANIMVIZ_DONE")
