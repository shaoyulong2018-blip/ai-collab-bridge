# -*- coding: utf-8 -*-
"""说话人镜头 + 阿周那站位 + 拖动/捏合偏移 QA（2026-11-25）。
Part A: 390x844 第一幕：站位断言、旁白全景帧、阿周那/克里希纳说话机位收敛、捏合、拖动、换句清零。
Part B: 小视口全程走通到终章，390x844 抽验臣服帧 + 终章阿周那位置（设计位）。"""
import time, json, math, os
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build"
OUT = ROOT + "/qa-speakercam-20261125"
os.makedirs(OUT, exist_ok=True)
URL = "http://127.0.0.1:8983/3d-real/index.html"
DATA = json.load(open("/tmp/gita2d-data.json", encoding="utf-8"))
QUIZ = DATA["QUIZ"]
R = {"checks": {}, "pageerrors": [], "notes": {}}
def ck(n, v): R["checks"][n] = bool(v); print(("PASS " if v else "FAIL ") + n, flush=True)
def shot(page, path):
    page.screenshot(path=path, timeout=180000)
def G(page, expr): return page.evaluate("()=>{var g=window.__GITA3D__;return g." + expr + "}")
def state(page): return G(page, "getState()")
def campos(page):
    return page.evaluate("()=>{var c=window.__GITA3D__.camera.position;return [c.x,c.y,c.z]}")
def dist(a, b): return math.sqrt(sum((a[i]-b[i])**2 for i in range(3)))
def wait_cam(page, target, tol, timeout=240):
    t0 = time.time()
    while time.time() - t0 < timeout:
        p = campos(page)
        if dist(p, target) < tol: return p
        page.wait_for_timeout(400)
    return campos(page)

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

def do_breath(page):
    for _ in range(6):
        if state(page) != "breath": break
        page.evaluate("()=>{var b=document.getElementById('breath');b.dispatchEvent(new PointerEvent('pointerdown',{bubbles:true,cancelable:true}))}")
        page.wait_for_timeout(500)

with sync_playwright() as pw:
    browser = pw.chromium.launch(args=["--use-gl=swiftshader", "--enable-unsafe-swiftshader", "--autoplay-policy=no-user-gesture-required"])
    # ---------- Part A ----------
    page = browser.new_page(viewport={"width": 390, "height": 844}, is_mobile=True, has_touch=True)
    page.on("pageerror", lambda e: R["pageerrors"].append("A:" + str(e)[:250]))
    page.goto(URL)
    page.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=180000)
    page.evaluate("()=>window.__GITA3D__.begin()")
    # 关配音防自动推进
    page.evaluate("()=>document.getElementById('soundBtn').click()")
    t0 = time.time()
    while time.time() - t0 < 120:
        if state(page) == "dialogue": break
        if state(page) == "camera": page.evaluate("()=>document.getElementById('skipCam').click()")
        page.wait_for_timeout(250)
    ck("A_dialogue_reached", state(page) == "dialogue")
    # 问题二核心断言：对话态阿周那在原锚点、无旋转
    ap = G(page, "arjPos()")
    R["notes"]["arjPos_dialogue"] = ap
    ck("A_arjuna_home", abs(ap["x"]-0.88) < 0.01 and abs(ap["z"]-0.42) < 0.01 and abs(ap["ry"]) < 0.01 and abs(ap["y"]-1.07) < 0.02)
    # 旁白全景机位收敛后拍站位帧
    p0 = wait_cam(page, [6.8, 3.9, 9.8], 0.6)
    R["notes"]["cam_line0"] = p0
    ck("A_cam_narrator_wide", dist(p0, [6.8, 3.9, 9.8]) < 0.6)
    shot(page, OUT + "/03-arjuna-on-chariot.png")
    # line1 阿周那说话
    page.evaluate("()=>document.getElementById('nextBtn').click()")
    page.wait_for_function("window.__GITA3D__.getLine()===1", timeout=30000)
    ck("A_line1_speaker_arjuna", "阿周那" in page.inner_text("#speaker"))
    p1 = wait_cam(page, [1.15, 3.05, 5.15], 0.35)
    R["notes"]["cam_line1"] = p1
    ck("A_cam_faces_arjuna", dist(p1, [1.15, 3.05, 5.15]) < 0.35)
    shot(page, OUT + "/02-arjuna-speaks.png")
    # line2 克里希纳说话
    page.evaluate("()=>document.getElementById('nextBtn').click()")
    page.wait_for_function("window.__GITA3D__.getLine()===2", timeout=30000)
    ck("A_line2_speaker_krishna", "克里希纳" in page.inner_text("#speaker"))
    p2 = wait_cam(page, [-0.15, 3.05, 4.35], 0.35)
    R["notes"]["cam_line2"] = p2
    ck("A_cam_faces_krishna", dist(p2, [-0.15, 3.05, 4.35]) < 0.35)
    shot(page, OUT + "/01-krishna-speaks.png")
    shot(page, OUT + "/05a-drag-before.png")
    # 捏合（CDP 双指）：dist 应变小、台词不推进
    try:
        cdp = page.context.new_cdp_session(page)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchStart", "touchPoints": [{"x": 180, "y": 420, "id": 1}, {"x": 212, "y": 420, "id": 2}]})
        for i in range(1, 6):
            cdp.send("Input.dispatchTouchEvent", {"type": "touchMove", "touchPoints": [{"x": 180-9*i, "y": 420, "id": 1}, {"x": 212+9*i, "y": 420, "id": 2}]})
            page.wait_for_timeout(60)
        cdp.send("Input.dispatchTouchEvent", {"type": "touchEnd", "touchPoints": []})
        page.wait_for_timeout(600)
        off = G(page, "camOff()")
        R["notes"]["camOff_after_pinch"] = off
        ck("A_pinch_zooms", off["dist"] < 0.8)
        ck("A_pinch_no_advance", G(page, "getLine()") == 2)
    except Exception as e:
        R["notes"]["pinch_error"] = str(e)[:200]
        ck("A_pinch_zooms", False)
    # 拖动（鼠标）：yaw 应明显变化、台词不推进、镜头明显离位
    page.mouse.move(200, 380)
    page.mouse.down()
    for i in range(1, 11):
        page.mouse.move(200 + 13*i, 380 + 4*i)
        page.wait_for_timeout(40)
    page.mouse.up()
    page.wait_for_timeout(800)
    off = G(page, "camOff()")
    R["notes"]["camOff_after_drag"] = off
    ck("A_drag_yaw", off["yaw"] < -0.35)
    ck("A_drag_no_advance", G(page, "getLine()") == 2)
    p3 = wait_cam(page, campos(page), 0.001, timeout=5)  # 当前位置快照
    # 等镜头向偏移目标收敛：与默认机位距离应 >1.2
    t0 = time.time(); moved = 0
    while time.time() - t0 < 120:
        moved = dist(campos(page), [-0.15, 3.05, 4.35])
        if moved > 1.6: break
        page.wait_for_timeout(400)
    R["notes"]["cam_after_drag_dist_from_default"] = moved
    ck("A_drag_moves_camera", moved > 1.2)
    shot(page, OUT + "/05b-drag-after.png")
    # 换句清零
    page.evaluate("()=>document.getElementById('nextBtn').click()")
    page.wait_for_function("window.__GITA3D__.getLine()===3", timeout=30000)
    off = G(page, "camOff()")
    R["notes"]["camOff_line3"] = off
    ck("A_offset_reset_next_line", off["yaw"] == 0 and off["pitch"] == 0 and off["dist"] == 1)
    page.close()

    # ---------- Part B：全程走通 + 终章抽验 ----------
    page = browser.new_page(viewport={"width": 220, "height": 476}, is_mobile=True, has_touch=True)
    page.on("pageerror", lambda e: R["pageerrors"].append("B:" + str(e)[:250]))
    page.goto(URL)
    page.wait_for_function("window.__GITA3D__ && __GITA3D__.loaded()", timeout=180000)
    page.evaluate("()=>window.__GITA3D__.begin()")
    page.evaluate("()=>document.getElementById('soundBtn').click()")
    t0 = time.time()
    while time.time() - t0 < 120:
        if state(page) == "dialogue": break
        if state(page) == "camera": page.evaluate("()=>document.getElementById('skipCam').click()")
        page.wait_for_timeout(250)
    arj_act7 = None; guru_shot = False; bow_amt = None; t_end = time.time() + 4200
    while time.time() < t_end:
        st = state(page)
        if st == "dialogue":
            if G(page, "getAct()") == 6:
                ap = G(page, "arjPos()")
                arj_act7 = ap
            page.evaluate("()=>document.getElementById('nextBtn').click()"); page.wait_for_timeout(300)
        elif st == "vishvascan":
            t0 = time.time()
            while time.time() - t0 < 60 and state(page) == "vishvascan":
                page.wait_for_timeout(300)
        elif st == "quiz": answer_quiz(page)
        elif st == "pick": do_pick(page)
        elif st == "breath": do_breath(page)
        elif st == "breakthrough": page.wait_for_timeout(300)
        elif st == "drive": drive_until(page, ["dialogue", "finale", "guru", "done"])
        elif st == "arrive": page.wait_for_timeout(300)
        elif st == "finale": page.wait_for_timeout(400)
        elif st == "guru":
            page.set_viewport_size({"width": 390, "height": 844})
            t0 = time.time()
            while time.time() - t0 < 900:
                gi = G(page, "guru()")
                if not guru_shot and gi.get("t", 0) >= 8.2:
                    shot(page, OUT + "/04-finale-frame.png")
                    guru_shot = True; bow_amt = gi.get("bow")
                    R["notes"]["arjPos_finale_bow"] = G(page, "arjPos()")
                if state(page) != "guru": break
                page.wait_for_timeout(200)
        elif st == "done": break
        else: page.wait_for_timeout(250)
    R["notes"]["arjPos_act7_dialogue"] = arj_act7
    if arj_act7: ck("B_arjuna_home_act7", abs(arj_act7["x"]-0.88) < 0.01 and abs(arj_act7["z"]-0.42) < 0.01)
    ck("B_finale_shot", guru_shot)
    R["notes"]["bow_amt"] = bow_amt
    ck("B_reached_done", state(page) == "done")
    page.close()
    browser.close()

R["pageerrors_ok"] = (len(R["pageerrors"]) == 0)
ck("pageerrors_zero", len(R["pageerrors"]) == 0)
open(OUT + "/test-report.json", "w").write(json.dumps(R, ensure_ascii=False, indent=1))
print(json.dumps(R, ensure_ascii=False, indent=1))
print("SPEAKERCAM QA DONE")
