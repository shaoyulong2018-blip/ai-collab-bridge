# -*- coding: utf-8 -*-
P = "/home/hatch/workspace/gita-game-build/www/3d-real/index.html"
html = open(P, encoding="utf-8").read()
old = """for(var k=0;k<4;k++){var bi=si.getComponent(i,k),w=sw.getComponent(i,k);if(!w)continue;bm.fromArray(bms,bi*16);"""
new = """var bis=[si.getX(i),si.getY(i),si.getZ(i),si.getW(i)],wts=[sw.getX(i),sw.getY(i),sw.getZ(i),sw.getW(i)];for(var k=0;k<4;k++){var bi=bis[k],w=wts[k];if(!w)continue;bm.fromArray(bms,bi*16);"""
assert html.count(old) == 1, html.count(old)
html = html.replace(old, new)
open(P, "w", encoding="utf-8").write(html)
print("patched4")
