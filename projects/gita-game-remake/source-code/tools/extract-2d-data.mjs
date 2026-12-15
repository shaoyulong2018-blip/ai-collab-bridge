import { readFileSync, writeFileSync } from 'fs';
const src = readFileSync('/home/hatch/workspace/gita-game-build/www/index.html', 'utf8');
function grab(startMarker, endMarker) {
  const a = src.indexOf(startMarker);
  const b = src.indexOf(endMarker, a);
  if (a < 0 || b < 0) throw new Error('markers not found: ' + startMarker);
  return src.slice(a, b);
}
const eqSrc = grab('const EQ=', 'const OUTFIT_IMG');
const dlgSrc = grab('const DLG=', 'const QUIZ=');
const quizSrc = grab('const QUIZ=', '/* ================= save');
const EQ = eval('(' + eqSrc.replace(/^const EQ=/, '').replace(/;\s*$/, '') + ')');
const DLG = eval('(' + dlgSrc.replace(/^const DLG=/, '').replace(/;\s*$/, '') + ')');
const QUIZ = eval('(' + quizSrc.replace(/^const QUIZ=/, '').replace(/;\s*$/, '') + ')');
const eqOut = {};
for (const [k, v] of Object.entries(EQ)) {
  eqOut[k] = { nm: v.nm, slot: v.slot, rar: v.rar, img: '../' + v.img, ds: v.ds || null, fixed: v.fixed || 0 };
}
const out = { EQ: eqOut, QUIZ, LAKE: DLG.lake, STABLE: DLG.stable };
writeFileSync('/tmp/gita2d-data.json', JSON.stringify(out, null, 1));
console.log('eq keys:', Object.keys(eqOut).join(','));
console.log('quiz keys:', Object.keys(QUIZ).join(','), 'counts:', Object.values(QUIZ).map(q => q.qs.length).join(','));
console.log('lake lines:', DLG.lake.length, 'stable lines:', DLG.stable.length);
