var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var store = require('../../utils/store.js');
var i18n = require('../../i18n/lang.js');
var track = require('../../utils/track.js').track;

function shuffled(opts, answerIdx) {
  var arr = opts.map(function (text, i) { return { text: text, right: i === answerIdx }; });
  for (var i = arr.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var tmp = arr[i]; arr[i] = arr[j]; arr[j] = tmp; }
  return arr;
}

Page({
  data: { lang: 'zh', t: {}, stationName: '', idx: 0, total: 0, q: '', options: [], picked: -1, state: '', explain: '', score: 0, finished: false, passed: false, resultText: '', empty: false },
  onLoad: function (q) {
    this.stationId = q.id || 'start';
    var self = this;
    /* 清单更新不打断答题（QA-011）：未开始作答或已交卷才立即重开；
       答到一半只记标记，等 retry/重进时 start() 自然读到新清单。 */
    this._unsub = content.onUpdate(function () {
      if (self.data.finished || !self._touched) self.start();
      else self._pendingUpdate = true;
    });
    this.start();
  },
  onUnload: function () { if (this._unsub) this._unsub(); },
  station: function () { return content.station(this.stationId); },
  /* 任务按 type 分发（拓展坞 1）：本站任务列表在清单 quiz[] 里，每条带 type；
     本页只处理 quiz 型，将来新类型（拍照/找物/拼图）另起页处理，互不清算。 */
  tasks: function () {
    var s = this.station();
    return ((s && s.quiz) || []).filter(function (x) { return !x.type || x.type === 'quiz'; });
  },
  start: function () {
    var lang = getApp().getLang();
    var s = this.station();
    if (!s) return;
    this._score = 0;
    this._touched = false;
    this._pendingUpdate = false;
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    var n = this.tasks().length;
    this.setData({ lang: lang, t: tt, stationName: s.name[lang], total: n, finished: false, score: 0, empty: n === 0 });
    wx.setNavigationBarTitle({ title: i18n.t(lang, 'quizTitle') + ' · ' + s.shortName[lang] });
    /* 空题目兜底（QA-012）：无题不进 showQ，给空状态提示、不白屏 */
    if (!n) return;
    this.showQ(0);
  },
  showQ: function (idx) {
    var lang = this.data.lang;
    var tasks = this.tasks();
    var item = tasks[idx];
    if (!item) return;
    this.setData({ idx: idx, q: item.q[lang], options: shuffled(item.options[lang], item.answer), picked: -1, state: '', explain: '', progText: i18n.t(lang, 'quizOf', { a: idx + 1, b: tasks.length }) });
  },
  pick: function (e) {
    if (this.data.picked >= 0) return;
    this._touched = true;
    var i = e.currentTarget.dataset.i;
    var opt = this.data.options[i];
    var item = this.tasks()[this.data.idx];
    if (opt.right) this._score++;
    this.setData({ picked: i, state: opt.right ? 'right' : 'wrong', explain: item.explain ? item.explain[this.data.lang] : '', score: this._score });
  },
  next: function () {
    if (this.data.idx + 1 < this.data.total) { this.showQ(this.data.idx + 1); return; }
    var passed = this._score === this.data.total;
    if (passed) store.markQuizPassed(this.stationId);
    track('quiz_done', { site: content.currentSiteId(), station: this.stationId, passed: passed, score: this._score, total: this.data.total });
    var lang = this.data.lang;
    this.setData({ finished: true, passed: passed,
      resultText: passed ? i18n.t(lang, 'quizDonePass') : i18n.t(lang, 'quizDoneFail', { a: this._score, b: this.data.total }) });
  },
  retry: function () { this.start(); },
  back: function () { wx.navigateBack({}); },
  toggleLang: function () {
    var app = getApp();
    app.setLang(app.getLang() === 'zh' ? 'en' : 'zh');
    this.start();
  },
  /* 回景区总界面换景区（v0.3.7，与地图页同口径） */
  goHome: function () { wx.navigateTo({ url: '/pages/home/home' }); },
  /* 转发好友/分享朋友圈（0.4.11 补齐）：标题、落点、分享图统一走 utils/share.js */
  onShareAppMessage: function () {
    return { title: share.title(), path: share.pathFor('/pages/quiz/quiz', 'id=' + encodeURIComponent(this.stationId)), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query('id=' + encodeURIComponent(this.stationId)), imageUrl: share.image() };
  }
});
