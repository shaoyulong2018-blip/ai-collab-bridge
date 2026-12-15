/* 框架定位通道（原生层，框架五件事之「定位」）：
 * wx.startLocationUpdate + wx.onLocationChange 持续定位，坐标为 GCJ-02
 * （微信 onLocationChange 默认返回 gcj02，正合国内地图与嵌入页底图口径）。
 * 单例、start 幂等；未授权/启动失败时通道静默闲置，不影响任何既有流程
 * （到场判定链仍走 utils/judge.js + disppos.js，与本通道分层、互不干扰）。
 * 用法：utils/scenicweb.js 打开嵌入页时经本通道取首次坐标带参；
 * 持续更新喂给嵌入页的接法见工程根目录 FRAMEWORK.md「定位通道」一节。 */
var smartloc = require('./smartloc.js');
var smartloccfg = require('./smartloccfg.js');

var latest = null;
var started = false;
var subs = [];
/* 智能定位引擎（框架通道内置一份）：setContext 注入景区围栏/路网后，
 * 每个原始采样先过引擎，locrelay 改发引擎确认位置（见 locrelay.js）。
 * 未注入上下文时引擎不建、通道行为与旧版完全一致。 */
var engine = null;
var engineCtxSig = '';

function setContext(ctx) {
  if (!ctx) { engine = null; engineCtxSig = ''; return; }
  /* 签名带上远程参数版本（0.4.44）：后台改了定位参数，下次注入上下文时
   * 引擎按新参数重建，不用发版 */
  var sig = JSON.stringify({ f: ctx.fence || null, r: ctx.roads ? (ctx.roads.lines || []).length : 0, v: smartloccfg.version() });
  if (engine && sig === engineCtxSig) return;
  engineCtxSig = sig;
  engine = smartloc.createEngine({ config: smartloccfg.getConfig(), fence: ctx.fence || null, roads: ctx.roads || null });
}

function getEngine() { return engine; }

function emit() {
  var snap = subs.slice();
  for (var i = 0; i < snap.length; i++) { try { snap[i](latest); } catch (e) {} }
}

function start() {
  if (started) return;
  started = true;
  try {
    wx.startLocationUpdate({
      fail: function () { started = false; if (engine) engine.setPermissionDenied(true); }
    });
  } catch (e) { started = false; }
  try {
    wx.onLocationChange(function (res) {
      latest = {
        lat: res.latitude,
        lng: res.longitude,
        accuracy: res.accuracy,
        speed: res.speed,
        ts: Date.now()
      };
      if (engine) { try { engine.feed({ lat: latest.lat, lng: latest.lng, acc: latest.accuracy, t: latest.ts }); } catch (e) {} }
      emit();
    });
  } catch (e) {}
}

function stop() {
  if (!started) return;
  started = false;
  try { wx.stopLocationUpdate({}); } catch (e) {}
}

/* 取最近一次坐标；maxAgeMs>0 时过旧视为无（返回 null） */
function getLatest(maxAgeMs) {
  if (!latest) return null;
  if (maxAgeMs && (Date.now() - latest.ts) > maxAgeMs) return null;
  return latest;
}

/* 订阅坐标更新，返回退订函数 */
function onUpdate(cb) {
  subs.push(cb);
  return function () {
    var i = subs.indexOf(cb);
    if (i >= 0) subs.splice(i, 1);
  };
}

module.exports = { start: start, stop: stop, getLatest: getLatest, onUpdate: onUpdate, setContext: setContext, getEngine: getEngine };
