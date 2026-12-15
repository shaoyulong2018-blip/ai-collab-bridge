import threading, http.server, socketserver, functools
from playwright.sync_api import sync_playwright
ROOT = "/home/hatch/workspace/gita-game-build/www"
OUT = "/home/hatch/workspace/gita-game-build/qa-3d-real"
PORT = 8950
socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
httpd = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True)
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    pg.evaluate("document.getElementById('intro').classList.add('hide')")
    # front three-quarter view of the horses (camera ahead-left, scene lookTarget pulls view toward -Z)
    pg.evaluate("(()=>{const c=__GITA3D__.camera;c.position.set(2.2,1.9,-3.2)})()")
    pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/closeup-horses.png")
    # side view: camera far +X so lookAt toward (0,2.5,-16) frames horses in profile-ish
    pg.evaluate("(()=>{const c=__GITA3D__.camera;c.position.set(-3.4,2.2,-3.0)})()")
    pg.wait_for_timeout(600)
    pg.screenshot(path=f"{OUT}/horses-side.png")
    b.close()
print("done")
