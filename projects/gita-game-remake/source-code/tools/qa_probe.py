import threading, http.server, socketserver, functools, json
from playwright.sync_api import sync_playwright
ROOT = "/home/hatch/workspace/gita-game-build/www"
PORT = 8952
socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
httpd = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    pg = b.new_page(viewport={"width": 390, "height": 844})
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/", wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=120000)
    # simpler: do it with THREE-free math via Box3 exposed? THREE not global; use geometry attributes + matrixWorld manually
    res2 = pg.evaluate("""() => {
      const G = __GITA3D__, scene = G.scene, groups = G.groups();
      const zone = {minx:0.2, maxx:2.1, miny:1.55, maxy:2.5, minz:-8.2, maxz:-6.4};
      const hits = [];
      scene.updateMatrixWorld(true);
      scene.traverse(o => {
        if (!o.isMesh || !o.geometry || !o.geometry.attributes.position) return;
        let p = o, inside = false;
        while (p) { if (p === groups.horseL || p === groups.horseR || p === groups.krishna || p === groups.arjuna) { inside = true; break; } p = p.parent; }
        if (inside) return;
        const pos = o.geometry.attributes.position, m = o.matrixWorld.elements;
        let mnx=1e9,mny=1e9,mnz=1e9,mxx=-1e9,mxy=-1e9,mxz=-1e9;
        const step = Math.max(1, Math.floor(pos.count/800));
        for (let i=0;i<pos.count;i+=step){
          const x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
          const wx=m[0]*x+m[4]*y+m[8]*z+m[12], wy=m[1]*x+m[5]*y+m[9]*z+m[13], wz=m[2]*x+m[6]*y+m[10]*z+m[14];
          if(wx<mnx)mnx=wx; if(wy<mny)mny=wy; if(wz<mnz)mnz=wz; if(wx>mxx)mxx=wx; if(wy>mxy)mxy=wy; if(wz>mxz)mxz=wz;
        }
        if (mxx>zone.minx && mnx<zone.maxx && mxy>zone.miny && mny<zone.maxy && mxz>zone.minz && mnz<zone.maxz) {
          hits.push({type:o.geometry.type, verts:pos.count, bbox:[[mnx,mny,mnz].map(v=>+v.toFixed(2)),[mxx,mxy,mxz].map(v=>+v.toFixed(2))], color: o.material && o.material.color ? o.material.color.getHexString() : '?'});
        }
      });
      return hits;
    }""")
    print(json.dumps(res2, indent=1))
    b.close()
