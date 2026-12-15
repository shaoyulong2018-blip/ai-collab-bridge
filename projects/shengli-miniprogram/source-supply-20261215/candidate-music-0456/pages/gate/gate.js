var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var store = require('../../utils/store.js');
var bgm = require('../../utils/music.js'); /* 2026-12-14 音乐系统模板接入（场景制） */
var i18n = require('../../i18n/lang.js');

/* 多语言字段取值（防 [object Object]）：字段本应是 {zh: '…', en: '…'}，
   但内容清单偶有把整包语言字典再嵌一层的情况（如 gateEra.zh 误嵌
   {zh: '…', en: '…', …}），直取 [lang] 会拿到对象、拼进文案成
   [object Object]。这里逐层下钻到字符串为止，取不到回落 zh、再回落空串。 */
function locText(field, lang) {
  var v = field;
  var guard = 0;
  while (v && typeof v === 'object' && guard++ < 4) v = (v[lang] != null ? v[lang] : v.zh);
  return typeof v === 'string' ? v : '';
}

/* 时光门（导览轻版）：进站前的全屏过场。样式语言沿用网页版时光门
   （深褐底 #17100a + 金色涟漪 #ffd682），纯 CSS 光门，无游戏元素。
   站点内容（立绘/名号/开场白/年代）全部取自内容清单；
   景区级 site.gateImg 有值时作整屏背景图（后台可换，空则纯 CSS 光门）。
   自动开讲（v0.2.2）：进门即自动播开场白配音（audio[0]）；到站自动弹门
   （auto=1）时开场白播完自动进站、故事接着自动讲；手动进门流程不变，
   进站后站点页同样自动开讲（经 app.globalData.autoStory 交接起始段）。
   自动播若被系统拦下/加载失败 → 开场白按钮变呼吸大按钮等用户点，不静默假装在播。
   开讲期间 BGM 自动压低（bgm.duck），讲完/离门恢复。 */
Page({
  data: { lang: 'zh', t: {}, s: null, line: '', gateImg: '', hasGreetAudio: false, greetPlaying: false, needTap: false, npcImgErr: false },
  onLoad: function (q) {
    this.stationId = q.id || 'start';
    this.auto = q.auto === '1';
    store.markSeen(this.stationId);   /* 进过门即「看过」：到站自动弹不再重复弹本站 */
    var self = this;
    this._unsub = content.onUpdate(function () { self.refresh(); });
    this.refresh();
  },
  onShow: function () {
    bgm.enterScene('station:' + this.stationId);
    this.tryAutoGreet();
  },
  onHide: function () { this.pauseGreet(); bgm.leaveScene('station:' + this.stationId); },
  onUnload: function () {
    bgm.leaveScene('station:' + this.stationId);
    if (this._ac) { this._ac.destroy(); this._ac = null; }
    bgm.duck(false);
    if (this._unsub) this._unsub();
  },
  onAnyTap: function () { bgm.kick(); },
  /* 图片加载失败兜底（QA-014）：背景图失败回落纯 CSS 光门；立绘失败隐藏，不留空白 */
  onGateBgErr: function () { this.setData({ gateImg: '' }); },
  onGateNpcErr: function () { this.setData({ npcImgErr: true }); },
  station: function () { return content.station(this.stationId); },
  greetSrc: function () {
    var s = this.station();
    if (!s) return '';
    if (s.audio && s.audio.length) return s.audio[0];
    if (s.audio_low && s.audio_low.length) return s.audio_low[0];
    return '';
  },
  refresh: function () {
    var lang = getApp().getLang();
    var s = this.station();
    if (!s) return;
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    var name = locText(s.shortName, lang);
    var era = locText(s.gateEra, lang);
    var line = era
      ? i18n.t(lang, 'gateLineEra', { era: era, name: name })
      : i18n.t(lang, 'gateLine', { name: name });
    var npc = s.npc || { name: {}, role: {}, img: '' };
    var meta = content.site() || {};
    this.setData({
      lang: lang, t: tt, line: line, gateImg: meta.gateImg || '',
      hasGreetAudio: !!this.greetSrc(),
      s: {
        id: s.id, seq: s.seq, icon: s.icon, name: locText(s.name, lang),
        npcImg: npc.img || '', npcName: locText(npc.name, lang), npcRole: locText(npc.role, lang),
        greet: locText(s.greet, lang)
      }
    });
    wx.setNavigationBarTitle({ title: lang === 'zh' ? '时光门' : 'Time Gate' });
  },
  ensureAudio: function () {
    if (this._ac) return this._ac;
    var self = this;
    var ac = wx.createInnerAudioContext();
    ac.obeyMuteSwitch = false;   /* 用户明确要听：不被 iPhone 静音键闷掉 */
    ac.onPlay(function () {
      self._playOk = true;
      self.setData({ greetPlaying: true, needTap: false });
      bgm.duck(true);
    });
    ac.onEnded(function () {
      self._paused = false;
      self._greetEnded = true;
      self.setData({ greetPlaying: false });
      bgm.duck(false);
      if (self.auto) self.enter();   /* 到站自动弹门：开场白讲完自动进站接着讲故事 */
    });
    ac.onError(function () {
      self._paused = false;
      self.setData({ greetPlaying: false, needTap: true });   /* 降级：呼吸按钮等用户点 */
      bgm.duck(false);
    });
    this._ac = ac;
    return ac;
  },
  /* 进门自动开讲：只试一次；1.5 秒内没确认真出声 → 亮呼吸按钮 */
  tryAutoGreet: function () {
    if (this._autoTried || !this.data.hasGreetAudio) return;
    this._autoTried = true;
    var self = this;
    var ac = this.ensureAudio();
    ac.src = this.greetSrc();
    ac.play();
    setTimeout(function () {
      if (!self._playOk && !self.data.greetPlaying) self.setData({ needTap: true });
    }, 1500);
  },
  pauseGreet: function () {
    if (this._ac && this.data.greetPlaying) { this._ac.pause(); this._paused = true; this.setData({ greetPlaying: false }); bgm.duck(false); }
  },
  toggleGreet: function () {
    if (!this.data.hasGreetAudio) return;
    this.setData({ needTap: false });
    if (this.data.greetPlaying) { this.pauseGreet(); return; }
    var ac = this.ensureAudio();
    if (this._paused) { this._paused = false; ac.play(); return; }
    ac.src = this.greetSrc();
    ac.play();
  },
  enter: function () {
    this.pauseGreet();
    bgm.duck(false);
    /* 交接自动开讲：开场白已讲完 → 站点页从故事第 1 段（clip 1）接着讲；
       没讲完/没讲 → 站点页从开场白（clip 0）讲起。 */
    getApp().globalData.autoStory = { id: this.stationId, fromClip: this._greetEnded ? 1 : 0, ts: Date.now() };
    wx.redirectTo({ url: '/pages/station/station?id=' + this.stationId });
  },
  /* 转发好友/分享朋友圈（0.4.11 补齐）：标题、落点、分享图统一走 utils/share.js */
  onShareAppMessage: function () {
    return { title: share.title(), path: share.pathFor('/pages/gate/gate', 'id=' + encodeURIComponent(this.stationId)), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query('id=' + encodeURIComponent(this.stationId)), imageUrl: share.image() };
  }
});
