/* 到场判定链：移植网页版 v1 的 createArriveJudge 口径——
   采样收敛（精度加权平均）＋连续多点确认，避免单点 GPS 漂移误判。
   用法：var j = createJudge(cfg, distMeters); j.feed({lat,lng,acc,t}, targets); j.point(); j.isArrived(id); */
function createJudge(cfg, distFn) {
  var ACC_MAX = cfg.accMax, WIN_MS = cfg.winMs, MAX_SAMPLES = cfg.maxSamples;
  var MIN_SAMPLES = cfg.minSamples, CONFIRM_NEED = cfg.confirmNeed, RADIUS = cfg.radiusM;
  var samples = [], hits = {}, arrived = {}, conv = null;
  function feed(s, targets) {
    if (!s) return;
    var acc = (s.acc && s.acc > 0) ? s.acc : 20;
    if (acc > ACC_MAX) return;
    var now = s.t || Date.now();
    samples.push({ lat: s.lat, lng: s.lng, acc: acc, t: now });
    samples = samples.filter(function (x) { return now - x.t <= WIN_MS; });
    if (samples.length > MAX_SAMPLES) samples = samples.slice(samples.length - MAX_SAMPLES);
    if (samples.length < MIN_SAMPLES) return;
    var sw = 0, sla = 0, slo = 0, i, w, a;
    for (i = 0; i < samples.length; i++) { a = Math.max(samples[i].acc, 5); w = 1 / (a * a); sw += w; sla += samples[i].lat * w; slo += samples[i].lng * w; }
    conv = { lat: sla / sw, lng: slo / sw, accEst: Math.sqrt(1 / sw), n: samples.length };
    for (i = 0; i < targets.length; i++) {
      var tg = targets[i], d = distFn(conv, tg);
      /* 站级半径优先（QA-007）：清单站点带 radiusM 时按站判定（如荆州远站 200m），
         无则回落判定链全局半径——胜利街等小尺度景区不带站级字段，口径不变。 */
      var r = (tg.radiusM && tg.radiusM > 0) ? tg.radiusM : RADIUS;
      if (d <= r) { hits[tg.id] = (hits[tg.id] || 0) + 1; if (hits[tg.id] >= CONFIRM_NEED) arrived[tg.id] = true; }
      else { hits[tg.id] = 0; arrived[tg.id] = false; }
    }
  }
  return {
    feed: feed,
    point: function () { return conv; },
    isArrived: function (id) { return !!arrived[id]; },
    reset: function () { samples = []; hits = {}; arrived = {}; conv = null; }
  };
}
module.exports = { createJudge: createJudge };
