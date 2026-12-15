/* 景区网页嵌入框架（配置驱动，2026-12-08 定版）：
 * 原生层只管五件事——登录认人、首页骨架、支付、分享、定位（utils/location.js）；
 * 景区内容一律做成网页、挂各景区独立子域名，经 pages/webview/webview 嵌入。
 * 加新景区只做三件事，不改代码结构：
 *   1) 往下面 ENTRIES 加一行配置；
 *   2) 给子域名加 DNS 解析并配好 HTTPS；
 *   3) 在小程序后台把子域名加进 web-view 业务域名。
 * 字段：site=景区 id（与内容服务 sites.json 的 id 一致）；name=景区名；
 * title=嵌入页导航栏标题；url=子域名根地址；label=入口条文案；
 * position=入口位置（map=景区地图页入口条）。 */
var loc = require('./location.js');
var relay = require('./locrelay.js');
var avatarprofile = require('./avatarprofile.js');
var user = require('./user.js');
var roadnet = require('../data/roadnet.js');

/* 导览指向按运行环境分流（0.4.23 立规，0.4.27 加固）：只有正式发布版
 * （envVersion=release）准进正式站；体验版（trial）、开发版（develop，
 * 含开发者工具预览）与环境读不到的情况，一律走调试版 debug2。
 * 0.4.27 加固起因：Bruce 真机实测 0.4.26——门户主页是新的，点「地图
 * 导览」却落到正式版老页面。旧口径只认 trial 字样，非 release 的测试
 * 构建只要环境字样对不上（预览/develop 等）就被 ENTRIES 里的正式地址
 * 拽回正式站。现口径以环境为准：release 才配用 e.url（正式地址），
 * 其余环境清单里的正式地址一律不得生效。提审/发布前无需改代码：
 * 发布版天然指向正式站。⚠️ 不要把 trial 构建当正式版提交。 */
function envVersion() {
  try {
    var info = wx.getAccountInfoSync();
    return (info && info.miniProgram && info.miniProgram.envVersion) || '';
  } catch (e) { return ''; }
}

function baseUrl(e) {
  if (e.site === 'shengli' && envVersion() !== 'release') return 'https://shengli.timedoor.cn/debug2/';
  return e.url;
}

/* 某景区导览根地址（与 open() 同一环境分流口径）：内容侧要拼导览目录下
 * 的配置文件地址时用它，保证体验版读调试版配置、正式版读正式版配置。 */
function baseUrlFor(site) {
  var e = entryFor(site);
  return e ? baseUrl(e) : '';
}

var ENTRIES = [
  { site: 'shengli', name: '胜利街', title: '胜利街分层导览图', url: 'https://shengli.timedoor.cn/', label: '🗺 分层导览图', position: 'map',
    /* 实景地图类别筛选（0.4.39）：集章站 → 六钮类别，与网页侧分类同源推导——
     * route＝scenic-config 官方线路 routeStops 对应站（九十埠文化墙=start、
     * 江汉书院=shudian、老茶馆=chaguan；有味沙市/起埠广场无对应集章站）；
     * food/drink/sights＝网页 CAT_SETS 对应点位（老曾牛鋪=15 号店 food、
     * 茶馆=13 号店 drink、江汉书店=19 号店 drink、三者＋麒麟轩=21 号店
     * sights）；sights 另含文化墙（start 本体）、119 号老宅（house240）
     * 与老井（final）——集章站本身即景点；timegate＝tgScenes 对应站
     * （麒麟轩=hengchunmao；有味沙市/芸香集无对应集章站）；wc 集章站里
     * 没有（卫生间是导览图侧的设施点），选中时实景不显示站点钉。 */
    stationCats: {
      start: ['sights', 'route'],
      house240: ['sights'],
      hengchunmao: ['sights', 'timegate'],
      laozihao: ['sights', 'food'],
      chaguan: ['sights', 'drink', 'route'],
      shudian: ['sights', 'drink', 'route'],
      final: ['sights']
    },
    /* 小人默认落点（0.4.40）：九十埠广场南出入口经纬度（导览图绘制落点
     * (632,918) 经网页侧 GEO_CAL 逆投影回的值，与网页 LOC_HOME 同值）。
     * 冷启动无新鲜定位时 buildUrl 以它作种子坐标并带 fb=1，网页据此先把
     * 小人立在入口；真实定位进图幅后自动接管（网页侧同版口径）。 */
    homeLoc: { lat: 30.305073, lng: 112.254720 },
    /* 景区地理围栏（2026-12-10 智能定位）：导览图四角经网页 GEO_CAL 逆解
     * 的真实地理坐标（多边形，[lat,lng] 序）——即导览图覆盖的真实地面
     * 范围；引擎在此多边形外加 20m 缓冲带做围栏判断（smartloc 配置
     * fenceBufferM），坐标突然出界先走漂移判断、连续确认才判真离开。
     * 多边形由导览图图幅四边按 50‰ 密采样、逐点经标定链逆变换生成
     * （locCorr 非线性，地理边界是曲线，只取四角连直线会把文化墙切到界外）。 */
    fence: [[30.302939,112.252594],[30.303056,112.252674],[30.303173,112.252754],[30.303291,112.252834],[30.303411,112.252914],[30.303533,112.252994],[30.303657,112.253075],[30.303784,112.253155],[30.303914,112.253237],[30.304042,112.253319],[30.304164,112.253403],[30.304279,112.253481],[30.304406,112.253553],[30.304527,112.25363],[30.304631,112.253712],[30.304737,112.253793],[30.304842,112.253873],[30.304944,112.253953],[30.305044,112.254033],[30.305146,112.254113],[30.305249,112.254193],[30.305276,112.254254],[30.305303,112.254315],[30.30533,112.254376],[30.305357,112.254437],[30.305385,112.254497],[30.305413,112.254558],[30.30544,112.254619],[30.305469,112.25468],[30.305497,112.25474],[30.305526,112.254801],[30.305554,112.254862],[30.305583,112.254923],[30.305613,112.254983],[30.305642,112.255044],[30.305672,112.255105],[30.305701,112.255166],[30.305731,112.255227],[30.305761,112.255287],[30.305791,112.255348],[30.305821,112.255409],[30.305708,112.255329],[30.305595,112.255249],[30.305482,112.255169],[30.30537,112.255089],[30.305257,112.255009],[30.305145,112.254929],[30.305033,112.254849],[30.30492,112.254769],[30.304808,112.254688],[30.304693,112.254608],[30.304572,112.254528],[30.30442,112.254448],[30.303873,112.25436],[30.303939,112.254283],[30.303568,112.254199],[30.30372,112.254122],[30.30372,112.254043],[30.303681,112.253964],[30.303612,112.253885],[30.30352,112.253806],[30.303503,112.253745],[30.303482,112.253685],[30.303458,112.253625],[30.303432,112.253564],[30.303404,112.253504],[30.303375,112.253444],[30.303345,112.253383],[30.303315,112.253322],[30.303284,112.253262],[30.303253,112.253201],[30.303222,112.253141],[30.303191,112.25308],[30.303159,112.253019],[30.303128,112.252958],[30.303097,112.252898],[30.303065,112.252837],[30.303034,112.252776],[30.303002,112.252715],[30.302971,112.252655]] }
];

/* 查某景区在某位置的网页入口配置，没有返回 null */
function entryFor(site, position) {
  for (var i = 0; i < ENTRIES.length; i++) {
    var e = ENTRIES[i];
    if (e.site === site && (!position || e.position === position)) return e;
  }
  return null;
}

/* 某景区集章站的类别表（实景地图筛选，0.4.39）：未配置返回 null */
function stationCats(site) {
  var e = entryFor(site);
  return (e && e.stationCats) || null;
}

/* 打开景区嵌入页：先确保定位通道在跑，有新鲜坐标时把首次定位
 * 以 ?lat=&lng= 带给页面（GCJ-02）；同时生成本次打开的 locid 对号
 * 并启动定位中转（utils/locrelay.js）：打开期间原生层持续把坐标
 * POST 到景区子域名 /api/loc，页面经 WebSocket 推送取回做实时
 * 蓝点与跟随（断线退回轮询兜底）。
 * 跳转方式：默认 navigateTo（手动入口条：打开导览页、按返回回到
 * 原生页，天经地义）；opts.replace=true 时用 redirectTo 替换式
 * 跳转——开局自动直进专用（0.4.22，Bruce 亲点）：导览页替换掉
 * 栈里的原生地图页成为栈底，游客在导览页按返回直接退出小程序，
 * 不再退回原生首页（冷启动时栈里只有地图页，替换后导览页是
 * 栈内唯一页）。 */
/* 拼一条导览页完整 URL（0.4.34 抽出）：open() 跳转用它，导览页内嵌
 * <web-view>（pages/tour 导览图模式）也用它——两条路拼出的地址与
 * locid/定位中转口径完全一致。返回 { url, locid, base }，无入口返回 null。
 * 调用即启动定位与中转（与旧 open() 行为一致）；内嵌模式下页面隐藏/
 * 切走时由调用方 relayStop() 停中转、回来时 relayResume() 续上。 */
function buildUrl(site, opts) {
  var e = entryFor(site);
  if (!e) return null;
  /* 智能定位上下文注入（2026-12-10）：围栏＋路网进框架定位通道的引擎，
   * 中转从此只发引擎确认位置（见 location.js / locrelay.js）。 */
  try { loc.setContext({ fence: e.fence || null, roads: roadnet[site] || null }); } catch (err) {}
  loc.start();
  var u = baseUrl(e);
  /* 本机通道（0.4.54，2026-12-12）：正式版导览页壳改由 118 直出——web-view
   * 只认业务域名名单内的 shengli.timedoor.cn，而根入口 / 被 302 到名单外的
   * static.timedoor.cn（OSS）会被微信拦「不支持打开」。故正式版页面地址
   * 直指 /guide/index.html（118 nginx alias 根目录同一 index.html 本体，
   * 页内相对数据/api 按 /guide/ 前缀映射回根文件与同一后端；重资产仍为
   * OSS 绝对地址）。注意：只改页面地址，baseUrl(e) 本体不动——定位中转
   * relay 与内容配置 baseUrlFor 仍按站点根拼 api/loc、scenic-config.json。
   * 体验/开发版仍走 debug2（envVersion!=='release' 时 baseUrl 已分流，
   * 本行条件天然不触发）。回滚：删此段即恢复根地址＋302 旧路。 */
  if (e.site === 'shengli' && envVersion() === 'release') u += 'guide/index.html';
  var fix = loc.getLatest(60000);
  if (fix) {
    u += (u.indexOf('?') >= 0 ? '&' : '?') + 'lat=' + fix.lat + '&lng=' + fix.lng;
  } else if (e.homeLoc) {
    /* 冷启动无新鲜定位（0.4.40）：先给家点种子，小人开局就立在入口、
       不再干等中转第一帧；fb=1 告诉网页这是默认落点、不是真实定位。 */
    u += (u.indexOf('?') >= 0 ? '&' : '?') + 'lat=' + e.homeLoc.lat + '&lng=' + e.homeLoc.lng + '&fb=1';
  }
  var locid = 'l' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  u += (u.indexOf('?') >= 0 ? '&' : '?') + 'locid=' + locid;
  /* 身份打通（0.4.48）：把游客 uid 带给导览页，网页采纳为其 sid——熟悉度/
   * 问我/集章与定位小人资料（avatars.json 按 uid 存）同人同号；采纳与旧
   * sid 的历史合并在网页侧 sid 初始化处与服务端 /link 完成，本层只带号。 */
  try { var _uid = user.getUserId(); if (_uid) u += '&uid=' + encodeURIComponent(_uid); } catch (err) {}
  /* 深链（0.4.32）：opts.shop=<导览店铺编号> / opts.fac=<导览设施名> 时把
   * 目标带给导览页，导览页加载后直接打开那家店/那个点的详情——小程序
   * 门户的分类列表点某家店就落到这里，与在导览里点开的是同一份内容。 */
  if (opts && opts.shop) u += '&shop=' + encodeURIComponent(opts.shop);
  if (opts && opts.fac) u += '&fac=' + encodeURIComponent(opts.fac);
  /* 集章深链（0.4.34）：opts.station=<清单站点 id>，导览页按站点映射飞到
   * 对应点位（集章页点某站进来）；映射在导览页侧（scenic deeplink）。 */
  if (opts && opts.station) u += '&station=' + encodeURIComponent(opts.station);
  /* 游客小人档案（0.4.23，自愿完善）：头像/性别/年龄段拼进导览 URL，
   * 网页侧据此渲染专属小人；未设置的不带参数，网页回落默认款。 */
  try {
    var ap = avatarprofile.params();
    ['avatar', 'gender', 'age'].forEach(function (k) {
      if (ap[k]) u += '&' + k + '=' + encodeURIComponent(ap[k]);
    });
  } catch (err) {}
  relay.start(locid, baseUrl(e));
  return { url: u, locid: locid, base: baseUrl(e), title: e.title };
}

/* 内嵌 web-view 模式的定位中转续/停（pages/tour 导览图模式用）：
 * 续＝按既有 locid 重新 start（locid 与已加载的导览页 URL 里的一致，
 * 页面侧认这个对号）；停＝离开导览图模式/页面隐藏时停中转省电。 */
function relayResume(locid, base) { if (locid && base) relay.start(locid, base); }
function relayStop() { relay.stop(); }

function open(site, opts) {
  var b = buildUrl(site, opts);
  if (!b) return;
  var target = '/pages/webview/webview?url=' + encodeURIComponent(b.url) + '&title=' + encodeURIComponent(b.title);
  if (opts && opts.replace) {
    wx.redirectTo({ url: target });
  } else {
    wx.navigateTo({ url: target });
  }
}

module.exports = { ENTRIES: ENTRIES, entryFor: entryFor, stationCats: stationCats, open: open, baseUrlFor: baseUrlFor, buildUrl: buildUrl, relayResume: relayResume, relayStop: relayStop };
