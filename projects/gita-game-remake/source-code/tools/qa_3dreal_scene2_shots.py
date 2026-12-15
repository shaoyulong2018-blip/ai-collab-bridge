import json, threading, http.server, socketserver, functools, os, time, sys
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-scene2"
PORT=8975
TAG=sys.argv[1] if len(sys.argv)>1 else "before"
os.makedirs(OUT,exist_ok=True)
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
R={"tag":TAG,"pageerrors":[],"info":{}}
def log(*a): print(*a,flush=True)
def shot(pg,name):
    pg.screenshot(path=f"{OUT}/{TAG}-{name}.png"); log("shot",name)
def info(pg,key):
    v=pg.evaluate("""() => { const api=window.__GITA3D__; api.renderer.render(api.scene,api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    R["info"][key]=v; log("info",key,v)
def setcam(pg,px,py,pz,tx,ty,tz):
    pg.evaluate(f"""() => {{ const api=window.__GITA3D__; api.camera.position.set({px},{py},{pz}); api.camera.lookAt({tx},{ty},{tz}); api.renderer.render(api.scene,api.camera); }}""")
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    pg.on("pageerror",lambda e:R["pageerrors"].append(str(e)[:300]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=120000)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(6000)
    shot(pg,"dialogue")
    info(pg,"dialogue")
    # 全景：高位斜俯瞰战场与两军
    setcam(pg,16,11,22, 0,1.5,-46)
    pg.wait_for_timeout(400)
    shot(pg,"panorama")
    info(pg,"panorama")
    # 远景：平视两军与地平线
    setcam(pg,0,4.2,14, 0,2.5,-60)
    pg.wait_for_timeout(400)
    shot(pg,"farview")
    info(pg,"farview")
    # 走完对话到驾驶
    for i in range(5):
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(600)
    pg.evaluate("document.getElementById('nextBtn').click()")
    t0=time.time(); state=""
    while time.time()-t0<90:
        state=pg.evaluate("__GITA3D__.getState()")
        if state=="drive": break
        pg.wait_for_timeout(800)
    log("state:",state)
    if state=="drive":
        pg.evaluate("__GITA3D__.setHold(true, 0)")
        t0=time.time(); d={}
        while time.time()-t0<240:
            pg.wait_for_timeout(2000); d=pg.evaluate("__GITA3D__.drive()")
            if d["z"]<-22 and d["speed"]>2.5: break
        log("drive at shot:",d)
        shot(pg,"drive")
        info(pg,"drive")
        pg.evaluate("__GITA3D__.setHold(false, 0)")
    b.close()
open(f"{OUT}/{TAG}-info.json","w").write(json.dumps(R,ensure_ascii=False,indent=1))
log(json.dumps(R,ensure_ascii=False))
