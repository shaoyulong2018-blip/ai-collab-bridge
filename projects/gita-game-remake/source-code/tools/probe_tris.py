import json, threading, http.server, socketserver, functools, os, sys
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build/www"
PORT = 8946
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
    pg.wait_for_timeout(600)
    info = pg.evaluate("""() => {
      const api = window.__GITA3D__;
      api.renderer.render(api.scene, api.camera);
      const i = api.renderer.info;
      let meshes = 0, tris = 0;
      api.scene.traverse(o => { if (o.isMesh || o.isPoints || o.isSprite) meshes++; });
      return {triangles: i.render.triangles, calls: i.render.calls, geometries: i.memory.geometries, textures: i.memory.textures, objects: meshes};
    }""")
    print(json.dumps(info))
    print("pageerrors:", errs)
    b.close()
