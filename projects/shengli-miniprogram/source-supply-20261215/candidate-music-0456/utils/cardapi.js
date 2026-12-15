/* 花卡模块接口层（v0.3.0）：对接 flowerscan 现有后端。
 * 设计要点：
 * - 网页端既有接口（查卡/做歌/试听/选歌/聆听码）原样复用：它们靠
 *   cookie 记号认设备（试听记号/付款记号/聆听设备记号），小程序端
 *   用一个本地 cookie 罐把 Set-Cookie 存下来、在后续请求与音频
 *   下载时回放 Cookie 头，服务端验记号口径完全不变。
 * - 小程序独有接口走 /api/mini/*（登录会话/我的歌卡/JSAPI 下单），
 *   会话令牌存本地、以 X-Mini-Session 头发送；openid 永不下发前端。
 * - 音频（试听片段/候选全曲/成品）用 wx.downloadFile 带 Cookie 头
 *   拉到本地临时文件再播——InnerAudioContext 不能带请求头，这是
 *   小程序里唯一能过服务端记号门的做法。
 */
var cfg = require('../config.js');
var BASE = cfg.CARD_BASE;
var COOKIE_KEY = 'flowerscan_cookies_v1';
var SESSION_KEY = 'flowerscan_mini_session_v1';
var RECENT_KEY = 'flowerscan_recent_cards_v1';

function getCookies() { try { return wx.getStorageSync(COOKIE_KEY) || {}; } catch (e) { return {}; } }
function cookieHeader() {
  var c = getCookies(), parts = [];
  Object.keys(c).forEach(function (k) { parts.push(k + '=' + c[k]); });
  return parts.join('; ');
}
function saveCookies(header) {
  if (!header) return;
  var list = Array.isArray(header) ? header : [header];
  var jar = getCookies(), changed = false;
  list.forEach(function (h) {
    String(h).split(/,(?=[^;,=]+?=)/).forEach(function (piece) {
      var m = piece.trim().match(/^([^=;]+)=([^;]*)/);
      if (m) { jar[m[1]] = m[2]; changed = true; }
    });
  });
  if (changed) { try { wx.setStorageSync(COOKIE_KEY, jar); } catch (e) {} }
}
function getSession() { try { return wx.getStorageSync(SESSION_KEY) || ''; } catch (e) { return ''; } }
function setSession(s) { try { wx.setStorageSync(SESSION_KEY, s || ''); } catch (e) {} }

function request(path, opts) {
  opts = opts || {};
  return new Promise(function (resolve, reject) {
    var header = { 'Content-Type': 'application/json' };
    var ck = cookieHeader(); if (ck) header['Cookie'] = ck;
    var sess = getSession(); if (sess) header['X-Mini-Session'] = sess;
    wx.request({
      url: BASE + path, method: opts.method || 'GET', data: opts.data || {},
      header: header, timeout: 15000,
      success: function (res) {
        saveCookies(res.header && (res.header['Set-Cookie'] || res.header['set-cookie']));
        resolve(res);
      },
      fail: reject
    });
  });
}
function body(res) { return (res && res.data) || {}; }

/* 登录：wx.login code -> /api/mini/login 换会话。服务器未配置小程
 * 序密钥时返回 guest 模式（不报错给页面，页面照常游客体验）。 */
function login() {
  return new Promise(function (resolve) {
    wx.login({
      success: function (r) {
        if (!r.code) return resolve({ ok: false, guest: true });
        request('api/mini/login', { method: 'POST', data: { code: r.code } }).then(function (res) {
          var d = body(res);
          if (res.statusCode === 200 && d.ok && d.session) { setSession(d.session); resolve({ ok: true }); }
          else resolve({ ok: false, guest: true, error: d.error || '' });
        }).catch(function () { resolve({ ok: false, guest: true }); });
      },
      fail: function () { resolve({ ok: false, guest: true }); }
    });
  });
}
function ensureLogin() {
  if (getSession()) return Promise.resolve({ ok: true, cached: true });
  return login();
}

/* 本地最近打开的卡（游客模式下「我的歌卡」的兜底数据源） */
function recordLocal(token, card) {
  if (!token) return;
  var list = [];
  try { list = wx.getStorageSync(RECENT_KEY) || []; } catch (e) {}
  list = list.filter(function (x) { return x.token !== token; });
  list.unshift({ token: token, card_no: (card && card.card_no) || '', status: (card && card.status) || '', title: (card && card.title) || '', ts: Date.now() });
  list = list.slice(0, 50);
  try { wx.setStorageSync(RECENT_KEY, list); } catch (e) {}
}
function localCards() { try { return wx.getStorageSync(RECENT_KEY) || []; } catch (e) { return []; } }
/* 忘掉一条本地记录：卡页按该 token 开卡回 404（卡已重制或测试卡
 * 已被清理）时调用自愈，让失效行不再留在「我的歌卡」里反复点错
 * （2026-11-23 cardtap 修复）。 */
function forgetLocal(token) {
  if (!token) return;
  var list = localCards().filter(function (x) { return x.token !== token; });
  try { wx.setStorageSync(RECENT_KEY, list); } catch (e) {}
}

/* 把远程音频（带记号门）下载到本地临时文件，返回可播路径 */
function fetchAudio(path) {
  return new Promise(function (resolve, reject) {
    var header = {};
    var ck = cookieHeader(); if (ck) header['Cookie'] = ck;
    var sess = getSession(); if (sess) header['X-Mini-Session'] = sess;
    wx.downloadFile({
      url: BASE + path, header: header, timeout: 60000,
      success: function (res) {
        saveCookies(res.header && (res.header['Set-Cookie'] || res.header['set-cookie']));
        if (res.statusCode === 200 && res.tempFilePath) resolve(res.tempFilePath);
        else reject(new Error('audio http ' + res.statusCode));
      },
      fail: reject
    });
  });
}

module.exports = {
  BASE: BASE,
  request: request, body: body,
  login: login, ensureLogin: ensureLogin, getSession: getSession,
  recordLocal: recordLocal, localCards: localCards, forgetLocal: forgetLocal,
  fetchAudio: fetchAudio,
  getCard: function (token, gift) { return request('api/mini/card/' + token + (gift ? '?gift=1' : '')); },
  /* 卡页全流程对齐网页版（2026-11-22）：客服四字段/退款/付款求助/
   * AI 客服聊天（试听版 trial-chat 与选歌版 chat 同构）/封面上传，
   * 全部复用网页版既有接口与口径，不新造一套。 */
  support: function (token, fields) { return request('api/card/' + token + '/support', { method: 'POST', data: fields || {} }); },
  refund: function (token) { return request('api/card/' + token + '/refund', { method: 'POST', data: {} }); },
  payhelp: function (token, note, contact) { return request('api/card/' + token + '/payhelp', { method: 'POST', data: { note: note || '', contact: contact || '' } }); },
  /* 选歌版客服（kind=card）走小程序专用入口 /api/mini/card/<token>/chat/*：
   * 服务端认 openid 后原样递给网页版同一套 agent_chat 会话/工单（客服台
   * 不分家）；试听版（kind=trial）仍直走网页版 trial-chat 原口。 */
  chatStart: function (token, kind) { return request(kind === 'trial' ? 'api/card/' + token + '/trial-chat/start' : 'api/mini/card/' + token + '/chat/start', { method: 'POST', data: {} }); },
  chatState: function (token, kind) { return request(kind === 'trial' ? 'api/card/' + token + '/trial-chat/state' : 'api/mini/card/' + token + '/chat/state'); },
  chatSend: function (token, kind, payload) { return request(kind === 'trial' ? 'api/card/' + token + '/trial-chat/send' : 'api/mini/card/' + token + '/chat/send', { method: 'POST', data: payload || {} }); },
  coverUpload: function (token, filePath) {
    return ensureLogin().then(function () {
      return new Promise(function (resolve, reject) {
        var header = {};
        var ck = cookieHeader(); if (ck) header['Cookie'] = ck;
        var sess = getSession(); if (sess) header['X-Mini-Session'] = sess;
        wx.uploadFile({
          url: BASE + 'api/card/' + token + '/cover-upload',
          filePath: filePath, name: 'file', header: header,
          success: function (res) {
            saveCookies(res.header && (res.header['Set-Cookie'] || res.header['set-cookie']));
            var d = null; try { d = JSON.parse(res.data || 'null'); } catch (e) {}
            resolve({ statusCode: res.statusCode, data: d });
          },
          fail: reject
        });
      });
    });
  },
  /* 填单期封面上传（小程序专用口）：网页版 cover-upload 要已
   * 付款解锁，试听填单期走这个 mini 口（只认未用卡）。 */
  miniCoverUpload: function (token, filePath) {
    return ensureLogin().then(function () {
      return new Promise(function (resolve, reject) {
        var header = {};
        var ck = cookieHeader(); if (ck) header['Cookie'] = ck;
        var sess = getSession(); if (sess) header['X-Mini-Session'] = sess;
        wx.uploadFile({
          url: BASE + 'api/mini/card/' + token + '/cover-upload',
          filePath: filePath, name: 'file', header: header,
          success: function (res) {
            saveCookies(res.header && (res.header['Set-Cookie'] || res.header['set-cookie']));
            var d = null; try { d = JSON.parse(res.data || 'null'); } catch (e) {}
            resolve({ statusCode: res.statusCode, data: d });
          },
          fail: reject
        });
      });
    });
  },
  getCardWeb: function (token) { return request('api/card/' + token); },
  make: function (token, payload) { return request('api/card/' + token + '/make', { method: 'POST', data: payload }); },
  listenUnlock: function (token, code) { return request('api/card/' + token + '/listen-unlock', { method: 'POST', data: { code: code } }); },
  pickReveal: function (token) { return request('api/card/' + token + '/pick-reveal', { method: 'POST', data: {} }); },
  pickFinal: function (token, which) { return request('api/card/' + token + '/pick-final', { method: 'POST', data: { which: which } }); },
  /* 贺卡挑款（定稿后、送出前）：box_style=a/b/c＋手写留言（≤60 字），
   * 后端落卡并把留言渲染成手写体图；不挑＝默认 a、无留言。 */
  giftStyle: function (token, boxStyle, cardMessage) { return request('api/mini/card/' + token + '/gift-style', { method: 'POST', data: { box_style: boxStyle, card_message: cardMessage || '' } }); },
  touch: function (token, role) { return request('api/mini/card/' + token + '/touch', { method: 'POST', data: { role: role } }); },
  myCards: function () { return request('api/mini/my-cards'); },
  pay: function (token) { return request('api/mini/card/' + token + '/pay', { method: 'POST', data: {} }); },
  /* 牌子驱动＋个人位（v0.2.0）：品牌配置下发、我的汇总、店家台面、品牌方台面 */
  brand: function (params) {
    params = params || {};
    var q = [];
    if (params.card) q.push('card=' + encodeURIComponent(params.card));
    if (params.shop) q.push('shop=' + encodeURIComponent(params.shop));
    if (params.prefix) q.push('prefix=' + encodeURIComponent(params.prefix));
    return request('api/mini/brand' + (q.length ? '?' + q.join('&') : ''));
  },
  me: function () { return request('api/mini/me'); },
  shopBind: function (vkey) { return request('api/mini/shop/bind', { method: 'POST', data: { vkey: vkey } }); },
  shopUnbind: function () { return request('api/mini/shop/unbind', { method: 'POST', data: {} }); },
  shopOverview: function () { return request('api/mini/shop/overview'); },
  shopPriceTier: function (tier) { return request('api/mini/shop/price_tier', { method: 'POST', data: { tier: tier } }); },
  poolBind: function (vkey) { return request('api/mini/pool/bind', { method: 'POST', data: { vkey: vkey } }); },
  poolUnbind: function () { return request('api/mini/pool/unbind', { method: 'POST', data: {} }); },
  poolOverview: function () { return request('api/mini/pool/overview'); },
  onboardApply: function (form) { return request('api/mini/onboard/apply', { method: 'POST', data: form }); },
  onboardMine: function () { return request('api/mini/onboard/mine'); },
  /* 我的歌单（个人歌曲仓库）＋小程序直送歌（2026-11-22） */
  playlist: function () { return request('api/mini/playlist'); },
  giftMeta: function () { return request('api/mini/gift/meta'); },
  giftCreate: function (form, design) { return request('api/mini/gift/create', { method: 'POST', data: { form: form || {}, design: design || {} } }); },
  giftFinalize: function (orderId) { return request('api/mini/gift/finalize', { method: 'POST', data: { order_id: orderId } }); },
  giftMine: function () { return request('api/mini/gift/mine'); }
};
