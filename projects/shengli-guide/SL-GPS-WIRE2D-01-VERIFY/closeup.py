import json
from playwright.sync_api import sync_playwright

U7 = (30.303917, 112.253825)
U1 = (30.304151, 112.253301)
def feed(page, la, ln, n=9):
    for i in range(n):
        page.evaluate(f"() => showMyLoc({la}, {ln}, false, null, 5)")
        page.wait_for_timeout(700)
    page.wait_for_timeout(2600)

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox"])
    pg = b.new_page(viewport={"width": 420, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:150]))
    pg.goto("https://shengli.timedoor.cn/guide/index.html", wait_until="load", timeout=60000)
    pg.wait_for_function("() => window.SL_GPS_FIT != null", timeout=20000)
    for name, pt in [("u7", U7), ("u1", U1)]:
        feed(pg, *pt)
        z = pg.evaluate("""() => { const ll = pt({x: myLocXY.x, y: myLocXY.y}); map.setView(ll, map.getZoom() + 3, {animate: false});
          const el = myLocMarker ? myLocMarker.getElement() : null;
          return {xy: {x: Math.round(myLocXY.x*10)/10, y: Math.round(myLocXY.y*10)/10},
                  markerVisible: !!el, markerCls: el ? el.className : null}; }""")
        pg.wait_for_timeout(900)
        pg.screenshot(path=f"/tmp/wire2d-shots/closeup-{name}.png")
        print(name, json.dumps(z, ensure_ascii=False))
    print("errors:", json.dumps(errs))
    b.close()
