/* 距离计算：与网页版 v1 的 distMeters 同公式（haversine，GCJ-02 坐标直接算） */
function distMeters(a, b) {
  var R = 6371000, rad = function (x) { return x * Math.PI / 180; };
  var dLa = rad(b.lat - a.lat), dLo = rad(b.lng - a.lng);
  var h = Math.pow(Math.sin(dLa / 2), 2) + Math.cos(rad(a.lat)) * Math.cos(rad(b.lat)) * Math.pow(Math.sin(dLo / 2), 2);
  return Math.round(2 * R * Math.asin(Math.sqrt(h)));
}
function fmtDist(m, lang) {
  if (m === null || m === undefined) return lang === 'en' ? 'Locating…' : '定位中…';
  if (m < 1000) return m + ' m';
  return (m / 1000).toFixed(2) + ' km';
}
module.exports = { distMeters: distMeters, fmtDist: fmtDist };
