import threading, http.server, socketserver, functools, os, time
from playwright.sync_api import sync_playwright
WWW="/home/hatch/workspace/gita-game-build/www"
OUT="/home/hatch/workspace/gita-game-build/qa-3d-real-act45"
PORT=8980
socketserver.TCPServer.allow_reuse_address=True
httpd=socketserver.TCPServer(("127.0.0.1",PORT),functools.partial(http.server.SimpleHTTPRequestHandler,directory=WWW))
threading.Thread(target=httpd.serve_forever,daemon=True).start()
errs=[]
def log(*a): print(*a,flush=True)
FREEZE_JS="""async () => { const t0=Date.now();
  while(__GITA3D__.getState()!=='breakthrough' && Date.now()-t0<45000) await new Promise(r=>setTimeout(r,20));
  if(__GITA3D__.getState()!=='breakthrough') return {seen:false};
  await new Promise(r=>setTimeout(r,60));
  const anims=document.getAnimations(); let flash=null,dot=null,beam=null;
  anims.forEach(a=>{ const t=a.effect&&a.effect.target; if(!t) return;
    if(t.id==='chakraFlash') flash=a; else if(t.id==='chakraBeam') beam=a;
    else if(t.classList&&t.classList.contains('ckDot')) dot=a; });
  anims.forEach(a=>{ try{a.pause()}catch(e){} });
  if(flash){flash.currentTime=380} if(dot){dot.currentTime=520} if(beam){beam.currentTime=800}
  const fl=getComputedStyle(document.getElementById('chakraFlash')).opacity;
  const d0=document.querySelectorAll('.ckDot')[%d]; const tr=getComputedStyle(d0).transform;
  return {seen:true, n:anims.length, flashOpacity:fl, dotTransform:tr, hasFlash:!!flash, hasDot:!!dot, hasBeam:!!beam}; }"""
with sync_playwright() as p:
    b=p.chromium.launch(args=["--use-gl=swiftshader","--enable-unsafe-swiftshader","--autoplay-policy=no-user-gesture-required"])
    pg=b.new_page(viewport={"width":390,"height":844},device_scale_factor=1,is_mobile=True,has_touch=True)
    pg.on("pageerror",lambda e:errs.append(str(e)[:200]))
    pg.goto(f"http://127.0.0.1:{PORT}/3d-real/",wait_until="load")
    pg.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()",timeout=180000)
    pg.evaluate("document.getElementById('startBtn').click()")
    pg.wait_for_timeout(2000)
    pg.evaluate("document.getElementById('skipCam').click()")
    pg.wait_for_timeout(1200)
    def nxt():
        pg.evaluate("document.getElementById('nextBtn').click()"); pg.wait_for_timeout(300)
    def state(): return pg.evaluate("__GITA3D__.getState()")
    def wait_drive():
        t0=time.time()
        while time.time()-t0<90:
            if state()=="drive": break
            pg.wait_for_timeout(200)
    def freeze_shot(i):
        res=pg.evaluate(FREEZE_JS % i)
        log("station",i+1,"freeze:",res)
        pg.wait_for_timeout(400)
        pg.screenshot(path=f"{OUT}/animviz2-s{i+1}-mid.png")
        pg.evaluate("document.getAnimations().forEach(a=>{try{a.play()}catch(e){}})")
        wait_drive()
    def drive_segment(i,last=False):
        pg.evaluate("__GITA3D__.setHold(true, 0)")
        t0=time.time(); ok=False
        while time.time()-t0<700:
            if last:
                if not pg.evaluate("document.getElementById('ending').classList.contains('hide')"): ok=True; break
            else:
                if state()=="dialogue" and pg.evaluate("__GITA3D__.getAct()")==i+1: ok=True; break
            pg.wait_for_timeout(1500)
        pg.evaluate("__GITA3D__.setHold(false, 0)")
        log("segment",i+1,"arrived:",ok)
    for _ in range(5): nxt()
    nxt(); freeze_shot(0); drive_segment(0)
    for _ in range(5): nxt()
    nxt(); wait_drive(); drive_segment(1)
    for _ in range(7): nxt()
    nxt(); wait_drive(); drive_segment(2)
    nxt(); nxt(); nxt()
    pg.wait_for_function("__GITA3D__.interact().state==='pick'",timeout=30000)
    pg.wait_for_timeout(3000)
    for i in range(3):
        pos=None
        for _try in range(24):
            pos=pg.evaluate(f"__GITA3D__.arrowScreen({i})")
            if pos and not pos["behind"] and 0<pos["x"]<390 and 0<pos["y"]<844: break
            pg.wait_for_timeout(600)
        pg.mouse.click(pos["x"],pos["y"]); pg.wait_for_timeout(900)
    wait_drive(); drive_segment(3)
    nxt(); nxt()
    pg.wait_for_function("__GITA3D__.interact().state==='breath'",timeout=30000)
    for i in range(4):
        pg.mouse.click(195,422); pg.wait_for_timeout(650)
    pg.wait_for_function("__GITA3D__.getState()==='dialogue' && __GITA3D__.getLine()===2",timeout=30000)
    nxt(); freeze_shot(4); drive_segment(4,last=True)
    log("pageerrors:",errs)
    b.close()
log("ANIMVIZ2_DONE")
