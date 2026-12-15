# -*- coding: utf-8 -*-
P = "/home/hatch/workspace/gita-game-build/www/3d-real/index.html"
html = open(P, encoding="utf-8").read()
old = """v.fromBufferAttribute(pos,i);tv.set(0,0,0);var bis="""
new = """v.fromBufferAttribute(pos,i);v.applyMatrix4(o.bindMatrix);tv.set(0,0,0);var bis="""
assert html.count(old) == 1, html.count(old)
html = html.replace(old, new)
old2 = """tv.applyMatrix4(o.matrixWorld);box.expandByPoint(tv)"""
new2 = """tv.applyMatrix4(o.bindMatrixInverse);tv.applyMatrix4(o.matrixWorld);box.expandByPoint(tv)"""
assert html.count(old2) == 1, html.count(old2)
html = html.replace(old2, new2)
open(P, "w", encoding="utf-8").write(html)
print("patched5")
