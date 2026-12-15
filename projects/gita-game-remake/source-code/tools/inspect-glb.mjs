import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const doc = await io.read(process.argv[2]);
const root = doc.getRoot();
console.log('meshes:', root.listMeshes().length, 'nodes:', root.listNodes().length, 'materials:', root.listMaterials().length, 'textures:', root.listTextures().length);
for (const m of root.listMeshes()) console.log('mesh', m.getName(), 'prims:', m.listPrimitives().length, m.listPrimitives().map(p=>p.getAttribute('POSITION').getCount()).join('/'));
for (const n of root.listNodes()) console.log('node', n.getName(), 'mesh:', n.getMesh()?.getName(), 't:', n.getTranslation(), 's:', n.getScale());
