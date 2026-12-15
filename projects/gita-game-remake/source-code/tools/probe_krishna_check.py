import json, threading, http.server, socketserver, functools, os
from playwright.sync_api import sync_playwright
WWW="/tmp/kchk"; OUT="/tmp/kchk"
PORT=8976
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader"])
    pg=b.new_page(viewport={"width":390,"height":560})
    errs=[]; pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
    pg.goto(f"http://127.0.0.1:{PORT}/",wait_until="load")
    pg.wait_for_function("window.__READY__===true",timeout=60000)
    for name in ["curkrishna","newkrishna"]:
        r=pg.evaluate(f"window.__CHK__.load('{name}.glb')")
        pg.wait_for_timeout(400)
        pg.evaluate("window.__CHK__.render()")
        pg.screenshot(path=f"{OUT}/view-{name}.png")
        print(name, json.dumps(r))
    print("errors:",errs)
    b.close()
