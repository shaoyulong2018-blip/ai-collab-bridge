import json, threading, http.server, socketserver, functools, os, base64
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build/www"
OUT = "/home/hatch/workspace/gita-game-build/qa-3d-real-env"
PORT = 8948
socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

def grab_view(pg, name, pos, tgt):
    url = pg.evaluate("""([pos, tgt]) => {
      const api = window.__GITA3D__;
      api.camera.position.set(pos[0], pos[1], pos[2]);
      api.camera.lookAt(tgt[0], tgt[1], tgt[2]);
      api.renderer.render(api.scene, api.camera);
      return api.renderer.domElement.toDataURL('image/png');
    }""", [pos, tgt])
    open(f"{OUT}/{name}", "wb").write(base64.b64decode(url.split(",", 1)[1]))

errs = []
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    pg.on("pageerror", lambda e: errs.append(str(e)[:300]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    pg.wait_for_timeout(600)
    pg.evaluate("document.getElementById('intro').classList.add('hide')")
    pg.wait_for_timeout(500)
    pg.screenshot(path=f"{OUT}/panorama.png")
    grab_view(pg, "midroute-view.png", [0, 3.0, -30], [0, 2.2, -105])
    grab_view(pg, "destination-view.png", [14, 5.5, -78], [0, 1.2, -104])
    grab_view(pg, "corridor-view.png", [0, 3.1, 3], [0, 2.2, -70])
    b.close()
print("pageerrors:", errs)
