import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { prune } from '@gltf-transform/functions';
// usage: node filter-components.mjs in.glb out.glb [minFrac=0.05]
// Welds vertices by position, keeps spatial components >= minFrac * largest.
const [inp, outp, minFracArg] = process.argv.slice(2);
const minFrac = parseFloat(minFracArg || '0.05');
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(inp);
const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
const posAttr = prim.getAttribute('POSITION');
const posArr = posAttr.getArray();
const idxArr = prim.getIndices().getArray();
const nV = posAttr.getCount(), nT = idxArr.length / 3;
const EPS = 2e-4;
const weld = new Map(); const wid = new Int32Array(nV);
for (let i = 0; i < nV; i++) {
  const k = Math.round(posArr[i*3]/EPS) + ',' + Math.round(posArr[i*3+1]/EPS) + ',' + Math.round(posArr[i*3+2]/EPS);
  let id = weld.get(k); if (id === undefined) { id = weld.size; weld.set(k, id); }
  wid[i] = id;
}
const parent = new Int32Array(weld.size); for (let i = 0; i < weld.size; i++) parent[i] = i;
const find = a => { while (parent[a]!==a){ parent[a]=parent[parent[a]]; a=parent[a]; } return a; };
for (let t = 0; t < nT; t++) {
  const a = wid[idxArr[t*3]], b = wid[idxArr[t*3+1]], c = wid[idxArr[t*3+2]];
  let ra = find(a), rb = find(b); if (ra!==rb) parent[ra]=rb;
  ra = find(a); const rc = find(c); if (ra!==rc) parent[ra]=rc;
}
const compTris = new Map();
for (let t = 0; t < nT; t++) { const r = find(wid[idxArr[t*3]]); compTris.set(r, (compTris.get(r)||0)+1); }
const largest = Math.max(...compTris.values());
const keepRoots = new Set([...compTris.entries()].filter(([,n]) => n >= largest*minFrac).map(([r]) => r));
console.log('components:', compTris.size, 'largest:', largest, 'keeping roots:', keepRoots.size);
const remap = new Int32Array(nV).fill(-1);
const newIdx = [];
for (let t = 0; t < nT; t++) {
  const a = idxArr[t*3], b = idxArr[t*3+1], c = idxArr[t*3+2];
  if (!keepRoots.has(find(wid[a]))) continue;
  newIdx.push(a, b, c);
  remap[a] = 0; remap[b] = 0; remap[c] = 0;
}
let nv = 0; for (let i = 0; i < nV; i++) if (remap[i] >= 0) remap[i] = nv++;
console.log('kept tris', newIdx.length/3, 'kept verts', nv);
const buffer = doc.getRoot().listBuffers()[0];
function rebuildAttr(name) {
  const attr = prim.getAttribute(name); if (!attr) return;
  const arr = attr.getArray(); const itemSize = arr.length / attr.getCount();
  const out = new arr.constructor(nv * itemSize);
  for (let i = 0; i < nV; i++) { const r = remap[i]; if (r < 0) continue;
    for (let k = 0; k < itemSize; k++) out[r*itemSize+k] = arr[i*itemSize+k]; }
  prim.setAttribute(name, doc.createAccessor(name).setType(attr.getType()).setArray(out).setBuffer(buffer));
}
for (const n of ['POSITION','NORMAL','TEXCOORD_0','TANGENT']) rebuildAttr(n);
const newIdxArr = new Uint32Array(newIdx.length);
for (let i = 0; i < newIdx.length; i++) newIdxArr[i] = remap[newIdx[i]];
prim.setIndices(doc.createAccessor('INDEX').setType('SCALAR').setArray(newIdxArr).setBuffer(buffer));
await doc.transform(prune());
await io.write(outp, doc);
console.log('written', outp);
