var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var store = require('../../utils/store.js');
var bgm = require('../../utils/music.js'); /* 2026-12-14 音乐系统模板接入（场景制） */
var geo = require('../../utils/geo.js');
var judgeMod = require('../../utils/judge.js');
var smartloc = require('../../utils/smartloc.js');
var smartloccfg = require('../../utils/smartloccfg.js');
var cfg = require('../../config.js');
var i18n = require('../../i18n/lang.js');
var track = require('../../utils/track.js').track;
var storysplit = require('../../utils/storysplit.js');

/* 打卡口径按景区可配（拓展坞 11）：优先清单 site.checkin（胜利街＝现行 5 米口径），
 * 缺省回落壳 config.js。大尺度景区在清单里放大 radiusM 即可，不用改壳。 */
function judgeCfg() {
  var meta = content.site();
  var c = (meta && meta.checkin) || {};
  var d = cfg.judge;
  return {
    radiusM: c.radiusM || cfg.checkinRadiusM,
    accMax: c.accMax || d.accMax,
    winMs: c.winMs || d.winMs,
    maxSamples: c.maxSamples || d.maxSamples,
    minSamples: c.minSamples || d.minSamples,
    confirmNeed: c.confirmNeed || d.confirmNeed
  };
}

Page({
  data: { lang: 'zh', t: {}, s: null, distText: '', arrived: false, checked: false, quizPassed: false, finalLocked: false, finalLockedText: '', locErr: false, sampled: false, hasAudio: false, playing: false, segs: [], greetActive: false, autoPulse: false, fav: false, sceneImgErr: false, npcImgErr: false },
  onLoad: function (q) {
    this.stationId = q.id || 'start';
    store.markSeen(this.stationId);
    /* 自动开讲交接（时光门 enter 时写入）：2 分钟内同站有效，进站后自动接着讲 */
    var as = getApp().globalData.autoStory;
    if (as && as.id === this.stationId && Date.now() - as.ts < 120000) this._autoFrom = as.fromClip;
    getApp().globalData.autoStory = null;
    try { this.makeJudge(); } catch (e) {}   /* 判定链异常不许拖死首屏渲染（v0.3.5 加固，同地图页口径） */
    var self = this;
    this._unsub = content.onUpdate(function () { self.refresh(); });
    this.refresh();
  },
  onUnload: function () { this.stopLoc(); if (this._ac) { this._ac.destroy(); this._ac = null; } bgm.duck(false); bgm.leaveScene('station:' + this.stationId); if (this._unsub) this._unsub(); },
  onShow: function () { this.refresh(); this.startLoc(); bgm.enterScene('station:' + this.stationId); this.tryAutoStory(); },
  onHide: function () { this.stopLoc(); this.pauseAudio(); bgm.leaveScene('station:' + this.stationId); },
  onAnyTap: function () { bgm.kick(); },
  /* 自动开讲：从交接的起始段顺序播；1.5 秒没确认出声 → 播放按钮呼吸闪烁等用户点 */
  tryAutoStory: function () {
    if (typeof this._autoFrom !== 'number' || this._autoStarted) return;
    if (!this.data.hasAudio) return;
    this._autoStarted = true;
    var self = this;
    this.playClip(this._autoFrom);
    setTimeout(function () {
      if (!self._playOk && !self.data.playing) self.setData({ autoPulse: true });
    }, 1500);
  },
  makeJudge: function () {
    var jc = judgeCfg();
    this._judgeSig = JSON.stringify(jc);
    this.judge = judgeMod.createJudge(jc, geo.distMeters);
    /* 游戏保护门（2026-12-10）：采样先过智能定位引擎验收（有效性/精度/
     * 跳点过滤），未验证坐标不许喂判定链——防漂移路过站点误触发打卡。 */
    if (!this._sle) { this._sle = smartloc.createEngine({ config: smartloccfg.getConfig() }); this._sleCfgVer = smartloccfg.version(); }
  },
  station: function () { return content.station(this.stationId); },
  refresh: function () {
    /* 清单更新后若打卡口径变了，重建判定链（已打卡进度在 store，不受影响）；
       重建失败不许拖死渲染（v0.3.5 加固，同地图页口径） */
    try { if (JSON.stringify(judgeCfg()) !== this._judgeSig) this.makeJudge(); } catch (e) {}
    /* 0.4.44：后台定位参数版本变了 → 丢弃旧引擎，makeJudge 按新参数重建 */
    try { if (this._sle && this._sleCfgVer !== smartloccfg.version()) { this._sle = null; this.makeJudge(); } } catch (e) {}
    var lang = getApp().getLang();
    var s = this.station();
    if (!s) return;
    var stations = content.stations();
    var p = store.getProgress();
    var finalLocked = false;
    if (s.final) {
      /* 终点前置口径（QA-002）：清单给站点标了 route 时，只计主线站（route==='main'）
         为解锁前置，支线远站（如荆州纪南城/太晖观/万寿宝塔）不挡终点；
         无 route 标记的景区（胜利街）回落旧口径——其余全部站，行为不变。 */
      var hasRoute = stations.some(function (x) { return !!x.route; });
      var others = stations.filter(function (x) {
        if (x.final) return false;
        return hasRoute ? (x.route === 'main') : true;
      });
      finalLocked = others.filter(function (x) { return p.checked[x.id]; }).length < others.length;
    }
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    var meta = content.site();
    var npc = s.npc || { name: {}, role: {}, img: '' };
    /* 图片失败标记按站复位（QA-014）：换站后新图重新有机会加载 */
    if (this._imgStationId !== s.id) { this._imgStationId = s.id; this.setData({ sceneImgErr: false, npcImgErr: false }); }
    /* 核心内容先行落屏（v0.3.5 加固）：段落构造 buildSegs 单独容错，
       失败不许拖死整页；标题栏设置同理后置容错。 */
    this.setData({
      lang: lang, t: tt,
      s: { id: s.id, seq: s.seq, icon: s.icon, name: s.name[lang], place: s.place[lang], hook: s.hook[lang], story: s.story[lang], stamp: s.stamp[lang], quizCount: (s.quiz || []).filter(function (x) { return !x.type || x.type === 'quiz'; }).length, npcImg: npc.img || '', npcName: npc.name[lang] || '', npcRole: npc.role[lang] || '', greet: s.greet ? s.greet[lang] : '', sceneImg: s.sceneImg || '' },
      hasAudio: !!((s.audio && s.audio.length) || (s.audio_low && s.audio_low.length)),
      fav: store.isFav(s.id),
      checked: !!p.checked[s.id], quizPassed: !!p.quizPassed[s.id],
      finalLocked: finalLocked,
      finalLockedText: (meta && meta.finalLockedText && meta.finalLockedText[lang]) || tt.finalLocked
    });
    try { this.setData({ segs: this.buildSegs(s, lang) }); } catch (e) {}
    try { wx.setNavigationBarTitle({ title: s.shortName[lang] }); } catch (e) {}
  },
  startLoc: function () {
    var self = this;
    if (this._locOn || this._locPending) return;
    this._locPending = true;
    /* 权限闸（v0.3.5，同地图页口径）：定位授权已被拒绝时不启动订阅链
       （框架订阅分发层可能抛错堵死页面），直接按定位不可用提示；
       未决定/已授权才走订阅链。getSetting 失败按未决定处理；
       订阅链任何异常都不许影响页面渲染。 */
    try {
      wx.getSetting({
        success: function (res) {
          if (!self._locPending) return; /* 期间页面已隐藏/卸载：放弃订阅 */
          self._locPending = false;
          var auth = res && res.authSetting ? res.authSetting['scope.userLocation'] : undefined;
          if (auth === false) { self.setData({ locErr: true }); return; }
          self._startLocSub();
        },
        fail: function () {
          if (!self._locPending) return;
          self._locPending = false;
          self._startLocSub();
        }
      });
    } catch (e) {
      self._locPending = false;
      self._startLocSub();
    }
  },
  _startLocSub: function () {
    var self = this;
    if (this._locOn) return;
    this._locOn = true;
    try {
      wx.startLocationUpdate({
        success: function () {
          wx.onLocationChange(self._onLoc = function (res) {
            var s = self.station();
            if (!s) return;
            var sample = { lat: res.latitude, lng: res.longitude, acc: res.accuracy, t: Date.now() };
            var verdict = self._sle ? self._sle.feed(sample) : { judgeOk: true };
            if (verdict.judgeOk) self.judge.feed(sample, [s]);
            var pt = self.judge.point();
            /* 距离显示也不用未验证原始点兜底：判定点为空时用引擎确认位置 */
            var cs = (!pt && self._sle) ? self._sle.confirmedSample() : null;
            var d = pt ? geo.distMeters(pt, s) : (cs ? geo.distMeters(cs, s) : geo.distMeters({ lat: res.latitude, lng: res.longitude }, s));
            self.setData({ distText: geo.fmtDist(d, self.data.lang), arrived: self.judge.isArrived(s.id), sampled: !!pt, locErr: false });
          });
        },
        fail: function () { self._locOn = false; self.setData({ locErr: true }); }
      });
    } catch (e) { self._locOn = false; self.setData({ locErr: true }); }
  },
  stopLoc: function () {
    this._locPending = false;
    if (!this._locOn) return;
    this._locOn = false;
    try { if (this._onLoc) wx.offLocationChange(this._onLoc); } catch (e) {}
    try { wx.stopLocationUpdate({}); } catch (e) {}
  },
  doCheckin: function () {
    if (!this.data.arrived || this.data.checked || this.data.finalLocked) return;
    store.checkIn(this.stationId);
    track('checkin', { site: content.currentSiteId(), station: this.stationId });
    var p = store.getProgress();
    var stations = content.stations();
    if (stations.length && stations.every(function (x) { return p.checked[x.id]; })) {
      track('all_stamps', { site: content.currentSiteId() });
    }
    wx.showToast({ title: this.data.t.checked, icon: 'success' });
    this.refresh();
  },
  openQuiz: function () {
    wx.navigateTo({ url: '/pages/quiz/quiz?id=' + this.stationId });
  },
  /* 收藏（QA-005）：本地标记，按景区隔离存 store，地图页列表置顶＋★标 */
  toggleFav: function () {
    var favs = store.toggleFav(this.stationId);
    this.setData({ fav: favs.indexOf(this.stationId) >= 0 });
  },
  /* 图片加载失败兜底（QA-014）：失败即隐藏该图区，不留突兀空白（音频侧已有降级，图片侧对齐） */
  onSceneErr: function () { this.setData({ sceneImgErr: true }); },
  onNpcErr: function () { this.setData({ npcImgErr: true }); },
  openNav: function () {
    var s = this.station();
    wx.openLocation({ latitude: s.lat, longitude: s.lng, name: s.name[this.data.lang], address: s.place[this.data.lang], scale: 18 });
  },
  toggleLang: function () {
    var app = getApp();
    app.setLang(app.getLang() === 'zh' ? 'en' : 'zh');
    this.refresh();
  },
  /* 回景区总界面换景区（v0.3.7，与地图页同口径） */
  goHome: function () { wx.navigateTo({ url: '/pages/home/home' }); },
  /* 老爷爷讲故事：配音走清单 URL 流式播放（InnerAudioContext 按序播 greet+故事三段，
     播放/暂停/续播/离页暂停与 v0.1.2 本地版行为一致）。
     省流档（拓展坞 16）：清单 audio_low 与 audio 同序，audio 为空时自动用 audio_low；
     将来要按流量切换只改这里的取档逻辑。 */
  /* 讲故事画面：段落随配音推进呈现。clip 0=开场白气泡，clip 1..3=故事三段。
     未开始/无配音时段落全亮可读（plain）；播放中当前段高亮（doing）、已播段
     全亮带 ✓（done）、未播段半透明（todo）。段落点按可从该段开播。 */
  buildSegs: function (s, lang) {
    var texts = storysplit.segsFor(s, lang);
    var hasAudio = !!((s.audio && s.audio.length) || (s.audio_low && s.audio_low.length));
    var clip = (typeof this._clip === 'number') ? this._clip : -1;
    var started = !!this._storyStarted;
    return texts.map(function (text, i) {
      var state = 'plain', mark = String(i + 1);
      if (hasAudio && started) {
        if (clip === -1 || i < clip - 1) { state = 'done'; mark = '✓'; }
        else if (i === clip - 1) { state = 'doing'; mark = '▶'; }
        else { state = 'todo'; }
      }
      return { text: text, state: state, mark: mark };
    });
  },
  syncSegView: function () {
    var s = this.station();
    if (!s) return;
    var clip = (typeof this._clip === 'number') ? this._clip : -1;
    this.setData({ segs: this.buildSegs(s, this.data.lang), greetActive: clip === 0 && !!this._storyStarted });
  },
  playSeg: function (e) {
    if (!this.data.hasAudio) return;
    this.setData({ autoPulse: false });
    var i = parseInt(e.currentTarget.dataset.i, 10);
    if (isNaN(i)) return;
    this._storyStarted = true;
    this.playClip(i + 1);
  },
  audioList: function () {
    var s = this.station();
    if (!s) return [];
    if (s.audio && s.audio.length) return s.audio;
    return s.audio_low || [];
  },
  ensureAudio: function () {
    if (this._ac) return this._ac;
    var self = this;
    var ac = wx.createInnerAudioContext();
    ac.obeyMuteSwitch = false;   /* 用户明确要听：不被 iPhone 静音键闷掉 */
    ac.onPlay(function () { self._playOk = true; self.setData({ autoPulse: false }); bgm.duck(true); });
    ac.onPause(function () { bgm.duck(false); });
    ac.onEnded(function () { self.playClip(self._clip + 1); });
    ac.onError(function () { self._clip = -1; self.setData({ playing: false, autoPulse: true }); bgm.duck(false); self.syncSegView(); wx.showToast({ title: self.data.t.audioLoadFail, icon: 'none' }); });
    this._ac = ac;
    this._clip = 0;
    return ac;
  },
  playClip: function (i) {
    var list = this.audioList();
    if (i >= list.length) {
      this._clip = -1; this._paused = false; this.setData({ playing: false });
      bgm.duck(false);
      this.syncSegView();
      if (list.length) track('story_done', { site: content.currentSiteId(), station: this.stationId });
      return;
    }
    this._clip = i;
    this._paused = false;
    this._storyStarted = true;
    var ac = this.ensureAudio();
    ac.src = list[i];
    ac.play();
    this.setData({ playing: true });
    this.syncSegView();
  },
  pauseAudio: function () {
    if (this._ac && this.data.playing) { this._ac.pause(); this._paused = true; this.setData({ playing: false }); bgm.duck(false); }
  },
  toggleAudio: function () {
    if (!this.data.hasAudio) return;
    this.setData({ autoPulse: false });
    if (this.data.playing) { this.pauseAudio(); return; }
    if (this._ac && this._paused) { this._paused = false; this._ac.play(); this.setData({ playing: true }); }
    else this.playClip((typeof this._clip === 'number' && this._clip >= 0) ? this._clip : 0);
  },
  /* 转发好友/分享朋友圈（0.4.11 补齐）：标题、落点、分享图统一走 utils/share.js */
  onShareAppMessage: function () {
    return { title: share.title(), path: share.pathFor('/pages/station/station', 'id=' + encodeURIComponent(this.stationId)), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query('id=' + encodeURIComponent(this.stationId)), imageUrl: share.image() };
  }
});
