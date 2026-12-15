import threading, http.server, socketserver, functools, sys
from playwright.sync_api import sync_playwright
ROOT = "/home/hatch/workspace/gita-game-build/www"
PORT = 8943
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
socketserver.TCPServer.allow_reuse_address=True
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
import os
os.makedirs("/home/hatch/workspace/gita-game-build/qa-3d-real/orient", exist_ok=True)
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 500, "height": 500})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    for m in ["arjuna", "krishna", "horse"]:
        for a in [0, 90, 180, 270]:
            pg.goto(f"http://127.0.0.1:{PORT}/3d-real/orient.html?m={m}&a={a}")
            try:
                pg.wait_for_function("window.__READY__ === true", timeout=30000)
            except Exception as ex:
                print(m, a, "TIMEOUT", pg.evaluate("window.__ERR__ || 'noerr'"))
                continue
            pg.wait_for_timeout(150)
            pg.screenshot(path=f"/home/hatch/workspace/gita-game-build/qa-3d-real/orient/{m}-{a}.png")
            print(m, a, "ok")
    print("pageerrors:", errs)
    b.close()
