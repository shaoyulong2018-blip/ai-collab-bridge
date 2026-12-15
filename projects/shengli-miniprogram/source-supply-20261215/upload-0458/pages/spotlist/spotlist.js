var content = require('../../utils/content.js');
var store = require('../../utils/store.js');
var i18n = require('../../i18n/lang.js');
var portal = require('../../utils/portal.js');
var scenicweb = require('../../utils/scenicweb.js');

/* 原生列表页（门户模板标配页），0.4.32 起三种形态共用一页：
 * ① 分类模式（?cat=food|shop|culture|service）：首页四快捷入口各落一页，
 *    内容＝门户内容配置的目录（portalContent.catalog）按分类取条目——
 *    美食是美食店、商铺是非美食店（带故事摘要）、人文是历史点位、
 *    服务是便民点位，每个按钮进去是不同的东西。点条目按 target 打开
 *    导览对应点位详情（与导览里点开同一份内容）或原生站点页。
 * ② 全目录模式（无 cat 且有目录配置）：按四分类分组的全量目录，
 *    首页推荐「查看全部」落这里。
 * ③ 旧模式（无目录配置）：清单站点列表（历史建筑/人文点位），
 *    保持 0.4.26 起的既有行为，点站点进站点页。
 * 三种形态的数据都来自配置/清单，页面不写死任何景区内容。 */
var CAT_TITLES = {
  food: { zh: '老街美食', en: 'Local Food' },
  shop: { zh: '特色商铺', en: 'Shops' },
  culture: { zh: '历史人文', en: 'History & Culture' },
  service: { zh: '便民服务', en: 'Services' }
};

Page({
  data: { lang: 'zh', t: {}, list: [], groups: [], loadFailed: false },
  onLoad: function (options) {
    var self = this;
    this._cat = (options && portal.CAT_KEYS.indexOf(options.cat) >= 0) ? options.cat : '';
    this._unsub = content.onUpdate(function () { self.refresh(); });
    this.refresh();
  },
  onUnload: function () { if (this._unsub) this._unsub(); },
  onShow: function () { this.refresh(); },
  refresh: function () {
    var lang = getApp().getLang();
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    var pc = content.portalContent();
    var cat = this._cat;
    var title = '';

    if (pc && (cat || portal.catalogList(pc, lang).length)) {
      /* 目录模式（分类/全目录） */
      var mk = function (e) {
        return { key: e.key, name: e.name, place: '', hook: e.sub, img: e.img,
                 kind: e.targetKind, ref: e.targetRef, mark: (e.name || '').slice(0, 1) };
      };
      if (cat) {
        var items = portal.catalogByCat(pc, cat, lang).map(mk);
        title = portal.pageTitle(pc, cat, lang, '') || (CAT_TITLES[cat] ? portal.txt(CAT_TITLES[cat], lang) : '');
        this.setData({ lang: lang, t: tt, list: items, groups: [], loadFailed: !content.site() && !items.length });
      } else {
        var groups = [];
        portal.CAT_KEYS.forEach(function (c) {
          var its = portal.catalogByCat(pc, c, lang).map(mk);
          if (!its.length) return;
          groups.push({ cat: c, title: portal.pageTitle(pc, c, lang, '') || portal.txt(CAT_TITLES[c], lang), items: its });
        });
        title = lang === 'en' ? 'All Spots' : '全部点位';
        this.setData({ lang: lang, t: tt, list: [], groups: groups, loadFailed: !content.site() && !groups.length });
      }
    } else {
      /* 旧模式：清单站点列表 */
      var stations = content.stations();
      var prog = store.getProgress();
      var list = stations.map(function (s) {
        return {
          id: s.id, seq: s.seq, key: s.id,
          name: portal.txt(s.name, lang),
          place: portal.txt(s.place, lang),
          hook: portal.txt(s.hook, lang),
          stamp: portal.txt(s.stamp, lang),
          img: s.sceneImg || '',
          checked: !!prog.checked[s.id],
          kind: 'station', ref: s.id, mark: ''
        };
      });
      title = lang === 'en' ? 'History & Culture' : '历史人文';
      this.setData({ lang: lang, t: tt, list: list, groups: [], loadFailed: !content.site() });
    }
    try { wx.setNavigationBarTitle({ title: title }); } catch (e) {}
  },
  openItem: function (e) {
    var ds = e.currentTarget.dataset;
    var siteId = content.currentSiteId();
    if (ds.kind === 'shop') { scenicweb.open(siteId, { shop: ds.ref }); return; }
    if (ds.kind === 'fac') { scenicweb.open(siteId, { fac: ds.ref }); return; }
    if (ds.id || ds.ref) { wx.navigateTo({ url: '/pages/gate/gate?id=' + encodeURIComponent(ds.id || ds.ref) }); return; }
  },
  /* 兼容旧入口名（wxml 已统一走 openItem） */
  openStation: function (e) { this.openItem(e); }
});
