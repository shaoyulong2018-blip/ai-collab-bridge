import json, time, os
from playwright.sync_api import sync_playwright

OUT = "/tmp/wire2d-shots"
os.makedirs(OUT, exist_ok=True)
res = {}
U7 = (30.303917, 112.253825)
U1 = (30.304151, 112.253301)
RAW_U7 = (347.1, 698.3)
RAW_U1 = (165.8, 442.1)

def feed(page, la, ln, n=9, fly_last=True):
    for i in range(n):
        page.evaluate(f"() => showMyLoc({la}, {ln}, {str(i == n-1 and fly_last).lower()}, null, 5)")
        page.wait_for_timeout(700)
    page.wait_for_timeout(2600)

def xy(page):
    return page.evaluate("() => window.myLocXY ? {x: Math.round(myLocXY.x*10)/10, y: Math.round(myLocXY.y*10)/10} : null")

def dist(a, b):
    return ((a["x"]-b[0])**2 + (a["y"]-b[1])**2) ** 0.5

with sync_playwright() as p:
    b = p.chromium.launch(args=["--no-sandbox", "--autoplay-policy=no-user-gesture-required"])
    # ---------- Test A: formal, new path ----------
    pg = b.new_page(viewport={"width": 420, "height": 900})
    errs = []
    pg.on("pageerror", lambda e: errs.append(str(e)[:200]))
    pg.on("console", lambda m: errs.append("console: " + m.text[:150]) if m.type == "error" else None)
    pg.goto("https://shengli.timedoor.cn/guide/index.html", wait_until="load", timeout=60000)
    pg.wait_for_function("() => window.SL_GPS_FIT != null", timeout=20000)
    res["A_fit_max"] = pg.evaluate("() => SL_GPS_FIT.max")
    res["A_raw_U7"] = pg.evaluate(f"() => geoToXYCal({U7[0]}, {U7[1]})")
    res["A_raw_U1"] = pg.evaluate(f"() => geoToXYCal({U1[0]}, {U1[1]})")
    snap_u7 = pg.evaluate(f"() => snapCalRoad(geoToXYCal({U7[0]}, {U7[1]}))")
    snap_old_u7 = pg.evaluate(f"""() => {{ const ex=({U7[1]}-GEO_CAL.ln0)*GEO_CAL.KX, ny=({U7[0]}-GEO_CAL.la0)*GEO_CAL.KY; const cf=locCorr(ex,ny); return snapCalRoad(mToXY(ex+cf.ex, ny+cf.ny)); }}""")
    res["A_snap_new_U7"] = snap_u7; res["A_snap_old_U7"] = snap_old_u7
    feed(pg, *U7)
    fin = xy(pg); res["A_U7_final"] = fin
    res["A_U7_near_snapnew"] = dist(fin, (snap_u7["x"], snap_u7["y"])) <= 25
    res["A_U7_far_from_snapold"] = dist(fin, (snap_old_u7["x"], snap_old_u7["y"])) >= 40
    pg.screenshot(path=f"{OUT}/formal-u7-guxu.png")
    snap_u1 = pg.evaluate(f"() => snapCalRoad(geoToXYCal({U1[0]}, {U1[1]}))")
    res["A_snap_new_U1"] = snap_u1
    feed(pg, *U1)
    fin = xy(pg); res["A_U1_final"] = fin
    res["A_U1_near_snapnew"] = dist(fin, (snap_u1["x"], snap_u1["y"])) <= 25
    pg.screenshot(path=f"{OUT}/formal-u1-shengli-square.png")
    r = pg.evaluate("() => { try { return String(showMyLoc(39.908823, 116.397470, true, null, 5)); } catch(e) { return 'THREW:' + e.message; } }")
    pg.wait_for_timeout(1200)
    res["A_beijing_ret"] = r; res["A_beijing_xy"] = xy(pg)
    pg.screenshot(path=f"{OUT}/formal-beijing-outside.png")
    res["A_markers"] = pg.evaluate("() => document.querySelectorAll('.leaflet-marker-icon').length")
    res["A_errors"] = errs[:10]
    pg.close()
    print("TEST A:", json.dumps(res, ensure_ascii=False), flush=True)

    # ---------- Test B: formal, gps.json blocked -> fallback ----------
    pg2 = b.new_page(viewport={"width": 420, "height": 900})
    errs2 = []
    pg2.on("pageerror", lambda e: errs2.append(str(e)[:200]))
    pg2.route("**/ops/v1/gps.json", lambda route: route.abort())
    pg2.goto("https://shengli.timedoor.cn/guide/index.html", wait_until="load", timeout=60000)
    pg2.wait_for_timeout(2500)
    resB = {}
    resB["B_fit_null"] = pg2.evaluate("() => window.SL_GPS_FIT === null")
    resB["B_geoToXYCal"] = pg2.evaluate(f"() => geoToXYCal({U7[0]}, {U7[1]})")
    feed(pg2, *U7)
    fin = xy(pg2); resB["B_U7_final"] = fin
    resB["B_U7_near_snapold"] = dist(fin, (snap_old_u7["x"], snap_old_u7["y"])) <= 25
    resB["B_errors"] = errs2[:10]
    pg2.screenshot(path=f"{OUT}/formal-fallback-u7.png")
    pg2.close()
    print("TEST B:", json.dumps(resB, ensure_ascii=False), flush=True)
    res.update(resB)

    # ---------- Test C: debug chain ----------
    pg3 = b.new_page(viewport={"width": 420, "height": 900})
    errs3 = []
    pg3.on("pageerror", lambda e: errs3.append(str(e)[:200]))
    pg3.goto("https://shengli.timedoor.cn/debug2/index.html", wait_until="load", timeout=60000)
    pg3.wait_for_function("() => window.SL_GPS_FIT != null", timeout=20000)
    resC = {}
    resC["C_raw_U7"] = pg3.evaluate(f"() => geoToXYCal({U7[0]}, {U7[1]})")
    feed(pg3, *U7)
    fin = xy(pg3); resC["C_U7_final"] = fin
    resC["C_U7_near_snapnew"] = dist(fin, (snap_u7["x"], snap_u7["y"])) <= 25
    resC["C_errors"] = errs3[:10]
    pg3.screenshot(path=f"{OUT}/debug-u7-guxu.png")
    pg3.close()
    print("TEST C:", json.dumps(resC, ensure_ascii=False), flush=True)
    res.update(resC)

    # ---------- Test D: 3D spot check ----------
    pg4 = b.new_page(viewport={"width": 420, "height": 900})
    errs4 = []
    gps_status = []
    pg4.on("pageerror", lambda e: errs4.append(str(e)[:200]))
    pg4.on("response", lambda r: gps_status.append(r.status) if "gps.json" in r.url else None)
    pg4.goto("https://shengli.timedoor.cn/guide/overlook/index.html", wait_until="load", timeout=60000)
    pg4.wait_for_timeout(7000)
    resD = {"D_gps_json_status": gps_status, "D_errors": errs4[:10]}
    pg4.screenshot(path=f"{OUT}/overlook-spotcheck.png")
    pg4.close()
    print("TEST D:", json.dumps(resD, ensure_ascii=False), flush=True)
    res.update(resD)
    b.close()

print("FINAL:", json.dumps(res, ensure_ascii=False, indent=1))
