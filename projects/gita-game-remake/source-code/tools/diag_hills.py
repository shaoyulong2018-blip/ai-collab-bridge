import threading, http.server, socketserver, functools, os, base64
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build/www"
OUT = "/tmp"
PORT = 8949
socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
httpd = socketserver.TCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()

with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 390, "height": 844}, device_scale_factor=2, is_mobile=True, has_touch=True)
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    info = pg.evaluate("""() => {
      const api = window.__GITA3D__;
      const out = [];
      api.scene.traverse(o => {
        if (o.isMesh) {
          const g = o.geometry;
          const m = o.material;
          out.push({type: g.type, color: m.color ? '#'+m.color.getHexString() : null, fog: m.fog, op: m.opacity, pos: [Math.round(o.position.x), Math.round(o.position.y), Math.round(o.position.z)]});
        }
      });
      return out;
    }""")
    for it in info:
        if it["type"] in ("ConeGeometry", "SphereGeometry", "BufferGeometry"):
            print(it)
    # color-code: cones -> red, plain BufferGeometry (ridges) -> green
    url = pg.evaluate("""() => {
      const api = window.__GITA3D__;
      api.scene.traverse(o => {
        if (o.isMesh && o.geometry.type === 'ConeGeometry' && o.material.fog === false) o.material = o.material.clone(), o.material.color.set(0xff2020);
        if (o.isMesh && o.geometry.type === 'BufferGeometry') o.material = o.material.clone(), o.material.color.set(0x20ff20), o.material.opacity = 1;
      });
      api.camera.position.set(14, 5.5, -78);
      api.camera.lookAt(0, 1.2, -104);
      api.renderer.render(api.scene, api.camera);
      return api.renderer.domElement.toDataURL('image/png');
    }""")
    open(f"{OUT}/diag-destination.png", "wb").write(base64.b64decode(url.split(",", 1)[1]))
    print("pageerrors:", errs)
    b.close()
