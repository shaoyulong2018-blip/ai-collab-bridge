# -*- coding: utf-8 -*-
"""r149 has no SkinnedMesh.applyBoneTransform: sample skinning manually from skeleton.boneMatrices."""
P = "/home/hatch/workspace/gita-game-build/www/3d-real/index.html"
html = open(P, encoding="utf-8").read()
old = """function skinnedWorldBox(root){root.updateMatrixWorld(true);var box=new THREE.Box3();var v=new THREE.Vector3();root.traverse(function(o){if(o.isSkinnedMesh){if(o.skeleton)o.skeleton.update();var pos=o.geometry.attributes.position;var step=Math.max(1,Math.floor(pos.count/2500));for(var i=0;i<pos.count;i+=step){v.fromBufferAttribute(pos,i);o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);box.expandByPoint(v)}}});return box}"""
new = """function skinnedWorldBox(root){root.updateMatrixWorld(true);var box=new THREE.Box3();var v=new THREE.Vector3(),tv=new THREE.Vector3(),bm=new THREE.Matrix4();root.traverse(function(o){if(o.isSkinnedMesh&&o.skeleton){o.skeleton.update();var pos=o.geometry.attributes.position,si=o.geometry.attributes.skinIndex,sw=o.geometry.attributes.skinWeight,bms=o.skeleton.boneMatrices;var step=Math.max(1,Math.floor(pos.count/2500));for(var i=0;i<pos.count;i+=step){v.fromBufferAttribute(pos,i);tv.set(0,0,0);for(var k=0;k<4;k++){var bi=si.getComponent(i,k),w=sw.getComponent(i,k);if(!w)continue;bm.fromArray(bms,bi*16);var e=bm.elements,x=v.x,y=v.y,z=v.z;tv.x+=w*(e[0]*x+e[4]*y+e[8]*z+e[12]);tv.y+=w*(e[1]*x+e[5]*y+e[9]*z+e[13]);tv.z+=w*(e[2]*x+e[6]*y+e[10]*z+e[14])}tv.applyMatrix4(o.matrixWorld);box.expandByPoint(tv)}}});return box}"""
assert html.count(old) == 1, html.count(old)
html = html.replace(old, new)
open(P, "w", encoding="utf-8").write(html)
print("patched3")
