import json, threading, http.server, socketserver, functools, os
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/tmp/probe_shots"; os.makedirs(OUT,exist_ok=True)
PORT=8975
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()

SETUP = r"""(mode) => {
  const api=window.__GITA3D__; const G=api.groups();
  // hide all DOM except canvas
  document.querySelectorAll('body *').forEach(el=>{ if(el.tagName!=='CANVAS') el.style.display='none'; });
  // hide scene extras: keep only rig figures we want
  G.chariot.visible = (mode==='both'||mode==='chariot');
  G.krishna.visible = (mode==='both'||mode==='krishna');
  G.arjuna.visible = true;
  G.horseL.visible=false; G.horseR.visible=false;
  api.scene.traverse(o=>{ if(o.isSprite) o.visible=false; if(o.isPoints) o.visible=false; });
  // hide environment meshes that are direct scene children (not rig, not lights)
  api.scene.children.forEach(c=>{ if(c!==G.rig && c.isMesh) c.visible=false; if(c.isGroup && c!==G.rig) c.visible=false; });
  api.camera.position.set(0.03,2.2,8.2);
  api.camera.lookAt(0.03,2.1,0);
  api.renderer.render(api.scene,api.camera);
}"""

with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=120000)
    pg.wait_for_timeout(1200)
    for mode in ["both","krishna"]:
        pg.evaluate(SETUP, mode)
        pg.wait_for_timeout(300)
        pg.evaluate("window.__GITA3D__.renderer.render(window.__GITA3D__.scene, window.__GITA3D__.camera)")
        pg.screenshot(path=f"{OUT}/shot-{mode}.png")
    b.close()
print("done")
