# -*- coding: utf-8 -*-
"""阿周那 3D 第六七幕批 QA：第一幕走通七幕——33 句与 2D DLG 逐字比对、7 次打通、lit=7、
6 段幕间驾驶＋终章长驾驶、第六幕宇宙相、第七站顶轮打通冻结帧、通关卡生成与下载。
本地静态服务 www/ 端口 8979，Playwright 390x844。"""
import re, sys, time, json
from playwright.sync_api import sync_playwright

ROOT = "/home/hatch/workspace/gita-game-build"
OUT = ROOT + "/qa-3d-real-act67"
URL = "http://127.0.0.1:8979/3d-real/index.html"

# ---- 期望台词：从 2D 原版 DLG 逐字提取（act1=start+armies 合并） ----
src2d = open(ROOT + "/www/index.html", encoding="utf-8").read()
def dlg(key):
    m = re.search(key + r':\[(.*?)\}\]', src2d, re.S)
    seg = m.group(1)
    lines = []
    for lm in re.finditer(r'zh:"((?:[^"\\]|\\.)*)",en:"((?:[^"\\]|\\.)*)"', seg):
        lines.append({"zh": lm.group(1), "en": lm.group(2)})
    return lines
ACT_KEYS = [["armies"], ["bowdown"], ["heart"], ["action"], ["mind"], ["vishva"], ["final"]]
EXPECTED = []
for keys in ACT_KEYS:
    act = []
    for k in keys: act += dlg(k)
    EXPECTED.append(act)
assert [len(a) for a in EXPECTED] == [6, 6, 8, 3, 3, 4, 3], [len(a) for a in EXPECTED]

errors = []
def G(page, expr):
    return page.evaluate("()=>{var g=window.__GITA3D__;return g." + expr + "}")
def state(page): return G(page, "getState()")
def wait_state(page, want, timeout=30):
    t0 = time.time()
    while time.time() - t0 < timeout:
        if state(page) == want: return True
        page.wait_for_timeout(150)
    return False

drive_segments = 0
army_shot = {"done": False}
tri_samples = []
def drive_until(page, targets, timeout=700):
    """按住驾驶直到进入 targets 之一；统计进入 drive 的次数"""
    global drive_segments
    t0 = time.time(); was_drive = False
    while time.time() - t0 < timeout:
        st = state(page)
        if st in targets:
            G(page, "setHold(false,0)")
            return st
        if st == "drive":
            if not was_drive: drive_segments += 1
            was_drive = True
            G(page, "setHold(true,0)")
            if drive_segments == 3 and not army_shot["done"]:
                z = G(page, "drive().z")
                if z < -31:
                    page.screenshot(path=OUT + "/army-frame.png")
                    tri_samples.append(page.evaluate("()=>window.__GITA3D__.renderer.info.render.triangles"))
                    army_shot["done"] = True
                    print("army frame at z:", z)
        page.wait_for_timeout(120)
    raise TimeoutError("drive_until timeout, state=" + str(state(page)))

guru_info = {}
def final_leg(page):
    """终章长驾驶：drive -> arrive -> guru 节拍（抓拍+glow 断言） -> done"""
    global drive_segments
    t0 = time.time(); was_drive = False; guru_seen = False
    while time.time() - t0 < 700:
        st = state(page)
        if st == "done":
            G(page, "setHold(false,0)")
            return "done"
        if st == "drive":
            if not was_drive: drive_segments += 1
            was_drive = True
            G(page, "setHold(true,0)")
        if st == "guru" and not guru_seen:
            guru_seen = True
            page.screenshot(path=OUT + "/guru-beat.png")
            print("guru beat started, anchor:", G(page, "guru()"))
            g = G(page, "guru()")
            print("guru glow mid-beat:", g)
            guru_info.update(g)
            tri_samples.append(page.evaluate("()=>window.__GITA3D__.renderer.info.render.triangles"))
        page.wait_for_timeout(120)
    raise TimeoutError("final_leg timeout, state=" + str(state(page)))

def main():
    with sync_playwright() as pw:
        b = pw.chromium.launch(args=["--autoplay-policy=no-user-gesture-required"])
        page = b.new_page(viewport={"width": 390, "height": 844})
        perrs = []
        page.on("pageerror", lambda e: perrs.append(str(e)))
        page.goto(URL)
        page.wait_for_function("()=>!!window.__GITA3D__", timeout=60000)
        page.wait_for_function("()=>window.__GITA3D__.loaded()", timeout=240000)
        acts = G(page, "acts()")
        print("ACTS:", acts); assert acts == [6, 6, 8, 3, 3, 4, 3], acts
        page.evaluate("()=>window.__GITA3D__.begin()")
        assert wait_state(page, "dialogue", 60) or page.evaluate("()=>document.getElementById('skipCam').click()") is None or wait_state(page, "dialogue", 60)
        zmarks = []
        max_tri = 0
        for ai, act_lines in enumerate(EXPECTED):
            assert G(page, "getAct()") == ai, (ai, G(page, "getAct()"))
            zmarks.append(round(G(page, "drive().z"), 1))
            print(f"act{ai+1} amb:", G(page, "amb()"))
            if ai == 0:
                page.wait_for_timeout(600); page.screenshot(path=OUT + "/act1-frame.png")
            if ai == 6:
                page.wait_for_timeout(600); page.screenshot(path=OUT + "/act7-frame.png")
            for li, exp in enumerate(act_lines):
                assert state(page) == "dialogue", (ai, li, state(page))
                txt = page.text_content("#lineText")
                assert txt == exp["zh"], f"act{ai+1} line{li+1} 台词不符:\n got={txt!r}\n exp={exp['zh']!r}"
                if ai == 5 and li == 2:
                    t0v = time.time()
                    v = G(page, "vishva()")
                    while v["amt"] < 0.75 and time.time() - t0v < 240:
                        page.wait_for_timeout(800); v = G(page, "vishva()")
                    print("vishva@line3:", v)
                    assert v["tgt"] == 1 and v["amt"] > 0.5 and v["vis"], v
                    tri = page.evaluate("()=>window.__GITA3D__.renderer.info.render.triangles")
                    max_tri = max(max_tri, tri)
                    print("triangles@vishva:", tri)
                    page.screenshot(path=OUT + "/act6-vishva.png")
                if ai == 6 and li == 2:
                    pass  # 最后一句，next 触发顶轮打通，下方冻结帧处理
                if ai == 6 and li == len(act_lines) - 1:
                    crown = page.evaluate("""async () => { const G=window.__GITA3D__; const before=G.interact().lit; document.getElementById('nextBtn').click(); const fl=document.getElementById('chakraFlash'); let anim=null; for(let i=0;i<60;i++){ const a=fl.getAnimations(); if(a&&a.length){ anim=a[0]; break } await new Promise(r=>setTimeout(r,100)); } let op=0; if(anim){ anim.pause(); anim.currentTime=380; op=parseFloat(getComputedStyle(fl).opacity); } const d=document.querySelectorAll('.ckDot')[6]; return {before, op, hasAnim:!!anim, grand:document.getElementById('chakraBeam').classList.contains('grand'), run:fl.classList.contains('run'), dotT:d?getComputedStyle(d).transform:null, state:G.getState()}; }""")
                    print("crown:", crown)
                    page.screenshot(path=OUT + "/act7-crown-flash.png")
                    page.evaluate("()=>{const a=document.getElementById('chakraFlash').getAnimations(); if(a&&a[0])a[0].play()}")
                    assert crown["before"] == 6, crown
                    assert crown["hasAnim"] and crown["op"] > 0.15, crown
                    assert crown["grand"], crown
                    assert crown["run"], crown
                else:
                    page.evaluate("()=>document.getElementById('nextBtn').click()")
                if ai == 3 and li == len(act_lines) - 1:
                    assert wait_state(page, "pick", 60), state(page)
                    page.wait_for_timeout(800)
                    for a in range(3):
                        for attempt in range(4):
                            pos = G(page, f"arrowScreen({a})")
                            before = G(page, "interact().picked")
                            page.mouse.click(pos["x"], pos["y"])
                            page.wait_for_timeout(500)
                            if G(page, "interact().picked") > before: break
                        assert G(page, "interact().picked") == a + 1
                    # endPick 直接 completeStation（breakthrough -> drive），无需再点按钮
                if ai == 4 and li == 1:
                    assert wait_state(page, "breath", 60), state(page)
                    box = page.locator("#breathRing").bounding_box()
                    cx, cy = box["x"] + box["width"] / 2, box["y"] + box["height"] / 2
                    for n in range(10):
                        if state(page) != "breath": break
                        page.mouse.click(cx, cy); page.wait_for_timeout(900)
                    assert wait_state(page, "dialogue", 30), state(page)
                if ai == 6 and li == len(act_lines) - 1:
                    t0l = time.time(); lit = 0
                    while time.time() - t0l < 60:
                        lit = G(page, "interact().lit")
                        if lit == 7: break
                        page.wait_for_timeout(400)
                    print("lit after act7:", lit); assert lit == 7, lit
            # 本幕结束：进入驾驶（inter 或 final），驾驶到下一幕对话或结束
            if ai == 6:
                st = final_leg(page)
            else:
                st = drive_until(page, ("dialogue", "done"), timeout=700)
            tri = page.evaluate("()=>window.__GITA3D__.renderer.info.render.triangles")
            max_tri = max(max_tri, tri)
            print(f"act{ai+1} done -> {st}, drives so far={drive_segments}, z={G(page,'drive().z'):.1f}")
            if st == "done": break
        assert state(page) == "done", state(page)
        fin_z = G(page, "drive().z")
        print("final rig z:", fin_z, "drive segments:", drive_segments, "station z marks:", zmarks)
        assert drive_segments == 7, drive_segments  # 6 段幕间 + 1 段终章
        assert -106 < fin_z <= -93, fin_z
        assert guru_info.get("glow", 0) > 0.5, guru_info
        assert guru_info.get("anchorZ") == -110, guru_info
        assert all(zmarks[i] > zmarks[i + 1] for i in range(len(zmarks) - 1)), zmarks  # 逐站推进
        assert page.locator("#ending").evaluate("e=>e.classList.contains('show')")
        eb = page.text_content("#ending .eyebrow")
        print("end eyebrow:", eb); assert "七轮全通" in eb
        assert G(page, "interact().lit") == 7
        page.screenshot(path=OUT + "/ending.png")
        # 通关卡：生成 + 预览 + 下载保存
        clen = G(page, "card()")
        print("card dataURL len:", clen); assert clen > 20000, clen
        page.evaluate("()=>document.getElementById('cardBtn').click()")
        page.wait_for_selector("#cardOv.show", timeout=5000)
        page.wait_for_timeout(400)
        page.screenshot(path=OUT + "/pass-card.png")
        with page.expect_download(timeout=15000) as dl:
            page.evaluate("()=>document.getElementById('cardSave').click()")
        d = dl.value
        d.save_as(OUT + "/pass-card-download.png")
        print("card downloaded:", d.suggested_filename)
        print("pageerrors:", perrs)
        assert not perrs, perrs
        max_tri = max([max_tri] + tri_samples)
        assert max_tri < 800000, max_tri
        print("MAX triangles:", max_tri, "samples:", tri_samples)
        print("QA PASS")
        b.close()

if __name__ == "__main__":
    main()
