// Headless click-through simulation for the Gita game first station (armies, Root Chakra).
// Usage: node sim-start-station.js [path-to-index.html]
// Drives: intro -> guide skip -> tap armies pin -> scene opens -> tap ANYWHERE
// (figure / background / dialogue box) advances dialogue (the folded 'start'
// prologue lines lead) -> blow conch -> recognize the three figures ->
// two drop popups -> back on map with armies done. Also checks tap-blocker CSS.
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
global.Audio = class { constructor(src) { this.src = src; this.play = () => Promise.resolve(); this.pause = () => {}; this.addEventListener = () => {}; } };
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
// --- CSS tap-blocker checks (static) ---
check('CSS: #sceneFig has pointer-events:none (figure never swallows taps)', /#sceneFig\\{[^}]*pointer-events:none/.test(html0));
check('CSS: #toast has pointer-events:none (toast floats above scene, must not intercept)', /#toast\\{[^}]*pointer-events:none/.test(html0));
check('CSS: .obTipBubble has pointer-events:none (onboarding tip floats above scene)', /\\.obTipBubble\\{[^}]*pointer-events:none/.test(html0));
// --- flow ---
check('fresh save: intro overlay shown', $id('introOverlay').classList.contains('show'));
$id('introGo').onclick();
check('guide overlay shown after intro', $id('gdOverlay').classList.contains('show'));
$id('gdSkip').onclick();
check('guide dismissed + guideSeen set', !$id('gdOverlay').classList.contains('show') && S.guideSeen === true);
const pins = $id('pins').children;
check('map rendered 9 pins', pins.length === 9);
pins[0].onclick(); flushTimers();
check('armies scene opens after pin tap (moveFig timer)', $id('sceneOv').classList.contains('show') && curSt && curSt.id === 'armies');
check('dialogue line 0 is the folded prologue narrator intro', $id('dlgText').textContent.includes('俱卢之野') && dlgIdx === 0);
check('sceneBox has a tap handler (tap-anywhere advance exists)', typeof $id('sceneBox').onclick === 'function');
// tap on the FIGURE (center of screen) must advance
$id('sceneBox').onclick({ target: $id('sceneFig') });
check('tap on figure advances to line 1 (Arjuna)', dlgIdx === 1 && $id('dlgText').textContent.includes('两边都是我的族人'));
// tap on the BACKGROUND must advance
$id('sceneBox').onclick({ target: $id('sceneBg') });
check('tap on background advances to line 2 (Krishna)', dlgIdx === 2 && $id('dlgText').textContent.includes('吹响你的法螺'));
// keep tapping through the armies dialogue (lines 3-5)
$id('sceneBox').onclick({ target: $id('sceneBg') });
check('line 3: Krishna sets the chariot between the armies', dlgIdx === 3 && $id('dlgText').textContent.includes('战车就停在两军之间'));
$id('sceneBox').onclick({ target: $id('sceneBg') });
$id('sceneBox').onclick({ target: $id('dlgBox') });
check('line 5: Arjuna trembling, the bow slipping', dlgIdx === 5 && $id('dlgText').textContent.includes('我的手在抖'));
// tap on the DIALOGUE BOX must advance into interaction
$id('sceneBox').onclick({ target: $id('dlgBox') });
check('tap on dialogue box reaches interaction phase 1: blow-conch shown', $id('sceneAct').style.display === 'block' && typeof $id('actBlow').onclick === 'function');
// back-button area tap must NOT advance dialogue (guarded by #sceneTop check)
check('interaction phase: further scene taps do not skip the action', (() => { const before = $id('sceneAct').style.display; $id('sceneBox').onclick({ target: $id('sceneBg') }); return $id('sceneAct').style.display === before && !S.done.armies; })());
$id('actBlow').onclick(); flushTimers();
const figs = $id('sceneBox').children.filter(c => c.className === 'figHot');
check('phase 2: three figure hotspots appear after the conch', figs.length === 3);
figs.forEach(f => f.onclick({ stopPropagation() {} })); flushTimers();
check('recognizing all three finishes the station: first drop popup shown', $id('dropOverlay').classList.contains('show') && S.done.armies === true);
$id('dropOk').onclick(); flushTimers();
check('second drop popup (folded banner from the cut start station)', $id('dropOverlay').classList.contains('show'));
$id('dropOk').onclick(); flushTimers();
check('after drops: scene closed, back on map', !$id('sceneOv').classList.contains('show'));
check('armies done in save; conch + folded banner + outfit1 all granted', S.done.armies === true && S.eq.conch102 != null && S.eq.flag401 != null && S.eq.outfit1 === 10);
console.log('SIM FAILS=' + fails);
`;
try { (0, eval)(blocks.join('\n;\n') + '\n;const html0 = ' + JSON.stringify(html) + ';\n' + driver); } catch (e) { console.log('eval error: ' + e.stack); }
