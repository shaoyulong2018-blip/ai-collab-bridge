# -*- coding: utf-8 -*-
"""Fix: skinned-horse placement must be measured on bone-transformed vertices."""
import sys
P = "/home/hatch/workspace/gita-game-build/www/3d-real/index.html"
html = open(P, encoding="utf-8").read()
old = """function setupHorse(parent,root,anims){var wrap=placeModel(parent,root,2.9,Math.PI/2,true);if(anims&&anims.length){var mx=new THREE.AnimationMixer(root);var act=mx.clipAction(anims[0]);act.play();act.time=HORSE_STAND_T;act.paused=true;mx.update(0.001);horseAnims.push({mixer:mx,action:act,wrap:wrap})}}"""
new = """function skinnedWorldBox(root){root.updateMatrixWorld(true);var box=new THREE.Box3();var v=new THREE.Vector3();root.traverse(function(o){if(o.isSkinnedMesh){if(o.skeleton)o.skeleton.update();var pos=o.geometry.attributes.position;var step=Math.max(1,Math.floor(pos.count/2500));for(var i=0;i<pos.count;i+=step){v.fromBufferAttribute(pos,i);o.applyBoneTransform(i,v);v.applyMatrix4(o.matrixWorld);box.expandByPoint(v)}}});return box}
function setupHorse(parent,root,anims){var wrap=placeModel(parent,root,2.9,Math.PI/2,true);var mx=null,act=null;if(anims&&anims.length){mx=new THREE.AnimationMixer(root);act=mx.clipAction(anims[0]);act.play();act.time=HORSE_STAND_T;act.paused=true;mx.update(0.001)}
var bb=skinnedWorldBox(wrap);var sz=new THREE.Vector3();bb.getSize(sz);var len=Math.max(sz.x,sz.z);if(len>0.01)wrap.scale.multiplyScalar(2.9/len);
bb=skinnedWorldBox(wrap);var ct=new THREE.Vector3();bb.getCenter(ct);wrap.position.x-=(ct.x-parent.position.x);wrap.position.z-=(ct.z-parent.position.z);wrap.position.y-=bb.min.y;
if(mx)horseAnims.push({mixer:mx,action:act,wrap:wrap})}"""
assert html.count(old) == 1, html.count(old)
html = html.replace(old, new)
open(P, "w", encoding="utf-8").write(html)
print("patched")
