/* 智能定位纠偏引擎 Smart Location Engine（2026-12-10，Bruce《智能定位纠偏系统》定版）：
 * 原始 GPS 禁止直控人物。处理链：原始采样 → 有效性检查 → 精度分级 → 跳点过滤
 * （速度门＋待验证队列）→ 二维卡尔曼滤波（双轴 位移+速度）→ 静止锁定 → 地图匹配
 * （路网吸附，带连通性/方向/迟滞）→ 地理围栏（真实坐标多边形＋缓冲带＋连续确认）
 * → 有效位置确认 → 显示位置（步行速度上限追赶，禁瞬移/穿墙动画）。
 * 全程真实米制。坐标系：输入输出均为 GCJ-02（微信 onLocationChange 默认 gcj02、
 * 清单锚点同系，全链不做二次转换）。
 * 引擎与页面解耦：feed(raw{lat,lng,acc,t}) 喂采样、tick(now) 推进状态机，
 * state() 取全量状态，confirmedSample() 给中转/队伍共享用，
 * feed 的返回值 verdict.judgeOk 是「该采样可喂到场判定链」的门（游戏保护）。
 * 全部阈值集中在 DEFAULTS，页面经 config.js 的 smartLoc 覆盖，不散落硬编码。 */
var geo = require('./geo.js');

var DEFAULTS = {
  /* 精度分级（米）：≤good 正常 / ≤ok 接受加强判断 / ≤low 低可信需连续验证 /
   * ≤reject 原则上不直接更新人物（只作待验证证据）/ >reject 拒绝 */
  accGoodM: 10, accOkM: 20, accLowM: 35, accRejectM: 50,
  /* 速度带（m/s）：>maxPlausible 进异常验证（步行 0.5–2、快走 2–3、跑 3–6） */
  maxPlausibleSpeedMps: 6,
  /* 团簇链式速度（m/s）：高 acc 团簇相邻点扣精度份额后的折算速度上限 */
  clusterChainSpeedMps: 6,
  /* 待验证队列：连续 reconfirmNeed 个相互一致的高可信点 → 重新确认真实位置 */
  reconfirmNeed: 3, reconfirmWindowMs: 12000, reconfirmClusterBaseM: 18,
  /* 静止锁定：窗口内滤波点散布 ≤stillRadiusM 持续 stillEnterMs → 锁定；
   * 创新量 >stillExitM 连续 2 拍 → 快速解除 */
  stillRadiusM: 4, stillEnterMs: 2500, stillExitM: 8,
  /* 卡尔曼：加速度过程噪声（m/s²）；精度分级对测量噪声的放大系数 */
  kalmanAccelNoise: 0.9, accScaleOk: 1.3, accScaleLow: 3.5,
  /* 一致性团簇接管（tier≥3 专用）：持续收不到低 tier 点时，连续
   * reconfirmNeed 个相互一致的高 acc 点可确认位置，测量噪声再放大 */
  accScaleCluster: 5,
  /* 团簇有效精度钳制（米）：按整团实测散布估出的有效精度只许在此区间 */
  clusterNoiseMinM: 12, clusterNoiseMaxM: 45,
  /* 地图匹配：基础匹配距离＋精度占比（封顶 matchMaxM）；切换路段需更近
   * switchGainM 且连续 switchConfirm 次（防平行路横跳） */
  matchBaseM: 8, matchAccFactor: 0.35, matchMaxM: 15, matchSwitchGainM: 2, matchSwitchConfirm: 2,
  /* 地理围栏：多边形外 fenceBufferM 内为缓冲带（不判出界）；连续
   * fenceExitConfirm 个已确认点在缓冲带外 → 真离开 */
  fenceBufferM: 20, fenceExitConfirm: 3,
  /* 信号状态机：>weakAfter 信号弱 / >lostAfter 中断 / >unusableAfter 明确不可用 */
  weakAfterMs: 5000, lostAfterMs: 15000, unusableAfterMs: 30000,
  /* 沿路推算：距上次已接受点超过此时长，推算立即停（不自己往前走） */
  reckonStopAfterMs: 5000,
  /* 显示追赶：最大追赶速度（步行量级＋容差）与吸附阈值 */
  displayMaxSpeedMps: 3, displaySnapM: 0.3,
  /* 恢复大位移：中断恢复确认后显示与目标相距超过此值 → 直接重新定位 */
  relocateFarM: 15,
  /* 信号恢复：中断后连续 recoverConfirmNeed 个已接受点才算恢复确认 */
  recoverConfirmNeed: 2
};

function tierOf(acc, C) {
  if (acc <= C.accGoodM) return 0;
  if (acc <= C.accOkM) return 1;
  if (acc <= C.accLowM) return 2;
  if (acc <= C.accRejectM) return 3;
  return 4;
}

function createEngine(opts) {
  opts = opts || {};
  var C = {};
  var src = opts.config || {};
  Object.keys(DEFAULTS).forEach(function (k) { C[k] = (typeof src[k] === 'number') ? src[k] : DEFAULTS[k]; });
  var fence = (opts.fence && opts.fence.length >= 3) ? opts.fence : null;   /* [[lat,lng],...] */
  var roads = null;
  if (opts.roads) {
    var lines = opts.roads.lines || opts.roads;
    if (lines && lines.length) {
      roads = [];
      lines.forEach(function (line) {
        var pts = [];
        (line || []).forEach(function (p) {
          if (p && typeof p[0] === 'number' && typeof p[1] === 'number') pts.push({ lat: p[0], lng: p[1] });
        });
        for (var i = 0; i + 1 < pts.length; i++) roads.push({ a: pts[i], b: pts[i + 1], line: roads.length });
      });
    }
  }

  /* ---------- 内部状态（对外经 state() 暴露同名快照） ---------- */
  var origin = null;                 /* 局部米制原点（首个已接受点） */
  var rawPosition = null;            /* 最近原始采样 {lat,lng,acc,t} */
  var lastRawSeen = null;            /* 最近见到的原始采样（判重/倒序用） */
  var lastAccepted = null;           /* 最近已接受采样 {lat,lng,acc,t,tier} */
  var filteredPosition = null;       /* 滤波位置 {lat,lng,t} */
  var matchedPosition = null;        /* 匹配位置 {lat,lng,t}（未匹配时=滤波位置） */
  var matchedSeg = -1, matchedFlag = false, matchPendingSeg = -1, matchPendingN = 0;
  var lastValidPosition = null;      /* 最后有效位置 {lat,lng,acc,t}（围栏内确认过） */
  var displayPosition = null;        /* 显示位置 {lat,lng,t} */
  var locationAccuracy = null;       /* 最近已接受采样的精度（米） */
  var locationTimestamp = 0;         /* 最近已接受采样的时刻 */
  var movementState = 'UNKNOWN';     /* STILL/WALKING/BRISK/RUNNING/UNKNOWN */
  var headingDeg = null;             /* 稳定移动方向（度，0=北顺时针） */
  var permDenied = false;
  var pending = [];                  /* 待验证队列（跳点候选） */
  var pendingSince = 0;
  var clusterRun = [];               /* 高 acc 一致性团簇候选run（tier≥3 专用） */
  var reckonDir = null;              /* 沿路推算：当前匹配路段的行进方向（米制单位向量） */
  var reckonEnd = null;              /* 沿路推算：行进方向上的路段远端点（米制） */
  var reckonSteps = 0;               /* 沿路推算累计推进次数（调试/自检用） */
  var fenceState = 'IN';             /* IN/BUFFER/OUT（当前滤波点所处） */
  var fenceOutRun = 0;               /* 连续带外确认计数 */
  var outside = false;               /* 已确认真离开景区 */
  var wasLost = false, recoverRun = 0;
  var lastRejectReason = '', rejectCounts = {};
  var teleportAt = 0;                /* 最近一次「直接重定位」时刻（恢复/重确认） */
  var createdAt = Date.now();
  var lastTickT = 0;
  var maxSeenT = 0;                  /* 引擎见过的最大时间戳（过期判定参照，不用墙钟） */

  /* 卡尔曼（双轴独立 位移+速度 模型） */
  var KF = null;
  function kfInit(x, y, t, r) {
    KF = {
      x: { p: x, v: 0, P: [[r * r, 0], [0, 4]] },
      y: { p: y, v: 0, P: [[r * r, 0], [0, 4]] },
      t: t
    };
  }
  function kfAxis(A, dt, q) {
    /* 预测：F=[[1,dt],[0,1]]，Q=q²·[[dt⁴/4,dt³/2],[dt³/2,dt²]] */
    A.p = A.p + A.v * dt;
    var p00 = A.P[0][0], p01 = A.P[0][1], p10 = A.P[1][0], p11 = A.P[1][1];
    var n00 = p00 + dt * (p10 + p01) + dt * dt * p11 + q * q * Math.pow(dt, 4) / 4;
    var n01 = p01 + dt * p11 + q * q * Math.pow(dt, 3) / 2;
    var n10 = p10 + dt * p11 + q * q * Math.pow(dt, 3) / 2;
    var n11 = p11 + q * q * dt * dt;
    A.P = [[n00, n01], [n10, n11]];
  }
  function kfUpdate(A, z, R) {
    var y = z - A.p;
    var S = A.P[0][0] + R;
    var K0 = A.P[0][0] / S, K1 = A.P[1][0] / S;
    A.p = A.p + K0 * y;
    A.v = A.v + K1 * y;
    var p00 = A.P[0][0], p01 = A.P[0][1], p10 = A.P[1][0], p11 = A.P[1][1];
    A.P = [[(1 - K0) * p00, (1 - K0) * p01], [p10 - K1 * p00, p11 - K1 * p01]];
    return y;
  }

  /* 局部米制换算（与 project.js 同口径） */
  function toXY(lat, lng) {
    var rad = Math.PI / 180;
    return {
      x: (lng - origin.lng) * rad * 6371000 * Math.cos(origin.lat * rad),
      y: (lat - origin.lat) * rad * 6371000
    };
  }
  function toLatLng(x, y) {
    var rad = Math.PI / 180;
    return {
      lat: origin.lat + y / (rad * 6371000),
      lng: origin.lng + x / (rad * 6371000 * Math.cos(origin.lat * rad))
    };
  }

  /* ---------- 静止锁定 ---------- */
  var stillHist = [];                /* 近期滤波点 {x,y,t} */
  var stillAnchor = null;            /* {x,y} */
  var stillExitRun = 0;
  function stillUpdate(xy, t, measXY) {
    stillHist.push({ x: xy.x, y: xy.y, t: t });
    while (stillHist.length && t - stillHist[0].t > 6000) stillHist.shift();
    if (stillAnchor) {
      var innov = Math.sqrt(Math.pow(measXY.x - stillAnchor.x, 2) + Math.pow(measXY.y - stillAnchor.y, 2));
      if (innov > C.stillExitM) {
        stillExitRun++;
        if (stillExitRun >= 2) { stillAnchor = null; stillExitRun = 0; return false; }
      } else stillExitRun = 0;
      return true;
    }
    if (stillHist.length >= 3) {
      var span = t - stillHist[0].t;
      var mx = 0, my = 0, i;
      for (i = 0; i < stillHist.length; i++) { mx += stillHist[i].x; my += stillHist[i].y; }
      mx /= stillHist.length; my /= stillHist.length;
      var spread = 0;
      for (i = 0; i < stillHist.length; i++) {
        var d = Math.sqrt(Math.pow(stillHist[i].x - mx, 2) + Math.pow(stillHist[i].y - my, 2));
        if (d > spread) spread = d;
      }
      if (span >= C.stillEnterMs && spread <= C.stillRadiusM) {
        stillAnchor = { x: mx, y: my };
        return true;
      }
    }
    return false;
  }

  /* ---------- 地图匹配 ---------- */
  function segProject(p, a, b) {
    var ax = toXY(a.lat, a.lng), bx = toXY(b.lat, b.lng), px = toXY(p.lat, p.lng);
    var vx = bx.x - ax.x, vy = bx.y - ax.y;
    var len2 = vx * vx + vy * vy;
    var t = len2 > 0 ? Math.max(0, Math.min(1, ((px.x - ax.x) * vx + (px.y - ax.y) * vy) / len2)) : 0;
    var out = { x: ax.x + t * vx, y: ax.y + t * vy, px: px.x, py: px.y, ux: len2 > 0 ? vx / Math.sqrt(len2) : 0, uy: len2 > 0 ? vy / Math.sqrt(len2) : 0 };
    out.d = Math.sqrt(Math.pow(px.x - out.x, 2) + Math.pow(px.y - out.y, 2));
    return out;
  }
  function matchStep(pos, acc) {
    reckonDir = null; reckonEnd = null;   /* 推算方向每拍按最新匹配重算，匹配不上即清 */
    if (!roads || !pos) { matchedFlag = false; matchedSeg = -1; return pos; }
    var maxD = Math.min(C.matchBaseM + acc * C.matchAccFactor, C.matchMaxM);
    /* 方向一致性：移动中只考虑与当前行进方向夹角 ≤50° 的路段——吸附是把人
     * 拉回正在走的路，不是拉到最近的任意一条路（斜交路的投影点会沿路滑移、
     * 把显示位置带偏，实测恒偏 10m 时被斜交路再放大约 12m） */
    var spdNow = KF ? Math.sqrt(KF.x.v * KF.x.v + KF.y.v * KF.y.v) : 0;
    var best = null, bestI = -1, i;
    for (i = 0; i < roads.length; i++) {
      if (headingDeg !== null && spdNow > 0.8) {
        var ax = toXY(roads[i].a.lat, roads[i].a.lng), bx = toXY(roads[i].b.lat, roads[i].b.lng);
        var segAng = Math.atan2(bx.x - ax.x, bx.y - ax.y) * 180 / Math.PI;
        var dAng = Math.abs(((segAng - headingDeg) % 180 + 180) % 180);
        if (Math.min(dAng, 180 - dAng) > 50) continue;
      }
      var pr = segProject(pos, roads[i].a, roads[i].b);
      if (!best || pr.d < best.d) { best = pr; bestI = i; }
    }
    if (!best || best.d > maxD) {
      matchedFlag = false; matchedSeg = -1; matchPendingSeg = -1; matchPendingN = 0;
      return pos;
    }
    /* 平行路防横跳：与当前匹配段不同且非同线相邻段时，要更近一截且连续确认 */
    if (matchedFlag && bestI !== matchedSeg && roads[bestI].line !== roads[matchedSeg].line) {
      var cur = segProject(pos, roads[matchedSeg].a, roads[matchedSeg].b);
      if (best.d > cur.d - C.matchSwitchGainM) return matchedPosition || pos;
      if (matchPendingSeg === bestI) matchPendingN++; else { matchPendingSeg = bestI; matchPendingN = 1; }
      if (matchPendingN < C.matchSwitchConfirm) return matchedPosition || pos;
    }
    /* 吸附位移封顶：投影脚与滤波点的总位移（含沿路滑移）超过上限时不吸附——
     * 恒定偏置点投到近平行路面上，垂足会沿路滑出十几米，把误差反而放大 */
    var capD = Math.min(maxD, 5 + acc * 0.4);
    var ll0 = toLatLng(best.x, best.y);
    if (geo.distMeters({ lat: ll0.lat, lng: ll0.lng }, pos) > capD) {
      matchedFlag = false; matchedSeg = -1; matchPendingSeg = -1; matchPendingN = 0;
      return pos;
    }
    /* 沿路滑移检查：吸附位移里沿路段方向的分量（滑移）大于横向分量（纠偏）
     * 时不吸附——那不是把人拉回路上，是把人沿路拖走（恒偏 10m 实测被拖到 18m） */
    var dvx = best.x - best.px, dvy = best.y - best.py;
    var along = Math.abs(dvx * best.ux + dvy * best.uy);
    var cross = Math.abs(dvx * best.uy - dvy * best.ux);
    if (along > Math.max(4, cross)) {
      matchedFlag = false; matchedSeg = -1; matchPendingSeg = -1; matchPendingN = 0;
      return pos;
    }
    matchPendingSeg = -1; matchPendingN = 0;
    matchedSeg = bestI; matchedFlag = true;
    /* 沿路推算素材：路段方向按卡尔曼速度定向（与行进方向同向），
     * 远端点取行进方向上的路段端点——显示层只许沿这条线桥接短间隔 */
    if (KF) {
      var sgn = (KF.x.v * best.ux + KF.y.v * best.uy) < 0 ? -1 : 1;
      reckonDir = { x: best.ux * sgn, y: best.uy * sgn };
      var endPt = sgn > 0 ? roads[bestI].b : roads[bestI].a;
      reckonEnd = toXY(endPt.lat, endPt.lng);
    }
    return { lat: ll0.lat, lng: ll0.lng, t: pos.t };
  }

  /* ---------- 地理围栏 ---------- */
  function fenceEval(pos) {
    if (!fence || !pos) { fenceState = 'IN'; return 0; }
    var inside = pointInPoly(pos, fence);
    if (inside) { fenceState = 'IN'; return 0; }
    var d = distToPoly(pos, fence);
    fenceState = (d <= C.fenceBufferM) ? 'BUFFER' : 'OUT';
    return d;
  }
  function pointInPoly(p, poly) {
    var inside = false, i, j;
    for (i = 0, j = poly.length - 1; i < poly.length; j = i++) {
      var xi = poly[i][1], yi = poly[i][0], xj = poly[j][1], yj = poly[j][0];
      if (((yi > p.lat) !== (yj > p.lat)) && (p.lng < (xj - xi) * (p.lat - yi) / (yj - yi) + xi)) inside = !inside;
    }
    return inside;
  }
  function distToPoly(p, poly) {
    var min = Infinity, i;
    for (i = 0; i < poly.length; i++) {
      var a = { lat: poly[i][0], lng: poly[i][1] };
      var b = { lat: poly[(i + 1) % poly.length][0], lng: poly[(i + 1) % poly.length][1] };
      var d = segDistM(p, a, b);
      if (d < min) min = d;
    }
    return min;
  }
  function segDistM(p, a, b) {
    /* 以 p 为原点的局部米制：t = clamp( -(a·v)/(v·v) )，v=b-a */
    var rad = Math.PI / 180, kx = rad * 6371000 * Math.cos(p.lat * rad), ky = rad * 6371000;
    var axx = (a.lng - p.lng) * kx, ayy = (a.lat - p.lat) * ky;
    var bx = (b.lng - p.lng) * kx, by = (b.lat - p.lat) * ky;
    var vx = bx - axx, vy = by - ayy;
    var len2 = vx * vx + vy * vy;
    var t = len2 > 0 ? Math.max(0, Math.min(1, -(axx * vx + ayy * vy) / len2)) : 0;
    var dx = axx + t * vx, dy = ayy + t * vy;
    return Math.sqrt(dx * dx + dy * dy);
  }

  function reject(reason) {
    lastRejectReason = reason;
    rejectCounts[reason] = (rejectCounts[reason] || 0) + 1;
    return { accepted: false, judgeOk: false, reason: reason };
  }

  /* 待验证队列一致性：链式速度合理＋整团散布可控 */
  function pendingConsistent() {
    if (pending.length < C.reconfirmNeed) return false;
    var pts = pending.slice(pending.length - C.reconfirmNeed);
    var i;
    for (i = 1; i < pts.length; i++) {
      var dt = (pts[i].t - pts[i - 1].t) / 1000;
      if (dt <= 0) return false;
      if (geo.distMeters(pts[i - 1], pts[i]) / dt > C.maxPlausibleSpeedMps * 1.6) return false;
    }
    var cx = 0, cy = 0;
    pts.forEach(function (p) { cx += p.lat; cy += p.lng; });
    var cen = { lat: cx / pts.length, lng: cy / pts.length };
    for (i = 0; i < pts.length; i++) {
      var lim = Math.max(C.reconfirmClusterBaseM, (pts[i].acc || 20) * 1.2);
      if (geo.distMeters(pts[i], cen) > lim) return false;
    }
    return true;
  }

  /* ---------- 一致性团簇（高 acc 设备的相对精度接管） ----------
   * 背景：精度分级是绝对门——acc>50 一律拒绝。但真实设备（如华为安卓
   *  fused 定位）会持续报 acc≈65：每个点单看都「不可信」，连起来看却
   * 相互一致、移动速度完全是步行量级。绝对门会把这类设备永久锁死：
   * lastValidPosition 永远建立不起来、小人冻死（0.4.42 实测）。
   * 改法（不破铁律）：tier≥3 的点仍不许单独更新显示，只许进团簇run；
   * 连续 reconfirmNeed 个点链式速度（扣精度可解释份额后）≤步行上限、
   * 且整团散布在各自 acc 可解释范围内 → 团簇确认最新点（冷启动首个
   * 团簇确认后小人才出现）。单点跳点会打断run、永远凑不齐团簇。
   * 休眠门：低 tier 点在窗口内持续被接受时团簇不接管（好设备走原链）。 */
  function clusterChainOk(prev, p) {
    var dt = (p.t - prev.t) / 1000;
    if (dt <= 0) return false;
    var distEff = Math.max(0, geo.distMeters(prev, p) - 0.5 * ((prev.acc || 20) + (p.acc || 20)));
    return distEff / dt <= C.clusterChainSpeedMps;
  }
  function clusterSpread(run) {   /* 整团最大散布（点到团心距离，米） */
    var cx = 0, cy = 0, m = 0, i;
    run.forEach(function (p) { cx += p.lat; cy += p.lng; });
    var cen = { lat: cx / run.length, lng: cy / run.length };
    for (i = 0; i < run.length; i++) m = Math.max(m, geo.distMeters(run[i], cen));
    return m;
  }
  function clusterSpreadOk(run) {
    var cx = 0, cy = 0, i;
    run.forEach(function (p) { cx += p.lat; cy += p.lng; });
    var cen = { lat: cx / run.length, lng: cy / run.length };
    for (i = 0; i < run.length; i++) {
      var lim = Math.max(C.reconfirmClusterBaseM, (run[i].acc || 20) * 1.2);
      if (geo.distMeters(run[i], cen) > lim) return false;
    }
    return true;
  }
  function feedCluster(p) {
    while (clusterRun.length && p.t - clusterRun[0].t > C.reconfirmWindowMs) clusterRun.shift();
    if (clusterRun.length && !clusterChainOk(clusterRun[clusterRun.length - 1], p)) {
      clusterRun = [p];               /* 与上一候选点不连贯（跳点/折返）：另起run */
    } else {
      clusterRun.push(p);
    }
    if (clusterRun.length < C.reconfirmNeed) return null;
    /* 休眠门：低 tier 点最近仍在被接受 → 团簇不抢 */
    if (lastAccepted && lastAccepted.tier <= 2 && p.t - lastAccepted.t <= C.reconfirmWindowMs) return null;
    if (!clusterSpreadOk(clusterRun)) { clusterRun.shift(); return null; }
    var latest = clusterRun[clusterRun.length - 1];
    var tier = tierOf(latest.acc, C);
    /* 与当前滤波位置在精度可解释范围内 → 平滑接入（卡尔曼续算）；
     * 相距远（冷启动/真实重定位）→ 走重确认（重初始化＋直接重定位） */
    var near = KF && filteredPosition &&
      geo.distMeters(latest, filteredPosition) <= Math.max(30, (latest.acc || 20) * 1.2);
    /* 测量噪声不用原始 acc（团簇点单点 acc 大、但整团一致性已经证明
     * 实际散布小得多）：按整团实测散布估有效精度，钳在
     * clusterNoiseMinM–clusterNoiseMaxM（默认 12–45m）——
     * 否则卡尔曼被 acc×5 的噪声冻成僵尸滤波器（0.4.43 自检实测：
     * 滤波位置滞后原始点 60m+、速度估不出来、沿路推算永不触发） */
    var effR = Math.max(C.clusterNoiseMinM, Math.min(C.clusterNoiseMaxM, clusterSpread(clusterRun) + 8));
    var v = acceptPoint(latest, tier, latest.t, !near, effR);
    v.cluster = true;
    clusterRun = [latest];            /* 已确认点作下一run的种子，避免走走停停 */
    return v;
  }

  function acceptPoint(raw, tier, now, isReconfirm, rOverride) {
    clusterRun = [];                   /* 任何正式接受都作废旧团簇候选（团簇路径随后会重设种子） */
    var acc = raw.acc;
    if (!origin) origin = { lat: raw.lat, lng: raw.lng };
    var xy = toXY(raw.lat, raw.lng);
    var scale = tier === 0 ? 1 : (tier === 1 ? C.accScaleOk : (tier === 2 ? C.accScaleLow : C.accScaleCluster));
    var R = (typeof rOverride === 'number') ? rOverride : Math.max(acc, 3) * scale;
    if (!KF || isReconfirm) {
      kfInit(xy.x, xy.y, now, R);
      stillHist = []; stillAnchor = null; stillExitRun = 0;
    } else {
      var dt = Math.max(0.05, Math.min(5, (now - KF.t) / 1000));
      kfAxis(KF.x, dt, C.kalmanAccelNoise);
      kfAxis(KF.y, dt, C.kalmanAccelNoise);
      kfUpdate(KF.x, xy.x, R * R);
      kfUpdate(KF.y, xy.y, R * R);
      KF.t = now;
    }
    var fxy = { x: KF.x.p, y: KF.y.p };
    var locked = stillUpdate(fxy, now, xy);
    if (locked && stillAnchor) fxy = { x: stillAnchor.x, y: stillAnchor.y };
    var fll = toLatLng(fxy.x, fxy.y);
    filteredPosition = { lat: fll.lat, lng: fll.lng, t: now };
    /* 运动状态与朝向 */
    var spd = Math.sqrt(KF.x.v * KF.x.v + KF.y.v * KF.y.v);
    movementState = locked ? 'STILL' : (spd < 0.4 ? 'STILL' : (spd <= 2 ? 'WALKING' : (spd <= 3 ? 'BRISK' : 'RUNNING')));
    if (spd > 0.6 && !locked) {
      var hd = Math.atan2(KF.x.v, KF.y.v) * 180 / Math.PI;
      if (hd < 0) hd += 360;
      headingDeg = (headingDeg === null) ? hd : lerpAngle(headingDeg, hd, 0.35);
    }
    /* 围栏：带外连续确认才判真离开；回界内立即恢复 */
    fenceEval(filteredPosition);
    if (fenceState === 'OUT') {
      fenceOutRun++;
      if (fenceOutRun >= C.fenceExitConfirm) outside = true;
    } else {
      fenceOutRun = 0;
      if (outside && fenceState === 'IN') outside = false;
    }
    /* 匹配与有效位置：人在景区外时不更新有效位置（人物留在最后有效点）；
     * 滤波点已落到缓冲带外（OUT、哪怕尚未连续确认）时同样不更新——
     * 首次打开就在景区外的人不许先拿到一个「有效位置」再被判出界 */
    var mp = matchStep(filteredPosition, acc);
    matchedPosition = mp;
    if (!outside && fenceState !== 'OUT') {
      lastValidPosition = { lat: filteredPosition.lat, lng: filteredPosition.lng, acc: acc, t: now };
    }
    lastAccepted = { lat: raw.lat, lng: raw.lng, acc: acc, t: now, tier: tier };
    locationAccuracy = acc;
    locationTimestamp = now;
    var recoveredFar = false;
    if (wasLost) {
      recoverRun++;
      if (recoverRun >= C.recoverConfirmNeed) {
        wasLost = false; recoverRun = 0;
        /* 恢复确认完成时显示与目标相距 >relocateFarM（默认 15m）：中断期间
         * 的真实大位移，直接重新定位（不播穿墙动画、不让用户等十几秒追赶） */
        var tpR = targetPos(now);
        if (displayPosition && tpR && geo.distMeters(displayPosition, tpR) > C.relocateFarM) recoveredFar = true;
      }
    }
    if (isReconfirm || recoveredFar) {
      teleportAt = now;
      displayPosition = targetPos(now);
    } else {
      chaseDisplay(now);
    }
    return { accepted: true, judgeOk: tier <= 2 && fenceState !== 'OUT', reason: '' };
  }

  function targetPos(now) {
    if (outside) return lastValidPosition ? { lat: lastValidPosition.lat, lng: lastValidPosition.lng, t: now } : displayPosition;
    /* 滤波点在缓冲带外且从未有过有效位置（首次打开在景区外）：不显示人物，
     * 不把景区外用户强吸进景区 */
    if (fenceState === 'OUT' && !lastValidPosition) return displayPosition;
    var p = matchedFlag ? matchedPosition : filteredPosition;
    return p ? { lat: p.lat, lng: p.lng, t: now } : displayPosition;
  }

  /* 显示追赶：每步 ≤ 步行追赶速度×时长，绝不瞬移（重确认/恢复大位移走 teleport 分支） */
  function chaseDisplay(now) {
    var tgt = targetPos(now);
    if (!tgt) return;
    if (!displayPosition) { displayPosition = { lat: tgt.lat, lng: tgt.lng, t: now }; return; }
    /* dt 钳 1s：显示步长必须按「每帧」封顶——若按真实间隔补步（旧钳 3s），
     * 信号弱门冻结显示几秒后，下一个点到达会在一帧内补走 9m，实测成
     * 9m/s 的假瞬移（0.4.43 自检场景 19/21 实测）。宁可多花几拍收敛 */
    var dt = Math.max(0, Math.min(1, (now - (displayPosition.t || now)) / 1000));
    var d = geo.distMeters(displayPosition, tgt);
    if (d <= C.displaySnapM) { displayPosition = { lat: tgt.lat, lng: tgt.lng, t: now }; return; }
    var maxStep = C.displayMaxSpeedMps * dt;
    if (d <= maxStep) { displayPosition = { lat: tgt.lat, lng: tgt.lng, t: now }; return; }
    var f = maxStep / d;
    displayPosition = {
      lat: displayPosition.lat + (tgt.lat - displayPosition.lat) * f,
      lng: displayPosition.lng + (tgt.lng - displayPosition.lng) * f,
      t: now
    };
  }

  /* 沿路推算（显示层桥接）：已确认沿某条匹配道路行走时，两个真实点之间
   * 显示位置沿路段方向以实测步速（封顶 displayMaxSpeedMps）平滑推进，
   * 而不是点到点跳或原地干等。护栏：只桥接短间隔——距上次已接受点
   * 超过 reckonStopAfterMs（默认 5s，与信号弱同节奏）立即停；不越过路段远端点；
   * 推算点与当前目标（滤波/匹配位置）距离不得超过 max(20m, 当前精度)，
   * 防推算与真实位置脱节；方向/路段以每拍最新匹配为准，新点到达后
   * 由 chaseDisplay/重确认收敛，推算不产生任何「确认位置」。 */
  function reckonAdvance(now) {
    if (!displayPosition || !reckonDir || !reckonEnd || !KF || !lastAccepted) return false;
    if (outside || wasLost) return false;
    if (now - lastAccepted.t > C.reckonStopAfterMs) return false;
    var spd = Math.sqrt(KF.x.v * KF.x.v + KF.y.v * KF.y.v);
    if (spd < 0.5) return false;
    var dt = Math.min(1, Math.max(0, (now - (displayPosition.t || now)) / 1000));
    if (dt <= 0) return false;
    var step = Math.min(spd, C.displayMaxSpeedMps) * dt;
    var dxy = toXY(displayPosition.lat, displayPosition.lng);
    var toEnd = (reckonEnd.x - dxy.x) * reckonDir.x + (reckonEnd.y - dxy.y) * reckonDir.y;
    if (toEnd <= 0) return false;
    var adv = Math.min(step, toEnd);
    var nx = dxy.x + reckonDir.x * adv, ny = dxy.y + reckonDir.y * adv;
    var tgt = targetPos(now);
    if (tgt) {
      var txy = toXY(tgt.lat, tgt.lng);
      if (Math.sqrt(Math.pow(nx - txy.x, 2) + Math.pow(ny - txy.y, 2)) > Math.max(20, locationAccuracy || 20)) return false;
    }
    var ll = toLatLng(nx, ny);
    displayPosition = { lat: ll.lat, lng: ll.lng, t: now };
    reckonSteps++;
    return true;
  }

  function lerpAngle(a, b, f) {
    var d = ((b - a + 540) % 360) - 180;
    var r = a + d * f;
    return ((r % 360) + 360) % 360;
  }

  /* ---------- 主入口 ---------- */
  function feed(rawIn) {
    var now = (rawIn && typeof rawIn.t === 'number') ? rawIn.t : Date.now();
    if (!rawIn || typeof rawIn.lat !== 'number' || typeof rawIn.lng !== 'number' ||
        !isFinite(rawIn.lat) || !isFinite(rawIn.lng) ||
        Math.abs(rawIn.lat) > 90 || Math.abs(rawIn.lng) > 180) {
      return reject('invalid');
    }
    var acc = (typeof rawIn.acc === 'number' && isFinite(rawIn.acc) && rawIn.acc > 0) ? rawIn.acc : 30;
    if (acc > 10000) return reject('acc-abnormal');
    var raw = { lat: rawIn.lat, lng: rawIn.lng, acc: acc, t: now };
    /* 倒序/过期/重复 */
    if (lastRawSeen) {
      if (now < lastRawSeen.t) { rawPosition = raw; return reject('out-of-order'); }
      if (now - lastRawSeen.t < 1200 && raw.lat === lastRawSeen.lat && raw.lng === lastRawSeen.lng) {
        rawPosition = raw; return reject('duplicate');
      }
    }
    if (typeof rawIn.t === 'number' && maxSeenT && maxSeenT - rawIn.t > 15000) { rawPosition = raw; return reject('expired'); }
    if (now > maxSeenT) maxSeenT = now;
    rawPosition = raw;
    lastRawSeen = raw;
    var tier = tierOf(acc, C);
    if (tier === 4) {
      /* >50m：仍不许单点更新显示，但给一致性团簇一个接管机会（见 feedCluster） */
      var cv4 = feedCluster(raw);
      if (cv4) return cv4;
      return reject('acc-reject');
    }
    /* 待验证队列维护：过期点清掉 */
    while (pending.length && now - pending[0].t > C.reconfirmWindowMs) pending.shift();
    /* 速度门（真实距离÷真实时间，禁止固定距离一刀切） */
    var ref = lastAccepted;
    if (ref) {
      var dt = (now - ref.t) / 1000;
      if (dt > 0) {
        /* 速度按真实距离÷真实时间算；距离先扣掉两端定位精度能解释的份额，
         * 免得静止/慢走时 GPS 抖动被误判成超速跳点（精度本身不是位移） */
        var distEff = Math.max(0, geo.distMeters(ref, raw) - 0.5 * ((ref.acc || 20) + acc));
        var spd = distEff / dt;
        if (spd > C.maxPlausibleSpeedMps) {
          if (tier <= 2) {
            pending.push(raw);
            if (pending.length > 12) pending.shift();
            if (!pendingSince) pendingSince = now;
            if (pendingConsistent()) {
              var latest = pending[pending.length - 1];
              var pcx = 0, pcy = 0;
              pending.forEach(function (p) { pcx += p.lat; pcy += p.lng; });
              var pcen = { lat: pcx / pending.length, lng: pcy / pending.length };
              pending = []; pendingSince = 0;
              /* 待验证团就在当前滤波位置附近（≤20m）：是抖动攒出的假跳点，
               * 结案丢弃、不许触发直接重定位把小人瞬移过去 */
              if (filteredPosition && geo.distMeters(pcen, filteredPosition) <= 20) {
                return reject('jump-suspect');
              }
              var v = acceptPoint(latest, tierOf(latest.acc, C), latest.t, true);
              v.reconfirmed = true;
              return v;
            }
          }
          return reject('jump-suspect');
        }
      }
    }
    /* 与待验证团方向相反的新点回到有效位置附近 → 假跳点结案 */
    if (pending.length && lastValidPosition && geo.distMeters(raw, lastValidPosition) <= Math.max(25, acc * 1.5)) {
      pending = []; pendingSince = 0;
    }
    if (tier === 3) {
      /* 35–50m：原则上不直接更新人物，只作证据（可参与待验证一致性与团簇） */
      pending.push(raw);
      if (pending.length > 12) pending.shift();
      var cv3 = feedCluster(raw);
      if (cv3) return cv3;
      return reject('acc-low-evidence');
    }
    return acceptPoint(raw, tier, now, false);
  }

  function computeStatus(now) {
    if (permDenied) return 'PERMISSION_DENIED';
    if (outside) return 'OUTSIDE_AREA';
    if (!lastAccepted) return clusterRun.length ? 'LOW_ACCURACY' : 'INITIALIZING';
    var age = now - lastAccepted.t;
    if (age > C.lostAfterMs) return 'SIGNAL_LOST';
    if (wasLost) return 'RECOVERING';
    if (pending.length) return 'SUSPECTED_DRIFT';
    if (lastAccepted.tier >= 2 || (locationAccuracy !== null && locationAccuracy > C.accOkM)) return 'LOW_ACCURACY';
    return 'NORMAL';
  }

  function tick(now) {
    now = (typeof now === 'number') ? now : Date.now();
    if (now > maxSeenT) maxSeenT = now;
    if (lastAccepted && !wasLost && now - lastAccepted.t > C.lostAfterMs) { wasLost = true; recoverRun = 0; }
    /* 中断期：人物停在最后有效位置，不预测、不续移 */
    if (displayPosition && lastAccepted && now - lastAccepted.t > C.lostAfterMs) {
      if (lastValidPosition) displayPosition = { lat: lastValidPosition.lat, lng: lastValidPosition.lng, t: displayPosition.t };
    } else if (!outside && lastAccepted && now - lastAccepted.t <= C.weakAfterMs) {
      /* 只有新点还新鲜（≤信号弱阈值）时才推进显示：推算桥接或追赶收敛。
       * 超过阈值无新点 → 显示原地停住（不追赶旧目标、不推算续行），
       * 等新点到达或状态机进入中断冻结 */
      if (!reckonAdvance(now)) chaseDisplay(now);
    }
    lastTickT = now;
    return state();
  }

  function state() {
    var now = lastTickT || Date.now();
    var age = lastAccepted ? (now - lastAccepted.t) : null;
    return {
      status: computeStatus(now),
      movementState: movementState,
      rawPosition: rawPosition,
      filteredPosition: filteredPosition,
      matchedPosition: matchedPosition,
      lastValidPosition: lastValidPosition,
      displayPosition: displayPosition,
      locationAccuracy: locationAccuracy,
      locationTimestamp: locationTimestamp,
      headingDeg: headingDeg,
      outside: outside,
      fenceState: fenceState,
      matched: matchedFlag,
      signalWeak: !!(lastAccepted && age > C.weakAfterMs && age <= C.lostAfterMs),
      signalUnusable: !!(lastAccepted && age > C.unusableAfterMs),
      sinceValidMs: age,
      teleportAt: teleportAt
    };
  }

  /* 中转/队伍共享样本：已确认位置（匹配优先），无确认位置返回 null（不外发未验证坐标）；
   * 已确认离开景区、或从未在界内确认过位置时一律不外发 */
  function confirmedSample() {
    if (outside) return null;
    if (!lastValidPosition && fenceState === 'OUT') return null;
    var p = matchedFlag ? matchedPosition : (filteredPosition || lastValidPosition);
    if (!p && lastValidPosition) p = lastValidPosition;
    if (!p) return null;
    return { lat: p.lat, lng: p.lng, accuracy: locationAccuracy || 30, ts: p.t || locationTimestamp };
  }

  function setPermissionDenied(v) { permDenied = !!v; }
  function requestRelocate() {
    pending = []; pendingSince = 0;
    if (lastAccepted && Date.now() - lastAccepted.t > C.lostAfterMs) { wasLost = true; recoverRun = 0; }
  }
  function getDebug() {
    var s = state();
    return {
      status: s.status, movementState: s.movementState,
      raw: rawPosition, filtered: filteredPosition, matched: matchedPosition,
      display: displayPosition, lastValid: lastValidPosition,
      acc: locationAccuracy, ts: locationTimestamp,
      speedMps: KF ? Math.round(Math.sqrt(KF.x.v * KF.x.v + KF.y.v * KF.y.v) * 100) / 100 : 0,
      sinceValidMs: s.sinceValidMs, lastRejectReason: lastRejectReason,
      rejectCounts: rejectCounts, matched: matchedFlag,
      fenceState: fenceState, fenceTriggered: outside,
      pendingN: pending.length, clusterN: clusterRun.length, reckonSteps: reckonSteps,
      headingDeg: headingDeg ? Math.round(headingDeg) : null
    };
  }
  function reset() {
    origin = null; rawPosition = null; lastRawSeen = null; lastAccepted = null;
    filteredPosition = null; matchedPosition = null; lastValidPosition = null; displayPosition = null;
    locationAccuracy = null; locationTimestamp = 0; movementState = 'UNKNOWN'; headingDeg = null;
    pending = []; pendingSince = 0; clusterRun = []; reckonDir = null; reckonEnd = null; reckonSteps = 0;
    fenceState = 'IN'; fenceOutRun = 0; outside = false;
    wasLost = false; recoverRun = 0; KF = null; stillHist = []; stillAnchor = null; stillExitRun = 0;
    matchedSeg = -1; matchedFlag = false; matchPendingSeg = -1; matchPendingN = 0;
    lastRejectReason = ''; rejectCounts = {}; teleportAt = 0;
  }

  return {
    feed: feed, tick: tick, state: state, confirmedSample: confirmedSample,
    setPermissionDenied: setPermissionDenied, requestRelocate: requestRelocate,
    getDebug: getDebug, reset: reset, config: C
  };
}

module.exports = { createEngine: createEngine, DEFAULTS: DEFAULTS };
