var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var store = require('../../utils/store.js');
var i18n = require('../../i18n/lang.js');
var avatarprofile = require('../../utils/avatarprofile.js');
var privacy = require('../../utils/privacy.js');
var teamapi = require('../../utils/teamapi.js');

/* 券包分流（2026-12-09 串线修复）：本页是导览/花歌两变体共用页。
 * 导览版里原「我的卡包」入口串到了花歌的「我的歌卡」页（mycards），
 * 而导览游客的优惠券记在散步页券包里（网页侧 localStorage
 * sl_walk_sid 记账、stats sim-state 落库），与小程序 uid
 * （guest-*）对不上键——原生按 uid 拉券必然恒空，不许做假列表。
 * 故导览版此入口改「券包」，以 web-view 打开散步页（券包就在其
 * 顶部统计条，同 webview 同源存储，游客在散步里领过的券打开
 * 就能看到）。花歌版与 appid 读不到时（自检桩）保持原
 * 「我的卡包 → mycards」行为一字不变。 */
var GUIDE_APPID = 'wxf04018c88a0d169c';
var WALLET_URL = 'https://shengli.timedoor.cn/walk/';
function isGuideApp() {
  try {
    var i = wx.getAccountInfoSync();
    return !!(i && i.miniProgram && i.miniProgram.appId === GUIDE_APPID);
  } catch (e) { return false; }
}

/* 「我的」页（门户模板标配页，2026-12-09 规格书 §4）：原先挂在门户主页
 * 菜单里的「我的定位小人」迁到这里——小人档案卡（头像/称呼/性别/生日，
 * 全部自愿，逻辑与 utils/avatarprofile 完全一致，与总界面同一份实现口径）
 * ＋个人功能入口：我的纪念章（带真实进度）、集章之旅、卡包/券包（按变体分流，见下方券包分流注）、
 * 结伴同行（受 features.team 门控）、切换景区、语言切换。
 * 地图内的快捷设置入口仍在（集章之旅页 profLabel → 本页）。 */
Page({
  data: {
    lang: 'zh', t: {},
    siteName: '', got: 0, total: 0, cardsLabel: '',
    teamOn: false,
    prof: { avatar: '', gender: '', birthday: '', callname: '', age: '' },
    /* profPrivacyNeed 默认 true（0.4.34 定因补丁，与总界面 home 同口径）：
     * privacy.check 回来前先渲染隐私按钮，杜绝检查未回时 chooseAvatar
     * 按钮先上、被微信隐私门静默拦下的竞态。 */
    profPrivacyNeed: true, profShowPrivacy: false, profUploading: false, profAvatarHint: false,
    profBarOn: true /* 个性化：完善提示条开关（0.4.49），refreshProfile 从档案回填 */
  },
  tt: function (k, vars) { return i18n.t(this.data.lang, k, vars); },
  onLoad: function () {
    var self = this;
    this._unsub = content.onUpdate(function () { self.refresh(); });
    avatarprofile.hydrate(function () { self.refreshProfile(); });
    this.refresh();
  },
  onUnload: function () { if (this._unsub) this._unsub(); },
  onShow: function () { this.refresh(); this.refreshProfile(); },
  refresh: function () {
    var lang = getApp().getLang();
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    var meta = content.site();
    var stations = content.stations();
    var prog = store.getProgress();
    var got = stations.filter(function (s) { return !!prog.checked[s.id]; }).length;
    this.setData({
      lang: lang, t: tt,
      cardsLabel: i18n.t(lang, isGuideApp() ? 'meWallet' : 'meCards'),
      siteName: meta && meta.name ? (typeof meta.name === 'string' ? meta.name : (meta.name[lang] || meta.name.zh || '')) : '',
      got: got, total: stations.length,
      teamOn: meta ? teamapi.enabled(meta) : false
    });
    try { wx.setNavigationBarTitle({ title: tt.meTitle }); } catch (e) {}
  },

  /* ---------- 入口 ---------- */
  openStamps: function () { wx.switchTab({ url: '/pages/stamps/stamps' }); },
  openTour: function () { wx.switchTab({ url: '/pages/tour/tour' }); },
  openCards: function () {
    /* 导览版＝券包（散步页 web-view）；花歌版＝我的歌卡，见文件头分流注 */
    if (isGuideApp()) {
      wx.navigateTo({ url: '/pages/webview/webview?url=' + encodeURIComponent(WALLET_URL) + '&title=' + encodeURIComponent(this.tt('meWallet')) });
      return;
    }
    wx.navigateTo({ url: '/pages/mycards/mycards' });
  },
  openTeam: function () { wx.navigateTo({ url: '/pages/team/team' }); },
  openSites: function () { wx.navigateTo({ url: '/pages/home/home' }); },
  toggleLang: function () {
    var app = getApp();
    app.setLang(app.getLang() === 'zh' ? 'en' : 'zh');
    this.refresh(); this.refreshProfile();
  },

  /* ---------- 小人形象（0.4.23 口径原样迁入）：全部自愿、可跳过 ---------- */
  refreshProfile: function () {
    var p = avatarprofile.get();
    p.age = avatarprofile.ageGroup(p.birthday);
    /* 小人实时预览（0.4.34）：与 prof 同步重算，改头像/性别/生日立刻换图 */
    this.setData({ prof: p, charPrev: avatarprofile.charPreview(p), profBarOn: avatarprofile.barOn() });
    var self = this;
    privacy.check(function (need) { self.setData({ profPrivacyNeed: need }); });
  },
  onPrivacyNeed: function () { this.setData({ profShowPrivacy: true }); },
  onPrivacyOpen: function () { this.setData({ profShowPrivacy: true }); },
  onPrivacyAgree: function () {
    this.setData({ profShowPrivacy: false, profPrivacyNeed: false });
    privacy.agree();
  },
  onPrivacyLater: function () {
    this.setData({ profShowPrivacy: false });
    privacy.disagree();
  },
  onAvatarTap: function () {
    /* 点按心跳＋看门狗（0.4.34，与总界面 home 同口径）：bindtap 先落
     * tap:avatarbtn 回执；8 秒内 chooseavatar 没回来再落 watchdog 回执，
     * 只落诊断不弹提示。 */
    avatarprofile.diag('tap:avatarbtn');
    var self = this;
    if (this._avatarWatchdog) clearTimeout(this._avatarWatchdog);
    this._avatarWatchdog = setTimeout(function () {
      avatarprofile.diag('watchdog:no-chooseavatar-callback');
    }, 8000);
    /* 0.4.47 兜底：正式版隐私指引未声明「微信头像」时 chooseAvatar 被
     * 平台静默拦截、回调永不回来（0.4.44 正式版实证）。点后 2.2 秒没等到
     * 回调，就在按钮下方亮出相册兜底入口（chooseMedia 属已声明的
     * 「选中的照片或视频」），不让游客对着没反应的按钮干点。 */
    if (this._avatarHintTimer) clearTimeout(this._avatarHintTimer);
    this._avatarHintTimer = setTimeout(function () {
      self.setData({ profAvatarHint: true });
      avatarprofile.diag('fallback:hint-shown');
    }, 2200);
  },
  onChooseAvatar: function (e) {
    if (this._avatarWatchdog) { clearTimeout(this._avatarWatchdog); this._avatarWatchdog = null; }
    if (this._avatarHintTimer) { clearTimeout(this._avatarHintTimer); this._avatarHintTimer = null; }
    this.setData({ profAvatarHint: false });
    this._applyAvatarUrl(e && e.detail && e.detail.avatarUrl);
  },
  _applyAvatarUrl: function (url) {
    /* 诊断心跳（0.4.32）：点按一进来先落一条服务端回执，下次再出问题能
     * 立刻区分「点到了但选图器没回文件」还是「上传回调失败」；没拿到文件
     * 不再静默 return，弹提示让游客重选。 */
    avatarprofile.diag('tap:chooseavatar ' + (url ? 'has-url' : 'no-url'));
    if (!url) { wx.showToast({ title: this.tt('profNoAvatar'), icon: 'none', duration: 2500 }); return; }
    var self = this;
    this.setData({ profUploading: true });
    var p = avatarprofile.get();
    avatarprofile.uploadAvatar(url, { gender: p.gender, birthday: p.birthday, callname: p.callname }, function (err) {
      self.setData({ profUploading: false });
      if (err) { wx.showToast({ title: self.tt('profUploadFail') + (err.shortMsg ? '：' + err.shortMsg : ''), icon: 'none', duration: 3500 }); return; }
      self.refreshProfile();
      wx.showToast({ title: self.tt('profSaved'), icon: 'success' });
    });
  },
  onAvatarFallback: function () {
    var self = this;
    avatarprofile.diag('fallback:choose-media');
    wx.chooseMedia({
      count: 1, mediaType: ['image'], sourceType: ['album', 'camera'],
      success: function (res) {
        var f = res && res.tempFiles && res.tempFiles[0];
        self.setData({ profAvatarHint: false });
        self._applyAvatarUrl(f ? f.tempFilePath : '');
      },
      fail: function () {}
    });
  },
  onCallname: function (e) {
    var v = ((e && e.detail && e.detail.value) || '').trim();
    var self = this;
    avatarprofile.saveFields({ callname: v }, function () { self.refreshProfile(); });
  },
  onGender: function (e) {
    var g = (e.currentTarget.dataset && e.currentTarget.dataset.g) || '';
    var self = this;
    avatarprofile.saveFields({ gender: g }, function () { self.refreshProfile(); });
  },
  onBirthday: function (e) {
    var v = (e && e.detail && e.detail.value) || '';
    var self = this;
    avatarprofile.saveFields({ birthday: v }, function () { self.refreshProfile(); });
  },
  onBirthdayClear: function () {
    var self = this;
    avatarprofile.saveFields({ birthday: '' }, function () { self.refreshProfile(); });
  },
  /* 个性化：完善提示条开关（0.4.49）——持久关闭/恢复的唯一入口。
   * 写进档案 profbar 字段（本地＋服务端同步，换机靠 hydrate 回填）；
   * 导览页 onShow 时 refreshScenicBar 重读同一字段，开关完回去即生效，
   * 不存在「这里开了、导览页还不显示」的两套状态。 */
  onProfBarToggle: function (e) {
    var on = !!(e && e.detail && e.detail.value);
    var self = this;
    avatarprofile.setBarOn(on, function () { self.refreshProfile(); });
  },

  onShareAppMessage: function () {
    return { title: share.title(), path: share.pathFor('/pages/me/me'), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query(), imageUrl: share.image() };
  }
});
