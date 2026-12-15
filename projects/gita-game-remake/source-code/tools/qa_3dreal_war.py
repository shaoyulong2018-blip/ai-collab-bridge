import json, threading, http.server, socketserver, functools, os, time, sys, shutil
from playwright.sync_api import sync_playwright

WWW = "/home/hatch/workspace/gita-game-build/www"
OUT = "/home/hatch/workspace/gita-game-build/qa-3d-real-war"
OLD = os.path.join(WWW, "3d-real-oldtmp")
PORT = 8961
os.makedirs(OUT, exist_ok=True)
# old-version sandbox: base index + symlinks to shared assets
if os.path.exists(OLD): shutil.rmtree(OLD)
os.makedirs(OLD)
shutil.copy("/tmp/base-index.html", os.path.join(OLD, "index.html"))
for name in ("three.module.min.js", "addons", "models"):
    os.symlink(os.path.join("../3d-real", name), os.path.join(OLD, name))

socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=WWW)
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
R = {"pageerrors": [], "request_failures": [], "bytes": 0, "lines": [], "checks": {}}
def ck(name, val): R["checks"][name] = bool(val)
def save(): open(f"{OUT}/test-report.json", "w").write(json.dumps(R, ensure_ascii=False, indent=1))
def log(*a): print(*a, flush=True)

def new_page(b):
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    pg.on("pageerror", lambda e: R["pageerrors"].append(str(e)[:300]))
    pg.on("requestfailed", lambda r: R["request_failures"].append(r.url))
    def on_resp(r):
        try:
            cl = r.headers.get("content-length")
            if cl: R["bytes"] += int(cl)
        except Exception: pass
    pg.on("response", on_resp)
    return pg

with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    # ---------- OLD version screenshots ----------
    pg = new_page(b)
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real-oldtmp/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2500)
    pg.screenshot(path=f"{OUT}/old-panorama.png")
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1500)
    pg.screenshot(path=f"{OUT}/old-dialogue.png")
    R["old_info"] = pg.evaluate("""() => { const api = window.__GITA3D__; api.renderer.render(api.scene, api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    pg.close()
    log("old shots done", R["old_info"])
    # ---------- NEW version full flow ----------
    pg = new_page(b)
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    pg.wait_for_timeout(800)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2500)
    pg.screenshot(path=f"{OUT}/panorama.png")
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1500)
    pg.screenshot(path=f"{OUT}/dialogue.png")
    R["lines"].append(pg.inner_text("#lineText"))
    for i in range(1, 6):
        pg.evaluate("document.getElementById('nextBtn').click()")
        pg.wait_for_timeout(1300)
        R["lines"].append(pg.inner_text("#lineText"))
        if i == 3:
            pg.wait_for_timeout(1200)
            pg.screenshot(path=f"{OUT}/warfield.png")
    R["lines_match"] = R["lines"] == EXPECTED
    ck("lines_match", R["lines_match"])
    log("dialogue done, lines_match=", R["lines_match"])
    R["new_info_dialogue"] = pg.evaluate("""() => { const api = window.__GITA3D__; api.renderer.render(api.scene, api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    pg.evaluate("document.getElementById('nextBtn').click()")
    t0 = time.time(); state = ""
    while time.time() - t0 < 40:
        state = pg.evaluate("__GITA3D__.getState()")
        if state == "drive": break
        pg.wait_for_timeout(500)
    ck("drive_state_reached", state == "drive")
    log("drive state:", state)
    # real mouse hold proves pointer driving
    pg.mouse.move(195, 500); pg.mouse.down()
    t0 = time.time(); d = {}
    while time.time() - t0 < 150:
        pg.wait_for_timeout(2500)
        d = pg.evaluate("__GITA3D__.drive()")
        if d["speed"] > 1.0: break
    ck("pointer_hold_drives", d.get("holding") and d.get("speed", 0) > 0.5)
    pg.wait_for_timeout(1500)
    pg.screenshot(path=f"{OUT}/driving-mid.png")
    pg.mouse.up()
    log("mouse drive sample:", d)
    # programmatic hold to destination
    pg.evaluate("__GITA3D__.setHold(true, 0)")
    t0 = time.time(); near = False; arrived = ""; last = None
    while time.time() - t0 < 900:
        pg.wait_for_timeout(4000)
        last = pg.evaluate("__GITA3D__.drive()")
        st = pg.evaluate("__GITA3D__.getState()")
        if last["z"] < -70 and not near:
            pg.screenshot(path=f"{OUT}/near-dest.png"); near = True
        if st == "arrive": arrived = st; break
        if not pg.evaluate("document.getElementById('ending').classList.contains('hide')"):
            arrived = "ending"; break
    pg.evaluate("__GITA3D__.setHold(false, 0)")
    ck("arrive_triggered", arrived in ("arrive", "ending"))
    log("arrive:", arrived, last)
    t0 = time.time(); ending = False
    while time.time() - t0 < 90:
        ending = pg.evaluate("!document.getElementById('ending').classList.contains('hide')")
        if ending: break
        pg.wait_for_timeout(600)
    ck("ending_visible", ending)
    pg.wait_for_timeout(500)
    pg.screenshot(path=f"{OUT}/ending.png")
    R["new_info"] = pg.evaluate("""() => { const api = window.__GITA3D__; api.renderer.render(api.scene, api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    ck("triangles_under_800k", R["new_info"]["triangles"] < 800000)
    save(); log("new info:", R["new_info"], "dialogue info:", R["new_info_dialogue"])
    b.close()

ck("no_pageerrors", len(R["pageerrors"]) == 0)
ck("no_request_failures", len(R["request_failures"]) == 0)
R["total_mb"] = round(R["bytes"] / 1048576, 2)
R["all_pass"] = all(R["checks"].values())
save()
# comparison images
from PIL import Image, ImageDraw
def compare(old_path, new_path, out_path, label_old, label_new):
    a = Image.open(old_path).convert("RGB"); c = Image.open(new_path).convert("RGB")
    w = 390; h = int(a.height * w / a.width)
    a = a.resize((w, h)); c = c.resize((w, h))
    canvas = Image.new("RGB", (w * 2 + 6, h + 26), (24, 20, 16))
    canvas.paste(a, (0, 26)); canvas.paste(c, (w + 6, 26))
    dr = ImageDraw.Draw(canvas)
    dr.text((8, 7), label_old, fill=(232, 189, 99)); dr.text((w + 14, 7), label_new, fill=(232, 189, 99))
    canvas.save(out_path, quality=88)
compare(f"{OUT}/old-panorama.png", f"{OUT}/panorama.png", f"{OUT}/compare-panorama.jpg", "OLD", "NEW - WAR")
compare(f"{OUT}/old-dialogue.png", f"{OUT}/dialogue.png", f"{OUT}/compare-dialogue.jpg", "OLD", "NEW - WAR")
shutil.rmtree(OLD, ignore_errors=True)
log(json.dumps({"checks": R["checks"], "all_pass": R["all_pass"], "total_mb": R["total_mb"], "old_info": R.get("old_info"), "new_info": R.get("new_info"), "pageerrors": R["pageerrors"], "request_failures": R["request_failures"]}, ensure_ascii=False, indent=1))
sys.exit(0 if R["all_pass"] else 2)
