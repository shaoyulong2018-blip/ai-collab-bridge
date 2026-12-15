import json, threading, http.server, socketserver, functools, sys
from playwright.sync_api import sync_playwright
ROOT = "/home/hatch/workspace/gita-game-build/www"
PORT = 8946
socketserver.TCPServer.allow_reuse_address = True
Handler = functools.partial(http.server.SimpleHTTPRequestHandler, directory=ROOT)
httpd = socketserver.ThreadingTCPServer(("127.0.0.1", PORT), Handler)
threading.Thread(target=httpd.serve_forever, daemon=True).start()
path = sys.argv[1] if len(sys.argv) > 1 else "/3d-real/"
out = {}
with sync_playwright() as p:
    b = p.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    pg = b.new_page(viewport={"width": 390, "height": 844})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.on("requestfailed", lambda r: errs.append("REQFAIL " + r.url.split("/")[-1]))
    pg.goto(f"http://127.0.0.1:{PORT}{path}", wait_until="load")
    pg.wait_for_timeout(4000)
    # standalone audio element test
    out["standalone"] = pg.evaluate("""async () => {
      const a = new Audio('../audio/voice/start-01.mp3');
      a.preload = 'auto';
      const t0 = Date.now();
      try { await a.play(); } catch(e) { return {err: String(e)}; }
      await new Promise(r => setTimeout(r, 2500));
      return {paused: a.paused, t: +a.currentTime.toFixed(2), ready: a.readyState, dur: a.duration, ms: Date.now()-t0};
    }""")
    out["resources"] = pg.evaluate("performance.getEntriesByType('resource').filter(r=>r.name.includes('start-01')||r.name.includes('bgm')).map(r=>({n:r.name.split('/').pop(),size:r.transferSize,dur:Math.round(r.duration)}))")
    out["errs"] = errs
    b.close()
print(json.dumps(out, ensure_ascii=False, indent=1))
