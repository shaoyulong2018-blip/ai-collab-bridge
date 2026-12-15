import time, http.server, socketserver, threading, os
from playwright.sync_api import sync_playwright

ROOT = os.path.expanduser("~/workspace/gita-game-build/www")
OUT = os.path.expanduser("~/workspace/gita-game-build/qa-3d-real-war")
PORT = 8979
os.chdir(ROOT)
httpd = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), http.server.SimpleHTTPRequestHandler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

VIEWS = [
    # name, [camX,camY,camZ, lookX,lookY,lookZ]
    ("probe-wreck",   [-4, 3.2, -48, -16, 2.0, -64]),   # burnt chariot wreck + its smoke + fire
    ("probe-field",   [10, 3.5, -18, -6, 2.5, -70]),    # mid-field: fires, debris band, smoke columns
    ("probe-smoke",   [0, 4.0, -60, 28, 14, -125]),     # smoke columns + horizon band
    ("probe-chariot-ground", [5.5, 1.6, 6.5, 0, 0.8, 0]),  # close: chariot/horses contact shadow + ground
]

with sync_playwright() as pw:
    b = pw.chromium.launch(args=["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--mute-audio"])
    pg = b.new_page(viewport={"width": 390, "height": 844})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real-probe/", wait_until="load")
    for i in range(60):
        st = pg.evaluate("() => window.__GITA3D__ ? window.__GITA3D__.state : 'nohook'")
        print("state:", st, flush=True)
        if st not in ("loading", "nohook", None):
            break
        pg.wait_for_timeout(10000)
    pg.evaluate("""() => {
      var s = document.createElement('style');
      s.textContent = '#startScreen,.topbar,#dialogue,#driveHint,#skipBtn{display:none!important}';
      document.head.appendChild(s);
    }""")
    pg.wait_for_timeout(4000)  # let rig/models settle
    for name, cam in VIEWS:
        pg.evaluate("(c) => { window.__camLock = c; }", cam)
        pg.wait_for_timeout(3500)
        pg.screenshot(path=os.path.join(OUT, name + ".png"))
        print("shot", name)
    print("pageerrors:", errs)
    b.close()
httpd.shutdown()
print("PROBE DONE")
