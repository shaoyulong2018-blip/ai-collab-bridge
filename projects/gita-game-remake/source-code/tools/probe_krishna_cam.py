# -*- coding: utf-8 -*-
"""克里希纳说话机位候选探针：静态摆相机渲染截图，肉眼选位。"""
import os
from playwright.sync_api import sync_playwright
OUT = "/home/hatch/workspace/gita-game-build/qa-speakercam-20261125/probe"
os.makedirs(OUT, exist_ok=True)
URL = "http://127.0.0.1:8983/3d-real/index.html"
CANDS = {
    "K4_side": ([-4.4, 3.1, 0.6], [-0.82, 2.8, -0.35]),
    "K5_sideclose": ([-3.4, 3.0, 0.9], [-0.82, 2.8, -0.35]),
    "K6_frontleft": ([-3.6, 2.9, 3.4], [-0.82, 2.8, -0.35]),
    "K7_left_high": ([-4.2, 3.4, 2.2], [-0.82, 2.8, -0.35]),
}
with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(URL)
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=180000)
    pg.evaluate("()=>window.__GITA3D__.begin()")
    pg.evaluate("()=>document.getElementById('soundBtn').click()")
    import time
    t0 = time.time()
    while time.time() - t0 < 120:
        st = pg.evaluate("()=>window.__GITA3D__.getState()")
        if st == "dialogue": break
        if st == "camera": pg.evaluate("()=>document.getElementById('skipCam').click()")
        pg.wait_for_timeout(250)
    for name, (pos, tgt) in CANDS.items():
        pg.evaluate("""([p,t]) => { const api=window.__GITA3D__; api.camera.position.set(p[0],p[1],p[2]); api.camera.lookAt(t[0],t[1],t[2]); api.renderer.render(api.scene,api.camera); }""", [pos, tgt])
        pg.wait_for_timeout(300)
        pg.evaluate("""([p,t]) => { const api=window.__GITA3D__; api.camera.position.set(p[0],p[1],p[2]); api.camera.lookAt(t[0],t[1],t[2]); api.renderer.render(api.scene,api.camera); }""", [pos, tgt])
        pg.screenshot(path=f"{OUT}/{name}.png", timeout=180000)
        print("shot", name, flush=True)
    print("errors:", errs)
    b.close()
print("PROBE DONE")
