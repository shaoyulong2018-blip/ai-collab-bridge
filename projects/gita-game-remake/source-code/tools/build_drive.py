# -*- coding: utf-8 -*-
"""Drive-segment integration patch for www/3d-real/index.html (anchored replacements)."""
import sys
P = "/home/hatch/workspace/gita-game-build/www/3d-real/index.html"
html = open(P, encoding="utf-8").read()
orig = len(html)

def rep(old, new, count=1):
    global html
    n = html.count(old)
    assert n == count, f"anchor count {n} != {count}: {old[:70]!r}"
    html = html.replace(old, new)

def span(start_anchor, end_anchor, new):
    global html
    i = html.find(start_anchor); assert i >= 0, f"span start missing: {start_anchor[:60]!r}"
    j = html.find(end_anchor, i); assert j >= 0, f"span end missing: {end_anchor[:60]!r}"
    j += len(end_anchor)
    html = html[:i] + new + html[j:]

# ---- 1. CSS: touch-action + driveHint pill ----
rep("#scene canvas{display:block;width:100%;height:100%}",
    "#scene canvas{display:block;width:100%;height:100%;touch-action:none}")
rep(".bigbtn[disabled]{opacity:.45;box-shadow:none}",
    """.bigbtn[disabled]{opacity:.45;box-shadow:none}
#driveHint{position:fixed;z-index:14;left:50%;bottom:calc(24px + var(--safe-b));transform:translateX(-50%);text-align:center;padding:10px 18px;border:1px solid var(--line);border-radius:999px;background:rgba(5,6,9,.55);backdrop-filter:blur(8px);color:#f3e5c3;font-size:15px;letter-spacing:2px;opacity:0;transition:opacity .5s;pointer-events:none;white-space:nowrap}
#driveHint.show{opacity:1}
#driveHint small{display:block;margin-top:3px;font-size:11px;color:#cbbd9f;letter-spacing:1px}""")

# ---- 2. HTML: driveHint element ----
rep('<button id="skipCam" data-i18n="skip">跳过镜头</button>',
    """<div id="driveHint"><span data-i18n="driveHint">按住屏幕，驾车前进</span><small data-i18n="driveHintSub">左右滑动转向 · 松开减速</small></div>
<button id="skipCam" data-i18n="skip">跳过镜头</button>""")

# ---- 3. i18n: loadHint size + drive keys ----
rep("（约 12 MB），请稍候\"}",
    "（约 15 MB），请稍候\",driveHint:\"按住屏幕，驾车前进\",driveHintSub:\"左右滑动转向 · 松开减速\",arrived:\"已到达目的地\"}")
rep("(about 12 MB). One moment…\"",
    "(about 15 MB). One moment…\",driveHint:\"Hold to drive forward\",driveHintSub:\"Slide to steer · Release to slow down\",arrived:\"You have arrived\"")
rep('<div class="loadHint" data-i18n="loadHint">阿周那、克里希纳与战马为高精度模型（约 12 MB），请稍候</div>',
    '<div class="loadHint" data-i18n="loadHint">阿周那、克里希纳、战马与战车为高精度模型（约 15 MB），请稍候</div>')

# ---- 4. rig group ----
rep("function makeHorse(x,z){var g=new THREE.Group();g.position.set(x,0,z);scene.add(g);return g}",
    "function makeHorse(x,z){var g=new THREE.Group();g.position.set(x,0,z);rig.add(g);return g}")
rep("var chariot=new THREE.Group();scene.add(chariot);",
    "var rig=new THREE.Group();scene.add(rig);\nvar chariot=new THREE.Group();rig.add(chariot);")

# ---- 5. procedural chariot IIFE -> horses at -5.0 + reins into rig ----
span("(function makeChariot(){",
     "rein(-1.35,-1.18);rein(-1.05,-0.98);rein(1.35,-1.18);rein(1.05,-0.98)})();",
     """horseL=makeHorse(-1.15,-5.0);horseR=makeHorse(1.15,-5.0);
function rein(x0,x1){tube([new THREE.Vector3(x0,2.0,-6.4),new THREE.Vector3((x0+x1)/2,1.95,-3.6),new THREE.Vector3((x0+x1)/2+0.1,2.2,-1.6),new THREE.Vector3(x1,2.62,-0.5)],0.02,0x4a3826,rig,24)}
rein(-1.35,-1.18);rein(-1.05,-0.98);rein(1.35,-1.18);rein(1.05,-0.98)""")

# ---- 6. figures + rings into rig ----
rep("ring.position.set(x,FIGY+0.03,z);scene.add(ring);return ring}",
    "ring.position.set(x,FIGY+0.03,z);rig.add(ring);return ring}")
rep("var krishna=new THREE.Group();krishna.position.set(-0.82,FIGY,-0.35);scene.add(krishna);",
    "var krishna=new THREE.Group();krishna.position.set(-0.82,FIGY,-0.35);rig.add(krishna);")
rep("var arjuna=new THREE.Group();arjuna.position.set(0.88,FIGY,0.42);scene.add(arjuna);",
    "var arjuna=new THREE.Group();arjuna.position.set(0.88,FIGY,0.42);rig.add(arjuna);")

# ---- 7. loader bookkeeping: +horse2 +chariot ----
rep("var LOAD_SIZES={arjuna:5395496,krishna:4857016,horse:2350896};",
    "var LOAD_SIZES={arjuna:5395496,krishna:4857016,horse:1438056,horse2:1438056,chariot:3315132};")
rep("var loadDone={arjuna:0,krishna:0,horse:0},loadPlaced={arjuna:false,krishna:false,horse:false};",
    "var loadDone={arjuna:0,krishna:0,horse:0,horse2:0,chariot:0},loadPlaced={arjuna:false,krishna:false,horse:false,horse2:false,chariot:false};")
rep("function checkLoaded(){if(loadPlaced.arjuna&&loadPlaced.krishna&&loadPlaced.horse){",
    "function checkLoaded(){if(loadPlaced.arjuna&&loadPlaced.krishna&&loadPlaced.horse&&loadPlaced.horse2&&loadPlaced.chariot){")

# ---- 8. loadModel passes animations; animated horses x2; real chariot ----
rep("function loadModel(name,url,onOk){gltfLoader.load(url,function(g){onOk(g.scene);",
    "function loadModel(name,url,onOk){gltfLoader.load(url,function(g){onOk(g.scene,g.animations);")
rep('loadModel("horse","models/horse.glb",function(root){placeModel(horseL,root,2.9,Math.PI/2,true);placeModel(horseR,root.clone(true),2.9,Math.PI/2,true)});',
    """var horseAnims=[];
var HORSE_STAND_T=0;
function setupHorse(parent,root,anims){var wrap=placeModel(parent,root,2.9,Math.PI/2,true);if(anims&&anims.length){var mx=new THREE.AnimationMixer(root);var act=mx.clipAction(anims[0]);act.play();act.time=HORSE_STAND_T;act.paused=true;mx.update(0.001);horseAnims.push({mixer:mx,action:act,wrap:wrap})}}
loadModel("horse","models/horse-anim.glb",function(root,anims){setupHorse(horseL,root,anims)});
loadModel("horse2","models/horse-anim.glb",function(root,anims){setupHorse(horseR,root,anims)});
loadModel("chariot","models/chariot.glb",function(root){var wrap=placeModel(chariot,root,3.74,-Math.PI/2,false);wrap.position.set(0,-0.03,-0.70)});""")

# ---- 9. destination marker + drive system + hoof audio (insert before camStartPos) ----
DRIVE = r"""var destGroup=new THREE.Group();destGroup.position.set(0,0,-100);scene.add(destGroup);
var destRing=new THREE.Mesh(new THREE.RingGeometry(3.4,4.1,40),new THREE.MeshBasicMaterial({color:0xffd98c,transparent:true,opacity:0.85,side:THREE.DoubleSide}));
destRing.rotation.x=-Math.PI/2;destRing.position.y=0.12;destGroup.add(destRing);
var destBeam=new THREE.Mesh(new THREE.CylinderGeometry(0.55,0.95,26,12,1,true),new THREE.MeshBasicMaterial({color:0xffc46b,transparent:true,opacity:0.14,side:THREE.DoubleSide,depthWrite:false}));
destBeam.position.y=13;destGroup.add(destBeam);
var destCore=new THREE.Mesh(new THREE.CylinderGeometry(0.16,0.3,26,8,1,true),new THREE.MeshBasicMaterial({color:0xffe9b0,transparent:true,opacity:0.28,side:THREE.DoubleSide,depthWrite:false}));
destCore.position.y=13;destGroup.add(destCore);
var puffN=90,puffBase=new Float32Array(puffN*3),puffSeed=[];
(function(){for(var i=0;i<puffN;i++){var cl=i%3;var bx,bz;if(cl===0){bx=(Math.random()<0.5?-2.2:2.2)+(Math.random()-0.5)*0.7;bz=0.4+(Math.random()-0.5)*0.8}else if(cl===1){bx=-1.15+(Math.random()-0.5)*0.8;bz=-4.6-Math.random()*1.6}else{bx=1.15+(Math.random()-0.5)*0.8;bz=-4.6-Math.random()*1.6}puffBase[i*3]=bx;puffBase[i*3+1]=0.15+Math.random()*0.25;puffBase[i*3+2]=bz;puffSeed.push(Math.random())}})();
var puffGeo=new THREE.BufferGeometry();puffGeo.setAttribute("position",new THREE.BufferAttribute(puffBase.slice(),3));
var puffMat=new THREE.PointsMaterial({color:0xd8c49a,size:0.34,transparent:true,opacity:0,depthWrite:false});
var puffs=new THREE.Points(puffGeo,puffMat);rig.add(puffs);
var DRIVE_ACC=3.4,DRIVE_MAX=8.0;
var driveSpeed=0,driveHeading=0,holding=false,holdStartX=0,holdX=0,arriveAt=0;
renderer.domElement.addEventListener("pointerdown",function(e){if(state!=="drive")return;holding=true;holdStartX=e.clientX||0;holdX=holdStartX;ensureHoof()});
addEventListener("pointermove",function(e){if(holding)holdX=e.clientX||0});
addEventListener("pointerup",function(){holding=false});
addEventListener("pointercancel",function(){holding=false});
var hoofCtx=null,hoofNext=0,hoofBeat=0;
function ensureHoof(){if(!hoofCtx){try{hoofCtx=new (window.AudioContext||window.webkitAudioContext)()}catch(e){hoofCtx=null}}if(hoofCtx&&hoofCtx.state==="suspended")hoofCtx.resume()}
function hoofSound(when,vol,accent){var dur=0.09;var nb=hoofCtx.createBuffer(1,2205,hoofCtx.sampleRate);var d=nb.getChannelData(0);for(var i=0;i<d.length;i++)d[i]=(Math.random()*2-1)*(1-i/d.length);var src=hoofCtx.createBufferSource();src.buffer=nb;var bp=hoofCtx.createBiquadFilter();bp.type="bandpass";bp.frequency.value=accent?880:680;bp.Q.value=1.1;var g=hoofCtx.createGain();g.gain.setValueAtTime(vol*(accent?0.95:0.62),when);g.gain.exponentialRampToValueAtTime(0.001,when+dur);src.connect(bp);bp.connect(g);g.connect(hoofCtx.destination);src.start(when);src.stop(when+dur+0.02);var o=hoofCtx.createOscillator();o.type="sine";o.frequency.setValueAtTime(118,when);o.frequency.exponentialRampToValueAtTime(54,when+0.07);var g2=hoofCtx.createGain();g2.gain.setValueAtTime(vol*0.5,when);g2.gain.exponentialRampToValueAtTime(0.001,when+0.08);o.connect(g2);g2.connect(hoofCtx.destination);o.start(when);o.stop(when+0.1)}
function updateHooves(){if(!hoofCtx)return;var active=(state==="drive"||state==="arrive")&&driveSpeed>0.4&&soundOn;if(!active){hoofNext=0;return}var ts=1.15+(driveSpeed/DRIVE_MAX)*1.0;var interval=2.5417/(4*ts);var nowT=hoofCtx.currentTime;if(!hoofNext||hoofNext<nowT)hoofNext=nowT+0.03;while(hoofNext<nowT+0.18){hoofSound(hoofNext,0.14+0.5*(driveSpeed/DRIVE_MAX),hoofBeat%2===0);hoofNext+=interval;hoofBeat++}}
function startDrive(){state="drive";driveSpeed=0;driveHeading=0;holding=false;$("driveHint").classList.add("show");setTargets(0,0,0.18);ensureHoof()}
function resetDrive(){rig.position.set(0,0,0);rig.rotation.y=0;driveSpeed=0;driveHeading=0;holding=false;arriveAt=0;$("driveHint").classList.remove("show");for(var i=0;i<horseAnims.length;i++){var ha=horseAnims[i];ha.action.time=HORSE_STAND_T;ha.action.timeScale=1;ha.action.paused=true;ha.mixer.update(0.001)}horseL.position.y=0;horseR.position.y=0;puffMat.opacity=0}
function updateDrive(dt,now,elapsed){
for(var hi=0;hi<horseAnims.length;hi++)horseAnims[hi].mixer.update(dt);
destRing.material.opacity=0.55+0.3*Math.sin(elapsed*2.4);destBeam.material.opacity=0.11+0.05*Math.sin(elapsed*2.4);destCore.material.opacity=0.24+0.1*Math.sin(elapsed*2.4);
updateHooves();
if(state!=="drive"&&state!=="arrive")return;
if(state==="drive"){
if(holding)driveSpeed=Math.min(DRIVE_MAX,driveSpeed+DRIVE_ACC*dt);
else driveSpeed=Math.max(0,driveSpeed-(2.4+driveSpeed*0.55)*dt);
var steerIn=holding?Math.max(-0.55,Math.min(0.55,(holdX-holdStartX)/innerWidth*1.1)):0;
var centerCorr=Math.max(-0.4,Math.min(0.4,-rig.position.x*0.03));
driveHeading+=(steerIn+centerCorr-driveHeading)*Math.min(1,dt*2.4);
}else{
driveSpeed=Math.max(0,driveSpeed-4.2*dt);
driveHeading+=(0-driveHeading)*Math.min(1,dt*2.4);
}
rig.rotation.y=-driveHeading;
rig.position.x+=Math.sin(driveHeading)*driveSpeed*dt;
rig.position.z+=-Math.cos(driveHeading)*driveSpeed*dt;
if(rig.position.x>9)rig.position.x=9;else if(rig.position.x<-9)rig.position.x=-9;
var sr=driveSpeed/DRIVE_MAX;
for(var hj=0;hj<horseAnims.length;hj++){var ha2=horseAnims[hj];if(driveSpeed>0.12){ha2.action.paused=false;ha2.action.timeScale=1.15+1.0*sr}else ha2.action.paused=true}
horseL.position.y=Math.abs(Math.sin(elapsed*7.3))*0.06*sr;
horseR.position.y=Math.abs(Math.sin(elapsed*7.3+0.7))*0.06*sr;
puffMat.opacity=0.42*sr;
if(sr>0.02){var pp=puffGeo.attributes.position;for(var pi3=0;pi3<puffN;pi3++){var cyc=(elapsed*0.85+puffSeed[pi3])%1;pp.setY(pi3,puffBase[pi3*3+1]+cyc*0.85*sr);pp.setZ(pi3,puffBase[pi3*3+2]+cyc*2.4*sr)}pp.needsUpdate=true}
chariotLight.position.set(rig.position.x,3.6,rig.position.z+2.5);
if(state==="drive"){var dx=rig.position.x,dz=rig.position.z+100;if(dx*dx+dz*dz<36){state="arrive";arriveAt=now;$("driveHint").classList.remove("show");toast(t("arrived"))}}
else if(state==="arrive"&&driveSpeed<=0.02&&now-arriveAt>800)showEnd();
}
"""
rep("var camStartPos=", DRIVE + "var camStartPos=")

# ---- 10. begin(): reset drive ----
rep('$("dialogue").classList.remove("show");playBgms();setTargets(0.42,0,0)',
    '$("dialogue").classList.remove("show");resetDrive();ensureHoof();playBgms();setTargets(0.42,0,0)')

# ---- 11. showEnd hides drive hint ----
rep('function showEnd(){state="done";$("ending").classList.remove("hide")}',
    'function showEnd(){state="done";$("driveHint").classList.remove("show");$("ending").classList.remove("hide")}')

# ---- 12. finale -> drive ----
rep('if(state==="finale"&&now-finaleAt>3400)showEnd();',
    'if(state==="finale"&&now-finaleAt>3400)startDrive();')

# ---- 13. animate: drive update + drive camera branch ----
rep('if(state==="camera"){introT=Math.min(1,(now-startedAt)/7200);',
    'updateDrive(dt,now,elapsed);\nif(state==="camera"){introT=Math.min(1,(now-startedAt)/7200);')
rep('}else if(state==="dialogue"||state==="finale"||state==="done"){camera.position.lerp(desiredPos,0.032);lookTarget.lerp(desiredTgt,0.042)}',
    '}else if(state==="dialogue"||state==="finale"||state==="done"){camera.position.lerp(desiredPos,0.032);lookTarget.lerp(desiredTgt,0.042)}else if(state==="drive"||state==="arrive"){var fwx=Math.sin(driveHeading),fwz=-Math.cos(driveHeading),rtx=Math.cos(driveHeading),rtz=Math.sin(driveHeading);desiredPos.set(rig.position.x+rtx*3.6-fwx*9.2,3.6,rig.position.z+rtz*3.6-fwz*9.2);desiredTgt.set(rig.position.x+fwx*7,1.9,rig.position.z+fwz*7);camera.position.lerp(desiredPos,1-Math.exp(-dt*3.0));lookTarget.lerp(desiredTgt,1-Math.exp(-dt*3.6))}')

# ---- 14. debug handle ----
rep("begin:begin,next:nextLine,loaded:function(){return modelsLoaded},groups:function(){return{krishna:krishna,arjuna:arjuna,horseL:horseL,horseR:horseR}}};",
    """begin:begin,next:nextLine,loaded:function(){return modelsLoaded},groups:function(){return{krishna:krishna,arjuna:arjuna,horseL:horseL,horseR:horseR,rig:rig,chariot:chariot}},drive:function(){return{state:state,speed:driveSpeed,heading:driveHeading,x:rig.position.x,z:rig.position.z,holding:holding}},setHold:function(on,dx){holding=!!on;if(on){holdStartX=0;holdX=dx||0}},hoof:function(){return{ctx:hoofCtx?hoofCtx.state:"none",beats:hoofBeat}},setHorseTime:function(tm){for(var i=0;i<horseAnims.length;i++){horseAnims[i].action.time=tm;horseAnims[i].mixer.update(0.001)}},horseActs:function(){return horseAnims.map(function(h){return{time:+h.action.time.toFixed(3),paused:h.action.paused,ts:+h.action.timeScale.toFixed(2)}})}};""")

open(P, "w", encoding="utf-8").write(html)
print("OK", orig, "->", len(html))
for bad in ["makeChariot", "models/horse.glb", "0.42,0,0)})();"]:
    if bad in html: print("LEFTOVER:", bad)
print("done")
