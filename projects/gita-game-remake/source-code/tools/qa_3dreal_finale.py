# -*- coding: utf-8 -*-
"""终章三段动画 + 第六幕宇宙相升级 QA：全程七幕走通（回归）+ 扫描两帧 + 终章三帧 + 隐藏站/传说/通关卡。
本地静态服务 www/ 端口 8980，Playwright 390x844。"""
import time, json
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build"
OUT = ROOT + "/qa-3d-real-guru/finale-seq"
URL = "http://127.0.0.1:8980/3d-real/index.html"
DATA = json.load(open("/tmp/gita2d-data.json", encoding="utf-8"))
QUIZ = DATA["QUIZ"]

def G(page, expr):
    return page.evaluate("()=>{var g=window.__GITA3D__;return g." + expr + "}")
def state(page): return G(page, "getState()")
def save3(page): return G(page, "save3()")

pageerrors = []
PROG = ROOT + "/qa-3d-real-guru/finale-seq/progress.log"
def plog(*a):
    try:
        with open(PROG, "a", encoding="utf-8") as f:
            f.write("[%7.1f] %s\n" % (time.time() - T_START, " ".join(str(x) for x in a)))
    except Exception:
        pass
T_START = time.time()
def wait_state(page, want, timeout=60):
    t0 = time.time()
    while time.time() - t0 < timeout:
        if state(page) == want: return True
        page.wait_for_timeout(150)
    return False

def answer_quiz(page, shot=None):
    n = 0; seen = set(); t0 = time.time()
    while time.time() - t0 < 300:
        qs = G(page, "quizState()")
        if not qs["show"]: return n
        qtext = qs["q"]
        if qtext in seen:
            page.wait_for_timeout(400); continue
        item = None
        for key, grp in QUIZ.items():
            for it in grp["qs"]:
                if it["q"]["zh"] == qtext: item = it
        assert item, "quiz question not found: " + qtext
        right = item["opts"][item["a"]]["zh"]
        if shot and n == 0: page.screenshot(path=shot)
        def click_opt(txt):
            return page.evaluate("""(txt)=>{var bs=document.querySelectorAll('.qzOpt');for(var i=0;i<bs.length;i++){if(bs[i].textContent===txt&&!bs[i].disabled){bs[i].click();return true}}return false}""", txt)
        if n == 0:
            wrong = page.evaluate("""(txt)=>{var bs=document.querySelectorAll('.qzOpt');for(var i=0;i<bs.length;i++){if(bs[i].textContent!==txt){bs[i].click();return bs[i].textContent}}return null}""", right)
            assert wrong, "no wrong option"
            page.wait_for_timeout(400)
            assert G(page, "quizState()")["show"], "quiz closed after wrong answer!"
        ok = click_opt(right)
        assert ok, "right option not rendered"
        seen.add(qtext); n += 1
        t1 = time.time()
        while time.time() - t1 < 30:
            qs2 = G(page, "quizState()")
            if not qs2["show"] or qs2["q"] != qtext: break
            page.wait_for_timeout(300)
    raise TimeoutError("quiz not finished")

def drive_until(page, targets, timeout=420):
    t0 = time.time(); lastlog = 0
    while time.time() - t0 < timeout:
        st = state(page)
        if st in targets:
            G(page, "setHold(false,0)"); return st
        if st == "drive": G(page, "setHold(true,0)")
        if time.time() - lastlog > 15:
            lastlog = time.time()
            try: plog("drive_until", st, G(page, "drive()"))
            except Exception: pass
        page.wait_for_timeout(120)
    raise TimeoutError("drive_until timeout state=" + str(state(page)))

def do_pick(page):
    # 低帧环境下「测坐标→鼠标点击」之间镜头会移动导致射线脱靶；改为页面内原子派发 pointerdown（仍走游戏自己的 raycast 判定）
    for i in range(3):
        t0 = time.time()
        while time.time() - t0 < 180:
            r = page.evaluate("""(i)=>{var g=window.__GITA3D__;var a=g.arrowScreen(i);if(!a)return 'no';if(a.taken)return 'taken';if(a.behind)return 'behind';var cvs=g.renderer.domElement;cvs.dispatchEvent(new PointerEvent('pointerdown',{clientX:a.x,clientY:a.y,bubbles:true,cancelable:true}));return 'clicked'}""", i)
            if r == "taken":
                break
            page.wait_for_timeout(500)
        plog("pick arrow", i, "done, interact=", G(page, "interact()"))

def do_breath(page):
    for _ in range(4):
        if state(page) != "breath": break
        page.mouse.click(195, 422); page.wait_for_timeout(650)

results = {}
shots = {}
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.on("pageerror", lambda e: (pageerrors.append(str(e)), plog("PAGEERROR", str(e)[:300])))
    page.goto(URL)
    t0 = time.time()
    while time.time() - t0 < 240:
        if page.evaluate("()=>!!window.__MODELS_OK__"): break
        page.wait_for_timeout(500)
    assert page.evaluate("()=>!!window.__MODELS_OK__"), "models not loaded"
    page.evaluate("()=>window.__GITA3D__.begin()")
    if not wait_state(page, "dialogue", 30):
        page.evaluate("()=>document.getElementById('skipCam').click()")
        assert wait_state(page, "dialogue", 60)

    quiz_shot_done = False
    tri_peak = 0
    scan_done = False
    t_end = time.time() + 4200
    last_cur = None
    while time.time() < t_end:
        st = state(page)
        cur = (st, G(page, "getAct()"), G(page, "getLine()"))
        if cur != last_cur:
            plog("STATE", cur); last_cur = cur
        if st == "dialogue":
            # 第六幕第 3 句（lineIdx 2）：不点下一句，等扫描自动触发
            if G(page, "getAct()") == 5 and G(page, "getLine()") == 2 and not scan_done:
                if wait_state(page, "vishvascan", 20):
                    continue
                results["scan_trigger"] = "TIMEOUT"
                page.evaluate("()=>document.getElementById('nextBtn').click()")
                page.wait_for_timeout(450)
            else:
                page.evaluate("()=>document.getElementById('nextBtn').click()")
                page.wait_for_timeout(450)
        elif st == "vishvascan":
            vi = G(page, "vishva()")
            results["vishva_wall"] = vi.get("wall")
            results["scan_seen"] = True
            t0 = time.time()
            while time.time() - t0 < 30:
                if state(page) != "vishvascan": break
                el = time.time() - t0
                # SwiftShader 慢：按墙钟近似扫描进度取两帧
                if "mid" not in shots and el > 3.4:
                    page.screenshot(path=OUT + "/vishva-scan-mid.png"); shots["mid"] = el
                if "wide" not in shots and el > 7.2:
                    page.screenshot(path=OUT + "/vishva-scan-wide.png"); shots["wide"] = el
                page.wait_for_timeout(200)
            scan_done = True
            results["scan_back_state"] = state(page)
            tr = G(page, "tris()")
            if tr: tri_peak = max(tri_peak, tr)
        elif st == "quiz":
            shot = None if quiz_shot_done else OUT + "/quiz-frame.png"
            cnt = answer_quiz(page, shot=shot)
            quiz_shot_done = True
            results.setdefault("quiz_groups", []).append(cnt)
        elif st == "pick":
            do_pick(page)
        elif st == "breath":
            do_breath(page)
        elif st == "breakthrough":
            page.wait_for_timeout(400)
        elif st == "drive":
            nxt = drive_until(page, ["dialogue", "finale", "guru", "done"])
            tr = G(page, "tris()")
            if tr: tri_peak = max(tri_peak, tr)
        elif st == "arrive":
            page.wait_for_timeout(400)
        elif st == "finale":
            page.wait_for_timeout(500)
        elif st == "guru":
            # 终章三段：按相位取帧
            t0 = time.time()
            while time.time() - t0 < 60:
                gi = G(page, "guru()")
                results["guru_real_at_beat"] = gi.get("real")
                gt = gi.get("t", 0)
                if "appear" not in shots and gt >= 2.0:
                    page.screenshot(path=OUT + "/guru-a-appear.png"); shots["appear"] = gt
                if "bow" not in shots and gt >= 8.4:
                    page.screenshot(path=OUT + "/guru-b-surrender.png"); shots["bow"] = gt
                    results["bow_amt"] = gi.get("bow")
                if "beam" not in shots and gt >= 11.9:
                    page.screenshot(path=OUT + "/guru-c-recognize.png"); shots["beam"] = gt
                    results["beam_amt"] = gi.get("beam")
                if state(page) != "guru": break
                page.wait_for_timeout(200)
            tr = G(page, "tris()")
            if tr: tri_peak = max(tri_peak, tr)
        elif st == "done":
            break
        else:
            page.wait_for_timeout(300)
    assert state(page) == "done", "final state=" + str(state(page))
    results["shots"] = shots
    results["tri_peak"] = tri_peak
    results["save_at_end"] = save3(page)
    results["guru_info_end"] = G(page, "guru()")
    results["vishva_info_end"] = G(page, "vishva()")
    page.wait_for_timeout(600)
    page.screenshot(path=OUT + "/ending-page.png")
    results["end_text"] = page.inner_text("#ending")[:500]

    lake_vis = page.is_visible("#lakeBtn"); stable_vis = page.is_visible("#stableBtn")
    results["end_btns"] = {"lake": lake_vis, "stable": stable_vis}
    G(page, "panel()")
    page.wait_for_timeout(600)
    page.screenshot(path=OUT + "/bag-panel.png")
    results["panel_text"] = page.inner_text("#panelBody")[:300]
    page.evaluate("()=>document.getElementById('panelClose').click()")
    page.evaluate("()=>document.getElementById('lakeBtn').click()")
    page.wait_for_timeout(700)
    assert G(page, "hsState()")["show"], "lake overlay not shown"
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(400)
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(900)
    results["after_lake"] = save3(page)
    assert "lotus108" in results["after_lake"]["eq"], "lotus108 not granted"
    page.evaluate("()=>document.getElementById('stableBtn').click()")
    page.wait_for_timeout(700)
    assert G(page, "hsState()")["show"], "stable overlay not shown"
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(400)
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(900)
    results["after_stable"] = save3(page)
    assert "mount" in results["after_stable"]["eq"], "mount not granted"
    G(page, "legend()")
    page.wait_for_timeout(600)
    if G(page, "quizState()")["show"]:
        results["legend_quiz_n"] = answer_quiz(page)
    card = G(page, "card()")
    results["card_len"] = card["len"]
    results["pageerrors"] = pageerrors
    browser.close()

print(json.dumps(results, ensure_ascii=False, indent=1))
assert not pageerrors, pageerrors
print("QA DONE OK")
