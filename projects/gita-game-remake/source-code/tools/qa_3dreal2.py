import json, threading, http.server, socketserver, functools, os
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build/www"
OUT = "/home/hatch/workspace/gita-game-build/qa-3d-real"
PORT = 8945
socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
httpd = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

report = {"pageerrors": [], "request_failures": [], "initial_bytes": 0}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg.on("pageerror", lambda e: report["pageerrors"].append(str(e)[:300]))
    pg.on("requestfailed", lambda r: report["request_failures"].append(r.url))
    loaded_flag = {"v": False}
    def on_resp(r):
        if not loaded_flag["v"]:
            cl = r.headers.get("content-length")
            if cl: report["initial_bytes"] += int(cl)
    pg.on("response", on_resp)
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    loaded_flag["v"] = True
    report["initial_mb"] = round(report["initial_bytes"] / 1048576, 2)
    # horse close-up from intro state: park camera ahead-right of chariot looking down -Z
    pg.evaluate("(()=>{const c=__GITA3D__.camera;c.position.set(4.6,2.6,-0.5)})()")
    pg.wait_for_timeout(500)
    pg.screenshot(path=f"{OUT}/closeup-horses.png")
    # side view of horses
    pg.evaluate("(()=>{const c=__GITA3D__.camera;c.position.set(7.5,2.0,-6.0)})()")
    pg.wait_for_timeout(500)
    pg.screenshot(path=f"{OUT}/horses-side.png")
    # start and check audio really plays
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(600)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(2500)
    report["voice_t1"] = pg.evaluate("(()=>{const v=document.getElementById('voice');return {paused:v.paused,t:+v.currentTime.toFixed(2),ready:v.readyState}})()")
    pg.wait_for_timeout(2000)
    report["voice_t2"] = pg.evaluate("(()=>{const v=document.getElementById('voice');return {paused:v.paused,t:+v.currentTime.toFixed(2),ready:v.readyState}})()")
    report["bgm"] = pg.evaluate("(()=>{const o={};['bgmFog','bgmDialogue','bgmDawn'].forEach(id=>{const a=document.getElementById(id);o[id]={paused:a.paused,ready:a.readyState}});return o})()")
    # EN toggle: switch language, line text should turn English
    pg.evaluate("document.getElementById('langBtn').click()")
    pg.wait_for_timeout(400)
    report["en_line"] = pg.inner_text("#lineText")
    report["en_speaker"] = pg.inner_text("#speaker")
    b.close()
print(json.dumps(report, ensure_ascii=False, indent=1))
