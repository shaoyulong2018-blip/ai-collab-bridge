import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const base = '/home/hatch/workspace/gita-game-build/www/3d-real/models/';
for (const name of ['arjuna-rig','arjuna','krishna','chariot','horse-anim']) {
  const doc = await io.read(base + name + '.glb');
  const scene = doc.getRoot().listScenes()[0];
  let min=[1e9,1e9,1e9], max=[-1e9,-1e9,-1e9];
  let skins = 0, joints = 0;
  scene.traverse(n=>{
    if (n.getSkin && n.getSkin()) skins++;
    const mesh=n.getMesh(); if(!mesh) return;
    const m=n.getWorldMatrix();
    for(const prim of mesh.listPrimitives()){
      const pos=prim.getAttribute('POSITION');
      const v=[0,0,0];
      for(let i=0;i<pos.getCount();i++){ pos.getElement(i,v);
        const x=m[0]*v[0]+m[4]*v[1]+m[8]*v[2]+m[12], y=m[1]*v[0]+m[5]*v[1]+m[9]*v[2]+m[13], z=m[2]*v[0]+m[6]*v[1]+m[10]*v[2]+m[14];
        if(x<min[0])min[0]=x; if(y<min[1])min[1]=y; if(z<min[2])min[2]=z;
        if(x>max[0])max[0]=x; if(y>max[1])max[1]=y; if(z>max[2])max[2]=z; }
    }
  });
  const root = doc.getRoot();
  console.log(name.padEnd(11), 'min', min.map(x=>x.toFixed(3)).join(','), ' max', max.map(x=>x.toFixed(3)).join(','), ' size', min.map((x,i)=>(max[i]-x).toFixed(3)).join(' x '), ' skins:', root.listSkins().length, ' joints:', root.listSkins().length? root.listSkins()[0].listJoints().length : 0);
}
