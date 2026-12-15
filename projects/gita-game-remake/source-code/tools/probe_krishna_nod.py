import threading, http.server, socketserver, functools, os, json
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"; PORT=8975
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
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
    pg.evaluate("document.getElementById('nextBtn').click()")  # line 1
    pg.wait_for_function("Math.abs(__GITA3D__.pose().headYaw+0.55)<0.08",timeout=90000)
    pg.evaluate("""() => { window.__SAMP__=[]; window.__SI__=setInterval(()=>{ const k=window.__GITA3D__.kpose(); window.__SAMP__.push([Math.round(performance.now()), +k.headYaw.toFixed(3), +k.headPitch.toFixed(3)]); },100); }""")
    pg.evaluate("document.getElementById('nextBtn').click()")  # line 2 (Krishna)
    pg.wait_for_timeout(45000)
    pg.evaluate("clearInterval(window.__SI__)")
    samp=pg.evaluate("window.__SAMP__")
    print("samples:",len(samp),"pageerrors:",errs)
    if samp:
        t0=samp[0][0]
        mn=min(s[2] for s in samp); mx=max(s[2] for s in samp)
        yaws=[s[1] for s in samp]
        print("pitch min/max:",mn,mx,"yaw first/last:",yaws[0],yaws[-1])
        # print condensed curve: every 10th sample, rel time
        for s in samp[::10]: print(round((s[0]-t0)/1000,1), s[1], s[2])
    b.close()
