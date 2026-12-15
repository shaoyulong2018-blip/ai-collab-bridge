import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);
const [input, output] = process.argv.slice(2);
const doc = await io.read(input);
const root = doc.getRoot();
const scenes = root.listScenes();
console.log('scenes before:', scenes.length);
const main = scenes[0];
for (const s of scenes.slice(1)) {
  for (const child of [...s.listChildren()]) main.addChild(child);
  s.dispose();
}
root.setDefaultScene(main);
console.log('scenes after:', root.listScenes().length, '| children:', main.listChildren().map(n=>n.getName()).join(', '));
await io.write(output, doc);
console.log('wrote', output);
