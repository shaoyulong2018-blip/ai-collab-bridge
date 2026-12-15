import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const WORK = process.env.HOME + '/workspace/gita-game-build/hidden_files/guru-work/assemble';
const Q = [0, -Math.SQRT1_2, 0, Math.SQRT1_2]; // -90 deg about Y: local +X -> world +Z

async function wrap(input, output, name, { translation, scale }) {
  const doc = await io.read(input);
  const root = doc.getRoot();
  const scene = root.listScenes()[0];
  const wrap = doc.createNode(name).setRotation(Q).setTranslation(translation);
  if (scale) wrap.setScale(scale);
  for (const child of [...scene.listChildren()]) wrap.addChild(child);
  scene.addChild(wrap);
  if (!root.getDefaultScene()) root.setDefaultScene(scene);
  await io.write(output, doc);
  console.log('wrote', output);
}

// Person: native height 0.995, local y in [-0.500, 0.495] -> ground at y=0
await wrap(process.env.HOME + '/workspace/gita-game-build/hidden_files/guru-work/guru-person-clean.glb',
  WORK + '/guru-person-t.glb', 'Guru', { translation: [0, 0.500, 0] });

// Throne: native height 1.000 -> scale 1.22 (ratio 1.226 vs person 0.995)
// local y -0.500*1.22 = -0.610 -> +0.610 grounds it; local front x +0.298*1.22 = +0.364 -> z=-0.563 puts front edge at z=-0.199
await wrap(process.env.HOME + '/workspace/gita-game-build/models/throne-gold.glb',
  WORK + '/guru-throne-t.glb', 'GoldenThrone', { translation: [0, 0.610, -0.563], scale: [1.22, 1.22, 1.22] });
