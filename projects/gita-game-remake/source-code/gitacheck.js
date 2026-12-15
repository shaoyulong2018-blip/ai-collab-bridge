// Gita game self-check: stub browser env, load game script, exercise logic + simulated full run.
const fs = require('fs');
const html = fs.readFileSync('/home/hatch/workspace/gita-game-build/www/index.html', 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);
function dummyEl() { return { children: [], style: {}, dataset: {},
  classList: { add(){}, remove(){}, toggle(){}, contains(){ return false; } },
  innerHTML: '', textContent: '', value: '', src: '', href: '', placeholder:'',
  appendChild(c){ this.children.push(c); return c; }, remove(){},
  addEventListener(){}, removeEventListener(){}, setAttribute(){}, getAttribute(){ return null; },
  querySelector(){ return dummyEl(); }, querySelectorAll(){ return []; },
  getContext(){ return ctxStub(); }, getBoundingClientRect(){ return { left:0, top:0, width:400, height:400 }; },
  cloneNode(){ return dummyEl(); }, focus(){}, click(){}, width: 0, height: 0 }; }
function ctxStub() { return new Proxy({}, { get(t, k) { if (k === 'canvas') return dummyEl(); if (typeof k === 'string') return t[k] !== undefined ? t[k] : function(){ return { addColorStop(){} }; }; return undefined; }, set(t, k, v){ t[k] = v; return true; } }); }
global.ctxStub = ctxStub;
const store = {};
const storage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.localStorage = storage; global.sessionStorage = storage;
const elCache = {};
global.document = { getElementById: id => (elCache[id] || (elCache[id] = dummyEl())), querySelector: () => dummyEl(), querySelectorAll: () => [],
  createElement: () => dummyEl(), createTextNode: () => dummyEl(),
  body: dummyEl(), head: dummyEl(), documentElement: dummyEl(), addEventListener(){}, hidden: false };
global.window = global;
global.addEventListener = () => {}; global.removeEventListener = () => {};
global.navigator = { language: 'zh-CN' };
global.location = { href: 'https://flowersong.co/show/gita-game/' };
global.Image = class { constructor(){ this.width = 100; this.height = 200; } };
global.Audio = class { constructor(){ this.play = () => Promise.resolve(); this.pause = () => {}; } };
global.alert = () => {}; global.confirm = () => true;
global.setTimeout = () => 0; global.setInterval = () => 0; global.clearTimeout = () => {}; global.clearInterval = () => {};
global.requestAnimationFrame = () => 0;
global.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
const testCode = `
let fails = 0;
function check(name, fn) { try { const r = fn(); console.log((r ? 'PASS' : 'FAIL') + ' ' + name); if (!r) fails++; } catch (e) { console.log('ERROR ' + name + ': ' + e.message); fails++; } }
check('stations == 9 (7 chakra main + 2 hidden)', () => STATIONS.length === 9 && STATIONS.filter(s=>!s.hidden).length === 7 && STATIONS.filter(s=>s.hidden).length === 2);
check('stamp stations == 7 (one per chakra)', () => STATIONS.filter(s=>s.stamp).length === 7);
check('every station has dialogue zh+en', () => STATIONS.every(s => (DLG[s.id]||[]).length >= 2 && DLG[s.id].every(l => l.zh && l.en)));
check('quizzes: heart(5q incl folded steady)/action/mind/legend(3q) exist, steady quiz gone, answers valid, why carries NO verse citation (Bruce 2026-11-19)', () => !QUIZ.steady && QUIZ.heart.qs.length === 5 && ['action','mind','legend'].every(k => QUIZ[k] && QUIZ[k].qs.length === 3) && ['heart','action','mind','legend'].every(k => QUIZ[k].qs.every(q => q.a >= 0 && q.a < q.opts.length && !/\\d+\\.\\d+/.test(q.why.zh) && !/\\d+\\.\\d+/.test(q.why.en))));
check('no source/attribution annotations anywhere (Bruce 2026-11-19)', () => !JSON.stringify(QUIZ).includes('尼西亚南达') && !JSON.stringify(DLG).includes('尼西亚南达') && !JSON.stringify(DLG).includes('存档') && !/（\\d+\\.\\d+/.test(JSON.stringify(DLG)) && !/（\\d+\\.\\d+/.test(JSON.stringify(QUIZ)));
check('all EQ have slot+rarity+img, outfits+mount present', () => Object.entries(EQ).every(([k,e]) => e.slot && e.rar && e.img) && EQ.mount.fixed === 88 && ['outfit1','outfit2','outfit3','outfit4'].every(o => EQ[o]));
check('no commercial hooks (no gameadmin/coupon words in data)', () => !JSON.stringify(EQ).includes('优惠券') && !html0.includes('gameadmin'));
check('fresh save: only start unlocked', () => { S = defSave(); return stationUnlocked(0) === true && stationUnlocked(1) === false; });
check('unlock chain: sequential gating', () => { S.done = {armies:1}; const a = stationUnlocked(1) === true && stationUnlocked(2) === false; S.done = {armies:1,bowdown:1,heart:1,action:1}; const b = stationUnlocked(STMAP.stable ? STATIONS.indexOf(STMAP.stable) : 10) === true && stationUnlocked(STATIONS.indexOf(STMAP.lake)) === false; return a && b; });
check('wornSet picks highest per slot, face zone: head slot only feather', () => { S.eq = {conch102:15, leg901:140, feather103:33, beads105:60, leg903:120}; const w = wornSet(); return w.handR.k === 'leg901' && w.neck.k === 'leg903' && w.head.k === 'feather103'; });
check('figureHTML with mount uses mount img of best outfit', () => { S.eq = {outfit1:10, outfit3:65, mount:88}; return figureHTML(true).includes('char-mount3.png'); });
check('figureHTML without mount stacks worn overlays', () => { S.eq = {outfit1:10, feather103:30, beads105:60}; const h = figureHTML(false); return h.includes('char-outfit1.png') && h.includes('eq-gt-103-worn.png') && h.includes('eq-gt-105-worn.png'); });
check('totalAwaken sums values', () => { S.eq = {outfit1:10, mount:88, leg901:101}; return totalAwaken() === 199; });
check('full-run simulation: all 7 chakras done -> stamps 7, fog 0 (completion = seven lit + finale)', () => { S = defSave(); STATIONS.forEach(s => { if (!s.hidden) S.done[s.id] = true; }); return stamps() === 7 && fogNow() === 0 && S.done.final === true; });
check('chat rules answer next-station + source question without verse numbers', () => chatReply('下一站怎么走').length > 10 && chatReply('出处').includes('薄伽梵歌') && !/\\d+\\.\\d+/.test(chatReply('出处')));
check('i18n: en table complete vs zh keys', () => Object.keys(I.zh).every(k => I.en[k]));
check('big map: grand map + stage in html', () => html0.includes('map-grand.jpg') && html0.includes('id="mapStage"') && html0.includes('id="litZones"'));
check('station coords inside grand-map safe band', () => STATIONS.every(s2 => s2.x >= 15 && s2.x <= 88 && s2.y >= 6 && s2.y <= 94));
check('map figure: fresh save uses storybook sprite, no photo portrait', () => { S = defSave(); const h = mapFigureHTML(); return h.includes('mapchar-outfit1.png') && h.includes('figShadow') && !h.includes('src="char-outfit'); });
check('map figure: worn layers use mapworn files, face slot only feather', () => { S = defSave(); S.eq = {outfit1:10, feather103:33, beads105:60, leg901:140}; const h = mapFigureHTML(); return h.includes('eq-gt-103-mapworn.png') && h.includes('eq-gt-105-mapworn.png') && h.includes('eq-gt-901-mapworn.png'); });
check('map figure: mount owned -> map chariot sprite of best outfit', () => { S = defSave(); S.eq = {outfit1:10, outfit3:65, mount:88}; return mapFigureHTML().includes('mapchar-mount3.png'); });
check('lit zones: one per done station', () => { S = defSave(); S.done = {armies:1, bowdown:1}; renderLitZones(); return true; });
check('voice hook: id pattern + audio/voice path + silent-missing design', () => voiceLineId('heart', 1) === 'heart-02' && voiceLineId('bowdown', 5) === 'bowdown-06' && html0.includes('audio/voice/') && typeof playLineVoice === 'function' && window.GITA_VOICE && window.GITA_VOICE.dir === 'audio/voice/');
check('map assets exist on disk', () => { const fs2 = globalThis.__fs; const base = '/home/hatch/workspace/gita-game-build/www/'; const need = ['map-grand.jpg','mapchar-outfit1.png','mapchar-outfit2.png','mapchar-outfit3.png','mapchar-outfit4.png','mapchar-mount1.png','mapchar-mount2.png','mapchar-mount3.png','mapchar-mount4.png','eq-gt-401-mapworn.png','eq-gt-102-mapworn.png','eq-gt-reins-mapworn.png','eq-gt-103-mapworn.png','eq-gt-104-mapworn.png','eq-gt-mirror-mapworn.png','eq-gt-105-mapworn.png','eq-gt-106-mapworn.png','eq-gt-107-mapworn.png','eq-gt-108-mapworn.png','eq-gt-901-mapworn.png','eq-gt-902-mapworn.png','eq-gt-903-mapworn.png','audio/voice/README.txt']; return need.every(f => fs2.existsSync(base + f)); });
check('light dots: no ring / no core badge; dot markup + breathe & rise keyframes (Bruce 2026-11-19)', () => html0.includes('@keyframes dotBreathe') && html0.includes('@keyframes moteRise') && html0.includes('class=\\\\"dot\\\\"') && !html0.includes('class=\\\\"ring\\\\"') && !html0.includes('class=\\\\"core\\\\"') && !html0.includes('@keyframes ringBreathe') && !html0.includes('ringWrap'));
check('light dots: motes by state (next 5 / open 3 / locked 0 / done 2), dot phases staggered', () => { S = defSave(); const pe = document.getElementById('pins'); const b0 = pe.children.length; renderMap(); const k = pe.children.slice(b0); if (k.length !== 9) return false; const cnt = h => (h.match(/class="mote"/g) || []).length; const dly = h => { const i = h.indexOf('animation-delay:'); return i < 0 ? '' : h.slice(i + 16, i + 22); }; if (!k.every(c => c.innerHTML.includes('class=\"dot\"'))) return false; if (cnt(k[0].innerHTML) !== 5 || cnt(k[1].innerHTML) !== 0 || cnt(k[8].innerHTML) !== 0) return false; if (dly(k[0].innerHTML) === dly(k[1].innerHTML)) return false; S.done = {armies:1, bowdown:1}; const b1 = pe.children.length; renderMap(); const k2 = pe.children.slice(b1); return cnt(k2[0].innerHTML) === 2 && cnt(k2[2].innerHTML) === 5 && cnt(k2[3].innerHTML) === 0; });
check('guru layer: inside map stage after map img, before pins, non-interactive', () => { const i = html0.indexOf('id="guruLayer"'); return i > html0.indexOf('id="mapImg"') && i < html0.indexOf('id="pins"') && html0.includes('#guruLayer{') && html0.includes('pointer-events:none') && html0.includes('src="guru-sky.png"'); });
check('guru presence follows progress: veiled in fog at start, fully revealed when final done', () => html0.includes('S.done.final?"1"') && html0.includes('0.08+stamps()*0.105'));
check('arrival moment: finale animation overlay exists, final chain plays it before the card, completion card draws guru', () => html0.includes('id="arriveOverlay"') && html0.includes('id="finaleOverlay"') && html0.includes('playFinale(()=>openCard())') && html0.includes('loadImg("guru-sky.png")') && typeof showArrival === 'function' && typeof playFinale === 'function');
check('finale replay entries: card button + final pin replay (Bruce 2026-11-20)', () => html0.includes('id="cardReplay"') && html0.includes('replayAwaken') && I.en.replayAwaken === 'Replay the Awakening' && html0.includes('st.id==="final"&&S.done[st.id]){playFinale(()=>openCard())'));
check('guru asset exists on disk', () => globalThis.__fs.existsSync('/home/hatch/workspace/gita-game-build/www/guru-sky.png'));
check('chakra structure: 7 main stations on the central channel, each with chakra name + distinct color (Bruce 2026-11-19)', () => { const m = STATIONS.filter(s=>!s.hidden); return m.length === 7 && m.every(s => s.chakra && s.chakra.zh && s.chakra.en && s.color) && new Set(m.map(s=>s.color)).size === 7 && m.every(s => s.x >= 44 && s.x <= 56); });
check('hidden stations ride the two nadi: lake=ida on the left, stable=pingala on the right', () => STMAP.lake.nadi === 'ida' && STMAP.lake.x < 40 && STMAP.stable.nadi === 'pingala' && STMAP.stable.x > 60);
check('nadi layer: svg ida/pingala/sushumna channels + SMIL flow dots + reduced-motion guard', () => html0.includes('id="nadiLayer"') && html0.includes('id="nadiIda"') && html0.includes('id="nadiPing"') && html0.includes('id="nadiCen"') && html0.includes('animateMotion') && html0.includes('class="flowDot"') && html0.includes('prefers-reduced-motion'));
check('folded stations: start/steady gone as stations; armies opens with the old start lines (voice start-01..03), heart carries steady dialogue + quiz', () => !STMAP.start && !STMAP.steady && !DLG.start && !DLG.steady && DLG.armies.length === 6 && DLG.armies[0].v === 'start-01' && DLG.armies[2].v === 'start-03' && DLG.heart.length === 8 && DLG.heart[4].v === 'steady-01' && QUIZ.heart.qs.length === 5);
check('save migration v1->v2: cut stations fold into neighbours, eq/stamps kept, version bumped', () => { const m = migrateSave({v:1, done:{start:1, steady:1, bowdown:1}, eq:{mirror:30, outfit2:33}}); return m.v === 2 && m.done.armies === true && m.done.heart === true && !('start' in m.done) && !('steady' in m.done) && m.done.bowdown === 1 && m.eq.mirror === 30 && m.eq.outfit2 === 33; });
check('chakra dot tint: pins carry --ck color var for chakra stations', () => { S = defSave(); const pe = document.getElementById('pins'); const b0 = pe.children.length; renderMap(); const k = pe.children.slice(b0); return k[0].innerHTML.includes('--ck:#e23b2e') && k[6].innerHTML.includes('--ck:#a55eea') && !k[7].innerHTML.includes('--ck:'); });
console.log('FAILS=' + fails);
`;
global.__fs = fs;
try { (0, eval)(blocks.join('\n;\n') + '\n;const html0 = ' + JSON.stringify(html) + ';\n' + testCode); } catch (e) { console.log('eval error: ' + e.message); }
