// Headless simulation: daily legend challenge after full completion.
// Seeds a save with final done + legend not yet played today, opens the
// character panel, clicks the legend entry, asserts the quiz is entered
// (NOT the revisit branch), answers all 3 questions correctly, asserts the
// roll callback ran (lastLegendDay = today, scene closed), then reopens the
// panel and asserts the legendDone note replaces the button.
// Usage: node sim-legend-challenge.js [path-to-index.html]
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
    _btnHtml: null, _btnList: [],
    appendChild(c) { this.children.push(c); return c; },
    remove() {},
    addEventListener() {}, removeEventListener() {}, setAttribute() {}, getAttribute() { return null; },
    querySelector() { return makeEl(); },
    querySelectorAll(sel) {
      if (sel === '.choicebtn') {
        if (this._btnHtml !== this.innerHTML) {
          this._btnHtml = this.innerHTML;
          this._btnList = [...this.innerHTML.matchAll(/<button class="choicebtn" data-a="(\d+)">/g)].map(mm => { const b = makeEl(); b.dataset.a = mm[1]; return b; });
        }
        return this._btnList;
      }
      return [];
    },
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
store['gitaSaveV1'] = JSON.stringify({ v: 2, started: true, guideSeen: true, onboarded: true, name: '寻光者', created: true, done: { armies: true, bowdown: true, heart: true, action: true, mind: true, vishva: true, final: true }, eq: { outfit1: 10, outfit3: 65 }, firstRollDone: true, lastLegendDay: '', certReg: false });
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
function flushTimers() { let n = 0; while (timerQ.length && n < 300) { const fn = timerQ.shift(); try { fn(); } catch (e) { console.log('TIMER ERROR: ' + e.message); } n++; } }
global.flushTimers = flushTimers;

const driver = `
let fails = 0;
function check(name, cond) { console.log((cond ? 'PASS' : 'FAIL') + ' ' + name); if (!cond) fails++; }
const $id = id => document.getElementById(id);
const today = new Date().toISOString().slice(0,10);
check('seeded save: final done, legend not played today', S.done.final === true && S.lastLegendDay !== today);
$id('introGo').onclick();
if ($id('gdOverlay').classList.contains('show')) { $id('gdSkip').onclick(); }
openChar();
check('panel: legend button offered (not legendDone)', $id('charCard').innerHTML.includes('每日传说挑战') && !$id('charCard').innerHTML.includes('今天的传说挑战已完成'));
check('panel: legend button has handler', typeof $id('chLegend').onclick === 'function');
$id('chLegend').onclick(); flushTimers();
check('legend: final scene opens', $id('sceneOv').classList.contains('show') && curSt && curSt.id === 'final');
check('legend: legendMode engaged', legendMode === true);
check('legend: NOT in revisit mode', revisitMode === false);
check('legend: revisit closing line NOT shown', !$id('dlgText').textContent.includes('已经走完'));
check('legend: quiz header shown', $id('dlgName').textContent.includes('考问'));
check('legend: first question is a legend question', QUIZ.legend.qs.some(q => q.q.zh === $id('dlgText').textContent));
check('legend: 3 answer choices rendered', $id('sceneAct').querySelectorAll('.choicebtn').length === 3);
$id('sceneBox').onclick({ target: $id('sceneBg') });
check('legend: stray scene tap does not close scene mid-quiz', $id('sceneOv').classList.contains('show'));
let answered = 0; const seenQ = [];
let guard = 0;
while (answered < 3 && guard < 12) {
  guard++;
  const item = QUIZ.legend.qs.find(q => q.q.zh === $id('dlgText').textContent);
  if (!item) break;
  seenQ.push(item.q.zh);
  const btns = $id('sceneAct').querySelectorAll('.choicebtn');
  const right = btns.find(b => +b.dataset.a === item.a);
  if (!right || typeof right.onclick !== 'function') break;
  right.onclick(); answered++; flushTimers();
}
check('legend: answered exactly 3 questions', answered === 3);
check('legend: all 3 distinct legend questions asked', new Set(seenQ).size === 3);
check('legend: lastLegendDay set to today after roll', S.lastLegendDay === today);
if ($id('dropOverlay').classList.contains('show')) { $id('dropOk').onclick(); }
check('legend: scene closed after challenge (back on map)', !$id('sceneOv').classList.contains('show'));
check('legend: legendMode cleared after close', legendMode === false);
openChar();
check('panel after: legendDone note shown', $id('charCard').innerHTML.includes('今天的传说挑战已完成，明天再来。'));
check('panel after: legend button gone', !$id('charCard').innerHTML.includes('id="chLegend"'));
console.log('SIM FAILS=' + fails);
`;
try { (0, eval)(blocks.join('\n;\n') + '\n;const html0 = ' + JSON.stringify(html) + ';\n' + driver); } catch (e) { console.log('eval error: ' + e.stack); }
