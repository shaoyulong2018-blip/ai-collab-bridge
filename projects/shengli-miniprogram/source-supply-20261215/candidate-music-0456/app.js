const store = require('./utils/store.js');
const content = require('./utils/content.js');
const user = require('./utils/user.js');
const bgm = require('./utils/bgm.js');
const music = require('./utils/music.js');
const privacy = require('./utils/privacy.js');
const smartloccfg = require('./utils/smartloccfg.js');
App({
  globalData: { lang: 'zh', autoStory: null, pendingCard: '', pendingTeam: '', autoSiteNotice: null, landingAutoDone: false, welcomeDone: false, openingAutoDone: false },  /* autoStory：时光门→站点页的自动开讲交接 {id, fromClip, ts}；autoSiteNotice：总界面定位自动进站后给地图页的一次性提示 {siteId, name}；landingAutoDone：开局直进网页的一次性旗标（0.4.19），冷启动只跳一次、进程内有效；welcomeDone：整版欢迎页一次性旗标（0.4.27），冷启动只拦一次、进程内有效 */
  onLaunch(options) {
    this.globalData.lang = store.getLang();
    user.init();
    privacy.init(); /* 0.4.23：注册微信隐私授权回调（chooseAvatar 等隐私接口前置） */
    content.init((options && options.query) || {});
    /* 音乐系统（通用模板 v1，2026-12-14 调试接入）：场景制——进场景起、离场景停。
       曲目解析沿用内容清单 site.bgm / stations[].bgm（数据不写死在模块里）。 */
    music.configure({
      resolveTrack: function (sceneKey) {
        var site = content.site() || {};
        if (sceneKey === 'site') return site.bgm || '';
        if (sceneKey && sceneKey.indexOf('station:') === 0) {
          var id = sceneKey.slice(8), list = content.stations();
          for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].bgm || site.bgm || '';
        }
        return '';
      },
      isAvailable: function () {
        var site = content.site() || {};
        if (site.bgm) return true;
        var list = content.stations();
        for (var i = 0; i < list.length; i++) if (list[i].bgm) return true;
        return false;
      }
    });
    try { smartloccfg.refresh(); } catch (e) {} /* 0.4.44：定位引擎参数后台化，启动先拉一份（失败静默用缓存/默认） */
  },
  onShow(options) {
    /* 扫卡带 ?card=<卡码> 进入时直达花卡卡页（v0.3.0 花卡模块）；
       卡背小程序码（v0.2.0 定版）带 scene=<卡token>、page 指向卡页，
       按 path 区分——导览总界面的 scene 是景区 id，不在此处理。 */
    var cq = (options && options.query) || {};
    var sceneTok = '';
    if (options && options.path === 'pages/card/card' && cq.scene) {
      sceneTok = String(cq.scene);
      try { sceneTok = decodeURIComponent(sceneTok); } catch (e) {}
    }
    var cardTok = sceneTok || cq.card || cq.token || '';
    /* 导览版已摘除歌卡页（2026-12-09 串线修复，variants/guide.json 不再
     * 含 pages/card 与 pages/mycards）：带卡码进导览版时不许再跳不存在
     * 的卡页；花歌版（appid 不同）行为一字不变。 */
    var isGuideApp = false;
    try {
      var ai = wx.getAccountInfoSync();
      isGuideApp = !!(ai && ai.miniProgram && ai.miniProgram.appId === 'wxf04018c88a0d169c');
    } catch (e) {}
    if (cardTok && !isGuideApp) {
      this.globalData.pendingCard = String(cardTok).trim().toUpperCase();
      var pages = getCurrentPages();
      var cur = pages && pages.length ? pages[pages.length - 1] : null;
      if (!cur || cur.route !== 'pages/card/card') {
        wx.navigateTo({ url: '/pages/card/card?card=' + encodeURIComponent(this.globalData.pendingCard) });
      }
    }
    /* 再次扫码带 ?site= 进入时切换景区 */
    var q = (options && options.query) || {};
    var id = q.site || q.siteId;
    if (id && id !== content.currentSiteId()) content.setSite(id);
    /* 结伴同行邀请带 ?team=<小队码> 进入时直达队伍页加入（v0.3.2） */
    var teamCode = q.team || '';
    if (teamCode) {
      this.globalData.pendingTeam = String(teamCode).trim().toUpperCase();
      var tp = getCurrentPages();
      var tcur = tp && tp.length ? tp[tp.length - 1] : null;
      if (!tcur || tcur.route !== 'pages/team/team') {
        wx.navigateTo({ url: '/pages/team/team?team=' + encodeURIComponent(this.globalData.pendingTeam) });
      }
    }
    /* 回到前台：音乐仅当场景仍在场才续播（页面 onShow 会再 enterScene 对齐） */
    music.resume();
    try { smartloccfg.refresh(); } catch (e) {} /* 0.4.44：回前台刷新定位参数（内部有节流，引擎在页面边界按新版本重建） */
  },
  onHide() {
    /* 切后台：音乐暂停 */
    music.suspend();
  },
  setLang(lang) {
    this.globalData.lang = lang;
    store.setLang(lang);
  },
  getLang() {
    return this.globalData.lang || 'zh';
  }
});
