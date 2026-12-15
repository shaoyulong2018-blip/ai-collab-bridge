/* 实景地图（小程序原生 map 组件／腾讯地图）标记构造（v0.3.4）：
 * 纯逻辑、无副作用，map 页与冒烟测试共用同一份构造口径。
 * 两图分工：导览图＝故事与氛围（手绘图＋投影小人）；实景图＝真实位置
 * 与找路（GCJ-02 坐标与清单同系、直接落点）。
 * - stationMarkers：站点钉，id = 站点序号（与既有口径一致）；已集章的
 *   在 title/callout 文案带 ✓ 与未集章区分（原生钉图同款，用文案区分）。
 * - mateMarkers：队友钉，只收位置新鲜且开着位置共享的队友——新鲜度判定
 *   直接复用 teamapi.memberPosFresh，与导览图队友小人口径完全一致
 *   （关共享/超时未更新 → 不出现）；不含我本人。id 由调用方经 idOf(uid)
 *   稳定分配（map 页用 uid→id 表，跨轮询不跳号）。
 * 「我」的位置用 map 组件原生 show-location 蓝点，不另造标记。 */
var teamapi = require('./teamapi.js');

function stationMarkers(stations, lang, checked) {
  return (stations || []).map(function (s, i) {
    var nm = s.shortName[lang];
    var done = !!(checked && checked[s.id]);
    var label = nm + (done ? ' ✓' : '');
    return {
      id: i, stationId: s.id, latitude: s.lat, longitude: s.lng,
      title: label, width: 30, height: 30,
      callout: { content: label, display: 'BYCLICK', padding: 6, borderRadius: 8, bgColor: '#fffdf6', color: '#3d3125', fontSize: 12 }
    };
  });
}

function mateMarkers(members, myUid, now, freshMs, idOf) {
  var out = [];
  (members || []).forEach(function (m) {
    if (!m || m.uid === myUid) return;
    if (!teamapi.memberPosFresh(m, now, freshMs)) return;
    out.push({
      id: idOf(m.uid), mateUid: m.uid, latitude: m.pos.lat, longitude: m.pos.lng,
      title: m.name || '', iconPath: '/assets/me.png', width: 22, height: 48,
      callout: { content: m.name || '', display: 'ALWAYS', padding: 5, borderRadius: 8, bgColor: '#e8f6f2', color: '#1f6f5c', fontSize: 11, textAlign: 'center' }
    });
  });
  return out;
}

module.exports = { stationMarkers: stationMarkers, mateMarkers: mateMarkers };
