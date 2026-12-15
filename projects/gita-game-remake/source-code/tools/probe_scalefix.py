import json, threading, http.server, socketserver, functools, os
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
PORT=8974
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()

PROBE_JS = r"""() => {
  const api = window.__GITA3D__;
  const G = api.groups();
  function applyM(e, x, y, z){ return [e[0]*x+e[4]*y+e[8]*z+e[12], e[1]*x+e[5]*y+e[9]*z+e[13], e[2]*x+e[6]*y+e[10]*z+e[14]]; }
  function boxOf(root, skinned){
    let mn=[1e18,1e18,1e18], mx=[-1e18,-1e18,-1e18];
    root.updateMatrixWorld(true);
    root.traverse(o=>{
      if(!o.isMesh) return;
      const pos=o.geometry.attributes.position;
      const useSkin = skinned && o.isSkinnedMesh && o.skeleton;
      if(useSkin) o.skeleton.update();
      const mw=o.matrixWorld.elements;
      const step=Math.max(1,Math.floor(pos.count/6000));
      for(let i=0;i<pos.count;i+=step){
        let x=pos.getX(i), y=pos.getY(i), z=pos.getZ(i);
        if(useSkin){
          let p=applyM(o.bindMatrix.elements,x,y,z);
          const si=o.geometry.attributes.skinIndex, sw=o.geometry.attributes.skinWeight, bms=o.skeleton.boneMatrices;
          let tx=0,ty=0,tz=0;
          const bis=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)], wts=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];
          for(let k=0;k<4;k++){ const w=wts[k]; if(!w) continue; const off=bis[k]*16;
            const e0=bms[off],e1=bms[off+1],e2=bms[off+2],e4=bms[off+4],e5=bms[off+5],e6=bms[off+6],e8=bms[off+8],e9=bms[off+9],e10=bms[off+10],e12=bms[off+12],e13=bms[off+13],e14=bms[off+14];
            tx+=w*(e0*p[0]+e4*p[1]+e8*p[2]+e12); ty+=w*(e1*p[0]+e5*p[1]+e9*p[2]+e13); tz+=w*(e2*p[0]+e6*p[1]+e10*p[2]+e14); }
          p=applyM(o.bindMatrixInverse.elements,tx,ty,tz);
          p=applyM(mw,p[0],p[1],p[2]); x=p[0]; y=p[1]; z=p[2];
        } else { const p=applyM(mw,x,y,z); x=p[0]; y=p[1]; z=p[2]; }
        if(x<mn[0])mn[0]=x; if(y<mn[1])mn[1]=y; if(z<mn[2])mn[2]=z;
        if(x>mx[0])mx[0]=x; if(y>mx[1])mx[1]=y; if(z>mx[2])mx[2]=z;
      }
    });
    return {min:mn, max:mx, size:[mx[0]-mn[0], mx[1]-mn[1], mx[2]-mn[2]]};
  }
  function vertsY(root, x0, x1, z0, z1){
    // histogram of world y for vertices within x/z window (non-skinned)
    const hist={}; let n=0;
    root.updateMatrixWorld(true);
    root.traverse(o=>{ if(!o.isMesh) return; const pos=o.geometry.attributes.position; const mw=o.matrixWorld.elements;
      const step=Math.max(1,Math.floor(pos.count/20000));
      for(let i=0;i<pos.count;i+=step){ const p=applyM(mw,pos.getX(i),pos.getY(i),pos.getZ(i));
        if(p[0]>=x0&&p[0]<=x1&&p[2]>=z0&&p[2]<=z1){ const k=(Math.round(p[1]*20)/20).toFixed(2); hist[k]=(hist[k]||0)+1; n++; } }
    });
    return {n, hist};
  }
  api.renderer.render(api.scene, api.camera);
  const out={};
  out.rigPos=[G.rig.position.x,G.rig.position.y,G.rig.position.z];
  out.arjunaGroupPos=[G.arjuna.position.x,G.arjuna.position.y,G.arjuna.position.z];
  out.krishnaGroupPos=[G.krishna.position.x,G.krishna.position.y,G.krishna.position.z];
  out.arjuna_skinned = boxOf(G.arjuna, true);
  out.arjuna_geometry = boxOf(G.arjuna, false);
  out.krishna_box = boxOf(G.krishna, false);
  out.chariot_box = boxOf(G.chariot, false);
  // deck surface under arjuna footprint (x 0.88+-0.5, z 0.42+-0.55)
  out.deck_under_arjuna = vertsY(G.chariot, 0.38, 1.38, -0.13, 0.97);
  out.deck_under_krishna = vertsY(G.chariot, -1.32, -0.32, -0.90, 0.20);
  // krishna y-histogram (whole figure) for torso/head analysis
  out.krishna_yhist = vertsY(G.krishna, -1e9, 1e9, -1e9, 1e9);
  out.arjuna_yhist = (()=>{ // skinned y histogram: reuse boxOf machinery inline
    const hist={}; let n=0; const root=G.arjuna; root.updateMatrixWorld(true);
    root.traverse(o=>{ if(!o.isSkinnedMesh) return; o.skeleton.update();
      const pos=o.geometry.attributes.position, si=o.geometry.attributes.skinIndex, sw=o.geometry.attributes.skinWeight, bms=o.skeleton.boneMatrices, mw=o.matrixWorld.elements;
      const step=Math.max(1,Math.floor(pos.count/8000));
      for(let i=0;i<pos.count;i+=step){ let p=applyM(o.bindMatrix.elements,pos.getX(i),pos.getY(i),pos.getZ(i));
        let tx=0,ty=0,tz=0; const bis=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)], wts=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];
        for(let k=0;k<4;k++){ const w=wts[k]; if(!w) continue; const off=bis[k]*16;
          tx+=w*(bms[off]*p[0]+bms[off+4]*p[1]+bms[off+8]*p[2]+bms[off+12]); ty+=w*(bms[off+1]*p[0]+bms[off+5]*p[1]+bms[off+9]*p[2]+bms[off+13]); tz+=w*(bms[off+2]*p[0]+bms[off+6]*p[1]+bms[off+10]*p[2]+bms[off+14]); }
        p=applyM(o.bindMatrixInverse.elements,tx,ty,tz); p=applyM(mw,p[0],p[1],p[2]);
        const k2=(Math.round(p[1]*20)/20).toFixed(2); hist[k2]=(hist[k2]||0)+1; n++; }
    });
    return {n, hist};
  })();
  return out;
}"""

with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=120000)
    pg.wait_for_timeout(1500)
    res=pg.evaluate(PROBE_JS)
    res["pageerrors"]=errs
    print(json.dumps(res,ensure_ascii=False,indent=1))
    b.close()
