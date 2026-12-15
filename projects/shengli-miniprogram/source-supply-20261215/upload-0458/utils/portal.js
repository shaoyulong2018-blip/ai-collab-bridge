/* 门户模板（Portal Template，2026-12-09 Bruce 定版）：小程序首页不是某个
 * 景区的一次性页面，而是一套可复制的「景区数字文旅门户」模板——版式、
 * 模块结构、视觉体系沉淀在代码里（本模块＋pages/map），景区专属内容全部
 * 进按景区分区的清单配置（site.portal），新景区＝套模板＋换配置，不重写
 * 首页。胜利街是模板的第一个实例。
 *
 * 模块顺序（模板写死，模块级开关在配置里）：
 *   ① 品牌形象区 hero    实景轮播＋景区名＋宣传语（两句）
 *   ② 景区公告 notices   有真实公告才渲染，无则整块隐藏（不编造）
 *   ③ 核心地图入口 guide  实景地图卡 → 网页分层导览（scenicweb）
 *   ④ 快捷功能 quick     4 宫格，逐项可配、可关、落点必须是真实页面
 *   ⑤ 集章专区 stamps    七站进度（本地真实进度）＋开始集章入口
 *   ⑥ 老街推荐 recommend 商家/建筑图文卡（真实图＋真实站点，不编造）
 *   ⑦ 景区动态 news      有真实动态才渲染，无则隐藏（不编造）
 *   （其余 portal.menu 旧菜单项在「更多服务」区兜底渲染，功能零丢失：
 *    tour/avatar/services 已被 ⑤/我的页/④ 收编，不再重复出现；
 *    team/activity/timegate 按原门控在此区显示。）
 *
 * 配置结构（清单 site.portal 下，全部字段可缺省，缺省按「模板推导」回落）：
 *   portal: {
 *     welcome: {zh,en}|字符串,            // 一句话欢迎（hero 宣传语回落源之一）
 *     theme: {                             // 色板微调（仅页内元素；缺省用规格书定版色）
 *       primary: '#A7472D',                // 砖瓦红：主按钮/强调
 *       accent:  '#B79A62',                // 古铜金：描边/点缀
 *       deep:    '#40594B',                // 青黛绿：次强调
 *       bg:      '#F7F2E7'                 // 宣纸白：页面底
 *     },
 *     hero: {
 *       on: bool,                          // 缺省开
 *       kicker: {zh,en}|字符串,           // 景区名上方小字（如「荆州 · 沙市」；缺省 site.city）
 *       slogan: {zh,en}|字符串,           // 宣传语第一句（缺省回落 portal.welcome，再回落 site.subtitle）
 *       slogan2: {zh,en}|字符串,          // 宣传语第二句（缺省不显示）
 *       tag: {zh,en}|字符串,               // 印章式角标（如「历史文化街区」；缺省不显示）
 *       images: [url, ...]                 // 品牌轮播实景图（缺省推导：欢迎页头图 →
 *                                          //   各站点 sceneImg 前 3 → site.guideMap）
 *     },
 *     notices: [                           // 公告：空数组/缺省 = 整块隐藏
 *       { id, title:{zh,en}|字符串, text:{zh,en}|字符串(可空),
 *         station: 站点id(可空), url: 网页链接(可空) }   // 点按落点：station 优先，其次 url
 *     ],
 *     guide: { on, title:{zh,en}, sub:{zh,en} },   // ③（0.4.26 既有结构，沿用）
 *     quick: [                             // ④ 数组顺序即显示顺序；on!==true 不渲染
 *       { key, on: true, icon: 'food|arch|shop|sign|pin|book|seal|team|card|notice|compass',
 *         title: {zh,en}, sub: {zh,en}(可空),
 *         route: { type: 'web' }                       // → scenicweb.open（网页导览）
 *              | { type: 'page', url: '/pages/...' }   // → wx.navigateTo
 *              | { type: 'tab',  url: '/pages/...' }   // → wx.switchTab
 *              | { type: 'stations' } }                // → 原生站点列表页（清单站点生成）
 *     ],                                   // 缺省 = 模板默认四入口（见 DEFAULT_QUICK）
 *     stamps: {                            // ⑤ 集章专区文案（进度数字永远读真实本地进度）
 *       on: bool, title: {zh,en}, sub: {zh,en}, btnText: {zh,en}
 *     },
 *     recommend: {                         // ⑥ 老街推荐
 *       on: bool, title: {zh,en}, moreText: {zh,en}(可空),
 *       items: [ { station: 站点id }                       // 用该站点的图/名/地/钩子
 *              | { title:{zh,en}, sub:{zh,en}, img: url, station: 站点id(可空), url: 链接(可空) } ]
 *                                          // items 缺省/空 = 自动取带 sceneImg 的站点（最多 4 个）；
 *                                          // 一个可用图都没有 → 整块隐藏
 *     },
 *     news: [                              // ⑦ 景区动态：空数组/缺省 = 整块隐藏
 *       { id, title:{zh,en}|字符串, date: 'YYYY-MM-DD'(可空), tag:{zh,en}|字符串(可空),
 *         station: 站点id(可空), url: 网页链接(可空) }
 *     ],
 *     newsTitle: {zh,en}|字符串           // ⑦ 区块标题（缺省「景区动态」）
 *   }
 * 本模块只做「配置 → 视图模型」的纯变换与门控，不碰定位/集章判定/坐标。 */
var scenicweb = require('./scenicweb.js');

function txt(v, lang) {
  if (!v) return '';
  if (typeof v === 'string') return v;
  return v[lang] || v.zh || v.en || '';
}
function blk(v) { return (v && typeof v === 'object' && !Array.isArray(v)) ? v : {}; }

var DEFAULT_THEME = { primary: '#A7472D', accent: '#B79A62', deep: '#40594B', bg: '#F7F2E7', ink: '#382D24' };

/* 模板默认快捷入口：新景区没配 quick 时的出厂四入口（落点都是引擎既有
 * 真实页面）。0.4.32 起四入口各落一个独立的原生分类列表页（pages/spotlist
 * 带 cat 参数）：美食/商铺/人文/服务各是各的内容，不再统统打开导览地图；
 * 列表数据来自门户内容配置（portalContent.catalog，运营后台可改归类）。 */
var DEFAULT_QUICK = [
  { key: 'food', icon: 'food', title: { zh: '老街美食', en: 'Local Food' }, route: { type: 'page', url: '/pages/spotlist/spotlist?cat=food' } },
  { key: 'history', icon: 'arch', title: { zh: '历史人文', en: 'History' }, route: { type: 'page', url: '/pages/spotlist/spotlist?cat=culture' } },
  { key: 'shops', icon: 'shop', title: { zh: '特色商铺', en: 'Shops' }, route: { type: 'page', url: '/pages/spotlist/spotlist?cat=shop' } },
  { key: 'services', icon: 'sign', title: { zh: '便民服务', en: 'Services' }, route: { type: 'page', url: '/pages/spotlist/spotlist?cat=service' } }
];

/* 四分类与快捷入口 key 的对应（门户内容配置与页面共用口径）：
 * food=老街美食 / shop=特色商铺 / culture=历史人文 / service=便民服务。 */
var CAT_KEYS = ['food', 'shop', 'culture', 'service'];
var QUICK_TO_CAT = { food: 'food', shops: 'shop', history: 'culture', services: 'service' };
var CAT_TO_QUICK = { food: 'food', shop: 'shops', culture: 'history', service: 'services' };

function theme(portal) {
  var t = blk(portal && portal.theme);
  function col(v, dft) { return (typeof v === 'string' && /^#([0-9a-fA-F]{6})$/.test(v)) ? v : dft; }
  return {
    primary: col(t.primary, DEFAULT_THEME.primary),
    accent: col(t.accent, DEFAULT_THEME.accent),
    deep: col(t.deep, DEFAULT_THEME.deep),
    bg: col(t.bg, DEFAULT_THEME.bg),
    ink: DEFAULT_THEME.ink
  };
}

function hero(portal, siteMeta, stations, welcomeCfg, lang) {
  var h = blk(portal && portal.hero);
  if (h.on === false) return null;
  var images = [];
  if (Array.isArray(h.images)) {
    h.images.forEach(function (u) { if (typeof u === 'string' && u) images.push(u); });
  }
  if (!images.length) {
    /* 未配轮播图：欢迎页头图打头＋各站点实景图补足到 3 张（都是真实照片） */
    if (welcomeCfg && welcomeCfg.heroImg) images.push(welcomeCfg.heroImg);
    (stations || []).forEach(function (s) { if (s.sceneImg && images.length < 3 && images.indexOf(s.sceneImg) < 0) images.push(s.sceneImg); });
  }
  if (!images.length && siteMeta && siteMeta.guideMap) images.push(siteMeta.guideMap);
  return {
    images: images,
    kicker: txt(h.kicker, lang) || (siteMeta ? (siteMeta.city || '') : ''),
    name: siteMeta && siteMeta.name ? txt(siteMeta.name, lang) : '',
    slogan: txt(h.slogan, lang) || txt(portal && portal.welcome, lang) || (siteMeta ? txt(siteMeta.subtitle, lang) : ''),
    slogan2: txt(h.slogan2, lang),
    tag: txt(h.tag, lang)
  };
}

function notices(portal, lang) {
  var list = (portal && Array.isArray(portal.notices)) ? portal.notices : [];
  var out = [];
  list.forEach(function (n, i) {
    if (!n || typeof n !== 'object') return;
    var title = txt(n.title, lang);
    if (!title) return;
    out.push({ id: n.id || ('n' + i), title: title, text: txt(n.text, lang), station: n.station || '', url: n.url || '' });
  });
  return out;
}

function quick(portal, ctx, lang) {
  var raw = (portal && Array.isArray(portal.quick) && portal.quick.length) ? portal.quick : DEFAULT_QUICK;
  var out = [];
  raw.forEach(function (q, i) {
    if (!q || typeof q !== 'object') return;
    if (portal && Array.isArray(portal.quick) && portal.quick.length && q.on !== true) return;
    var route = blk(q.route);
    var type = route.type || 'web';
    /* 落点门控：没有真实落点的入口不渲染（不许无响应按钮） */
    if (type === 'web' && !ctx.hasWeb) return;
    if (type === 'stations' && !ctx.hasStations) return;
    if ((type === 'page' || type === 'tab') && !route.url) return;
    out.push({
      key: q.key || ('q' + i),
      icon: (typeof q.icon === 'string' && q.icon) ? q.icon : 'pin',
      title: txt(q.title, lang), sub: txt(q.sub, lang),
      routeType: type, routeUrl: route.url || ''
    });
  });
  return out;
}

function recommend(portal, stations, lang) {
  var r = blk(portal && portal.recommend);
  if (r.on === false) return null;
  var byId = {};
  (stations || []).forEach(function (s) { byId[s.id] = s; });
  function fromStation(s, sub) {
    return {
      id: s.id, station: s.id, url: '',
      img: s.sceneImg || '',
      title: txt(s.name, lang),
      sub: sub || txt(s.place, lang) || txt(s.hook, lang)
    };
  }
  var items = [];
  if (Array.isArray(r.items) && r.items.length) {
    r.items.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      if (it.station && byId[it.station] && !it.title) { items.push(fromStation(byId[it.station])); return; }
      var title = txt(it.title, lang);
      if (!title || !it.img) return; /* 显式条目必须有真实图与标题，缺一不渲染 */
      items.push({ id: it.station || title, station: it.station || '', url: it.url || '', img: it.img, title: title, sub: txt(it.sub, lang) });
    });
  } else {
    (stations || []).forEach(function (s) { if (s.sceneImg && items.length < 4) items.push(fromStation(s)); });
  }
  items = items.filter(function (x) { return !!x.img; });
  if (!items.length) return null;
  return {
    title: txt(r.title, lang) || (lang === 'en' ? 'Worth a Visit' : '老街值得一游'),
    moreText: txt(r.moreText, lang),
    items: items
  };
}

function news(portal, lang) {
  var list = (portal && Array.isArray(portal.news)) ? portal.news : [];
  var out = [];
  list.forEach(function (n, i) {
    if (!n || typeof n !== 'object') return;
    var title = txt(n.title, lang);
    if (!title) return;
    out.push({ id: n.id || ('w' + i), title: title, date: n.date || '', tag: txt(n.tag, lang), station: n.station || '', url: n.url || '' });
  });
  if (!out.length) return null;
  return { title: txt(portal && portal.newsTitle, lang) || (lang === 'en' ? 'News' : '景区动态'), items: out };
}

/* ---------- 门户内容配置（portalContent，0.4.32） ----------
 * 结构（导览侧 scenic-config.json 的 scenic.<site>.portalContent，
 * 运营后台 /ops/「门户内容」区编辑；字段全部可缺省，缺省回落清单口径）：
 *   { welcomeText:{zh,en}|字符串, slogan:{zh,en}|字符串, slogan2:{zh,en}|字符串,
 *     pageTitles: { food:{zh,en}|字符串, shop:…, culture:…, service:…, recommend:… },
 *     recommend: [目录 key, …],            // 首页推荐名单（顺序即显示顺序）
 *     stamps: [清单站点 id, …],            // 集章名单（顺序即显示顺序）
 *     catalog: [ { key, name:{zh,en}|字符串, sub:{zh,en}|字符串, img: url,
 *                  cat: 'food'|'shop'|'culture'|'service', off: bool,
 *                  target: { type:'shop', id:导览店铺编号 }
 *                        | { type:'fac', name:导览设施名 }
 *                        | { type:'station', id:清单站点 id } } ] }
 * 列表只是「目录」：点某条 → 按 target 打开导览对应点位的详情（店铺/设施）
 * 或原生站点页（集章站），详情内容与导览里点开的是同一份，不另写文案。 */
function catalogList(pc, lang) {
  var out = [];
  if (!pc || !Array.isArray(pc.catalog)) return out;
  var seen = {};
  pc.catalog.forEach(function (e) {
    if (!e || typeof e !== 'object' || e.off === true) return;
    var key = (typeof e.key === 'string' && e.key) ? e.key : '';
    var name = txt(e.name, lang);
    var t = blk(e.target);
    var kind = (t.type === 'shop' || t.type === 'fac' || t.type === 'station') ? t.type : '';
    if (!key || !name || !kind || seen[key]) return;
    if (CAT_KEYS.indexOf(e.cat) < 0) return;
    seen[key] = 1;
    out.push({
      key: key, cat: e.cat, name: name, sub: txt(e.sub, lang),
      img: (typeof e.img === 'string' && e.img) ? e.img : '',
      targetKind: kind,
      targetRef: kind === 'shop' ? t.id : (kind === 'fac' ? t.name : t.id)
    });
  });
  return out;
}
function catalogByCat(pc, cat, lang) {
  return catalogList(pc, lang).filter(function (e) { return e.cat === cat; });
}
function pageTitle(pc, which, lang, fallback) {
  var t = pc && pc.pageTitles ? txt(pc.pageTitles[which], lang) : '';
  return t || fallback || '';
}
/* 首页推荐（目录版）：按 recommend 名单顺序取目录条目；名单为空/目录
 * 不可用返回 null，页面回落清单 recommend 的站点推导。 */
function recommendFromCatalog(pc, lang) {
  if (!pc || !Array.isArray(pc.recommend) || !pc.recommend.length) return null;
  var byKey = {};
  catalogList(pc, lang).forEach(function (e) { byKey[e.key] = e; });
  var items = [];
  pc.recommend.forEach(function (k) { if (byKey[k]) items.push(byKey[k]); });
  if (!items.length) return null;
  return { items: items };
}
/* 集章名单（目录版）：按 portalContent.stamps 的顺序/取舍过滤清单站点；
 * 没配名单返回原清单顺序（全部站点）。只管显示名单与顺序——集章判定
 * （定位/答题/盖章逻辑）一律不动。 */
function stampsList(pc, stations) {
  var list = Array.isArray(stations) ? stations : [];
  if (!pc || !Array.isArray(pc.stamps) || !pc.stamps.length) return list.slice();
  var byId = {};
  list.forEach(function (s) { byId[s.id] = s; });
  var out = [];
  pc.stamps.forEach(function (id) { if (byId[id]) out.push(byId[id]); });
  return out.length ? out : list.slice();
}

function stampsZone(portal, lang) {
  var s = blk(portal && portal.stamps);
  if (s.on === false) return null;
  return {
    title: txt(s.title, lang) || (lang === 'en' ? 'Walk the Old Street' : '寻迹老街'),
    sub: txt(s.sub, lang),
    btnText: txt(s.btnText, lang) || (lang === 'en' ? 'Start Collecting' : '开始集章')
  };
}

module.exports = {
  txt: txt, theme: theme, hero: hero, notices: notices,
  quick: quick, recommend: recommend, news: news, stampsZone: stampsZone,
  catalogList: catalogList, catalogByCat: catalogByCat, pageTitle: pageTitle,
  recommendFromCatalog: recommendFromCatalog, stampsList: stampsList,
  CAT_KEYS: CAT_KEYS, QUICK_TO_CAT: QUICK_TO_CAT, CAT_TO_QUICK: CAT_TO_QUICK,
  DEFAULT_QUICK: DEFAULT_QUICK, DEFAULT_THEME: DEFAULT_THEME,
  hasWebEntry: function (siteId) { return !!scenicweb.entryFor(siteId, 'map'); }
};
