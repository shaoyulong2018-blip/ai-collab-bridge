# -*- coding: utf-8 -*-
P = "/home/hatch/workspace/gita-game-build/www/3d-real/index.html"
html = open(P, encoding="utf-8").read()
old = """var puffMat=new THREE.PointsMaterial({color:0xd8c49a,size:0.34,transparent:true,opacity:0,depthWrite:false});"""
new = """var puffTex=(function(){var cv=document.createElement("canvas");cv.width=cv.height=64;var cx2=cv.getContext("2d");var gr=cx2.createRadialGradient(32,32,2,32,32,30);gr.addColorStop(0,"rgba(255,255,255,0.85)");gr.addColorStop(1,"rgba(255,255,255,0)");cx2.fillStyle=gr;cx2.fillRect(0,0,64,64);return new THREE.CanvasTexture(cv)})(); var puffMat=new THREE.PointsMaterial({color:0xd8c49a,size:0.5,transparent:true,opacity:0,depthWrite:false,map:puffTex});"""
assert html.count(old) == 1, html.count(old)
html = html.replace(old, new)
open(P, "w", encoding="utf-8").write(html)
print("patched6")
