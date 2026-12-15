# -*- coding: utf-8 -*-
"""Build www/3d-real/index.html from www/3d/index.html (v2) via anchored replacements."""
import sys

SRC = "/home/hatch/workspace/gita-game-build/www/3d/index.html"
DST = "/home/hatch/workspace/gita-game-build/www/3d-real/index.html"
html = open(SRC, encoding="utf-8").read()
orig_len = len(html)

def rep(old, new, count=1):
    global html
    n = html.count(old)
    assert n == count, f"anchor count {n} != {count}: {old[:80]!r}"
    html = html.replace(old, new)

def span(start_anchor, end_anchor, new):
    global html
    i = html.find(start_anchor)
    assert i >= 0, f"span start missing: {start_anchor[:60]!r}"
    j = html.find(end_anchor, i)
    assert j >= 0, f"span end missing: {end_anchor[:60]!r}"
    j += len(end_anchor)
    html = html[:i] + new + html[j:]

# ---------- 1. head: title / og ----------
rep("<title>薄伽梵歌 · 阿周那的战场｜第一幕 3D 样版</title>",
    "<title>薄伽梵歌 · 阿周那的战场｜第一幕 真 3D 版</title>")
rep('<meta property="og:title" content="薄伽梵歌 · 阿周那的战场｜第一幕 3D 样版">',
    '<meta property="og:title" content="薄伽梵歌 · 阿周那的战场｜第一幕 真 3D 版">')
rep('<meta property="og:description" content="雾起战场，心随歌醒——第一幕 3D 样版。">',
    '<meta property="og:description" content="雾起战场，心随歌醒——第一幕真 3D 版：阿周那、克里希纳与战马换成 AI 生成的真 3D 模型。">')
rep('<meta property="og:url" content="https://flowersong.co/show/gita-game/3d/">',
    '<meta property="og:url" content="https://flowersong.co/show/gita-game/3d-real/">')
rep('<meta name="twitter:title" content="薄伽梵歌 · 阿周那的战场｜第一幕 3D 样版">',
    '<meta name="twitter:title" content="薄伽梵歌 · 阿周那的战场｜第一幕 真 3D 版">')
rep('<meta name="twitter:description" content="雾起战场，心随歌醒——陪阿周那走出第一层迷雾。">',
    '<meta name="twitter:description" content="雾起战场，心随歌醒——真 3D 版：陪阿周那走出第一层迷雾。">')
# importmap before </head>
rep("</style>\n</head>",
    """#loader{position:fixed;inset:0;z-index:35;display:flex;align-items:center;justify-content:center;background:rgba(4,5,8,.8);backdrop-filter:blur(6px);transition:opacity .6s,visibility .6s}
#loader.hide{opacity:0;visibility:hidden;pointer-events:none}
.loadBox{text-align:center;padding:20px}
.loadTitle{color:var(--gold);font-size:13px;letter-spacing:4px;font-weight:700}
.loadPct{font-size:44px;margin:14px 0 10px;color:var(--gold2);font-weight:700}
.loadTrack{width:min(260px,70vw);height:4px;margin:0 auto;border-radius:99px;background:rgba(255,255,255,.14);overflow:hidden}
#loadBar{height:100%;width:0;background:linear-gradient(90deg,#c99637,#f3d27c);transition:width .25s}
.loadHint{margin-top:14px;color:#9f9582;font-size:11px;line-height:1.7}
.bigbtn[disabled]{opacity:.45;box-shadow:none}
</style>
<script type="importmap">{"imports":{"three":"./three.module.min.js","three/addons/":"./addons/"}}</script>
</head>""")

# ---------- 2. i18n text swaps ----------
rep('sample:"第一幕 · 3D 样版"', 'sample:"第一幕 · 真 3D 版"')
rep('note:"本样版复用原版台词、配音与史诗配乐；只呈现第一幕。"',
    'note:"本版人物与战马是 AI 生成的真 3D 模型；台词、配音与配乐与原版一致，只呈现第一幕。"')
rep('endEyebrow:"第一幕样版完成"', 'endEyebrow:"第一幕真 3D 版完成"')
rep('endText:"第一段对话已经走完。这里是 3D 迁移样版，后续站点待迁移；完整的故事仍在 2D 原版里继续。"',
    'endText:"第一段对话已经走完。这里是真 3D 样版，后续站点待迁移；完整的故事仍在 2D 原版里继续。"')
rep('endNote:"第一幕样版 · 后续站点待迁移"', 'endNote:"第一幕真 3D 样版 · 后续站点待迁移"')
rep('loadFail:"3D 场景没能打开。请检查网络后刷新；2D 原版仍可正常游玩。"',
    'loadFail:"3D 场景没能打开。请检查网络后刷新；2D 原版仍可正常游玩。",loading:"真 3D 模型加载中",loadHint:"阿周那、克里希纳与战马为高精度模型（约 12 MB），请稍候"')
rep('sample:"ACT I · 3D SAMPLE"', 'sample:"ACT I · REAL 3D"')
rep('note:"This sample reuses the original dialogue, voices and epic score. Act I only."',
    'note:"Arjuna, Krishna and the horses are AI-generated real 3D models in this version; dialogue, voices and score match the original. Act I only."')
rep('endEyebrow:"ACT I SAMPLE COMPLETE"', 'endEyebrow:"ACT I · REAL 3D COMPLETE"')
rep('endNote:"Act I sample · Later stations to be migrated"',
    'endNote:"Act I real-3D sample · Later stations to be migrated"')
rep('loadFail:"The 3D scene could not load. Check the connection and refresh; the 2D original still works."',
    'loadFail:"The 3D scene could not load. Check the connection and refresh; the 2D original still works.",loading:"LOADING REAL 3D MODELS",loadHint:"Arjuna, Krishna and the horses are high-detail models (about 12 MB). One moment…"')

# ---------- 3. start button disabled + loader overlay ----------
rep('<button class="bigbtn" id="startBtn" data-i18n="start">开始</button>',
    '<button class="bigbtn" id="startBtn" data-i18n="start" disabled>开始</button>')
rep('<div id="toast"></div><div id="fatal"></div>',
    """<div id="loader"><div class="loadBox"><div class="loadTitle" data-i18n="loading">真 3D 模型加载中</div><div class="loadPct" id="loadPct">0%</div><div class="loadTrack"><div id="loadBar"></div></div><div class="loadHint" data-i18n="loadHint">阿周那、克里希纳与战马为高精度模型（约 12 MB），请稍候</div></div></div>
<div id="toast"></div><div id="fatal"></div>""")

# ---------- 4. script: module + imports, drop UMD ----------
rep('<script src="three.min.js"></script>\n<script>\n(function(){',
    """<script type="module">
import * as THREE from "three";
import {GLTFLoader} from "three/addons/loaders/GLTFLoader.js";
import {MeshoptDecoder} from "three/addons/libs/meshopt_decoder.module.js";
(function(){""")
rep('if(!window.THREE){$("fatal").textContent=t("loadFail");$("fatal").style.display="block";return}\n', '')

# ---------- 5. figures: replace makeFigure..bow block with GLB groups + loader ----------
FIG_CODE = r"""var FIGY=1.07;
function makeRing(x,z){var ring=new THREE.Mesh(new THREE.RingGeometry(0.8,0.92,36),new THREE.MeshBasicMaterial({color:0xe8bd63,transparent:true,opacity:0,side:THREE.DoubleSide}));ring.rotation.x=-Math.PI/2;ring.position.set(x,FIGY+0.03,z);scene.add(ring);return ring}
var krishna=new THREE.Group();krishna.position.set(-0.82,FIGY,-0.35);scene.add(krishna);
var arjuna=new THREE.Group();arjuna.position.set(0.88,FIGY,0.42);scene.add(arjuna);
var ringK=makeRing(-0.82,-0.35),ringA=makeRing(0.88,0.42);
var modelsLoaded=false;
var LOAD_SIZES={arjuna:5395496,krishna:4857016,horse:2350896};
var LOAD_TOTAL=LOAD_SIZES.arjuna+LOAD_SIZES.krishna+LOAD_SIZES.horse;
var loadDone={arjuna:0,krishna:0,horse:0},loadPlaced={arjuna:false,krishna:false,horse:false};
function updLoad(){var sum=0,k;for(k in loadDone)sum+=loadDone[k];var p=Math.min(100,Math.round(sum/LOAD_TOTAL*100));var el=$("loadPct");if(el)el.textContent=p+"%";var bar=$("loadBar");if(bar)bar.style.width=p+"%"}
function showFatal(){$("fatal").textContent=t("loadFail");$("fatal").style.display="block"}
function checkLoaded(){if(loadPlaced.arjuna&&loadPlaced.krishna&&loadPlaced.horse){modelsLoaded=true;window.__MODELS_OK__=true;for(var k in loadDone)loadDone[k]=LOAD_SIZES[k];updLoad();$("startBtn").disabled=false;setTimeout(function(){$("loader").classList.add("hide")},350)}}
function placeModel(parent,root,target,rotY,byLen){var bb=new THREE.Box3().setFromObject(root);var size=new THREE.Vector3();bb.getSize(size);var ctr=new THREE.Vector3();bb.getCenter(ctr);var s=byLen?target/size.x:target/size.y;var wrap=new THREE.Group();root.position.set(-ctr.x,-bb.min.y,-ctr.z);root.traverse(function(o){if(o.isMesh){o.castShadow=true;o.receiveShadow=false;if(o.material&&o.material.map)o.material.map.anisotropy=4}});wrap.add(root);wrap.scale.setScalar(s);if(rotY)wrap.rotation.y=rotY;parent.add(wrap);return wrap}
var gltfLoader=new GLTFLoader();gltfLoader.setMeshoptDecoder(MeshoptDecoder);
function loadModel(name,url,onOk){gltfLoader.load(url,function(g){onOk(g.scene);loadPlaced[name]=true;loadDone[name]=LOAD_SIZES[name];updLoad();checkLoaded()},function(ev){if(ev&&ev.loaded)loadDone[name]=Math.min(ev.loaded,LOAD_SIZES[name]);updLoad()},function(err){showFatal()})}
loadModel("arjuna","models/arjuna.glb",function(root){placeModel(arjuna,root,2.3,0,false)});
loadModel("krishna","models/krishna.glb",function(root){placeModel(krishna,root,2.3,0,false)});
loadModel("horse","models/horse.glb",function(root){placeModel(horseL,root,2.9,Math.PI/2,true);placeModel(horseR,root.clone(true),2.9,Math.PI/2,true)});"""
span("function makeFigure(opts){", "bow.position.set(1.72,1.55,0.78);bow.rotation.z=-0.28;scene.add(bow);", FIG_CODE)

# ---------- 6. horses: stub makeHorse, adjust placement/yoke/reins ----------
span("function makeHorse(x,z){", "g.userData.headWorld=new THREE.Vector3(x,2.3,z-1.62);return g}",
     "function makeHorse(x,z){var g=new THREE.Group();g.position.set(x,0,z);scene.add(g);return g}")
rep("horseL=makeHorse(-1.15,-5.6);horseR=makeHorse(1.15,-5.6);",
    "horseL=makeHorse(-1.15,-5.9);horseR=makeHorse(1.15,-5.9);")
rep("yoke.position.set(hx,2.02,-6.3)", "yoke.position.set(hx,1.8,-6.45)")
rep("box(0.3,0.08,0.5,red,hx,2.06,-6.28,scene)", "box(0.3,0.08,0.5,red,hx,1.84,-6.43,scene)")
rep("rein(-1.3,-0.95);rein(-1.0,-0.7);rein(1.3,-0.95);rein(1.0,-0.7)",
    "rein(-1.35,-1.18);rein(-1.05,-0.98);rein(1.35,-1.18);rein(1.05,-0.98)")
rep("new THREE.Vector3(x0,2.32,-7.2)", "new THREE.Vector3(x0,2.0,-7.3)")

# yoke props fitted to procedural horse would pierce the real horse's neck: drop rings/pads,
# raise the crossbar to the withers and shorten its posts
rep("[-1.15,1.15].forEach(function(hx){var yoke=new THREE.Mesh(new THREE.TorusGeometry(0.42,0.05,6,14),mat(dark,0.85));yoke.position.set(hx,1.8,-6.45);yoke.rotation.x=1.1;scene.add(yoke);box(0.3,0.08,0.5,red,hx,1.84,-6.43,scene)});", "")
rep("box(3.1,0.13,0.13,gold,0,1.06,-6.35,chariot)", "box(3.1,0.13,0.13,gold,0,1.52,-6.15,chariot)")
rep("cyl(0.04,0.04,0.85,dark,px,1.5,-6.35,chariot,6)", "cyl(0.04,0.04,0.5,dark,px,1.28,-6.15,chariot,6)")

# ---------- 7. setCamForLine: rings only, no poses ----------
SETCAM = r"""function setCamForLine(){var L=LINES[lineIdx];var p,tg;if(lineIdx===0){p=[6.8,3.9,9.8];tg=[0,2.3,-4]}else if(lineIdx===1){p=[4.2,3.2,6.8];tg=[0.88,2.5,0.42]}else if(lineIdx===2){p=[-4.4,3.3,7];tg=[-0.82,2.6,-0.35]}else if(lineIdx===3){p=[-6.5,4.2,9.5];tg=[0,2,-10]}else if(lineIdx===4){p=[0,5,13];tg=[0,2,-24]}else{p=[3.4,2.9,6];tg=[0.88,2.45,0.42]}desiredPos.set(p[0],p[1],p[2]);desiredTgt.set(tg[0],tg[1],tg[2]);
ringK.material.opacity=L.w==="k"?0.72:0;ringA.material.opacity=L.w==="a"?0.72:0;
if(lineIdx===5)trembleUntil=performance.now()+2400;
if(lineIdx>=3)$("fogState").textContent=t("fogThin");fogLevel=lineIdx<3?1:0.78}"""
span("function setCamForLine(){", "fogLevel=lineIdx<3?1:0.78}", SETCAM)

rep("function setPose(fig,lx,lf,rx,rf){fig.userData.pose={lx:lx,lf:lf,rx:rx,rf:rf}}\n", "")

# ---------- 8. begin(): no bow/head/pose resets, gate on modelsLoaded ----------
BEGIN = r"""function begin(){if(state!=="intro"&&state!=="done")return;if(!modelsLoaded)return;$("intro").classList.add("hide");$("ending").classList.add("hide");state="camera";introT=0;startedAt=performance.now();lineIdx=0;fogLevel=1;sunTarget=1.05;hemiTarget=0.55;scene.fog.near=7;scene.fog.far=48;camera.position.copy(camStartPos);lookTarget.copy(camStartTgt);$("objective").classList.add("show");$("skipCam").classList.add("show");$("dialogue").classList.remove("show");playBgms();setTargets(0.42,0,0)}"""
span("function begin(){", "setTargets(0.42,0,0)}", BEGIN)

# ---------- 9. finale camera push-in ----------
rep("desiredPos.set(0,5.2,15);desiredTgt.set(0,2.4,-3)",
    "desiredPos.set(3.6,3.4,6.6);desiredTgt.set(0.7,2.5,0.2)")

# ---------- 10. remove BOWKEYS/bowPose; simplify animate figure block ----------
span("var BOWKEYS=[", "head:lerp(a.head,b.head,k)}}", "")
span("krishna.position.y=1.12+Math.sin(elapsed*1.2)*0.018;",
     "}else{arjunaHead.rotation.x+=(0.52-arjunaHead.rotation.x)*0.03}",
     """krishna.position.y=FIGY+Math.sin(elapsed*1.2)*0.018;arjuna.position.y=FIGY+Math.sin(elapsed*1.2+1)*0.014;
var tremble=now<trembleUntil?Math.sin(now*0.09)*0.018:0;arjuna.position.x=0.88+tremble;""")

# ---------- 11. debug handle ----------
rep("begin:begin,next:nextLine}", "begin:begin,next:nextLine,loaded:function(){return modelsLoaded},groups:function(){return{krishna:krishna,arjuna:arjuna,horseL:horseL,horseR:horseR}}}")

# ---------- 12. watchdog classic script before </body> ----------
i = html.rfind("</script>")
assert i > 0
html = html[:i+len("</script>")] + """
<script>setTimeout(function(){if(!window.__MODELS_OK__){var f=document.getElementById("fatal");if(f){f.textContent="3D 模型加载较慢或失败。请检查网络后刷新；2D 原版仍可正常游玩。";f.style.display="block"}}},45000)</script>""" + html[i+len("</script>"):]

open(DST, "w", encoding="utf-8").write(html)
print("OK", orig_len, "->", len(html))
for bad in ["arjunaHead", "krishnaHead", "bowPose", "BOWKEYS", "setPose", "makeFigure", "headWorld", "userData.pose", "userData.ring", "bow.position", "bow.rotation"]:
    if bad in html:
        print("LEFTOVER:", bad); sys.exit(1)
print("no leftovers")
