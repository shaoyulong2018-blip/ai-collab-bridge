/* 显示专用位置跟踪器 v2（2026-11-26 稳定性修复）：
 * 与判定链（judge.js）完全分离——judge 管「到没到站」，本模块只管「小人画在哪」。
 * v1 问题（2026-11-26 南北湖实测）：原始 GPS 抖动/漂移只经 6 秒加权平均就上屏，
 * 在锚点稀疏、三角片被拉伸的区域（如云岫庵一带，抖动放大 0.26%/m、各向异性 41 倍），
 * 人站着不动小人也会在图上游走好几个百分点。
 * v2 防线（只动显示、不动判定）：
 *  1) 中位数预滤：最近 3 个原始采样取中位数再进窗口，单次多径跳变直接滤掉；
 *  2) 速度门：与上一原始采样推算速度 > 30 m/s 的采样丢弃（人不坐火箭）；
 *  3) 精度权重地板 acc≥15：防单个「假高精度」坏点以 1/acc² 权重独霸窗口；
 *  4) 双窗＋稳定点：走动时用 6s 短窗（跟手）；判出静止后输出一个向 30s 长窗
 *     均值极慢趋近（τ≈25s）的稳定点，漂移基本被钉住。静止判定看长窗点自身
 *     轨迹：≥12s 内净位移 ≤9m 且总路程 ≤30m。不能用
 *     「窗口采样抱团」判静止——步行时 6s 窗采样同样抱团，会误冻行人（自测实证）。
 * point() → {lat,lng,n,spreadM,still}；feed({lat,lng,acc,t}) / reset() */
var geo = require('./geo.js');

function createDisplayTracker(opts) {
  opts = opts || {};
  var ACC_MAX = opts.accMax || 80;          /* 显示层门槛：比判定宽，保住小人不消失 */
  var WIN_MS = opts.winMs || 6000;          /* 短窗：跟手优先 */
  var LONG_MS = opts.longWinMs || 30000;    /* 长窗：静止时摊薄漂移 */
  var KEEP_MS = opts.keepMs || 45000;
  var MAX_KEEP = opts.maxSamples || 60;
  var RAW_KEEP = 3;                          /* 中位数预滤窗口 */
  var MAX_SPEED = opts.maxSpeedMps || 30;    /* 原始采样速度门（m/s） */
  var ACC_FLOOR = 15;                        /* 权重地板（m） */
  var samples = [];                          /* 已预滤采样（留 KEEP_MS） */
  var rawBuf = [];                           /* 最近原始采样（预滤用） */
  var lastRaw = null;
  var hist = [];                             /* 长窗点自身轨迹（判 still 用），留 15s */
  var histS = [];                            /* 短窗点自身轨迹（判 still 用），留 15s */
  var stableP = null;                        /* 静止时对外输出的稳定点（向长窗点极慢趋近） */
  var stillOn = false;                       /* 静止状态机（带滞回，防临界反复横跳） */
  var exitHot = 0;                           /* d5S 连续超阈拍数（退出防误触：须连续 2 拍） */
  var offSince = 0;                          /* 最近一次退出静止的时刻（5s 内回归续用旧稳定点） */

  function median3(a, b, c) {
    return a + b + c - Math.min(a, b, c) - Math.max(a, b, c);
  }

  function feed(s) {
    if (!s || typeof s.lat !== 'number' || typeof s.lng !== 'number') return;
    if (typeof s.acc === 'number' && s.acc > ACC_MAX) return;
    var t = (typeof s.t === 'number') ? s.t : Date.now();
    /* 速度门：与上一原始采样比，超速即丢（不进预滤缓冲，防坏点污染中位数） */
    if (lastRaw && t > lastRaw.t) {
      var dt = (t - lastRaw.t) / 1000;
      if (dt > 0 && geo.distMeters(lastRaw, s) / dt > MAX_SPEED) return;
    }
    lastRaw = { lat: s.lat, lng: s.lng, t: t };
    rawBuf.push({ lat: s.lat, lng: s.lng, acc: s.acc, t: t });
    if (rawBuf.length > RAW_KEEP) rawBuf.shift();
    var f;
    if (rawBuf.length >= RAW_KEEP) {
      var a = rawBuf[0], b = rawBuf[1], c = rawBuf[2];
      f = {
        lat: median3(a.lat, b.lat, c.lat),
        lng: median3(a.lng, b.lng, c.lng),
        acc: median3(a.acc || ACC_MAX, b.acc || ACC_MAX, c.acc || ACC_MAX),
        t: t
      };
    } else {
      f = { lat: s.lat, lng: s.lng, acc: s.acc, t: t };
    }
    samples.push(f);
    var cutoff = t - KEEP_MS;
    while (samples.length && (samples[0].t < cutoff || samples.length > MAX_KEEP)) samples.shift();
  }

  function wavg(list) {
    var sw = 0, la = 0, ln = 0, i, s, w;
    for (i = 0; i < list.length; i++) {
      s = list[i];
      var acc = Math.max(typeof s.acc === 'number' ? s.acc : 30, ACC_FLOOR);
      w = 1 / (acc * acc);
      sw += w; la += s.lat * w; ln += s.lng * w;
    }
    return sw > 0 ? { lat: la / sw, lng: ln / sw } : null;
  }

  function point() {
    if (!samples.length) return null;
    var lt = samples[samples.length - 1].t;
    var shortList = [], longList = [], i, s;
    for (i = 0; i < samples.length; i++) {
      s = samples[i];
      if (lt - s.t <= LONG_MS) longList.push(s);
      if (lt - s.t <= WIN_MS) shortList.push(s);
    }
    var shortP = wavg(shortList.length ? shortList : samples);
    var longP = wavg(longList);
    if (!shortP) return null;
    if (!longP) longP = shortP;
    /* spreadM：短窗采样到短窗点的最大距离（诊断用） */
    var spread = 0;
    for (i = 0; i < shortList.length; i++) {
      var d = geo.distMeters(shortList[i], shortP);
      if (d > spread) spread = d;
    }
    /* still 状态机（带滞回）：判据看长/短窗点自身轨迹——
     * 进：A 长窗点 ≥12s 净位移 ≤9m 且路程 ≤30m；或 B 长窗点 5s 位移 ≤2.5m
     *     且短窗点 5s 位移 ≤3.5m（停下后约 8s 即可进，不必等满 12s）。
     * 出：长窗点净位移 >14m 或路程 >45m，或短窗点 5s 位移 ≥6m（持续真移动，
     *     退出要快，否则人走出几十米小人还钉在原地——disp-sim 实证）。
     * 步行 1.4m/s 时 5s 位移 7m、12s 净位移 ≈14m，两路判据都不会误进。 */
    if (!hist.length || lt - hist[hist.length - 1].t >= 500) {
      hist.push({ lat: longP.lat, lng: longP.lng, t: lt });
      histS.push({ lat: shortP.lat, lng: shortP.lng, t: lt });
    }
    while (hist.length && lt - hist[0].t > 15000) { hist.shift(); histS.shift(); }
    function disp5(h) {
      if (h.length < 2) return 999;
      var i0 = h.length - 1;
      while (i0 > 0 && lt - h[i0].t < 5000) i0--;
      return geo.distMeters(h[i0], h[h.length - 1]);
    }
    var net = 999, path = 999;
    if (hist.length >= 3) {
      net = geo.distMeters(hist[0], hist[hist.length - 1]);
      path = 0;
      for (i = 1; i < hist.length; i++) path += geo.distMeters(hist[i - 1], hist[i]);
    }
    var span = hist.length ? lt - hist[0].t : 0;
    var d5L = disp5(hist), d5S = disp5(histS);
    if (!stillOn) {
      if ((span >= 12000 && net <= 9 && path <= 30) || (span >= 5000 && d5L <= 2.5 && d5S <= 3.5)) {
        stillOn = true;
        if (!stableP || lt - offSince > 5000) stableP = { lat: longP.lat, lng: longP.lng };
      }
    } else if (net > 14 || path > 45 || exitHot >= 2 || (d5L > 5 && d5S > 3.5)) {
      /* 退出要快但防误触：短窗点 5s 位移 ≥6m＝持续 ≥1.2m/s 的真移动，须连续
       * 2 拍（站立抖动偶尔单拍冲到 6m，连续两拍几乎不会）；退出慢了会出现
       * 「人走了小人还钉在原地」（disp-sim 实证），误退则稳定点反复重置、
       * 小人原地踱步（自测 seed22 实证），故取连续 2 拍。 */
      stillOn = false;
      offSince = lt;
      exitHot = 0;
    }
    if (stillOn) exitHot = (d5S >= 6) ? exitHot + 1 : 0;
    var still = stillOn;
    /* 输出点：静止时给稳定点（每拍向长窗点趋近 4%，τ≈25s，漂移基本钉住）；
     * 短窗点离稳定点 >22m（人其实动了、判定滞后）立即退出静止。 */
    var p;
    if (still) {
      stableP = {
        lat: stableP.lat + (longP.lat - stableP.lat) * 0.04,
        lng: stableP.lng + (longP.lng - stableP.lng) * 0.04
      };
      if (geo.distMeters(shortP, stableP) > 22) { still = false; stillOn = false; offSince = lt; stableP = null; p = shortP; }
      else p = { lat: stableP.lat, lng: stableP.lng };
    } else {
      if (lt - offSince > 5000) stableP = null;
      p = shortP;
    }
    p.n = shortList.length;
    p.spreadM = Math.round(spread);
    p.still = still;
    return p;
  }

  function reset() { samples = []; rawBuf = []; lastRaw = null; hist = []; histS = []; stableP = null; stillOn = false; offSince = 0; exitHot = 0; }

  return { feed: feed, point: point, reset: reset };
}

module.exports = { createDisplayTracker: createDisplayTracker };
