# -*- coding: utf-8 -*-
"""阿周那 3D 收尾批 QA：全程七幕 + 答题(heart/action/mind) + 掉落/背包 + 隐藏站(lake/stable) + 传说挑战 + 上师真模型 + 通关卡。
本地静态服务 www/ 端口 8980，Playwright 390x844。"""
import time, json, sys
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build"
OUT = ROOT + "/qa-3d-real-guru"
URL = "http://127.0.0.1:8980/3d-real/index.html"
DATA = json.load(open("/tmp/gita2d-data.json", encoding="utf-8"))
QUIZ = DATA["QUIZ"]

def G(page, expr):
    return page.evaluate("()=>{var g=window.__GITA3D__;return g." + expr + "}")
def state(page): return G(page, "getState()")
def save3(page): return G(page, "save3()")

pageerrors = []
def wait_state(page, want, timeout=60):
    t0 = time.time()
    while time.time() - t0 < timeout:
        if state(page) == want: return True
        page.wait_for_timeout(150)
    return False

def answer_quiz(page, shot=None):
    """state==quiz 时答完当前整组题（按题面文本匹配 2D 题库的正确答案）；等题面变化防竞态"""
    n = 0
    seen = set()
    t0 = time.time()
    while time.time() - t0 < 300:
        qs = G(page, "quizState()")
        if not qs["show"]:
            return n
        qtext = qs["q"]
        if qtext in seen:
            page.wait_for_timeout(400)
            continue
        item = None
        for key, grp in QUIZ.items():
            for it in grp["qs"]:
                if it["q"]["zh"] == qtext: item = it
        assert item, "quiz question not found in 2D bank: " + qtext
        right = item["opts"][item["a"]]["zh"]
        if shot and n == 0:
            page.screenshot(path=shot)
        def click_opt(txt):
            return page.evaluate("""(txt)=>{var bs=document.querySelectorAll('.qzOpt');for(var i=0;i<bs.length;i++){if(bs[i].textContent===txt&&!bs[i].disabled){bs[i].click();return true}}return false}""", txt)
        if n == 0:
            wrong = page.evaluate("""(txt)=>{var bs=document.querySelectorAll('.qzOpt');for(var i=0;i<bs.length;i++){if(bs[i].textContent!==txt){bs[i].click();return bs[i].textContent}}return null}""", right)
            assert wrong, "no wrong option to test"
            page.wait_for_timeout(400)
            assert G(page, "quizState()")["show"], "quiz closed after wrong answer!"
        ok = click_opt(right)
        if not ok:
            opts = page.evaluate("()=>Array.from(document.querySelectorAll('.qzOpt')).map(b=>b.textContent+'|'+b.disabled)")
            raise AssertionError("right option not rendered: want=%r opts=%r q=%r" % (right, opts, qtext))
        seen.add(qtext)
        n += 1
        # 等题面变化或 overlay 关闭
        t1 = time.time()
        while time.time() - t1 < 30:
            qs2 = G(page, "quizState()")
            if not qs2["show"] or qs2["q"] != qtext:
                break
            page.wait_for_timeout(300)
    raise TimeoutError("quiz not finished")

def drive_until(page, targets, timeout=800):
    t0 = time.time()
    while time.time() - t0 < timeout:
        st = state(page)
        if st in targets:
            G(page, "setHold(false,0)")
            return st
        if st == "drive":
            G(page, "setHold(true,0)")
        page.wait_for_timeout(120)
    raise TimeoutError("drive_until timeout state=" + str(state(page)))

def do_pick(page):
    for i in range(3):
        t0 = time.time()
        while time.time() - t0 < 60:
            a = G(page, "arrowScreen(%d)" % i)
            if a and not a["taken"] and not a["behind"]:
                page.mouse.click(a["x"], a["y"])
                break
            page.wait_for_timeout(200)
        page.wait_for_timeout(400)

def do_breath(page):
    for _ in range(4):
        if state(page) != "breath": break
        page.mouse.click(195, 422)
        page.wait_for_timeout(650)

results = {}
with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader"])
    page = browser.new_page(viewport={"width": 390, "height": 844})
    page.on("pageerror", lambda e: pageerrors.append(str(e)))
    page.goto(URL)
    # 等模型加载完成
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
    panel_shot_done = False
    guru_shot_done = False
    tri_peak = 0
    t_end = time.time() + 2400
    while time.time() < t_end:
        st = state(page)
        if st == "dialogue":
            page.evaluate("()=>document.getElementById('nextBtn').click()")
            page.wait_for_timeout(450)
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
            gi = G(page, "guru()")
            results["guru_real_at_beat"] = gi.get("real")
            results["guru_glow"] = gi.get("glow")
            if not guru_shot_done:
                page.screenshot(path=OUT + "/guru-real-frame.png")
                guru_shot_done = True
                tr = G(page, "tris()")
                if tr: tri_peak = max(tri_peak, tr)
            page.wait_for_timeout(300)
        elif st == "done":
            break
        else:
            page.wait_for_timeout(300)
    assert state(page) == "done", "final state=" + str(state(page))
    results["tri_peak"] = tri_peak
    results["save_at_end"] = save3(page)
    results["guru_info"] = G(page, "guru()")

    # 结束页：隐藏站按钮可见性
    lake_vis = page.is_visible("#lakeBtn"); stable_vis = page.is_visible("#stableBtn")
    results["end_btns"] = {"lake": lake_vis, "stable": stable_vis}
    # 背包面板（全通后）
    G(page, "panel()")
    page.wait_for_timeout(600)
    page.screenshot(path=OUT + "/bag-panel.png")
    results["panel_text"] = page.inner_text("#panelBody")[:400]
    page.evaluate("()=>document.getElementById('panelClose').click()")
    # 隐藏站 lake
    page.evaluate("()=>document.getElementById('lakeBtn').click()")
    page.wait_for_timeout(700)
    assert G(page, "hsState()")["show"], "lake overlay not shown"
    page.screenshot(path=OUT + "/hidden-lake.png")
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(400)
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(900)
    results["after_lake"] = save3(page)
    assert "lotus108" in results["after_lake"]["eq"], "lotus108 not granted"
    # 隐藏站 stable
    page.evaluate("()=>document.getElementById('stableBtn').click()")
    page.wait_for_timeout(700)
    assert G(page, "hsState()")["show"], "stable overlay not shown"
    page.screenshot(path=OUT + "/hidden-stable.png")
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(400)
    page.evaluate("()=>document.getElementById('hsNext').click()"); page.wait_for_timeout(900)
    results["after_stable"] = save3(page)
    assert "mount" in results["after_stable"]["eq"], "mount not granted"
    # 传说挑战（答 3 题）
    G(page, "legend()")
    page.wait_for_timeout(600)
    if G(page, "quizState()")["show"]:
        results["legend_quiz_n"] = answer_quiz(page)
    # 通关卡
    card = G(page, "card()")
    results["card_len"] = card["len"]
    page.evaluate("()=>document.getElementById('cardBtn').click()")
    page.wait_for_timeout(600)
    page.screenshot(path=OUT + "/pass-card.png")
    results["pageerrors"] = pageerrors
    browser.close()

print(json.dumps(results, ensure_ascii=False, indent=1))
assert not pageerrors, pageerrors
print("QA DONE OK")
