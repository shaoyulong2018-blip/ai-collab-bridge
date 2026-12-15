import json, threading, http.server, socketserver, functools, os
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build/www"
OUT = "/home/hatch/workspace/gita-game-build/qa-3d-real"
PORT = 8944
os.makedirs(OUT, exist_ok=True)
socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

EXPECTED = [
 "俱卢之野，黎明。全胜蒙天眼，替失明的持国王看着这片战场——你听到的每一个字，都是他转述的。",
 "两边都是我的族人。老师，真的要打吗？",
 "先别问打不打。吹响你的法螺——让两军，也让你自己，听清这一刻。",
 "你要的，我照办了——战车就停在两军之间。看吧，看清你要面对的是谁。",
 "对面阵中：白须的毗湿摩、授业的德罗纳、还有从小一起长大的堂兄弟们。点认他们——一个一个来。",
 "我的手在抖……甘迪瓦滑下去了。口干，心乱，我站不稳了。",
]
report = {"console": [], "pageerrors": [], "request_failures": [], "bytes": 0, "lines": []}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg.on("console", lambda m: report["console"].append({"type": m.type, "text": m.text[:200]}))
    pg.on("pageerror", lambda e: report["pageerrors"].append(str(e)[:300]))
    pg.on("requestfailed", lambda r: report["request_failures"].append(r.url))
    def on_resp(r):
        try:
            cl = r.headers.get("content-length")
            if cl: report["bytes"] += int(cl)
        except Exception: pass
    pg.on("response", on_resp)
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/", wait_until="load")
    # wait for models
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    report["loaded"] = True
    report["load_pct_text"] = pg.inner_text("#loadPct")
    pg.wait_for_timeout(900)
    pg.screenshot(path=f"{OUT}/opening.png")
    report["start_disabled"] = pg.evaluate("document.getElementById('startBtn').disabled")
    # start flow
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(700)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    report["state_after_skip"] = pg.evaluate("__GITA3D__.getState()")
    # line 0
    report["lines"].append(pg.inner_text("#lineText"))
    report["voice_src"] = pg.evaluate("document.getElementById('voice').src")
    pg.wait_for_timeout(1600)
    report["voice_playing"] = pg.evaluate("(()=>{const v=document.getElementById('voice');return {paused:v.paused, t:v.currentTime, ready:v.readyState}})()")
    pg.screenshot(path=f"{OUT}/dialogue-mobile.png")
    # advance through lines, screenshot closeups at line1 (arjuna) & line3 (horses)
    shots = {1: "closeup-characters.png", 3: "closeup-horses.png", 4: "dialogue-mid.png"}
    for i in range(1, 6):
        pg.evaluate("document.getElementById('nextBtn').click()")
        pg.wait_for_timeout(1500)
        report["lines"].append(pg.inner_text("#lineText"))
        if i in shots:
            pg.wait_for_timeout(900)
            pg.screenshot(path=f"{OUT}/{shots[i]}")
    report["lines_match"] = report["lines"] == EXPECTED
    # finish
    pg.evaluate("document.getElementById('nextBtn').click()")
    pg.wait_for_timeout(1000)
    report["state_finale"] = pg.evaluate("__GITA3D__.getState()")
    pg.wait_for_timeout(3200)
    report["state_done"] = pg.evaluate("__GITA3D__.getState()")
    report["ending_visible"] = pg.evaluate("!document.getElementById('ending').classList.contains('hide')")
    pg.screenshot(path=f"{OUT}/ending-mobile.png")
    b.close()
report["total_mb"] = round(report["bytes"] / 1048576, 2)
open(f"{OUT}/test-report.json", "w").write(json.dumps(report, ensure_ascii=False, indent=1))
print(json.dumps({k: report[k] for k in ["loaded","start_disabled","state_after_skip","voice_src","voice_playing","lines_match","state_finale","state_done","ending_visible","total_mb"]}, ensure_ascii=False, indent=1))
print("pageerrors:", report["pageerrors"])
print("request_failures:", report["request_failures"])
