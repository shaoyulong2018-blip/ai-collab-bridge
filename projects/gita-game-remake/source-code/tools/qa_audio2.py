import json, threading, http.server, socketserver, functools, sys
from playwright.sync_api import sync_playwright
ROOT = "/home/hatch/workspace/gita-game-build/www"
PORT = 8947
socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
httpd = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
def run(path):
    out = {}
    with sync_playwright() as p:
        b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
        pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1)
        pg.goto(f"http://127.0.0.1:{PORT}{path}", wait_until="load")
        if "3d-real" in path:
            pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
        else:
            pg.wait_for_timeout(2500)
        pg.evaluate("document.getElementById('startBtn').click()")
        pg.wait_for_timeout(600)
        pg.evaluate("document.getElementById('skipCam').click()")
        samples = []
        for w in (3000, 4000, 5000):
            pg.wait_for_timeout(w)
            samples.append(pg.evaluate("(()=>{const v=document.getElementById('voice');return {paused:v.paused,t:+v.currentTime.toFixed(2),ready:v.readyState,src:v.src.split('/').pop()}})()"))
        out["samples"] = samples
        b.close()
    return out
print("3d-real:", json.dumps(run("/3d-real/"), ensure_ascii=False))
print("v2     :", json.dumps(run("/3d/"), ensure_ascii=False))
