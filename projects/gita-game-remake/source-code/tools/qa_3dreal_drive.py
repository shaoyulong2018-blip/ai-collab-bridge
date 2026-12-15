import json, threading, http.server, socketserver, functools, os, time, sys
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build/www"
OUT = "/home/hatch/workspace/gita-game-build/qa-3d-real-drive"
PORT = 8959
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
R = {"console": [], "pageerrors": [], "request_failures": [], "bytes": 0, "lines": [], "checks": {}}
def ck(name, val): R["checks"][name] = bool(val)
def save():
    R["total_mb"] = round(R["bytes"] / 1048576, 2)
    open(f"{OUT}/test-report.json", "w").write(json.dumps(R, ensure_ascii=False, indent=1))
def log(*a): print(*a, flush=True)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=1, is_mobile=True, has_touch=True)
    pg.on("console", lambda m: R["console"].append({"type": m.type, "text": m.text[:200]}))
    pg.on("pageerror", lambda e: R["pageerrors"].append(str(e)[:300]))
    pg.on("requestfailed", lambda r: R["request_failures"].append(r.url))
    def on_resp(r):
        try:
            cl = r.headers.get("content-length")
            if cl: R["bytes"] += int(cl)
        except Exception: pass
    pg.on("response", on_resp)
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    R["loaded"] = True
    pg.wait_for_timeout(800)
    R["horse_dialogue"] = pg.evaluate("__GITA3D__.horseActs()")
    ck("horses_standing_in_dialogue", all(h["paused"] for h in R["horse_dialogue"]))
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(700)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    R["lines"].append(pg.inner_text("#lineText"))
    pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/dialogue.png")
    for i in range(1, 6):
        pg.evaluate("document.getElementById('nextBtn').click()")
        pg.wait_for_timeout(1300)
        R["lines"].append(pg.inner_text("#lineText"))
    R["lines_match"] = R["lines"] == EXPECTED
    ck("lines_match", R["lines_match"])
    log("dialogue done, lines_match=", R["lines_match"])
    pg.evaluate("document.getElementById('nextBtn').click()")
    t0 = time.time(); state = ""
    while time.time() - t0 < 30:
        state = pg.evaluate("__GITA3D__.getState()")
        if state == "drive": break
        pg.wait_for_timeout(500)
    R["state_after_finale"] = state
    ck("drive_state_reached", state == "drive")
    R["drive_hint_zh"] = pg.evaluate("document.getElementById('driveHint').innerText")
    ck("drive_hint_zh_ok", "按住屏幕" in R["drive_hint_zh"])
    R["hoof_ctx"] = pg.evaluate("__GITA3D__.hoof()")
    save(); log("drive state reached; hoof ctx:", R["hoof_ctx"])
    # --- phase 1: real mouse hold ---
    pg.mouse.move(195, 500)
    pg.mouse.down()
    samples = []; acts_fast = None; beats_a = None; beats_b = None; mid_shot = False
    t0 = time.time()
    while time.time() - t0 < 150:
        pg.wait_for_timeout(3000)
        d = pg.evaluate("__GITA3D__.drive()")
        samples.append(d)
        log("p1 sample", d)
        if d["speed"] > 2 and acts_fast is None:
            acts_fast = pg.evaluate("__GITA3D__.horseActs()")
            beats_a = pg.evaluate("__GITA3D__.hoof().beats")
        if (d["speed"] > 2.5 or time.time() - t0 > 14) and not mid_shot:
            pg.screenshot(path=f"{OUT}/driving-mid.png"); mid_shot = True
        if len(samples) >= 4 and beats_a is not None:
            beats_b = pg.evaluate("__GITA3D__.hoof().beats")
            break
        if d["speed"] > 2.2 and beats_a is None:
            pass
    R["drive_samples_phase1"] = samples
    ck("pointer_hold_registered", samples and samples[0]["holding"])
    ck("speed_rose", samples and max(x["speed"] for x in samples) > 2)
    ck("z_decreased", samples and samples[-1]["z"] < -0.5)
    R["horse_acts_fast"] = acts_fast
    ck("horses_playing_fast", acts_fast and all(not h["paused"] and 1.1 <= h["ts"] <= 2.2 for h in acts_fast))
    R["beats_while_driving"] = [beats_a, beats_b]
    ck("hoof_beats_increasing", beats_a is not None and beats_b is not None and beats_b > beats_a)
    save(); log("phase1 done", R["checks"])
    # release -> decelerate, hooves stop
    pg.mouse.up()
    t0 = time.time(); d_rel = None; d_rel2 = None
    while time.time() - t0 < 120:
        pg.wait_for_timeout(3000)
        d_rel2 = pg.evaluate("__GITA3D__.drive()")
        if not d_rel2["holding"] and d_rel2["speed"] < 0.35:
            break
    d_rel = d_rel2
    beats_c1 = pg.evaluate("__GITA3D__.hoof().beats")
    pg.wait_for_timeout(5000)
    beats_c2 = pg.evaluate("__GITA3D__.hoof().beats")
    d_rel2 = pg.evaluate("__GITA3D__.drive()")
    R["after_release"] = {"d1": d_rel, "d2": d_rel2, "beats": [beats_c1, beats_c2]}
    ck("decelerated_after_release", d_rel2["speed"] < 0.35)
    ck("hoof_beats_stopped", beats_c1 == beats_c2)
    save(); log("release checks done", d_rel2, beats_c1, beats_c2)
    # --- phase 2: programmatic hold to destination (swiftshader game-time is slow) ---
    pg.evaluate("__GITA3D__.setHold(true, 0)")
    t0 = time.time(); near_shot = False; arrived_state = ""; last_d = None
    while time.time() - t0 < 900:
        pg.wait_for_timeout(4000)
        last_d = pg.evaluate("__GITA3D__.drive()")
        st = pg.evaluate("__GITA3D__.getState()")
        if int(time.time() - t0) % 30 < 4: log("p2", last_d, st)
        if last_d["z"] < -70 and not near_shot:
            pg.screenshot(path=f"{OUT}/near-dest.png"); near_shot = True
        if st == "arrive":
            arrived_state = st; break
        if not pg.evaluate("document.getElementById('ending').classList.contains('hide')"):
            arrived_state = "ending"; break
    pg.evaluate("__GITA3D__.setHold(false, 0)")
    R["arrive_state"] = arrived_state
    R["phase2_last_drive"] = last_d
    ck("arrive_triggered", arrived_state in ("arrive", "ending"))
    save(); log("phase2 done", arrived_state, last_d)
    t0 = time.time(); ending = False
    while time.time() - t0 < 90:
        ending = pg.evaluate("!document.getElementById('ending').classList.contains('hide')")
        if ending: break
        pg.wait_for_timeout(600)
    R["ending_visible"] = ending
    ck("ending_visible", ending)
    R["final_drive"] = pg.evaluate("__GITA3D__.drive()")
    pg.wait_for_timeout(500)
    pg.screenshot(path=f"{OUT}/ending.png")
    R["triangles"] = pg.evaluate("""() => { const api = window.__GITA3D__; api.renderer.render(api.scene, api.camera); return {triangles: api.renderer.info.render.triangles, calls: api.renderer.info.render.calls}; }""")
    save(); log("ending checks done", ending, R.get("triangles"))
    # --- EN drive hint ---
    try:
        pg.evaluate("document.getElementById('langBtn').click()")
        pg.wait_for_timeout(400)
        pg.evaluate("document.getElementById('replayBtn').click()")
        pg.wait_for_timeout(600)
        pg.evaluate("document.getElementById('startBtn').click()")
        pg.wait_for_timeout(600)
        pg.evaluate("document.getElementById('skipCam').click()")
        pg.wait_for_timeout(800)
        for i in range(6):
            pg.evaluate("document.getElementById('nextBtn').click()")
            pg.wait_for_timeout(450)
        t0 = time.time(); state2 = ""
        while time.time() - t0 < 40:
            state2 = pg.evaluate("__GITA3D__.getState()")
            if state2 == "drive": break
            pg.wait_for_timeout(500)
        R["drive_hint_en"] = pg.evaluate("document.getElementById('driveHint').innerText") if state2 == "drive" else ""
    except Exception as e:
        R["en_error"] = str(e)[:300]
        R["drive_hint_en"] = ""
    ck("drive_hint_en_ok", "Hold to drive forward" in R.get("drive_hint_en", ""))
    b.close()

ck("no_pageerrors", len(R["pageerrors"]) == 0)
ck("no_request_failures", len(R["request_failures"]) == 0)
R["all_pass"] = all(R["checks"].values())
save()
log(json.dumps({"checks": R["checks"], "all_pass": R["all_pass"], "total_mb": R["total_mb"], "triangles": R.get("triangles"), "pageerrors": R["pageerrors"], "request_failures": R["request_failures"]}, ensure_ascii=False, indent=1))
sys.exit(0 if R["all_pass"] else 2)
