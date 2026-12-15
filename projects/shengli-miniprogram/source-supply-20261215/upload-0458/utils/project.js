/* GPS → 导览图投影：用本站点自带的 (lat,lng) ↔ (mx,my) 锚点对做标定，
 * 标定参数不写死任何景区——换景区时用该景区清单的站点数据运行时重算；
 * 锚点（带数值 mx/my 的站点）少于 3 个时返回 null，调用方降级为不显示小人。
 *
 * 方法：分片仿射（Delaunay 三角网橡胶面校正）。导览图是手绘图，方位为准、
 * 距离可压缩，局部拉伸不均匀：实测胜利街 7 锚点做全局仿射拟合 RMS 残差
 * 约 7%（最差站 11.7%），小人会明显站错楼。故用三角网分片仿射——每个三角
 * 形内一张仿射表，锚点处严格过点（残差≈0），片内线性过渡；落在三角网凸包
 * 外的点用最近三角形的仿射外推（随后由 clampToMap 贴边显示）。
 * 三角网退化（锚点共线等）时回落全局仿射最小二乘。 */
var R = 6371000; /* 与 utils/geo.js 同一地球半径 */

function toMeters(lat, lng, lat0, lng0) {
  var rad = Math.PI / 180;
  return {
    x: (lng - lng0) * rad * R * Math.cos(lat0 * rad),
    y: (lat - lat0) * rad * R
  };
}

/* 解 3x3 线性方程组（高斯消元）；奇异返回 null */
function solve3(m, v) {
  var a = [[m[0][0], m[0][1], m[0][2], v[0]],
           [m[1][0], m[1][1], m[1][2], v[1]],
           [m[2][0], m[2][1], m[2][2], v[2]]];
  var i, j, k, piv, f, tmp;
  for (i = 0; i < 3; i++) {
    piv = i;
    for (j = i + 1; j < 3; j++) if (Math.abs(a[j][i]) > Math.abs(a[piv][i])) piv = j;
    if (Math.abs(a[piv][i]) < 1e-12) return null;
    if (piv !== i) { tmp = a[i]; a[i] = a[piv]; a[piv] = tmp; }
    for (j = i + 1; j < 3; j++) {
      f = a[j][i] / a[i][i];
      for (k = i; k < 4; k++) a[j][k] -= f * a[i][k];
    }
  }
  var x = [0, 0, 0];
  for (i = 2; i >= 0; i--) {
    var s = a[i][3];
    for (j = i + 1; j < 3; j++) s -= a[i][j] * x[j];
    x[i] = s / a[i][i];
  }
  return x;
}

/* ---------- 全局仿射（回落用） ---------- */
function fitAffine(pts) {
  var sxx = 0, sxy = 0, sx = 0, syy = 0, sy = 0, n = pts.length;
  var sxu = 0, syu = 0, su = 0, sxv = 0, syv = 0, sv = 0;
  pts.forEach(function (p) {
    sxx += p.x * p.x; sxy += p.x * p.y; sx += p.x;
    syy += p.y * p.y; sy += p.y;
    sxu += p.x * p.mx; syu += p.y * p.mx; su += p.mx;
    sxv += p.x * p.my; syv += p.y * p.my; sv += p.my;
  });
  var ata = [[sxx, sxy, sx], [sxy, syy, sy], [sx, sy, n]];
  var cu = solve3(ata, [sxu, syu, su]);
  var cv = solve3(ata, [sxv, syv, sv]);
  if (!cu || !cv) return null;
  return function (x, y) {
    return { x: cu[0] * x + cu[1] * y + cu[2], y: cv[0] * x + cv[1] * y + cv[2] };
  };
}

/* ---------- Delaunay 三角化（Bowyer–Watson） ---------- */
function circumContains(a, b, c, p) {
  var d = 2 * (a.x * (b.y - c.y) + b.x * (c.y - a.y) + c.x * (a.y - b.y));
  if (Math.abs(d) < 1e-12) return true; /* 退化三角形：保守视为包含 */
  var ux = ((a.x * a.x + a.y * a.y) * (b.y - c.y) + (b.x * b.x + b.y * b.y) * (c.y - a.y) + (c.x * c.x + c.y * c.y) * (a.y - b.y)) / d;
  var uy = ((a.x * a.x + a.y * a.y) * (c.x - b.x) + (b.x * b.x + b.y * b.y) * (a.x - c.x) + (c.x * c.x + c.y * c.y) * (b.x - a.x)) / d;
  var dx = ux - p.x, dy = uy - p.y, rx = ux - a.x, ry = uy - a.y;
  return dx * dx + dy * dy < rx * rx + ry * ry - 1e-9;
}

function triangulate(pts) {
  var minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  pts.forEach(function (p) {
    if (p.x < minX) minX = p.x; if (p.x > maxX) maxX = p.x;
    if (p.y < minY) minY = p.y; if (p.y > maxY) maxY = p.y;
  });
  var dmax = Math.max(maxX - minX, maxY - minY) || 1;
  var midX = (minX + maxX) / 2, midY = (minY + maxY) / 2;
  var K = dmax * 100;
  var ext = pts.concat([
    { x: midX - K, y: midY - K }, { x: midX + K, y: midY - K }, { x: midX, y: midY + K }
  ]);
  var n0 = pts.length;
  var tris = [[n0, n0 + 1, n0 + 2]];
  for (var pi = 0; pi < n0; pi++) {
    var p = ext[pi], bad = [], good = [];
    tris.forEach(function (t) {
      if (circumContains(ext[t[0]], ext[t[1]], ext[t[2]], p)) bad.push(t); else good.push(t);
    });
    var edgeCount = {};
    function addEdge(a, b) {
      var key = Math.min(a, b) + '_' + Math.max(a, b);
      edgeCount[key] = (edgeCount[key] || 0) + 1;
    }
    bad.forEach(function (t) { addEdge(t[0], t[1]); addEdge(t[1], t[2]); addEdge(t[2], t[0]); });
    Object.keys(edgeCount).forEach(function (key) {
      if (edgeCount[key] === 1) {
        var ab = key.split('_');
        good.push([parseInt(ab[0], 10), parseInt(ab[1], 10), pi]);
      }
    });
    tris = good;
  }
  return tris.filter(function (t) { return t[0] < n0 && t[1] < n0 && t[2] < n0; });
}

/* 点到线段距离（凸包外选最近三角形用） */
function segDist(p, a, b) {
  var vx = b.x - a.x, vy = b.y - a.y, wx = p.x - a.x, wy = p.y - a.y;
  var len2 = vx * vx + vy * vy;
  var t = len2 > 0 ? Math.max(0, Math.min(1, (wx * vx + wy * vy) / len2)) : 0;
  var dx = wx - t * vx, dy = wy - t * vy;
  return Math.sqrt(dx * dx + dy * dy);
}

/* stations: [{id, lat, lng, mx, my}] → projector 或 null
 * projector.project(lat, lng) → {x, y}（导览图百分比坐标，未钳制）
 * projector.residuals → [{id, err, dx, dy}]（锚点拟合残差，单位：百分比）
 * projector.rms / projector.method / projector.anchorCount / projector.triCount */
function fit(stations) {
  var anchors = [];
  (stations || []).forEach(function (s) {
    if (s && typeof s.lat === 'number' && typeof s.lng === 'number' &&
        typeof s.mx === 'number' && typeof s.my === 'number') anchors.push(s);
  });
  if (anchors.length < 3) return null;
  var lat0 = 0, lng0 = 0;
  anchors.forEach(function (s) { lat0 += s.lat; lng0 += s.lng; });
  lat0 /= anchors.length; lng0 /= anchors.length;
  /* 去重：米制坐标几乎重合的锚点只留第一个（防三角化退化） */
  var pts = [];
  anchors.forEach(function (s) {
    var m = toMeters(s.lat, s.lng, lat0, lng0);
    var dup = pts.some(function (p) { return Math.abs(p.x - m.x) < 0.01 && Math.abs(p.y - m.y) < 0.01; });
    if (!dup) pts.push({ id: s.id, lat: s.lat, lng: s.lng, mx: s.mx, my: s.my, x: m.x, y: m.y });
  });
  if (pts.length < 3) return null;

  var triFns = null, method = 'affine-fallback';
  var tris = triangulate(pts);
  if (tris.length) {
    triFns = [];
    var ok = true;
    for (var i = 0; i < tris.length; i++) {
      var t = tris[i], A = pts[t[0]], B = pts[t[1]], C = pts[t[2]];
      var mat = [[A.x, A.y, 1], [B.x, B.y, 1], [C.x, C.y, 1]];
      var cu = solve3(mat, [A.mx, B.mx, C.mx]);
      var cv = solve3(mat, [A.my, B.my, C.my]);
      if (!cu || !cv) { ok = false; break; }
      triFns.push({ a: A, b: B, c: C, cu: cu, cv: cv });
    }
    if (!ok) triFns = null; else method = 'piecewise-affine';
  }
  var affineFn = triFns ? null : fitAffine(pts);
  if (!triFns && !affineFn) return null;

  function projectMeters(x, y) {
    if (!triFns) return affineFn(x, y);
    var i, tf, best = null, bestDist = Infinity;
    for (i = 0; i < triFns.length; i++) {
      tf = triFns[i];
      /* 重心坐标判内 */
      var v0x = tf.b.x - tf.a.x, v0y = tf.b.y - tf.a.y;
      var v1x = tf.c.x - tf.a.x, v1y = tf.c.y - tf.a.y;
      var v2x = x - tf.a.x, v2y = y - tf.a.y;
      var den = v0x * v1y - v1x * v0y;
      if (Math.abs(den) < 1e-12) continue;
      var u = (v2x * v1y - v1x * v2y) / den;
      var v = (v0x * v2y - v2x * v0y) / den;
      if (u >= -1e-9 && v >= -1e-9 && (u + v) <= 1 + 1e-9) {
        return { x: tf.cu[0] * x + tf.cu[1] * y + tf.cu[2], y: tf.cv[0] * x + tf.cv[1] * y + tf.cv[2] };
      }
      var d = Math.min(segDist({ x: x, y: y }, tf.a, tf.b), segDist({ x: x, y: y }, tf.b, tf.c), segDist({ x: x, y: y }, tf.c, tf.a));
      if (d < bestDist) { bestDist = d; best = tf; }
    }
    if (best) return { x: best.cu[0] * x + best.cu[1] * y + best.cu[2], y: best.cv[0] * x + best.cv[1] * y + best.cv[2] };
    return { x: NaN, y: NaN };
  }

  function project(lat, lng) {
    var m = toMeters(lat, lng, lat0, lng0);
    return projectMeters(m.x, m.y);
  }
  var residuals = pts.map(function (p) {
    var q = project(p.lat, p.lng);
    var dx = q.x - p.mx, dy = q.y - p.my;
    return { id: p.id, err: Math.sqrt(dx * dx + dy * dy), dx: dx, dy: dy };
  });
  var rms = Math.sqrt(residuals.reduce(function (s2, r) { return s2 + r.err * r.err; }, 0) / residuals.length);
  return {
    project: project, residuals: residuals, rms: rms, method: method,
    anchorCount: pts.length, triCount: triFns ? triFns.length : 0, lat0: lat0, lng0: lng0
  };
}

/* 把百分比坐标钳制到图内 [0,100]；返回 {x, y, edge, arrowDeg}
 * edge=true 表示真实点在图外，x/y 是贴边点；arrowDeg 是从贴边点指向真实点
 * 方向的 CSS 旋转角（0 = 正上方，顺时针为正），供边缘箭头用。 */
function clampToMap(p) {
  var cx = Math.max(0, Math.min(100, p.x));
  var cy = Math.max(0, Math.min(100, p.y));
  var edge = (cx !== p.x || cy !== p.y);
  var arrowDeg = 0;
  if (edge) {
    var dx = p.x - cx, dy = p.y - cy; /* 屏幕坐标：y 向下为正 */
    arrowDeg = Math.atan2(dx, -dy) * 180 / Math.PI;
  }
  return { x: cx, y: cy, edge: edge, arrowDeg: arrowDeg };
}

module.exports = { fit: fit, clampToMap: clampToMap };
