import threading, http.server, socketserver, functools, json
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
PORT=8981
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
SAMPLE_JS="""async () => { const t0=Date.now(); let maxOp=0, txt='', shown=false;
  while(Date.now()-t0<45000){ const st=__GITA3D__.getState();
    if(st==='breakthrough'||shown){ shown=true; const ct=document.getElementById('chakraToast');
      const op=parseFloat(getComputedStyle(ct).opacity); if(op>maxOp){maxOp=op; txt=ct.textContent}
      if(st!=='breakthrough' && maxOp>0) break; }
    await new Promise(r=>setTimeout(r,40)); }
  return {maxOpacity:maxOp, text:txt}; }"""
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    errs=[]
    pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=180000)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    promise=pg.evaluate_handle("() => { window.__toastSample = (%s)(); }" % SAMPLE_JS)
    for _ in range(6):
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(300)
    res=pg.evaluate("window.__toastSample")
    print(json.dumps({"toast":res,"pageerrors":errs},ensure_ascii=False))
    ok=res["maxOpacity"]>0.5 and "海底轮" in res["text"] and "已打通" in res["text"] and not errs
    print("TOAST_OK" if ok else "TOAST_FAIL")
    b.close()
