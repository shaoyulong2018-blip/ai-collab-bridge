/* 定位中转（原生层，FRAMEWORK「定位通道」持续段）：
 * web-view 打开期间，把 utils/location.js 的持续坐标（GCJ-02，
 * startLocationUpdate＋onLocationChange 事件流、非定时取点）约每
 * 1 秒 POST 到景区子域名 /api/loc（v2 起节拍 0.9 秒，2026-12-08
 * 导航级升级），中转服务随即经 WebSocket 推给嵌入页刷新蓝点并
 * 做跟随（WS 断线时页面退回轮询同一接口兜底）。POST 同时带上
 * 罗盘方位 hdg（onCompassChange 采样，拿不到就不带），页面据此
 * 画朝向扇形。id 由 scenicweb.open 每次打开随机生成，只作
 * 「页面 ↔ 坐标」对号，不含任何身份信息。
 * 中转是增强项：未授权、request 域名未配、网络失败一律静默，
 * 不影响任何既有流程（到场判定链仍走 judge.js + disppos.js）。 */
var loc = require('./location.js');

var S = { id: '', url: '', timer: null, unsub: null, lastPost: 0, posting: false };

/* 罗盘方位采样：注册一次，POST 时带上最近一次 direction（0-360，
 * 地理北顺时针）。罗盘不可用/未授权一律静默，hdg 保持 null 不带。 */
var hdgVal = null, compassOn = false;
function startCompass() {
  if (compassOn) return;
  compassOn = true;
  try {
    wx.onCompassChange(function (res) {
      if (res && isFinite(res.direction)) hdgVal = res.direction;
    });
    if (wx.startCompass) wx.startCompass({});
  } catch (e) {}
}

function post(fix) {
  if (!S.id || !S.url || S.posting) return;
  /* 智能定位引擎在场时（location.setContext 已注入）：只发引擎确认位置，
   * 原始 GPS 不直达页面——跳点/漂移在原生侧先被拦下；引擎尚无确认位置
   * 时本帧不发（页面保留上一点/家点，不拿未验证坐标续命）。 */
  var eng = null;
  try { eng = loc.getEngine(); } catch (e) {}
  if (eng) {
    try { eng.tick(Date.now()); } catch (e) {}
    var cs = null;
    try { cs = eng.confirmedSample(); } catch (e) {}
    if (!cs) return;
    fix = { lat: cs.lat, lng: cs.lng, accuracy: cs.accuracy };
  }
  if (!fix) return;
  S.posting = true;
  S.lastPost = Date.now();
  var data = { id: S.id, lat: fix.lat, lng: fix.lng, acc: fix.accuracy };
  if (hdgVal !== null) data.hdg = hdgVal;
  try {
    wx.request({
      url: S.url,
      method: 'POST',
      data: data,
      timeout: 5000,
      complete: function () { S.posting = false; }
    });
  } catch (e) { S.posting = false; }
}

/* 兜底节拍：静止时 onLocationChange 稀疏，靠最近坐标续命，
 * 让服务端那条记录不过期（位置没变，坐标自然还是它） */
function tick() {
  var fix = loc.getLatest(120000);
  if (fix && Date.now() - S.lastPost >= 3000) post(fix);
}

/* 开始中转：id=本次打开的对号；entryUrl=景区入口根地址 */
function start(id, entryUrl) {
  stop();
  if (!id || !entryUrl) return;
  S.id = id;
  S.url = entryUrl.replace(/\/?$/, '/') + 'api/loc';
  loc.start();
  startCompass();
  S.unsub = loc.onUpdate(function (fix) {
    if (fix && Date.now() - S.lastPost >= 900) post(fix);
  });
  S.timer = setInterval(tick, 4000);
  tick();
}

function stop() {
  if (S.timer) { clearInterval(S.timer); S.timer = null; }
  if (S.unsub) { try { S.unsub(); } catch (e) {} S.unsub = null; }
  S.id = ''; S.url = ''; S.lastPost = 0;
}

module.exports = { start: start, stop: stop };
