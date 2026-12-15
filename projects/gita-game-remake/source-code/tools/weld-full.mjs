// Weld duplicate vertices (position+normal+uv within tolerance) to unlock further simplification.
import { NodeIO } from '@gltf-transform/core';
import { weld } from '@gltf-transform/functions';
const io = new NodeIO();
for (const name of ['kaurava-soldier', 'pandava-soldier']) {
  const src = `/home/hatch/workspace/gita-game-build/models/${name}.glb`;
  const doc = await io.read(src);
  const prim = doc.getRoot().listMeshes()[0].listPrimitives()[0];
  const before = { v: prim.getAttribute('POSITION').getCount(), i: prim.getIndices().getCount() };
  await doc.transform(weld({ tolerance: 0.0001 }));
  const prim2 = doc.getRoot().listMeshes()[0].listPrimitives()[0];
  const after = { v: prim2.getAttribute('POSITION').getCount(), i: prim2.getIndices().getCount() };
  console.log(name, 'before', JSON.stringify(before), 'after weld', JSON.stringify(after));
  await io.write(`/tmp/${name}-welded.glb`, doc);
}
