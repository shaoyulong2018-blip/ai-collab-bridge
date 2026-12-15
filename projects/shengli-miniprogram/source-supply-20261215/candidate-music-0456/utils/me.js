/* 小人位置跟踪：把投影百分比点换算成「可渲染状态」，带防抖与图边钳制。
 * v2（2026-11-26 稳定性修复）：update(raw, size, gov) 传入 gov 时启用显示缓动——
 *  1) 静止冻结：gov.still 为真且目标在 0.6% 内 → 不动（站住时小人不游走）；
 *     连续 3 次目标都在 0.6% 外才解除冻结（防 still 误判把人卡住）；
 *  2) 缓动跟随：指数趋近（τ≈0.9s）＋最大滑行速度 1.2%/s——单次跳点被摊成
 *     一小段滑行且大多相互抵消，真走路（最坏拉伸区 ≈0.45%/s）不受限；
 *     目标在身边折返（抖动特征）时步长再减半，压住原地小幅来回踱步；
 *  3) 图边状态变化（出图/回图）同样走缓动（2026-12-10 改版：旧版立即
 *     跟随是小人被甩到图边的元凶之一，见 update 内注释）。
 * 不传 gov 时行为与 v1 完全一致（其他页面/调用方不受影响）。
 * 状态：{x, y（百分比）, edge（是否被钳到图边）, arrowDeg（edge 时指向真实方向）} */
var project = require('./project.js');

function createTracker(opts) {
  opts = opts || {};
  var minPx = (typeof opts.minPx === 'number') ? opts.minPx : 3;
  var GLIDE = (typeof opts.glidePctPerSec === 'number') ? opts.glidePctPerSec : 1.2;
  var TAU = (typeof opts.tauSec === 'number') ? opts.tauSec : 0.9;
  var last = null;
  var lastT = 0;
  var stillFar = 0;
  var lastStep = null;   /* 上一次实际渲染步向量（反向阻尼用） */
  var revRun = 0;        /* 连续折返次数（≥2 才阻尼，避开走路拐弯的单次折返） */

  function state(first) {
    return { x: last.x, y: last.y, edge: last.edge, arrowDeg: last.arrowDeg, first: !!first };
  }

  function update(raw, size, gov) {
    if (!raw || typeof raw.x !== 'number' || typeof raw.y !== 'number') return null;
    var c = project.clampToMap(raw);
    var edge = !!c.edge;
    var had = !!last;
    if (!last) {
      last = { x: c.x, y: c.y, edge: edge, arrowDeg: c.arrowDeg };
      lastT = (gov && gov.now) || 0;
      return state(!had);
    }
    var w = (size && size.w) || 0, h = (size && size.h) || 0;
    var dxPx = Math.abs(c.x - last.x) / 100 * w;
    var dyPx = Math.abs(c.y - last.y) / 100 * h;
    if (Math.max(dxPx, dyPx) < minPx && edge === last.edge) {
      if (gov && gov.now) lastT = gov.now;
      return null; /* 没动够，不重渲染 */
    }
    if (!gov) {
      last = { x: c.x, y: c.y, edge: edge, arrowDeg: c.arrowDeg };
      lastT = (gov && gov.now) || 0;
      stillFar = 0;
      return state(false);
    }
    /* 2026-12-10 智能定位定版（Bruce 铁律：任何把小人甩出去的动作都不许存在）：
     * 图边状态变化不再立即跟随——旧版 edge 一翻转就整点瞬移贴边，GPS 在边界
     * 线附近抖动时小人被反复甩到图边又甩回。现 edge 只随缓动后的点位走，
     * 出/入图一律走下方同一条缓动路径，位置永不跳变。 */
    var now = gov.now || 0;
    var dt = lastT ? Math.min(Math.max((now - lastT) / 1000, 0), 10) : 1;
    var ddx = c.x - last.x, ddy = c.y - last.y;
    var d = Math.sqrt(ddx * ddx + ddy * ddy);
    if (gov.still) {
      if (d < 0.6) { stillFar = 0; lastT = now; return null; }   /* 冻结：lastT 照常推进，解冻后平滑追赶不跳步 */
      stillFar++;
      if (stillFar < 3) { lastT = now; return null; }
    } else {
      stillFar = 0;
    }
    var alpha = 1 - Math.exp(-dt / TAU);
    var step = d * alpha;
    var maxStep = GLIDE * dt;
    if (step > maxStep) step = maxStep;
    /* 反向阻尼：目标就在身边（<1.6%）却朝上一步的反方向拉 → 这是抖动折返
     * 不是真移动，步长减半。实测须即时生效：抖动折返与同向步交替出现，
     * 要求「连续两次折返」会把阻尼基本放空（自测 seed22 路程 0.8%→16.6%）。 */
    if (lastStep && d < 1.6 && (ddx * lastStep.x + ddy * lastStep.y) < 0) step *= 0.5;
    var nx = last.x + (d > 0 ? ddx * step / d : 0);
    var ny = last.y + (d > 0 ? ddy * step / d : 0);
    var mxPx = Math.abs(nx - last.x) / 100 * w;
    var myPx = Math.abs(ny - last.y) / 100 * h;
    if (Math.max(mxPx, myPx) < minPx) { lastT = now; return null; }
    lastStep = { x: nx - last.x, y: ny - last.y };
    last = { x: nx, y: ny, edge: edge, arrowDeg: c.arrowDeg };
    lastT = now;
    return state(false);
  }

  function current() { return last ? state(false) : null; }
  function reset() { last = null; lastT = 0; stillFar = 0; lastStep = null; revRun = 0; }

  return { update: update, current: current, reset: reset };
}

module.exports = { createTracker: createTracker };
