/* 时光门专页（0.4.46，Bruce 2026-12-10 04:40-04:41 真机亲定）：导览页点
 * 「时光门」不再在地图页内弹 overlay（人物被裁、原生钮压叠、退不出来）——
 * 改 navigateTo 到本页：全屏 web-view 直达网页时光门专页模式（?tgpage=1），
 * 进页即是时光门（场景菜单 → 穿越转场 → 全屏演出），人物完整可见、
 * 不与任何原生钮叠压。返回三路：系统返回箭头、网页内「返回地图」钮
 * （wx.miniProgram.navigateBack）、手势返回；回到导览页后，定位中转由
 * tour 页 onShow 的 ensureGuideWeb→relayResume 续上、集章进度 refresh
 * 重算、音乐状态在 bgm 模块里保持——本页不碰中转、不停定位。 */
var scenicweb = require('../../utils/scenicweb.js');
var music = require('../../utils/music.js');
var share = require('../../utils/share.js');
var user = require('../../utils/user.js');

Page({
  data: { url: '' },
  onLoad: function (q) {
    /* 进时光门专页 = 强切场景：原生侧音乐全停，场景声音由专页 H5 自己负责 */
    music.stopAll();
    var site = 'shengli';
    try { if (q && q.site) site = decodeURIComponent(q.site); } catch (e) {}
    this._site = site;
    var base = '';
    try { base = scenicweb.baseUrlFor(site); } catch (e) {}
    if (!base) base = 'https://shengli.timedoor.cn/debug2/';
    var tg = '';
    try { if (q && q.tg) tg = decodeURIComponent(q.tg); } catch (e) {}
    var u = base + (base.indexOf('?') >= 0 ? '&' : '?') + 'tgpage=1';
    /* 身份打通（0.4.48）：与导览页同口径带 uid，专页网页采纳为 sid。 */
    try { var _uid2 = user.getUserId(); if (_uid2) u += '&uid=' + encodeURIComponent(_uid2); } catch (e) {}
    if (tg) u += '&tg=' + encodeURIComponent(tg);   /* 直达场景：网页专页模式进页即入戏 */
    this.setData({ url: u });
  },
  onShareAppMessage: function () {
    var extra = 'site=' + encodeURIComponent(this._site || 'shengli');
    return { title: share.title(), path: share.pathFor('/pages/timegate/timegate', extra), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query('site=' + encodeURIComponent(this._site || 'shengli')), imageUrl: share.image() };
  }
});
