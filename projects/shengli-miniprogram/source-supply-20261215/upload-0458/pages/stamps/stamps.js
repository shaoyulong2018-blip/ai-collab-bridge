var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var store = require('../../utils/store.js');
var portal = require('../../utils/portal.js');
var scenicweb = require('../../utils/scenicweb.js');
var i18n = require('../../i18n/lang.js');

/* 集章页（0.4.34 按门户规格书重做，代代对齐导览页口径）：
 * 名单/顺序＝门户内容配置 portalContent.stamps（/ops/ 后台可改，只管显示）；
 * 每站状态＝现行集章进度（store.getProgress，判定与数据零改动）；
 * 标题/说明＝portalContent.pageTitles.stamps / portalContent.stampsIntro
 * （后台可改），缺省回落清单 portal.stamps 的 title/sub；
 * 点某站 → scenicweb.open 带 station 深链进网页导览定位到该站
 * （与导览里点开的是同一份内容）；零 emoji、无线条距离数字。 */
Page({
  data: { lang: 'zh', t: {}, title: '', intro: '', list: [], got: 0, total: 0, pct: 0, allDone: false, allDoneText: '' },
  onLoad: function () {
    var self = this;
    this._unsub = content.onUpdate(function () { self.refresh(); });
  },
  onUnload: function () { if (this._unsub) this._unsub(); },
  onShow: function () { this.refresh(); },
  refresh: function () {
    var lang = getApp().getLang();
    var pc = null;
    try { pc = content.portalContent(); } catch (e) {}
    var stations = portal.stampsList(pc, content.stations());
    var p = store.getProgress();
    var list = stations.map(function (s) {
      return {
        id: s.id, seq: s.seq, name: s.name[lang], stamp: s.stamp[lang],
        place: s.place ? (s.place[lang] || '') : '',
        checked: !!p.checked[s.id], quizPassed: !!p.quizPassed[s.id]
      };
    });
    var got = list.filter(function (x) { return x.checked; }).length;
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    var meta = content.site();
    var zone = portal.stampsZone(meta && meta.portal, lang) || {};
    var title = portal.pageTitle(pc, 'stamps', lang, '') || zone.title || tt.myStamps;
    var intro = portal.txt(pc && pc.stampsIntro, lang) || zone.sub || '';
    this.setData({
      lang: lang, t: tt, title: title, intro: intro,
      list: list, got: got, total: stations.length,
      pct: stations.length ? Math.round(got * 100 / stations.length) : 0,
      allDone: stations.length > 0 && got === stations.length,
      allDoneText: (meta && meta.allDoneText && meta.allDoneText[lang]) || tt.allDone
    });
    wx.setNavigationBarTitle({ title: title });
  },
  /* 点站 → 网页导览深链定位到该站（导览页侧按 station 映射飞点） */
  openStation: function (e) {
    scenicweb.open(content.currentSiteId(), { station: e.currentTarget.dataset.id });
  },
  doReset: function () {
    var lang = this.data.lang;
    var self = this;
    wx.showModal({ title: i18n.t(lang, 'reset'), content: i18n.t(lang, 'resetConfirm'),
      confirmText: i18n.t(lang, 'confirm'), cancelText: i18n.t(lang, 'cancel'),
      success: function (res) { if (res.confirm) { store.resetAll(); self.refresh(); } } });
  },
  toggleLang: function () {
    var app = getApp();
    app.setLang(app.getLang() === 'zh' ? 'en' : 'zh');
    this.refresh();
  },
  /* 转发好友/分享朋友圈：标题、落点、分享图统一走 utils/share.js */
  onShareAppMessage: function () {
    return { title: share.title(), path: share.pathFor('/pages/stamps/stamps'), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query(), imageUrl: share.image() };
  }
});
