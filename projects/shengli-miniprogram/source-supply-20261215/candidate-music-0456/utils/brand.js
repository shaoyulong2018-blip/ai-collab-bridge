/* 牌子驱动白标（2026-11-22 Bruce 亲定）：品牌名/logo/主色/口号/客服名
 * 一律由后端按卡/店/品牌上下文下发（/api/mini/brand、卡 payload 的
 * brand 字段），页面读配置渲染；花歌只是默认/第一个牌子，配置缺失
 * 或断网时才用这里的兜底值。新牌子接入只加后端品牌配置＋开池，
 * 不改小程序代码。客人层先店名、再品牌，页脚恒留 SongBox 源头署名。 */
var cardapi = require('./cardapi.js');

var KEY = 'flowerscan_brand_v1';
var FALLBACK = {
  key: 'SYL', name_zh: '花歌', name_en: 'FlowerSong', logo_url: '',
  color: '#b06a1f', slogan_zh: '让每一束花都能唱歌',
  slogan_en: 'Every bouquet can sing', service_name: '小花', shop: ''
};

function current() {
  try {
    var b = wx.getStorageSync(KEY);
    if (b && b.key) return b;
  } catch (e) {}
  return FALLBACK;
}

function save(brand) {
  if (brand && brand.key) {
    try { wx.setStorageSync(KEY, brand); } catch (e) {}
  }
  return brand || current();
}

/* 拉取品牌配置：params 可带 {card: token} / {shop: 店名} / {prefix: 池前缀} */
function fetch(params) {
  params = params || {};
  var q = [];
  if (params.card) q.push('card=' + encodeURIComponent(params.card));
  if (params.shop) q.push('shop=' + encodeURIComponent(params.shop));
  if (params.prefix) q.push('prefix=' + encodeURIComponent(params.prefix));
  return cardapi.request('api/mini/brand' + (q.length ? '?' + q.join('&') : ''))
    .then(function (res) {
      var d = cardapi.body(res);
      if (d.ok && d.brand) return save(d.brand);
      return current();
    }).catch(function () { return current(); });
}

/* 把品牌配置换算成页面展示字段（按语言取文案） */
function view(brand, lg) {
  var b = brand || FALLBACK;
  var en = lg === 'en';
  return {
    key: b.key || 'SYL',
    name: (en ? (b.name_en || b.name_zh) : b.name_zh) || '花歌',
    slogan: (en ? (b.slogan_en || b.slogan_zh) : b.slogan_zh) || '',
    color: b.color || FALLBACK.color,
    logo: b.logo_url || '/assets/logo.png',
    service: b.service_name || '小花',
    shop: b.shop || ''
  };
}

module.exports = {
  FALLBACK: FALLBACK, current: current, save: save,
  fetch: fetch, view: view
};
