import threading, http.server, socketserver, functools, sys
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-anim2"
PORT=8974
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
LOCK="""() => { const api=window.__GITA3D__; if(window.__camlock) clearInterval(window.__camlock);
window.__camlock=setInterval(()=>{ api.camera.position.set(2.05,2.85,2.35); api.camera.lookAt(0.9,2.1,0.42); },40); }"""
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=120000)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(1500)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1000)
    for i in range(5):
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(600)
    # now at line 5 (bowed head). go finale:
    pg.evaluate("document.getElementById('nextBtn').click()")
    pg.wait_for_function("Math.abs(__GITA3D__.pose().bowRaise-0.55)<0.05",timeout=90000)
    print("pose at shot:",pg.evaluate("__GITA3D__.pose()"),"state:",pg.evaluate("__GITA3D__.getState()"),flush=True)
    pg.evaluate(LOCK)
    pg.wait_for_timeout(900)
    pg.screenshot(path=f"{OUT}/pose-raise-bow-hero.png")
    print("hero shot done, pageerrors:",errs,flush=True)
    b.close()
