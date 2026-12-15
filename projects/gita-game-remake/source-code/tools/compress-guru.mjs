import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import { dedup, prune, weld, simplify, textureResize, textureCompress, meshopt, getGLPrimitiveCount } from '@gltf-transform/functions';
import { MeshoptSimplifier, MeshoptEncoder, MeshoptDecoder } from 'meshoptimizer';
import sharp from 'sharp';

const SRC = '/home/hatch/workspace/gita-game-build/models/guru.glb';
const DST = '/home/hatch/workspace/gita-game-build/models/guru-web.glb';

await MeshoptSimplifier.ready;
await MeshoptEncoder.ready;

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS)
  .registerDependencies({ 'meshopt.encoder': MeshoptEncoder, 'meshopt.decoder': MeshoptDecoder });
const doc = await io.read(SRC);
const root = doc.getRoot();
console.log('before tris:', root.listMeshes().map(m => getGLPrimitiveCount(m.listPrimitives()[0])).join(','));

await doc.transform(
  dedup(),
  weld({ tolerance: 0.0001 }),
  simplify({ simplifier: MeshoptSimplifier, ratio: 0.05, error: 0.01, lockBorder: false }),
  textureResize({ size: [1024, 1024], filter: 'lanczos3' }),
  textureCompress({ encoder: sharp, targetFormat: 'jpeg', quality: 82, resize: false }),
  prune(),
  meshopt({ encoder: MeshoptEncoder, level: 'medium' }),
);
console.log('after tris:', root.listMeshes().map(m => getGLPrimitiveCount(m.listPrimitives()[0])).join(','));
await io.write(DST, doc);
console.log('written', DST);
