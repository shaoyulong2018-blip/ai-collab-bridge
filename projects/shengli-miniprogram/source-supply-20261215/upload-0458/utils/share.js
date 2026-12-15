/* 页面分享（0.4.11 补齐；0.4.14 改按景区定制，Bruce 亲定）：
 * 微信里页面未定义 onShareAppMessage 时，右上角菜单的转发/分享会被置灰。
 * 转发卡按「当前景区」定制——
 * 标题（0.4.15 定版）：人工 shareText 优先；否则一律「景区名 · 时光导览」。
 * 不拼 title 后半句、不用 subtitle，绝不把站数写进标题（站数会增加，
 * 写死就过时）；景区名缺失时才回落账号名。
 * 图：当前景区自己的主题图——包内本地分享图（LOCAL_SHARE_IMAGES，
 * 0.4.16 起）最优先，其次清单 shareImage/cover/poster/banner 远程图，
 * 其次 guideMap（远程 URL 或包内 /assets/ 路径）；都没有才回落
 * 包内通用图 /assets/share.jpg（时光门拱门版）。
 * 0.4.16 修远程图不显示：胜利街原图 2000×1120、484KB、16:9 远程拉取，
 * 超微信分享图约 128KB 的采用线且比例非 5:4，微信静默弃用、卡片只剩
 * 默认占位图。故胜利街改走包内压缩版（1000×800、5:4、约 130KB）。
 * 落点：path 带 site= 参数；首页的转发也直指地图页（景区自己的主页面，
 * 用户进景区后实际停留的页面），不绕总首页——App onLaunch/onShow 会
 * 先按 site 参数定景区、再落到 path 指向的页面。 */
var content = require('./content.js');

var FALLBACK_IMAGE = '/assets/share.jpg';
var ACCOUNT_NAME = '佑天时光导览';
var BRAND_SUFFIX = '时光导览';

function lang() {
  try { return getApp().getLang() || 'zh'; } catch (e) { return 'zh'; }
}
function loc(v) {
  if (!v) return '';
  if (typeof v === 'string') return v;
  var l = lang();
  return v[l] || v.zh || '';
}
function siteMeta() {
  try { return content.site(); } catch (e) { return null; }
}
function siteName() {
  var m = siteMeta();
  return m ? loc(m.name) : '';
}
function title() {
  var meta = siteMeta();
  var n = siteName();
  if (!n) return ACCOUNT_NAME;
  var shareText = loc(meta && meta.shareText).trim();
  if (shareText) return shareText;
  return n + ' · ' + BRAND_SUFFIX;
}

function isHttp(u) {
  return typeof u === 'string' && /^https?:\/\//.test(u);
}

/* 包内本地分享图（按景区 id）：远程原图过大/比例不合微信分享规格时，
 * 用包内压缩版替代，本地图零网络拉取、最稳。其他景区不进此表、逻辑不变。 */
var LOCAL_SHARE_IMAGES = {
  shengli: '/assets/share-shengli.jpg'
};

function image() {
  var local = LOCAL_SHARE_IMAGES[content.currentSiteId()];
  if (local) return local;
  var meta = siteMeta();
  if (meta) {
    var fields = ['shareImage', 'cover', 'poster', 'banner'];
    for (var i = 0; i < fields.length; i++) {
      if (isHttp(meta[fields[i]])) return meta[fields[i]];
    }
    var gm = meta.guideMap;
    if (isHttp(gm)) return gm;
    if (typeof gm === 'string' && gm.indexOf('/assets/') === 0) return gm;
  }
  return FALLBACK_IMAGE;
}

function query(extra) {
  var q = 'site=' + encodeURIComponent(content.currentSiteId());
  if (extra) q += '&' + extra;
  return q;
}

function pathFor(route, extra) {
  return route + '?' + query(extra);
}

module.exports = {
  title: title,
  query: query,
  pathFor: pathFor,
  image: image,
  /* 兼容旧引用：恒为通用图；新代码一律用 image() 取景区图 */
  imageUrl: FALLBACK_IMAGE
};
