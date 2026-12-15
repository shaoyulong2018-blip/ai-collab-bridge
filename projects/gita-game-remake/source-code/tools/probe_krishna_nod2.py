import threading, http.server, socketserver, functools, json
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"; PORT=8976
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
REC="""() => { window.__REC__=[]; window.__MINP__=0; const step=()=>{ const k=window.__GITA3D__.kpose(); window.__REC__.push([Math.round(performance.now()), +k.headYaw.toFixed(3), +k.headPitch.toFixed(3)]); if(k.headPitch<window.__MINP__) window.__MINP__=k.headPitch; requestAnimationFrame(step); }; requestAnimationFrame(step); }"""
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},is_mobile=True,has_touch=True)
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=120000)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(1500)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1000)
    pg.evaluate("document.getElementById('nextBtn').click()")
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headYaw+0.55)<0.08",timeout=120000)
    pg.evaluate(REC)
    pg.evaluate("document.getElementById('nextBtn').click()")  # line 2
    pg.wait_for_timeout(420000)
    rec=pg.evaluate("window.__REC__"); minp=pg.evaluate("window.__MINP__")
    print("frames:",len(rec),"minPitch:",minp,"pageerrors:",errs)
    if rec:
        t0=rec[0][0]
        for s in rec[::6]: print(round((s[0]-t0)/1000,1), s[1], s[2])
    b.close()
