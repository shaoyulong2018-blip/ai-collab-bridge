// Headless simulation: revisiting an already-completed station (armies).
// Seeds a save with armies done, enters the station, taps through dialogue,
// asserts: revisit line shows, revisit-01.mp3 voice is requested, a return
// hint is visible, and tapping anywhere closes the scene back to the map.
// Usage: node sim-revisit-station.js [path-to-index.html]
const fs = require('fs');
const path = process.argv[2] || '/home/hatch/workspace/gita-game-build/www/index.html';
const html = fs.readFileSync(path, 'utf8');
const blocks = [...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m => m[1]);

function makeEl() {
  const classes = new Set();
  const el = {
    children: [], style: { setProperty(k, v) { this[k] = v; }, getPropertyValue() { return ''; }, removeProperty() {} }, dataset: {}, _classes: classes,
    classList: {
      add(...cs) { cs.forEach(c => classes.add(c)); },
      remove(...cs) { cs.forEach(c => classes.delete(c)); },
      toggle(c, force) { const on = force === undefined ? !classes.has(c) : !!force; on ? classes.add(c) : classes.delete(c); return on; },
      contains(c) { return classes.has(c); }
    },
    innerHTML: '', textContent: '', value: '', src: '', href: '', placeholder: '',
    clientWidth: 400, clientHeight: 800,
    appendChild(c) { this.children.push(c); return c; },
    remove() {},
    addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return null; },
    querySelector() { return makeEl(); }, querySelectorAll() { return []; },
    closest() { return null; },
    getContext() { return ctxStub(); },
    getBoundingClientRect() { return { left: 0, top: 0, width: 400, height: 800 }; },
    cloneNode() { return makeEl(); }, focus() {}, click() {},
    play() { return Promise.resolve(); }, pause() {}, load() {}
  };
  return el;
}
function ctxStub() { return new Proxy({}, { get(t, k) { if (k === 'canvas') return makeEl(); if (typeof k === 'string') return t[k] !== undefined ? t[k] : function () { return { addColorStop() {} }; }; return undefined; }, set(t, k, v) { t[k] = v; return true; } }); }
const store = {};
store['gitaSaveV1'] = JSON.stringify({ v: 2, done: { armies: true }, guideSeen: true });
global.localStorage = { getItem: k => (k in store ? store[k] : null), setItem: (k, v) => { store[k] = String(v); }, removeItem: k => { delete store[k]; } };
global.sessionStorage = global.localStorage;
const elCache = {};
global.document = {
  getElementById: id => (elCache[id] || (elCache[id] = makeEl())),
  querySelector: () => makeEl(), querySelectorAll: () => [],
  createElement: () => makeEl(), createTextNode: () => makeEl(),
  body: makeEl(), head: makeEl(), documentElement: makeEl(), addEventListener() {}, hidden: false
};
global.window = global;
global.addEventListener = () => {}; global.removeEventListener = () => {};
global.navigator = { language: 'zh-CN' };
global.location = { href: 'https://flowersong.co/show/gita-game/' };
global.Image = class { constructor() { this.width = 100; this.height = 200; } };
global.__audioSrcs = [];
global.Audio = class { constructor(src) { this.src = src; global.__audioSrcs.push(src); this.play = () => Promise.resolve(); this.pause = () => {}; this.addEventListener = () => {}; } };
global.alert = () => {}; global.confirm = () => true;
const timerQ = [];
global.setTimeout = (fn) => { timerQ.push(fn); return timerQ.length; };
global.setInterval = () => 0; global.clearTimeout = () => {}; global.clearInterval = () => {};
global.requestAnimationFrame = () => 0;
global.fetch = () => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve({}) });
function flushTimers() { let n = 0; while (timerQ.length && n < 200) { const fn = timerQ.shift(); try { fn(); } catch (e) { console.log('TIMER ERROR: ' + e.message); } n++; } }
global.flushTimers = flushTimers;

const driver = `
let fails = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if (!cond) fails++; }
const $id = id => document.getElementById(id);
check('seeded save: armies already done', S.done.armies === true);
$id('introGo').onclick();
if ($id('gdOverlay').classList.contains('show')) { $id('gdSkip').onclick(); }
const pins = $id('pins').children;
check('map rendered 9 pins', pins.length === 9);
pins[0].onclick(); flushTimers();
check('revisit: armies scene opens', $id('sceneOv').classList.contains('show') && curSt && curSt.id === 'armies');
check('revisit: sceneDone flag set from save', sceneDone === true);
check('revisit: first dialogue line voiced as usual (folded prologue start-01 requested)', __audioSrcs.includes('audio/voice/start-01.mp3'));
// tap through the dialogue until the revisit closing line appears
let guard = 0;
while (!$id('dlgText').textContent.includes('已经走完') && guard < 10) { $id('sceneBox').onclick({ target: $id('sceneBg') }); guard++; }
check('revisit: closing line shows after dialogue', $id('dlgText').textContent.includes('这一站已经走完。雾不会再回到这里。'));
check('revisit: speaker is Krishna', $id('dlgName').textContent.includes('克里希纳'));
check('revisit: revisitMode engaged', revisitMode === true);
check('revisit: voice revisit-01.mp3 requested', __audioSrcs.includes('audio/voice/revisit-01.mp3'));
check('revisit: return hint visible (dlgNext shown, not display:none)', $id('dlgNext').style.display !== 'none');
check('revisit: hint text tells player tapping returns to the field', $id('dlgNext').textContent.includes('回到战场'));
// the dead-end fix: one tap anywhere must close the scene back to the map
$id('sceneBox').onclick({ target: $id('sceneFig') });
check('revisit: tap anywhere closes scene back to map', !$id('sceneOv').classList.contains('show'));
check('revisit: revisitMode cleared after close', revisitMode === false);
console.log('SIM FAILS=' + fails);
`;
try { (0, eval)(blocks.join('\n;\n') + '\n;const html0 = ' + JSON.stringify(html) + ';\n' + driver); } catch (e) { console.log('eval error: ' + e.stack); }
