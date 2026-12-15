# -*- coding: utf-8 -*-
"""快速版全程 QA：小视口赶路（提帧率），第六幕起切 390x844 拍关键帧。
覆盖：七幕走通 + 宇宙相扫描两帧 + 终章三段三帧 + 答题/拾箭/呼吸/隐藏站/传说/通关卡回归 + pageerror=0。"""
import time, json
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build"
OUT = ROOT + "/qa-3d-real-guru/finale-seq"
URL = "http://127.0.0.1:8980/3d-real/index.html"
DATA = json.load(open("/home/hatch/workspace/gita-game-build/qa-3d-real-guru/gita2d-data.json", encoding="utf-8"))
QUIZ = DATA["QUIZ"]
T_START = time.time()
def plog(*a):
    try:
        with open(OUT + "/progress.log", "a", encoding="utf-8") as f:
            f.write("[%7.1f] %s\n" % (time.time() - T_START, " ".join(str(x) for x in a)))
    except Exception: pass
def G(page, expr): return page.evaluate("()=>{var g=window.__GITA3D__;return g." + expr + "}")
def state(page): return G(page, "getState()")
def save3(page): return G(page, "save3()")
pageerrors = []
WATCHER_JS = r"""()=>{window.__shots={};var cv=document.querySelector('canvas');function grab(k){try{window.__shots[k]=cv.toDataURL('image/png')}catch(e){window.__shots[k]='ERR:'+e.message}}
function watch(){var done=false;try{var g=window.__GITA3D__;var gi=g&&g.guru();if(gi&&typeof gi.t==='number'){if(gi.t>=0){window.__shots.seen=1;if(!window.__shots.a&&gi.t>=1.2){grab('a');window.__shots.a_t=gi.t}if(gi.t>=5.0&&gi.bow>=(window.__shots.b_bow||0)&&gi.bow>0.05){grab('b');window.__shots.b_t=gi.t;window.__shots.b_bow=gi.bow}if(gi.beam>=(window.__shots.c_beam||0)&&gi.beam>0.05){grab('c');window.__shots.c_t=gi.t;window.__shots.c_beam=gi.beam}}else if(window.__shots.seen){done=true}}}catch(e){}
if(!done)requestAnimationFrame(watch)}
requestAnimationFrame(watch);return 'watcher on'}"""


def answer_quiz(page):
    n = 0; seen = set(); t0 = time.time()
    while time.time() - t0 < 300:
        qs = G(page, "quizState()")
        if not qs["show"]: return n
        qtext = qs["q"]
        if qtext in seen: page.wait_for_timeout(300); continue
        item = None
        for key, grp in QUIZ.items():
            for it in grp["qs"]:
                if it["q"]["zh"] == qtext: item = it
        assert item, "quiz q not found: " + qtext
        right = item["opts"][item["a"]]["zh"]
        ok = page.evaluate("""(txt)=>{var bs=document.querySelectorAll('.qzOpt');for(var i=0;i<bs.length;i++){if(bs[i].textContent===txt&&!bs[i].disabled){bs[i].click();return true}}return false}""", right)
        assert ok, "right opt missing"
        seen.add(qtext); n += 1
        t1 = time.time()
        while time.time() - t1 < 30:
            qs2 = G(page, "quizState()")
            if not qs2["show"] or qs2["q"] != qtext: break
            page.wait_for_timeout(250)
    raise TimeoutError("quiz")

def drive_until(page, targets, timeout=600):
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = state(page)
        if st in targets:
            G(page, "setHold(false,0)"); return st
        if st == "drive": G(page, "setHold(true,0)")
        page.wait_for_timeout(100)
    raise TimeoutError("drive_until timeout state=" + str(state(page)))

def do_pick(page):
    for i in range(3):
        t0 = time.time()
        while time.time() - t0 < 180:
            r = page.evaluate("""(i)=>{var g=window.__GITA3D__;var a=g.arrowScreen(i);if(!a)return 'no';if(a.taken)return 'taken';if(a.behind)return 'behind';g.renderer.domElement.dispatchEvent(new PointerEvent('pointerdown',{clientX:a.x,clientY:a.y,bubbles:true,cancelable:true}));return 'clicked'}""", i)
            if r == "taken": break
            page.wait_for_timeout(400)
        plog("pick arrow", i, G(page, "interact()"))

def do_breath(page):
    for _ in range(6):
        if state(page) != "breath": break
        page.evaluate("()=>{var b=document.getElementById('breath');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))}")
        page.wait_for_timeout(500)

results = {}; shots = {}
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 220, "height": 476})
    page.on("pageerror", lambda e: (pageerrors.append(str(e)), plog("PAGEERROR", str(e)[:250])))
    page.goto(URL, timeout=180000, wait_until="domcontentloaded")
    t0 = time.time()
    while time.time() - t0 < 240:
        if page.evaluate("()=>!!window.__MODELS_OK__"): break
        page.wait_for_timeout(400)
    assert page.evaluate("()=>!!window.__MODELS_OK__"), "models not loaded"
    plog("models loaded")
    page.evaluate("()=>window.__GITA3D__.begin()")
    page.evaluate(WATCHER_JS); plog("guru watcher installed")
    t0 = time.time()
    while time.time() - t0 < 90:
        if state(page) == "dialogue": break
        if state(page) == "camera": page.evaluate("()=>document.getElementById('skipCam').click()")
        page.wait_for_timeout(250)
    assert state(page) == "dialogue"
    big = False; scan_done = False; tri_peak = 0; last_cur = None
    t_end = time.time() + 3000
    while time.time() < t_end:
        st = state(page)
        cur = (st, G(page, "getAct()"), G(page, "getLine()"))
        if cur != last_cur: plog("STATE", cur); last_cur = cur
        if st == "dialogue":
            if G(page, "getAct()") == 5 and not big:
                page.set_viewport_size({"width": 390, "height": 844}); big = True
                page.wait_for_timeout(2500); plog("viewport -> 390x844")
            if G(page, "getAct()") == 5 and G(page, "getLine()") == 2 and not scan_done:
                vi = G(page, "vishva()")
                plog("act6 line2 poll", vi)
                if vi.get("scan"):
                    page.wait_for_timeout(200)
                elif vi.get("scanDone"):
                    # 自动扫描已跑完但被慢轮询错过 → 用钩子重跑一遍取帧
                    page.evaluate("()=>window.__GITA3D__.scanNow()")
                    plog("scanNow re-run")
                    page.wait_for_timeout(300)
                else:
                    page.wait_for_timeout(600)
            else:
                page.evaluate("()=>document.getElementById('nextBtn').click()"); page.wait_for_timeout(350)
        elif st == "vishvascan":
            results["vishva_wall"] = G(page, "vishva()").get("wall")
            results["scan_seen"] = True
            page.screenshot(path=OUT + "/vishva-scan-start.png"); shots["start"] = 0
            t0 = time.time()
            while time.time() - t0 < 30:
                if state(page) != "vishvascan": break
                el = time.time() - t0
                if "mid" not in shots and el > 3.2:
                    page.screenshot(path=OUT + "/vishva-scan-mid.png"); shots["mid"] = el
                if "wide" not in shots and el > 6.8:
                    page.screenshot(path=OUT + "/vishva-scan-wide.png"); shots["wide"] = el
                page.wait_for_timeout(150)
            if "mid" not in shots:
                page.screenshot(path=OUT + "/vishva-scan-mid.png"); shots["mid"] = -1
            if "wide" not in shots:
                page.screenshot(path=OUT + "/vishva-scan-wide.png"); shots["wide"] = -1
            scan_done = True
            results["scan_back_state"] = state(page)
            tr = G(page, "tris()")
            if tr: tri_peak = max(tri_peak, tr)
            plog("scan done, wall=", results.get("vishva_wall"))
        elif st == "quiz":
            cnt = answer_quiz(page)
            results.setdefault("quiz_groups", []).append(cnt); plog("quiz done", cnt)
        elif st == "pick": do_pick(page)
        elif st == "breath": do_breath(page)
        elif st == "breakthrough": page.wait_for_timeout(300)
        elif st == "drive":
            nxt = drive_until(page, ["dialogue", "finale", "guru", "done"])
            tr = G(page, "tris()")
            if tr: tri_peak = max(tri_peak, tr)
        elif st == "arrive": page.wait_for_timeout(300)
        elif st == "finale": page.wait_for_timeout(400)
        elif st == "guru":
            results["guru_real_at_beat"] = G(page, "guru()").get("real")
            t0 = time.time()
            while time.time() - t0 < 420:
                if state(page) != "guru": break
                page.wait_for_timeout(400)
            sd = page.evaluate("()=>window.__shots||{}")
            import base64 as _b64
            for _k, _n in (("a", "guru-a-appear"), ("b", "guru-b-surrender"), ("c", "guru-c-recognize")):
                _v = sd.get(_k)
                if _v and _v.startswith("data:image"):
                    open(OUT + "/" + _n + ".png", "wb").write(_b64.b64decode(_v.split(",", 1)[1]))
                    shots[_k] = sd.get(_k + "_t")
            results["bow_amt"] = sd.get("b_bow"); results["beam_amt"] = sd.get("c_beam")
            results["shot_lens"] = {k: (len(v) if isinstance(v, str) else None) for k, v in sd.items() if k in ("a", "b", "c")}
            tr = G(page, "tris()")
            if tr: tri_peak = max(tri_peak, tr)
            plog("guru shots", shots, results.get("shot_lens"))
        elif st == "done": break
        else: page.wait_for_timeout(250)
    assert state(page) == "done", "final state=" + str(state(page))
    results["shots"] = shots; results["tri_peak"] = tri_peak
    results["save_at_end"] = save3(page)
    results["guru_info_end"] = G(page, "guru()")
    results["vishva_info_end"] = G(page, "vishva()")
    page.wait_for_timeout(500)
    page.screenshot(path=OUT + "/ending-page.png")
    results["end_text"] = page.inner_text("#ending")[:400]
    results["end_btns"] = {"lake": page.is_visible("#lakeBtn"), "stable": page.is_visible("#stableBtn")}
    G(page, "panel()"); page.wait_for_timeout(500)
    page.screenshot(path=OUT + "/bag-panel.png")
    results["panel_text"] = page.inner_text("#panelBody")[:250]
    page.evaluate("()=>document.getElementById('panelClose').click()")
    page.evaluate("()=>document.getElementById('lakeBtn').click()"); page.wait_for_timeout(600)
    assert G(page, "hsState()")["show"], "lake overlay"
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(350)
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(800)
    results["after_lake"] = save3(page)
    assert "lotus108" in results["after_lake"]["eq"], "lotus108"
    page.evaluate("()=>document.getElementById('stableBtn').click()"); page.wait_for_timeout(600)
    assert G(page, "hsState()")["show"], "stable overlay"
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(350)
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(800)
    results["after_stable"] = save3(page)
    assert "mount" in results["after_stable"]["eq"], "mount"
    G(page, "legend()"); page.wait_for_timeout(500)
    if G(page, "quizState()")["show"]:
        results["legend_quiz_n"] = answer_quiz(page)
    results["card_len"] = G(page, "card()")["len"]
    results["pageerrors"] = pageerrors
    browser.close()
print(json.dumps(results, ensure_ascii=False, indent=1))
assert not pageerrors, pageerrors
print("QA FAST DONE OK")
