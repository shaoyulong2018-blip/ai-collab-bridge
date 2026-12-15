/* 本地进度存储：按景区隔离（多景区通用引擎）。
 * 结构：scenic_progress_v2 = { <siteId>: { checked: {stationId: ts}, quizPassed: {stationId: true} } }
 * 语言：scenic_lang（与 v0.1.x 的 sl_lang 分开，引擎版独立）。 */
var content = require('./content.js');
var KEY = 'scenic_progress_v2';
var LANG_KEY = 'scenic_lang';
var FAV_KEY = 'scenic_fav_v1';   /* 收藏（QA-005）：{ <siteId>: [stationId,...] }，与进度分开存、清进度不清收藏 */
function loadAll() {
  try { return wx.getStorageSync(KEY) || {}; } catch (e) { return {}; }
}
function load() {
  var p = loadAll()[content.currentSiteId()];
  if (!p) p = {};
  p.checked = p.checked || {};
  p.quizPassed = p.quizPassed || {};
  p.seen = p.seen || {};   /* 进过时光门/站点页的站：到站自动弹只对没看过的站触发 */
  return p;
}
function save(p) {
  var all = loadAll();
  all[content.currentSiteId()] = p;
  try { wx.setStorageSync(KEY, all); } catch (e) {}
}
module.exports = {
  getProgress: load,
  checkIn: function (id) { var p = load(); p.checked[id] = Date.now(); save(p); return p; },
  markQuizPassed: function (id) { var p = load(); p.quizPassed[id] = true; save(p); return p; },
  isChecked: function (id) { return !!load().checked[id]; },
  markSeen: function (id) { var p = load(); if (!p.seen[id]) { p.seen[id] = Date.now(); save(p); } return p; },
  isSeen: function (id) { return !!load().seen[id]; },
  resetAll: function () { save({ checked: {}, quizPassed: {}, seen: {} }); },
  getLang: function () { try { return wx.getStorageSync(LANG_KEY) || 'zh'; } catch (e) { return 'zh'; } },
  setLang: function (l) { try { wx.setStorageSync(LANG_KEY, l); } catch (e) {} },
  getFavs: function () {
    var all = {};
    try { all = wx.getStorageSync(FAV_KEY) || {}; } catch (e) {}
    return all[content.currentSiteId()] || [];
  },
  isFav: function (id) { return module.exports.getFavs().indexOf(id) >= 0; },
  toggleFav: function (id) {
    var all = {};
    try { all = wx.getStorageSync(FAV_KEY) || {}; } catch (e) {}
    var list = all[content.currentSiteId()] || [];
    var i = list.indexOf(id);
    if (i >= 0) list.splice(i, 1); else list.push(id);
    all[content.currentSiteId()] = list;
    try { wx.setStorageSync(FAV_KEY, all); } catch (e) {}
    return list;
  }
};
