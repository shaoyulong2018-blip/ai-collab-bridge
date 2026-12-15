var content = require('../../utils/content.js');
var share = require('../../utils/share.js');

/* 独立整版欢迎页（0.4.27 立项，0.4.28 按 Bruce 参照图改版，0.4.28 终稿改
 * 海报整图模式）：游客扫码冷启动先落这一整版欢迎页。常装版式＝整屏铺底
 * 头图＋书法大字街名＋红色小印＋笔触标语横幅＋欢迎语诗行＋牌匾式大按钮＋
 * 底部线描圆圈入口条＋江边码头线描长卷贴底。海报模式（配置 poster.on，
 * Bruce 2026-12-09 语音亲定「直接用那一张」）：整屏只显示他那张 GPT 海报
 * 原图（标题/标语/欢迎词/牌匾/图标排/长卷都在图里），文字模块一律不渲染
 * （配置保留、后台关掉 poster 即可切回），图上牌匾位置叠一个按图框百分比
 * 定位的真实热区（点了一样走 enter 回主页）；0.4.29 起海报走 OSS＋本地
 * 文件缓存（缓存命中秒显、URL 变了才后台重拉）；0.4.31 起改 cover 全屏
 * 铺满＋加长画布（v3，详见 onLoad 海报块注释）；底部五图标只是图里的
 * 的装饰、不做假按钮；节日装扮启用时在图上叠一条节日条，不改原图。
 * 整页模块——头图/海报/热区/大字标题/小印/标语/正文/简介卡/按钮/入口条/
 * 长卷/节日装扮层——显隐与内容全部来自清单 site.portal.welcomePage 配置
 * （content.welcomePageConfig()），后台改配置即生效、代码不写死文案。
 * 拦人的是门户主页 onShow 的欢迎闸门（pages/map 的 maybeWelcome）；本页
 * 「进入」走 reLaunch 回门户主页（栈重置、欢迎页不留在返回栈里），主页
 * 既有开局直进逻辑（landingMode）随后照常。入口条 target='guide' 的项
 * 直接打开网页导览（导览里含地图/故事/时光门/店铺），其余项等同进入。
 * 若被误入（配置已关/无配置），onLoad 立即自送回主页，不停留。 */

var MOTIFS = { fireworks: '🎆', lantern: '🏮', willow: '🌿', peony: '🌸', zongzi: '🍃', moon: '🌕', flag: '🚩' };

/* 海报图本地缓存（0.4.29 首版；0.4.30 四修——故障单定版：首版真机上
 * 「再扫码进不去、第一页打不开」，根因链＝存盘固定同名触发 saveFile
 * 1301005、失败全静默、且旧缓存图会被配上新图几何继续显示）：
 * ① 存盘文件名带 URL 版本标识（heroUrlTag 哈希）＋存前先删同名旧文件，
 *    从根上消除 saveFile 同名 1301005；
 * ② 缓存记录同时存 imgW/imgH：URL 或尺寸与当前配置不一致时绝不用缓存，
 *    直接显远程新图（后台重拉只更新缓存、永不拿旧图配新几何）；
 * ③ 海报模式整图可点进主页（兜底入口，见 wxml posterbox bindtap），
 *    图加载失败另出兜底入口钮——任何图/热区异常都不锁死第一页；
 * ④ downloadFile/saveFile/清理失败一律走 heroCacheLog（控制台＋本地
 *    日志留痕），不许全静默。缓存命中时秒显；任何失败都回落远程地址
 *    直显，绝不白屏、绝不阻塞进入。 */
var HERO_CACHE_KEY = 'welcome_hero_cache_v1';
var HERO_CACHE_LOG_KEY = 'welcome_hero_cache_log';
function heroCacheLog(tag, msg) {
  var line = tag + ': ' + msg;
  try { console.warn('[welcome-hero-cache]', line); } catch (e) {}
  try {
    var arr = wx.getStorageSync(HERO_CACHE_LOG_KEY);
    if (!Array.isArray(arr)) arr = [];
    arr.push({ t: Date.now(), e: line });
    if (arr.length > 10) arr = arr.slice(arr.length - 10);
    wx.setStorageSync(HERO_CACHE_LOG_KEY, arr);
  } catch (e) {}
}
function heroUrlTag(url) {
  var h = 0;
  for (var i = 0; i < url.length; i++) { h = ((h << 5) - h + url.charCodeAt(i)) | 0; }
  return ('0000000' + (h >>> 0).toString(16)).slice(-8);
}
function heroCacheDest(url) {
  return wx.env.USER_DATA_PATH + '/welcome-hero-' + heroUrlTag(url) + '.jpg';
}
function heroCacheRead() {
  try {
    var r = wx.getStorageSync(HERO_CACHE_KEY);
    if (r && typeof r === 'object' && r.url && r.path) return r;
  } catch (e) {}
  return null;
}
function heroFileExists(p) {
  try {
    var fs = wx.getFileSystemManager && wx.getFileSystemManager();
    if (fs && fs.accessSync) { fs.accessSync(p); return true; }
  } catch (e) {}
  return false;
}

/* 配置文本取值：字符串直用；{zh,en} 对象按当前语言取、回落 zh/en */
function txt(v, lang) {
  if (!v) return '';
  if (typeof v === 'string') return v;
  return v[lang] || v.zh || v.en || '';
}

Page({
  data: {
    lang: 'zh', siteName: '', topPad: 64,
    heroShow: false, heroImg: '',
    posterShow: false, posterErr: false, hotzoneStyle: '', festPillStyle: '',
    posterBoxStyle: '', posterImgMode: 'scaleToFill', posterImgStyle: '',
    festShow: false, festName: '', festText: '', festMotif: '', festMotifImg: '',
    bigTitleShow: true, bigTitleText: '',
    sealShow: false, sealText: '',
    sloganShow: false, sloganText: '', sloganStyle: '',
    titleShow: true, titleText: '',
    bodyShow: false, bodyText: '', bodyLines: [], bodyIsPoem: false,
    introShow: false, introText: '',
    enterText: '',
    stripShow: false, stripItems: [],
    footerShow: false, footerImg: '',
    pageStyle: '', btnStyle: '', accentStyle: ''
  },
  onLoad: function () {
    var app = getApp();
    if (app && app.globalData) app.globalData.welcomeDone = true; /* 防主页二次拦截成环 */
    var wc = content.welcomePageConfig();
    if (!wc) { this.enter(); return; }
    var lang = app.getLang();
    var siteMeta = content.site();
    var siteName = siteMeta && siteMeta.name ? txt(siteMeta.name, lang) : '';
    /* 顶部留白：状态栏＋胶囊区（自定义导航栏后自己让位）；窗口尺寸供海报热区换算；
     * 物理屏尺寸（screenWidth/screenHeight）供海报 cover 框高——0.4.33 起海报
     * 框按物理屏全高铺（windowHeight 在 iPhone 上比物理屏矮一截底部安全区，
     * 按它算框高会在屏幕最底部漏出一条页面渐变带，见海报块注释） */
    var topPad = 64, winW = 0, winH = 0, scrW = 0, scrH = 0;
    try {
      var wi = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync();
      if (wi && wi.statusBarHeight) topPad = wi.statusBarHeight + 46;
      if (wi && wi.windowWidth) winW = wi.windowWidth;
      if (wi && wi.windowHeight) winH = wi.windowHeight;
      if (wi && wi.screenWidth) scrW = wi.screenWidth;
      if (wi && wi.screenHeight) scrH = wi.screenHeight;
    } catch (e) {}
    /* 正文分行：多行且每行短（<=26 字）按诗行居中渲染，否则整段走段落卡 */
    var rawBody = txt(wc.bodyText, lang);
    var lines = rawBody ? rawBody.split(/\n+/).map(function (x) { return x.trim(); }).filter(function (x) { return !!x; }) : [];
    var isPoem = lines.length > 1 && lines.every(function (x) { return x.length <= 26; });
    /* 入口条：icon 为 http 图片或字符，二选一渲染 */
    var sItems = (wc.stripItems || []).map(function (it) {
      var icon = it.icon || '';
      var isImg = icon.indexOf('http') === 0;
      return {
        icon: isImg ? '' : icon,
        iconImg: isImg ? icon : '',
        label: txt(it.text, lang),
        target: it.target || ''
      };
    }).filter(function (it) { return !!it.label; });
    var fest = wc.festival;
    var d = {
      lang: lang, siteName: siteName, topPad: topPad,
      heroShow: wc.heroShow && !!wc.heroImg,
      heroImg: wc.heroImg || '',
      bigTitleShow: wc.bigTitleShow !== false,
      bigTitleText: txt(wc.bigTitleText, lang) || siteName,
      sealShow: !!wc.sealShow && !!txt(wc.sealText, lang),
      sealText: txt(wc.sealText, lang),
      sloganShow: !!wc.sloganShow && !!txt(wc.sloganText, lang),
      sloganText: txt(wc.sloganText, lang),
      sloganStyle: '',
      titleShow: wc.titleShow,
      titleText: txt(wc.titleText, lang) || ((lang === 'en' ? 'Welcome to ' : '欢迎来到') + siteName),
      bodyShow: wc.bodyShow && !!rawBody,
      bodyText: rawBody,
      bodyLines: isPoem ? lines : [],
      bodyIsPoem: isPoem,
      introShow: !!wc.introShow && !!txt(wc.introText, lang),
      introText: txt(wc.introText, lang),
      enterText: txt(wc.enterText, lang) || (lang === 'en' ? 'Enter' : '进入' + (siteName || '景区')),
      stripShow: !!wc.stripShow && sItems.length > 0,
      stripItems: sItems,
      footerShow: !!wc.footerShow && !!wc.footerImg,
      footerImg: wc.footerImg || '',
      festShow: !!fest,
      pageStyle: '', btnStyle: '', accentStyle: ''
    };
    if (fest) {
      d.festName = fest.name || '';
      d.festText = txt(fest.welcomeText, lang);
      var m = fest.motif || '';
      if (m.indexOf('http') === 0) d.festMotifImg = m;
      else if (m) d.festMotif = MOTIFS[m] || m;
      if (fest.primaryColor) {
        d.btnStyle = 'background:' + fest.primaryColor + ';';
        d.sloganStyle = 'background:' + fest.primaryColor + ';';
        d.festPillStyle = 'background:' + fest.primaryColor + ';';
        d.pageStyle = 'background:linear-gradient(180deg,' + fest.primaryColor + '2e 0%,#f7f2e7 58%);';
      }
      if (fest.accentColor) d.accentStyle = 'background:' + fest.accentColor + ';';
    }
    /* 海报整图模式：只剩海报原图＋牌匾热区（＋节日条），文字模块全部不渲染
     * （数据仍按配置算好、后台关掉 poster 即切回常装版式）。
     * 0.4.29 曾改 contain 整图完整显示（修 aspectFill 裁切），但 Bruce
     * 0.4.30 真机仍见上下露页面渐变带——0.4.31 定版改「真·全屏铺满」：
     * 海报先做加长画布（v3：852×2210，上下各镜像延展图自身边缘纹理，
     * 比例 0.3855 覆盖最瘦长屏），页面改 cover 几何——缩放取宽/高两方向
     * 大值、图框居中（偏移可为负）、.wrap overflow:hidden 裁掉溢出，任何
     * 屏比下 viewport 100% 被图覆盖、零底色露边；常见屏比下被裁掉的正是
     * 上下延展带，原图主体（标题/欢迎词/牌匾/五图标/码头）完整保留。
     * 热区仍按图框百分比定位（图框与加长画布同宽高比、图 scaleToFill 填
     * 满图框＝无变形），随图同缩放、永远压在牌匾上；页面渐变只作图片
     * 加载瞬间的兜底底色。窗口尺寸拿不到时图框 100%×100vh＋图
     * scaleToFill 铺满（热区 % 相对图框同样成立）。
     * 0.4.33 修底部留白带：0.4.32 真机截图里海报已全屏、最底部却仍有一条
     * 约 3.5% 高的纯棕色带——iPhone 的 windowHeight 比物理屏矮约 34pt
     * （底部 home indicator 安全区），cover 框按 windowHeight 算高、居中
     * 也对着它，物理屏最底那一条没被图框盖住、露出 .wrap 的页面渐变底
     * 色（渐变末端 #88471f 即那条棕带）。改法：cover 的目标框改按物理屏
     * 全宽全高（screenWidth/screenHeight，拿不到才回落 window 尺寸）从
     * 屏幕顶端贯到底端（海报是整图、压进安全区无妨）；.wrap 同步内联
     * min-height＝物理屏高，保证框底不被 .wrap 的 overflow:hidden 裁掉、
     * 也不在框外留出渐变。热区是图内百分比、图框与画布同宽高比，框高
     * 变化不改变百分比映射，牌匾位置经自检 S13（含安全区用例）复核。 */
    if (wc.posterShow && d.heroShow && d.heroImg) {
      d.posterShow = true;
      d.bigTitleShow = false; d.sealShow = false; d.sloganShow = false;
      d.titleShow = false; d.bodyShow = false; d.introShow = false;
      d.stripShow = false; d.footerShow = false;
      d.pageStyle = 'background:linear-gradient(180deg,#f7f2e7 0%,#e6cf9f 45%,#ba936b 78%,#88471f 100%);';
      var iw = wc.posterImgW || 852, ih = wc.posterImgH || 2210, hz = wc.hotzone || {};
      var hx = (typeof hz.x === 'number') ? hz.x : 0.20,
          hy = (typeof hz.y === 'number') ? hz.y : 0.542,
          hw = (typeof hz.w === 'number') ? hz.w : 0.60,
          hh = (typeof hz.h === 'number') ? hz.h : 0.060;
      var pc = function (f) { return Math.round(f * 10000) / 100; };
      d.hotzoneStyle = 'left:' + pc(hx) + '%;top:' + pc(hy) +
        '%;width:' + pc(hw) + '%;height:' + pc(hh) + '%;';
      /* cover 目标框＝物理屏全宽全高（0.4.33）：screen 尺寸优先、window 回落 */
      var vw = scrW > 0 ? scrW : winW, vh = scrH > 0 ? scrH : winH;
      if (vw > 0 && vh > 0) {
        var scale = Math.max(vw / iw, vh / ih);
        var dw = Math.round(iw * scale), dh = Math.round(ih * scale);
        var ox = Math.round((vw - dw) / 2), oy = Math.round((vh - dh) / 2);
        d.posterBoxStyle = 'left:' + ox + 'px;top:' + oy + 'px;width:' + dw + 'px;height:' + dh + 'px;';
        d.posterImgMode = 'scaleToFill';
        d.posterImgStyle = 'width:' + dw + 'px;height:' + dh + 'px;';
        /* .wrap 至少物理屏高：框底贯到屏底不被裁、框外不露渐变 */
        d.pageStyle += 'min-height:' + vh + 'px;';
      } else {
        d.posterBoxStyle = 'left:0px;top:0px;width:100%;height:100vh;';
        d.posterImgMode = 'scaleToFill';
        d.posterImgStyle = 'width:100vw;height:100vh;';
      }
    }
    /* 海报/头图本地缓存解析（0.4.30 四修之②）：缓存记录带 imgW/imgH——
     * 只有 URL 与尺寸都与当前配置一致、且文件还在，才用缓存秒显；URL 变了
     * （后台换图）或尺寸变了（换了不同比例的图）一律直接显远程新图、后台
     * 重拉只更新缓存，永不拿旧图配新几何（0.4.29 的「先显旧缓存再换上」
     * 正是旧图被新图框拉伸/热区错位的来源，已废除）。无缓存同理远程直显
     * ＋后台下载备下次。远程地址始终兜底。 */
    var dlHero = '', dlW = 0, dlH = 0;
    if (d.heroShow && d.heroImg && d.heroImg.indexOf('http') === 0) {
      var cfgUrl = d.heroImg;
      var cfgW = wc.posterShow ? (wc.posterImgW || 0) : 0;
      var cfgH = wc.posterShow ? (wc.posterImgH || 0) : 0;
      var rec = heroCacheRead();
      var cacheOk = false;
      if (rec && rec.url === cfgUrl && heroFileExists(rec.path)) {
        if (!wc.posterShow) cacheOk = true;
        else if (rec.imgW === cfgW && rec.imgH === cfgH) cacheOk = true;
        else heroCacheLog('stale-geometry', 'cached ' + rec.imgW + 'x' + rec.imgH + ' vs config ' + cfgW + 'x' + cfgH + ', use remote');
      } else if (rec && rec.url !== cfgUrl) {
        heroCacheLog('stale-url', 'cached url differs from config, use remote');
      }
      if (cacheOk) d.heroImg = rec.path;
      else { dlHero = cfgUrl; dlW = cfgW; dlH = cfgH; }
    }
    this.setData(d);
    if (dlHero) this.cacheHero(dlHero, dlW, dlH);
    try { wx.setNavigationBarTitle({ title: siteName }); } catch (e) {}
  },
  enter: function () {
    wx.reLaunch({ url: '/pages/map/map' });
  },
  /* 后台下载海报图存本地缓存（0.4.30 四修之①④）：存盘文件名带 URL 版本
   * 标识，且存前先删同名旧文件——双保险消除 saveFile 同名 1301005（目标
   * 文件已存在时 saveFile 必失败，这是微信官方语义、也是 0.4.29 真机
   * 「再扫码进不去」的根因之一）；记录同时存 imgW/imgH 供下次几何核对；
   * 存好后顺手清掉上一份缓存文件。所有失败走 heroCacheLog 留痕，不静默；
   * 页面此刻显的是远程图，缓存失败不影响本次显示。 */
  cacheHero: function (url, imgW, imgH) {
    if (!url || url.indexOf('http') !== 0 || typeof wx.downloadFile !== 'function') return;
    wx.downloadFile({
      url: url,
      success: function (res) {
        if (!res || res.statusCode !== 200 || !res.tempFilePath) {
          heroCacheLog('download', 'bad response, status=' + (res && res.statusCode));
          return;
        }
        try {
          var fs = wx.getFileSystemManager();
          var dest = heroCacheDest(url);
          var doSave = function () {
            fs.saveFile({
              tempFilePath: res.tempFilePath,
              filePath: dest,
              success: function (sv) {
                var saved = (sv && sv.savedFilePath) || dest;
                var prev = heroCacheRead();
                try {
                  wx.setStorageSync(HERO_CACHE_KEY, { url: url, path: saved, imgW: imgW || 0, imgH: imgH || 0 });
                } catch (e) { heroCacheLog('record', 'setStorage failed: ' + ((e && e.errMsg) || e)); }
                if (prev && prev.path && prev.path !== saved) {
                  try {
                    fs.removeSavedFile({
                      filePath: prev.path,
                      fail: function (e) { heroCacheLog('cleanup', 'remove old cache failed: ' + ((e && e.errMsg) || '')); }
                    });
                  } catch (e) {}
                }
              },
              fail: function (e) { heroCacheLog('save', 'saveFile failed: ' + ((e && e.errMsg) || JSON.stringify(e || {}))); }
            });
          };
          if (heroFileExists(dest)) {
            fs.removeSavedFile({
              filePath: dest,
              success: doSave,
              fail: function (e) { heroCacheLog('preclean', 'removeSavedFile failed: ' + ((e && e.errMsg) || '')); doSave(); }
            });
          } else doSave();
        } catch (e) { heroCacheLog('save', 'exception: ' + ((e && e.message) || e)); }
      },
      fail: function (e) { heroCacheLog('download', 'downloadFile failed: ' + ((e && e.errMsg) || '')); }
    });
  },
  /* 海报图加载失败（断网/图挂了）：留痕＋出兜底入口钮，绝不锁死第一页 */
  onPosterError: function () {
    heroCacheLog('image', 'poster image load error, src=' + (this.data.heroImg || ''));
    this.setData({ posterErr: true });
  },
  /* 入口条：target='guide' 直开网页导览（懒加载 scenicweb，避免页面加载期拉起定位链）；其余等同「进入」 */
  stripTap: function (e) {
    var t = (e && e.currentTarget && e.currentTarget.dataset && e.currentTarget.dataset.target) || '';
    if (t === 'guide') {
      try {
        var scenicweb = require('../../utils/scenicweb.js');
        scenicweb.open(content.currentSiteId());
        return;
      } catch (err) {}
    }
    this.enter();
  },
  /* 分享落点回门户主页（不落欢迎页本身） */
  onShareAppMessage: function () {
    return { title: share.title(), path: share.pathFor('/pages/map/map'), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query(), imageUrl: share.image() };
  }
});
