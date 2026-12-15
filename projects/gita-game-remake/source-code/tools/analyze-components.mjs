import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
// Weld vertices by quantized position, report true spatial components.
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const posAttr = prim.getAttribute('POSITION');
const posArr = posAttr.getArray();
const idxArr = prim.getIndices().getArray();
const nV = posAttr.getCount(), nT = idxArr.length/3;
const EPS = 2e-4;
const weld = new Map(); const wid = new Int32Array(nV);
for (let i = 0; i < nV; i++) {
  const k = Math.round(posArr[i*3]/EPS) + ',' + Math.round(posArr[i*3+1]/EPS) + ',' + Math.round(posArr[i*3+2]/EPS);
  let id = weld.get(k); if (id === undefined) { id = weld.size; weld.set(k, id); }
  wid[i] = id;
}
const nW = weld.size;
const parent = new Int32Array(nW); for (let i = 0; i < nW; i++) parent[i] = i;
const find = a => { while (parent[a]!==a){ parent[a]=parent[parent[a]]; a=parent[a]; } return a; };
for (let t = 0; t < nT; t++) {
  const a = wid[idxArr[t*3]], b = wid[idxArr[t*3+1]], c = wid[idxArr[t*3+2]];
  let ra = find(a), rb = find(b); if (ra!==rb) parent[ra]=rb;
  ra = find(a); const rc = find(c); if (ra!==rc) parent[ra]=rc;
}
const comps = new Map();
for (let t = 0; t < nT; t++) {
  const r = find(wid[idxArr[t*3]]);
  let c = comps.get(r); if (!c) { c = {tris:0, min:[1e9,1e9,1e9], max:[-1e9,-1e9,-1e9]}; comps.set(r, c); }
  c.tris++;
  for (let k = 0; k < 3; k++) {
    const v = idxArr[t*3+k];
    for (let a = 0; a < 3; a++) { const x = posArr[v*3+a]; if (x<c.min[a]) c.min[a]=x; if (x>c.max[a]) c.max[a]=x; }
  }
}
const list = [...comps.values()].sort((a,b)=>b.tris-a.tris);
console.log('welded verts', nW, 'components', list.length, 'total tris', nT);
list.slice(0, 12).forEach((c, i) => console.log(i, 'tris', c.tris, 'bbox', c.min.map(x=>x.toFixed(3)).join(','), '->', c.max.map(x=>x.toFixed(3)).join(',')));
