/* 内容引擎：页面只认「清单」（manifest），不写死任何景区内容。
 * 数据流：包内兜底（data/fallback.js）/本地缓存 → 同步秒开；
 * 启动后拉服务器 sites.json + 本站 manifest.json，版本更新则存缓存并通知页面重渲染；
 * 拉不到 → 继续用缓存 → 再没有则用包内兜底（兜底只带文字/坐标 essentials＋胜利街导览图）。
 * 容灾（拓展坞 12/13）：清单拉取走 config.CONTENT_BASES 主备两址，主址失败自动切备址；
 * 每个景区的清单独立校验——某景区清单解析/结构失败只降级该景区（回落其缓存/兜底），
 * 不影响壳与其他景区。时效窗（拓展坞 5）：清单 effective_from/effective_to 窗外的不生效。
 * 红线：清单只下发导览内容（文案/立绘/配音/题目/导览图），壳里没有任何可被远程
 * 打开的功能开关，游戏模式不进本壳（架构定版：游戏内容走网页版 web-view）。 */
var cfg = require('../config.js');
var FALLBACK = require('../data/fallback.js');
var track = require('./track.js').track;

var SITES_KEY = 'scenic_sites_v1';
var MANIFEST_KEY_PREFIX = 'scenic_manifest_v1_';
var SITE_KEY = 'scenic_site_v1';

var state = { siteId: null, sites: [], manifest: null, listeners: [], baseIdx: 0 };

function storageGet(k) { try { return wx.getStorageSync(k) || null; } catch (e) { return null; } }
function storageSet(k, v) { try { wx.setStorageSync(k, v); } catch (e) {} }
function bases() { return (cfg.CONTENT_BASES && cfg.CONTENT_BASES.length) ? cfg.CONTENT_BASES : [cfg.CONTENT_BASE]; }

function currentSiteId() {
  if (!state.siteId) state.siteId = storageGet(SITE_KEY) || cfg.DEFAULT_SITE;
  return state.siteId;
}

function validateManifest(m) {
  if (!m || typeof m !== 'object') return false;
  if (!m.site || !m.site.id || !Array.isArray(m.stations)) return false;
  /* 名录层清单（2026-12-05 备，随 0.4.12 生效）：directory 条目站点块齐全即可
     生效，stations 允许为空（无坐标条目整页「待添加」）；有站点时仍逐站校验。
     非名录清单维持老规矩：至少 1 站。 */
  if (m.directory !== true && !m.stations.length) return false;
  for (var i = 0; i < m.stations.length; i++) {
    var s = m.stations[i];
    if (!s.id || !s.name || !s.shortName || typeof s.lat !== 'number' || typeof s.lng !== 'number') return false;
    /* 非致命告警（QA-001/QA-012）：不拦清单生效，只在控制台留痕提醒内容侧补齐——
       无图钉坐标且无图外方向标的站，游客在导览图上找不到；景点站无题目属内容缺口。 */
    if (typeof s.mx !== 'number' && !s.mapInset) console.warn('[scenic] station lacks mx/my and mapInset:', s.id);
    if (!s.quiz || !s.quiz.length) console.warn('[scenic] station has no quiz:', s.id);
  }
  return true;
}

function inWindow(m) {
  var now = Date.now();
  if (m.effective_from) { var f = Date.parse(m.effective_from); if (!isNaN(f) && now < f) return false; }
  if (m.effective_to) { var t = Date.parse(m.effective_to); if (!isNaN(t) && now > t) return false; }
  return true;
}

function loadLocal(siteId) {
  var cached = storageGet(MANIFEST_KEY_PREFIX + siteId);
  if (validateManifest(cached)) return cached;
  if (siteId === FALLBACK.site.id) return FALLBACK;
  return null; /* 未知景区且无缓存：等远程清单，页面先空渲染 */
}

function getManifest() {
  if (!state.manifest) state.manifest = loadLocal(currentSiteId());
  return state.manifest;
}
function stations() { var m = getManifest(); return m ? m.stations : []; }
function station(id) {
  var list = stations();
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i];
  return list[0] || null;
}
function site() { var m = getManifest(); return m ? m.site : null; }
function sites() { return state.sites || []; }

function notify() {
  state.listeners.slice().forEach(function (f) { try { f(); } catch (e) {} });
}
function onUpdate(fn) {
  state.listeners.push(fn);
  return function () {
    var i = state.listeners.indexOf(fn);
    if (i >= 0) state.listeners.splice(i, 1);
  };
}

function fetchFrom(base, rel) {
  return new Promise(function (resolve, reject) {
    wx.request({
      url: base + rel, method: 'GET', timeout: 8000,
      success: function (res) {
        if (res.statusCode !== 200 || res.data == null) return reject(new Error('http ' + res.statusCode));
        var data = res.data;
        if (typeof data === 'string') { try { data = JSON.parse(data); } catch (e) { return reject(e); } }
        resolve(data);
      },
      fail: reject
    });
  });
}
/* 主备两址：从上次成功的基址开始，失败顺次切换 */
function fetchJson(rel) {
  var bs = bases();
  var order = [];
  for (var k = 0; k < bs.length; k++) order.push((state.baseIdx + k) % bs.length);
  var attempt = function (idx) {
    return fetchFrom(bs[idx], rel).then(function (d) { state.baseIdx = idx; return d; });
  };
  var p = attempt(order[0]);
  for (var j = 1; j < order.length; j++) {
    (function (idx) { p = p.catch(function () { return attempt(idx); }); })(order[j]);
  }
  return p;
}

function refreshSites() {
  /* 2026-12-05 备（随 0.4.12 生效）：优先拉轻量索引 sites-index.json——只含
     壳需要的字段（id/名称/别名/省市/等级/坐标/有无内容标记），1.48MB→1.08MB；
     索引在服务端缺失（旧部署/备址未同步）时自动回落全量 sites.json。
     索引条目与 sites.json 同名同形，页面层无感知；详情仍按站拉 manifest。 */
  return fetchJson('sites-index.json').catch(function () { return fetchJson('sites.json'); }).then(function (list) {
    if (Array.isArray(list) && list.length) { state.sites = list; storageSet(SITES_KEY, list); notify(); }
  }).catch(function () {});
}

/* 拉一次景区清单并返回当前列表（远程成功用新表，失败回落缓存/空表，
   供总界面判定「有没有清单可用」；本函数不 reject）。
   2026-12-05 备（随 0.4.12 生效）：名录层导入后 sites.json 约 1.5MB，
   有缓存时先用缓存秒开、远程刷新在后台继续，不再让首页干等全量下载。 */
function loadSites() {
  if (state.sites && state.sites.length) {
    var cached = state.sites;
    refreshSites();
    return Promise.resolve(cached);
  }
  return refreshSites().then(function () { return state.sites || []; });
}

/* 取某景区清单的 site 块（总界面卡片的封面/一句话介绍用）：只认该景区
   自己的清单且 id 对得上才返回；拉不到或对不上返回 null，页面按无封面降级，
   绝不拿别的景区的数据拼卡片（QA-006）。 */
function fetchSiteMeta(siteId) {
  return fetchJson(siteId + '/manifest.json').then(function (m) {
    if (m && m.site && m.site.id === siteId) return m.site;
    return null;
  }).catch(function () { return null; });
}

function refreshManifest() {
  var siteId = currentSiteId();
  refreshGuideConfig();
  return fetchJson(siteId + '/manifest.json').then(function (m) {
    /* 隔离降级：本景区清单坏/时效窗外 → 只忽略这一份，保留本地现状 */
    if (!validateManifest(m)) return;
    if (!inWindow(m)) return;
    var cur = state.manifest;
    if (!cur || (m.version || 0) !== (cur.version || 0) || JSON.stringify(m) !== JSON.stringify(cur)) {
      state.manifest = m;
      storageSet(MANIFEST_KEY_PREFIX + siteId, m);
      notify();
    }
  }).catch(function () {});
}

/* 开局形态开关（2026-12-08，0.4.19，Bruce 拍板）：启动落到地图页时拉内容
 * 服务根目录 app-config.json 的 landing_mode——web=自动直进当前景区网页
 * （pages/webview 嵌入），native=停在原生地图页。切换只改服务器这个文件、
 * 不用重传版本（提审时置 native、过审改回 web）。
 * 口径：只有拿到明确的 'web' 才跳；拉不到/超时（3 秒）/值非法，一律回落
 * native 保底——原生页照常渲染，不白屏、不卡死。本次冷启动只问一次
 * （结果含失败都缓存 Promise，进程内有效）。
 * 0.4.25（2026-12-09，Bruce 真机 SOS 无信号落老页后定）：保底过强——网络
 * 稍差就拉不到配置、全体回落 native。改法＝缓存上次已知 mode：每次成功
 * 拉到配置即把 mode＋时间戳存本地；冷启动时有未过期缓存先按缓存落点，
 * 同时后台照常拉最新配置刷新缓存供下次用；无缓存（首次安装）维持回落
 * native。缓存 24 小时过期（提审周期内审核员多为新装/缓存早已过期，
 * 服务器置 native 的总开关口径不被缓存破坏，双保险）。 */
var landingPromise = null;
var LANDING_CACHE_KEY = 'scenic_landing_mode_v1';
var LANDING_CACHE_MAX_AGE_MS = 24 * 60 * 60 * 1000;

function readLandingCache() {
  var c = storageGet(LANDING_CACHE_KEY);
  if (!c || (c.mode !== 'web' && c.mode !== 'native') || typeof c.ts !== 'number') return null;
  if (Date.now() - c.ts > LANDING_CACHE_MAX_AGE_MS) return null;
  return c.mode;
}
function writeLandingCache(mode) {
  storageSet(LANDING_CACHE_KEY, { mode: mode, ts: Date.now() });
}
function fetchLandingFrom(base) {
  return new Promise(function (resolve) {
    wx.request({
      url: base + 'app-config.json', method: 'GET', timeout: 3000,
      success: function (res) {
        var d = (res && res.statusCode === 200) ? res.data : null;
        if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = null; } }
        if (d && d.landing_mode === 'web') { writeLandingCache('web'); return resolve('web'); }
        if (d && d.landing_mode === 'native') { writeLandingCache('native'); return resolve('native'); }
        resolve(null);
      },
      fail: function () { resolve(null); }
    });
  });
}
function landingMode() {
  if (landingPromise) return landingPromise;
  /* 先快照冷启动这一刻的缓存再发请求：落点只认启动瞬间的已知 mode，
     本轮拉到的新值只刷新缓存供下次用，不改本次决定。 */
  var cached = readLandingCache();
  var bs = bases();
  var p = fetchLandingFrom(bs[state.baseIdx % bs.length]);
  for (var j = 1; j < bs.length; j++) {
    (function (idx) {
      p = p.then(function (mode) { return mode !== null ? mode : fetchLandingFrom(bs[idx]); });
    })((state.baseIdx + j) % bs.length);
  }
  var fresh = p.then(function (mode) { return mode === 'web' ? 'web' : 'native'; });
  /* 有未过期缓存：本次先按缓存落点（拉取链照常在后台跑完并刷新缓存，
     供下次冷启动用）；无缓存/已过期：维持现行口径等拉取结果定落点。 */
  if (cached) {
    fresh.then(function () {}, function () {});
    landingPromise = Promise.resolve(cached);
  } else {
    landingPromise = fresh;
  }
  return landingPromise;
}

/* 门户主页配置（0.4.26）：清单 site.portal 是主页的唯一配置源——欢迎语、
 * 导览大入口、各菜单项的标题/小字/图标/排序/显隐全部由它下发，小程序代码
 * 里不写死任何菜单文案（后台 /ops/「界面调整」编辑的即这份结构）。
 * 结构：
 *   portal: {
 *     welcome: { zh, en } | "字符串",           // 主页一句话欢迎（缺省回落 site.subtitle）
 *     guide:   { on: bool, title: {zh,en}, sub: {zh,en} },  // 导览大入口（on 缺省视为开，
 *              // 实际显示还须该景区配有网页入口 scenicweb.ENTRIES）
 *     menu: [  // 数组顺序即主页菜单顺序；on!==true 或缺 title 的项不渲染
 *       { key: 'tour'|'avatar'|'team'|'activity'|'timegate'|'services',
 *         on: true, icon: '🏮', title: {zh,en}, sub: {zh,en} }
 *     ]
 *   }
 * 各 key 的去向与功能门控在门户页（pages/map）里按 key 写死（那是行为不是文案）：
 * tour 须本站有站点；avatar/activity/timegate/services 须有网页入口；
 * team 另受 site.features.team 开关（teamapi.enabled）管辖。
 * 无 portal 配置时返回 null，门户页降级为只显示导览大入口（标题用网页入口
 * 配置表自带的 label）。 */
function portalConfig() {
  var meta = site();
  if (!meta || !meta.portal || typeof meta.portal !== 'object') return null;
  var p = meta.portal;
  var items = [];
  if (Array.isArray(p.menu)) {
    p.menu.forEach(function (it) {
      if (!it || typeof it !== 'object') return;
      if (it.on !== true || !it.key || !it.title) return;
      items.push({ key: it.key, icon: it.icon || '', title: it.title, sub: it.sub || null });
    });
  }
  return {
    welcome: (p.welcome && typeof p.welcome === 'object') || typeof p.welcome === 'string' ? p.welcome : null,
    guide: (p.guide && typeof p.guide === 'object') ? p.guide : null,
    items: items
  };
}

/* 独立整版欢迎页配置（0.4.27，Bruce＋呱呱亲定）：游客扫码冷启动先落一整版
 * 欢迎页（不是主页里的一个区域），点「进入」才进门户主页；主页既有开局
 * 直进逻辑（landingMode）在进入之后照常。配置在清单 site.portal.welcomePage，
 * 与门户配置同源同归属（后台 /ops/「界面调整」编辑），小程序只读不写死：
 *   welcomePage: {
 *     on: bool,                        // 总开关：缺省/非 true = 关（直落主页，当欢迎页不存在）
 *     hero:  { on: bool, img: url },   // 头图块：整屏铺底图；on===false 关；img 空回落 site.guideMap
 *     poster:{ on: bool, imgW: num, imgH: num, hotzone: {x,y,w,h} },  // 海报整图模式（0.4.28 终稿，
 *                                      //   Bruce 语音亲定）：on===true 时整屏只显示 hero 海报原图
 *                                      //   （图里自带标题/标语/欢迎词/牌匾/图标排/长卷），其余文字
 *                                      //   模块一律不渲染（配置保留、后台可切回）；hotzone 是图上
 *                                      //   「开启老街之旅」牌匾的热区（相对原图 0-1 分数，后台可调），
 *                                      //   页面按 contain 整图几何（0.4.29 改，整图零裁切）把图框
 *                                      //   摆好、热区按图框百分比定位成真实可点区域；
 *                                      //   imgW/imgH 是海报原图像素尺寸（换图时一并改）。节日装扮
 *                                      //   层在海报模式下照常叠加（图上加节日条，不改原图）
 *     bigTitle:{ on: bool, text },     // 书法大字标题块（0.4.28）：text 空回落景区名（如「胜利街」）
 *     seal:  { on: bool, text },       // 红色竖排小印（如「沙市」）：无 text 不显示
 *     slogan:{ on: bool, text },       // 红色笔触横幅标语（如「百年老街 · 烟火人家」）：无 text 不显示
 *     title: { on: bool, text: {zh,en}|字符串 },  // 标题块（旧位）：text 空回落「欢迎来到」+景区名
 *     body:  { on: bool, text: {zh,en}|字符串 },  // 欢迎语正文：多行（\n 分行、每行短）按诗行居中渲染，
 *                                      //   单段长文按段落卡渲染——景区简介原文也可填这里（后台可改）
 *     intro: { on: bool, text },       // 简介段落卡（0.4.28）：on===true 才显示，缺省关（内容仍存配置）
 *     button:{ text: {zh,en}|字符串 },            // 按钮块：文案可配（按钮是欢迎页唯一出口，常驻）
 *     strip: { on: bool, items: [{icon, text, target}] },  // 底部线描圆圈入口条（0.4.28）：
 *                                      //   icon=字符或图片 URL；target='guide' 点开网页导览，其余/缺省=进主页
 *     footer:{ on: bool, img: url },   // 底部线描长卷带（0.4.28）：江边码头线描图，整幅贴底
 *     festival: {                      // 节日装扮层：后台启用节日包时把节日包参数同步写进这里，
 *       on: bool,                      //   on!==true 或无欢迎语/名称 = 不装扮（回落常装）
 *       name: '元旦',                  //   节日名（展示用）
 *       welcomeText: {zh,en}|字符串,  //   节日欢迎语（优先于常装正文上方展示）
 *       primaryColor: '#C0392B',       //   主色（按钮/标题点缀），与 scenic-config 节日包 params 同名同义
 *       accentColor: '#D4A017',        //   辅色（分隔线/印章点缀）
 *       motif: 'fireworks'             //   装饰 motif：fireworks/lantern/willow/peony/zongzi/moon/flag
 *     }                                //   或图片 URL（http 开头按图渲染）
 *   }
 * 无配置/关 → 返回 null，门户页不拦、直落主页（与无此功能等价）。 */
function welcomePageConfig() {
  var meta = site();
  if (!meta || !meta.portal || typeof meta.portal !== 'object') return null;
  var w = meta.portal.welcomePage;
  if (!w || typeof w !== 'object' || w.on !== true) return null;
  function blk(v) { return (v && typeof v === 'object') ? v : {}; }
  var hero = blk(w.hero), title = blk(w.title), body = blk(w.body),
      button = blk(w.button), fest = blk(w.festival),
      bigTitle = blk(w.bigTitle), seal = blk(w.seal), slogan = blk(w.slogan),
      intro = blk(w.intro), strip = blk(w.strip), footer = blk(w.footer),
      poster = blk(w.poster), hotzone = blk(poster.hotzone);
  var festOn = fest.on === true && !!(fest.welcomeText || fest.name);
  var stripItems = [];
  if (Array.isArray(strip.items)) {
    strip.items.forEach(function (it) {
      if (!it || typeof it !== 'object' || !it.text) return;
      stripItems.push({
        icon: (typeof it.icon === 'string') ? it.icon : '',
        text: it.text,
        target: (typeof it.target === 'string') ? it.target : ''
      });
    });
  }
  return {
    heroShow: hero.on !== false,
    heroImg: (typeof hero.img === 'string' && hero.img) ? hero.img : (meta.guideMap || ''),
    posterShow: poster.on === true,
    posterImgW: (typeof poster.imgW === 'number' && poster.imgW > 0) ? poster.imgW : 0,
    posterImgH: (typeof poster.imgH === 'number' && poster.imgH > 0) ? poster.imgH : 0,
    hotzone: {
      x: (typeof hotzone.x === 'number') ? hotzone.x : 0.20,
      y: (typeof hotzone.y === 'number') ? hotzone.y : 0.542,
      w: (typeof hotzone.w === 'number') ? hotzone.w : 0.60,
      h: (typeof hotzone.h === 'number') ? hotzone.h : 0.060
    },
    bigTitleShow: bigTitle.on !== false,
    bigTitleText: bigTitle.text || null,
    sealShow: seal.on !== false && !!seal.text,
    sealText: seal.text || null,
    sloganShow: slogan.on !== false && !!slogan.text,
    sloganText: slogan.text || null,
    titleShow: title.on !== false,
    titleText: title.text || null,
    bodyShow: body.on !== false,
    bodyText: body.text || null,
    introShow: intro.on === true && !!intro.text,
    introText: intro.text || null,
    enterText: button.text || null,
    stripShow: strip.on !== false && stripItems.length > 0,
    stripItems: stripItems,
    footerShow: footer.on !== false && typeof footer.img === 'string' && !!footer.img,
    footerImg: (typeof footer.img === 'string') ? footer.img : '',
    festival: festOn ? {
      name: fest.name || '',
      welcomeText: fest.welcomeText || null,
      primaryColor: (typeof fest.primaryColor === 'string' && fest.primaryColor) ? fest.primaryColor : '',
      accentColor: (typeof fest.accentColor === 'string' && fest.accentColor) ? fest.accentColor : '',
      motif: (typeof fest.motif === 'string') ? fest.motif : ''
    } : null
  };
}

/* 门户内容配置（0.4.32，Bruce 定版：每个按钮进去的内容后台都要能改，
 * 不许每次改内容都重传小程序）：门户的推荐名单、四分类目录与归类、集章
 * 名单、列表页标题、欢迎语/宣传语，统一放在导览侧 scenic-config.json 的
 * scenic.<siteId>.portalContent 里，由运营后台 /ops/「门户内容」区编辑
 * （现行配置机制：校验＋.prev 备份＋可回滚）。本模块按导览环境分流的
 * 地址拉这份配置（体验版读调试版配置、正式版读正式版配置，与导览指向
 * 同口径），本地缓存秒开、后台刷新；拉不到/没配 → 返回 null，门户页回落
 * 清单 portal 的既有口径，功能不缺。 */
var GUIDECFG_KEY_PREFIX = 'scenic_guidecfg_v1_';
var guideCfg = null;      /* 当前景区的 scenic-config.json 原文 */
var guideCfgSite = '';

function loadGuideCfgLocal(siteId) {
  var c = storageGet(GUIDECFG_KEY_PREFIX + siteId);
  return (c && typeof c === 'object' && c.scenic && typeof c.scenic === 'object') ? c : null;
}
function refreshGuideConfig() {
  var siteId = currentSiteId();
  var scenicweb = require('./scenicweb.js');
  var base = scenicweb.baseUrlFor(siteId);
  if (!base) return Promise.resolve();
  return new Promise(function (resolve) {
    wx.request({
      url: base + 'scenic-config.json', method: 'GET', timeout: 8000,
      success: function (res) {
        var d = (res && res.statusCode === 200) ? res.data : null;
        if (typeof d === 'string') { try { d = JSON.parse(d); } catch (e) { d = null; } }
        if (d && typeof d === 'object' && d.scenic && typeof d.scenic === 'object') {
          if (guideCfgSite !== siteId || JSON.stringify(d) !== JSON.stringify(guideCfg)) {
            guideCfg = d; guideCfgSite = siteId;
            storageSet(GUIDECFG_KEY_PREFIX + siteId, d);
            notify();
          }
        }
        resolve();
      },
      fail: function () { resolve(); }
    });
  });
}
/* 当前景区的门户内容配置（scenic-config 的 portalContent 组）；无则 null */
function portalContent() {
  var siteId = currentSiteId();
  if (guideCfgSite !== siteId) { guideCfg = loadGuideCfgLocal(siteId); guideCfgSite = siteId; }
  if (!guideCfg || !guideCfg.scenic) return null;
  var sc = guideCfg.scenic[siteId];
  if (!sc || typeof sc !== 'object') return null;
  var pc = sc.portalContent;
  return (pc && typeof pc === 'object') ? pc : null;
}

function setSite(id) {
  state.siteId = id;
  storageSet(SITE_KEY, id);
  state.manifest = loadLocal(id);
  track('site_open', { site: id });
  notify();
  refreshManifest();
  refreshGuideConfig();
}

/* 启动参数解析（App onLaunch 的 query 与总界面 onLoad 的 options 共用）：
   site / siteId 优先；scene 若为合法景区 id 形态也认（带参小程序码走 scene）。 */
function parseSiteQuery(q) {
  if (!q || typeof q !== 'object') return null;
  var id = q.site || q.siteId || null;
  if (!id && q.scene) {
    var sc = '';
    try { sc = decodeURIComponent(q.scene); } catch (e) { sc = ''; }
    if (/^[a-z0-9_-]{1,32}$/.test(sc)) id = sc;
  }
  if (!id && q.query && typeof q.query === 'object') return parseSiteQuery(q.query);
  return id;
}

/* 启动：query.site / query.siteId 优先；scene 若为合法景区 id 也认。 */
function init(query) {
  query = query || {};
  var qid = parseSiteQuery(query);
  if (qid) { state.siteId = qid; storageSet(SITE_KEY, qid); }
  state.sites = storageGet(SITES_KEY) || [];
  state.manifest = loadLocal(currentSiteId());
  track('site_open', { site: currentSiteId() });
  refreshSites().then(refreshManifest);
  refreshGuideConfig();
}

module.exports = {
  init: init,
  parseSiteQuery: parseSiteQuery,
  loadSites: loadSites,
  fetchSiteMeta: fetchSiteMeta,
  currentSiteId: currentSiteId,
  landingMode: landingMode,
  portalConfig: portalConfig,
  portalContent: portalContent,
  refreshGuideConfig: refreshGuideConfig,
  welcomePageConfig: welcomePageConfig,
  setSite: setSite,
  getManifest: getManifest,
  stations: stations,
  station: station,
  site: site,
  sites: sites,
  onUpdate: onUpdate,
  refresh: refreshManifest
};
