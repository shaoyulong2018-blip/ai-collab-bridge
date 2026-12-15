import json
from playwright.sync_api import sync_playwright
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto("https://flowersong.co/show/gita-game/3d-real/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    out["loaded"] = True
    out["pct_final"] = pg.evaluate("document.getElementById('loadPct').textContent")
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(700)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(2500)
    out["state"] = pg.evaluate("window.__GITA3D__.state()")
    out["line0"] = pg.evaluate("document.getElementById('lineText').textContent")
    pg.wait_for_timeout(6000)
    out["voice"] = pg.evaluate("(()=>{const v=document.getElementById('voice');return {paused:v.paused,t:+v.currentTime.toFixed(2),ready:v.readyState}})()")
    pg.screenshot(path="/home/hatch/workspace/gita-game-build/qa-3d-real/live-dialogue.png")
    out["pageerrors"] = errs
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=1))
