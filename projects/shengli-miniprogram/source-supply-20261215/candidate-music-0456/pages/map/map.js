var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var i18n = require('../../i18n/lang.js');
var scenicweb = require('../../utils/scenicweb.js');
var teamapi = require('../../utils/teamapi.js');
var portal = require('../../utils/portal.js');
var store = require('../../utils/store.js');

/* 景区门户主页＝「门户模板」的首页实例（2026-12-09 规格书改版）：
 * 版式与模块结构是引擎级模板（见 utils/portal.js 文件头的字段定义），
 * 本页只做「清单配置 → 视图模型」的组装与跳转行为，不写死任何景区文案：
 * 街名/宣传语/轮播图/公告/推荐/动态/快捷入口/色板微调全部来自清单
 * site.portal（后台 /ops/ 按景区分区编辑）。模块顺序固定为模板骨架：
 * 品牌形象区 → 公告（有才显）→ 核心地图入口 → 快捷功能 → 集章专区 →
 * 老街推荐（有真实图才显）→ 景区动态（有才显）→ 更多服务（旧菜单兜底）。
 * 保留的既有行为（口径一字未改）：开局直进 maybeAutoLanding、整版欢迎页
 * 闸门 maybeWelcome、名录层待添加提示、空状态重试。
 * 功能迁移（规格书 §4）：「我的定位小人」已迁到「我的」页（tabBar），
 * 本页不再出现；「集章之旅」由集章专区＋底部「集章」tab 承接。 */

function txt(v, lang) { return portal.txt(v, lang); }

Page({
  data: {
    lang: 'zh', t: {},
    loadFailed: false, dirPending: false, pendingText: '',
    themeStyle: '', primary: '#A7472D', accent: '#B79A62', deep: '#40594B',
    hero: null, heroIdx: 0,
    notices: [],
    guideShow: false, guideTitle: '', guideSub: '', guideImg: '', guideImgW: 240,
    quick: [],
    stampsZone: null, stampDots: [], stampGot: 0, stampTotal: 0, stampAllDone: false, stampAllDoneText: '',
    recommend: null, news: null,
    more: []
  },
  onLoad: function () {
    var self = this;
    this._unsub = content.onUpdate(function () { self.refresh(); });
    this.refresh();
  },
  onUnload: function () { if (this._unsub) this._unsub(); },
  onShow: function () {
    /* 门户首页每次回到前台都回到顶部（0.4.34）：tab 页会保留上次的滚动
     * 位置，游客切走再切回会停在半中间——集章卡正好被标题栏压住只剩
     * 半截（Bruce 2026-12-09 07:22 真机截图）。门户首页是菜单页不是
     * 阅读页，进页即从品牌区完整开始。 */
    if (typeof wx !== 'undefined' && wx.pageScrollTo) wx.pageScrollTo({ scrollTop: 0, duration: 0 });
    this.refresh();
    if (this.maybeWelcome()) return;
    this.maybeAutoLanding();
  },
  refresh: function () {
    var app = getApp();
    var lang = app.getLang();
    var siteMeta = content.site();
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    if (!siteMeta) {
      this.setData({ lang: lang, t: tt, loadFailed: true, hero: null, guideShow: false, quick: [], notices: [], recommend: null, news: null, more: [], stampsZone: null });
      return;
    }
    var siteId = content.currentSiteId();
    var pc = content.portalConfig();           /* 旧门户结构（welcome/guide/menu），继续作数据源 */
    var rawPortal = siteMeta.portal || {};     /* 新模板字段（hero/quick/recommend/news/theme…）同在 site.portal 下 */
    var pc2 = content.portalContent();         /* 门户内容配置（0.4.32，后台 /ops/ 可改，优先于清单口径） */
    var th = portal.theme(rawPortal);
    var entry = scenicweb.entryFor(siteId, 'map');
    var stations = content.stations();

    /* ① 品牌形象区（宣传语/欢迎语：门户内容配置里改了就用配置的） */
    var hero = portal.hero(rawPortal, siteMeta, stations, content.welcomePageConfig(), lang);
    if (hero && pc2) {
      var s1 = txt(pc2.slogan, lang), s2 = txt(pc2.slogan2, lang), wt = txt(pc2.welcomeText, lang);
      if (s1) hero.slogan = s1; else if (wt) hero.slogan = wt;
      if (s2) hero.slogan2 = s2;
    }

    /* ③ 核心地图入口：配置 guide.on===false 才关；标题缺省回落入口配置表 label */
    var guideShow = !!entry && !(pc && pc.guide && pc.guide.on === false);
    var guideTitle = '', guideSub = '';
    if (guideShow) {
      guideTitle = (pc && pc.guide && txt(pc.guide.title, lang)) || entry.label || '';
      guideSub = pc && pc.guide ? txt(pc.guide.sub, lang) : '';
    }

    /* ③′ 地图导览卡左右分栏（Bruce 2026-12-11 03:34 亲定，0.4.55 接通）：
     * 比例读门户内容配置 mapCardLeftPct（/ops/「门户内容」滑杆，20–60，
     * 校验在 ops 侧），＝左红块占卡宽百分比；缺失/非法回落定版默认 35
     * （左小右大）。卡宽＝屏宽 750 − .body 左右 padding 48 ＝ 702rpx，
     * 图宽＝卡宽×(100−左块%)；左块 .guidemain 保持 flex:1 自动吃剩余，
     * 与旧写死 240rpx 时同一套弹性口径。配置随 scenic-config 下发，
     * 后台改完游客下次打开/回前台刷新即生效，不用发版。 */
    var cardLeftPct = 35;
    if (pc2 && typeof pc2.mapCardLeftPct === 'number' && isFinite(pc2.mapCardLeftPct)) {
      cardLeftPct = Math.round(pc2.mapCardLeftPct);
    }
    if (cardLeftPct < 20) cardLeftPct = 20; else if (cardLeftPct > 60) cardLeftPct = 60;
    var guideImgW = Math.round(702 * (100 - cardLeftPct) / 100);

    /* ④ 快捷功能（落点门控在 portal.quick 内）。0.4.32：四分类入口只要
     * 门户内容配置里有该分类的目录，就一律落到各自的原生分类列表页
     * （每个按钮进去是不同的东西，不再统统打开导览地图）；标题以门户
     * 内容配置的 pageTitles 为准（后台可改）。 */
    var quick = portal.quick(rawPortal, { hasWeb: !!entry, hasStations: stations.length > 0 }, lang);
    if (pc2) {
      quick.forEach(function (q) {
        var cat = portal.QUICK_TO_CAT[q.key];
        if (!cat) return;
        var t = portal.pageTitle(pc2, cat, lang, '');
        if (t) q.title = t;
        if (portal.catalogByCat(pc2, cat, lang).length) {
          q.routeType = 'page';
          q.routeUrl = '/pages/spotlist/spotlist?cat=' + cat;
        }
      });
    }

    /* ⑤ 集章专区：进度读本地真实进度（store 口径与集章页完全一致）；
     * 名单/顺序以门户内容配置的集章名单为准（后台可改，只管显示）。 */
    var sz = portal.stampsZone(rawPortal, lang);
    var prog = store.getProgress();
    var stampStations = portal.stampsList(pc2, stations);
    var dots = stampStations.map(function (s) {
      return { id: s.id, stamp: txt(s.stamp, lang), checked: !!prog.checked[s.id] };
    });
    var got = dots.filter(function (d) { return d.checked; }).length;

    /* 更多服务：旧 portal.menu 中未被新模块收编的项（team/activity/timegate）
       按原门控兜底渲染，功能零丢失；tour/avatar/services 已收编/迁移不重复。 */
    var more = [];
    (pc ? pc.items : []).forEach(function (it) {
      var ok = false;
      if (it.key === 'team') ok = teamapi.enabled(siteMeta);
      else if (it.key === 'activity' || it.key === 'timegate') ok = !!entry;
      if (!ok) return;
      var icon = it.key === 'team' ? 'team' : (it.key === 'activity' ? 'notice' : 'book');
      more.push({ key: it.key, icon: icon, title: txt(it.title, lang), sub: txt(it.sub, lang) });
    });

    this.setData({
      lang: lang, t: tt, loadFailed: false,
      dirPending: !!siteMeta.directory,
      pendingText: siteMeta.pendingText ? txt(siteMeta.pendingText, lang) : '',
      themeStyle: 'background:' + th.bg,
      primary: th.primary, accent: th.accent, deep: th.deep,
      hero: hero,
      notices: portal.notices(rawPortal, lang),
      guideShow: guideShow, guideTitle: guideTitle, guideSub: guideSub,
      guideImg: siteMeta.guideMap || '', guideImgW: guideImgW,
      quick: quick,
      stampsZone: stampStations.length ? sz : null,
      stampDots: dots, stampGot: got, stampTotal: stampStations.length,
      stampAllDone: stampStations.length > 0 && got === stampStations.length,
      stampAllDoneText: txt(siteMeta.allDoneText, lang),
      recommend: this.buildRecommend(rawPortal, stations, pc2, lang),
      news: portal.news(rawPortal, lang),
      more: more
    });
    try { wx.setNavigationBarTitle({ title: siteMeta.name ? txt(siteMeta.name, lang) : tt.appTitle }); } catch (e) {}
  },

  /* ⑥ 老街推荐的视图模型：优先门户内容配置的推荐名单（目录条目，
   * 后台可增删排序）；没配名单时回落清单 recommend 的站点推导。
   * 两种来源统一成 {title, sub, img, mark, kind, ref, station, url}：
   * kind=shop/fac → 打开导览并直达该点详情；station → 原生站点页。 */
  buildRecommend: function (rawPortal, stations, pc2, lang) {
    var legacy = portal.recommend(rawPortal, stations, lang);
    var fromCat = portal.recommendFromCatalog(pc2, lang);
    if (!fromCat) {
      if (!legacy) return null;
      legacy.items = legacy.items.map(function (it) {
        return { title: it.title, sub: it.sub, img: it.img, mark: (it.title || '').slice(0, 1),
                 kind: it.station ? 'station' : 'url', ref: it.station || '', station: it.station || '', url: it.url || '' };
      });
      return legacy;
    }
    var title = portal.pageTitle(pc2, 'recommend', lang, '') || (legacy && legacy.title) || (lang === 'en' ? 'Worth a Visit' : '老街值得一游');
    return {
      title: title,
      moreText: legacy ? legacy.moreText : '',
      items: fromCat.items.map(function (e) {
        return { title: e.name, sub: e.sub, img: e.img, mark: (e.name || '').slice(0, 1),
                 kind: e.targetKind, ref: e.targetRef, station: '', url: '' };
      })
    };
  },
  /* 推荐/目录条目的统一落点：与导览里点开的是同一份内容 */
  openTarget: function (kind, ref) {
    var siteId = content.currentSiteId();
    if (kind === 'shop') { scenicweb.open(siteId, { shop: ref }); return; }
    if (kind === 'fac') { scenicweb.open(siteId, { fac: ref }); return; }
    if (kind === 'station' && ref) { wx.navigateTo({ url: '/pages/gate/gate?id=' + encodeURIComponent(ref) }); return; }
  },

  /* ---------- 跳转行为：每个入口都连真实页面 ---------- */
  /* 核心地图入口（0.4.34，Bruce 定版）：落导览页 pages/tour（页内导览图
   * 模式已是内嵌现行网页导览），不再从首页直开全屏网页版。 */
  openGuide: function () { wx.switchTab({ url: '/pages/tour/tour' }); },
  onHeroChange: function (e) { this.setData({ heroIdx: e.detail.current || 0 }); },
  openNotice: function (e) { this.openLink(e.currentTarget.dataset); },
  openNews: function (e) { this.openLink(e.currentTarget.dataset); },
  /* 公告/动态的落点：station → 站点页；url → 网页；都没有则不可点（模板渲染时不挂 bindtap 效果由 wxml 控制） */
  openLink: function (ds) {
    if (ds.station) { wx.navigateTo({ url: '/pages/gate/gate?id=' + encodeURIComponent(ds.station) }); return; }
    if (ds.url) { wx.navigateTo({ url: '/pages/webview/webview?url=' + encodeURIComponent(ds.url) }); return; }
  },
  openQuick: function (e) {
    var ds = e.currentTarget.dataset;
    if (ds.type === 'web') { scenicweb.open(content.currentSiteId()); return; }
    if (ds.type === 'stations') { wx.navigateTo({ url: '/pages/spotlist/spotlist' }); return; }
    if (ds.type === 'tab') { wx.switchTab({ url: ds.url }); return; }
    if (ds.type === 'page' && ds.url) { wx.navigateTo({ url: ds.url }); return; }
  },
  /* 开始集章（0.4.34）：落新集章页，与底部「集章」tab 同一落点 */
  startStamps: function () { wx.switchTab({ url: '/pages/stamps/stamps' }); },
  openStamps: function () { wx.switchTab({ url: '/pages/stamps/stamps' }); },
  openRecommend: function (e) {
    var ds = e.currentTarget.dataset;
    if (ds.kind) { this.openTarget(ds.kind, ds.ref); return; }
    if (ds.station) { wx.navigateTo({ url: '/pages/gate/gate?id=' + encodeURIComponent(ds.station) }); return; }
    if (ds.url) { wx.navigateTo({ url: '/pages/webview/webview?url=' + encodeURIComponent(ds.url) }); return; }
  },
  openRecommendMore: function () { wx.navigateTo({ url: '/pages/spotlist/spotlist' }); },
  openMore: function (e) {
    var key = e.currentTarget.dataset.key;
    var siteId = content.currentSiteId();
    if (key === 'team') wx.navigateTo({ url: '/pages/team/team' });
    else if (key === 'activity' || key === 'timegate') scenicweb.open(siteId);
  },
  onRetryLoad: function () {
    var self = this;
    content.refresh().then(function () { self.refresh(); });
  },

  /* 整版欢迎页闸门（0.4.27，口径未改，见原注释）：冷启动首次落到主页时，
   * 若当前景区配了欢迎页先整版欢迎页；深链直达优先，不被欢迎页截胡。 */
  maybeWelcome: function () {
    var app = getApp();
    if (!app || !app.globalData || app.globalData.welcomeDone) return false;
    app.globalData.welcomeDone = true;
    if (app.globalData.pendingCard || app.globalData.pendingTeam) return false;
    if (!content.welcomePageConfig()) return false;
    wx.redirectTo({ url: '/pages/welcome/welcome' });
    return true;
  },
  /* 开局直进网页（0.4.19 口径未改）：landingMode=web 才跳、读不到=native 保底。 */
  maybeAutoLanding: function () {
    var app = getApp();
    if (!app || !app.globalData || app.globalData.landingAutoDone) return;
    app.globalData.landingAutoDone = true;
    var siteId = content.currentSiteId();
    if (!scenicweb.entryFor(siteId, 'map')) return;
    content.landingMode().then(function (mode) {
      if (mode === 'web') scenicweb.open(siteId, { replace: true });
    }).catch(function () {});
  },
  onShareAppMessage: function () {
    return { title: share.title(), path: share.pathFor('/pages/map/map'), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query(), imageUrl: share.image() };
  }
});
