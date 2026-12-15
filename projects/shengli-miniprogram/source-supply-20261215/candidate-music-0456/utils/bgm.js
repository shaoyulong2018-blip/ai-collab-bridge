/* 背景音乐：全壳唯一的 BGM 播放器（景区主题曲 site.bgm ＋ 站级曲 stations[].bgm）。
 * 规则（Bruce 2026-11-21 验收 v0.2.1 时定）：
 *  - 微信不许自动出声：用户首次点击（任意页面任意站点/按钮）后才开始播，循环播放；
 *  - 地图页右上角音乐开关：关了停、开了续播；用户关过的选择存本地，之后不再自启；
 *  - 进站（时光门/站点页）切该站曲，离开回景区主题曲；小程序切后台暂停、回前台续播；
 *  - 清单没填 bgm 的景区：available()=false，页面不显示开关，播放器全程沉默、不报错；
 *  - obeyMuteSwitch=false：用户明确要听时不被 iPhone 静音键闷掉（与讲故事配音同口径）。
 * 音量 0.3，与网页版场景音乐同口径，不盖过讲故事人声。 */
var content = require('./content.js');

var OFF_KEY = 'scenic_bgm_off_v1';
var ctx = null;
var ducked = false;    /* 讲故事/开场白播放中：BGM 压低让路（ducking），讲完恢复 */
var duckVol = 0.08;    /* 当前垫底音量：讲故事 0.08；开场白按定版传 0.15（config.OPENING_DUCK_VOL） */
var started = false;   /* 已发生首次交互（或点过开关） */
var stationId = null;  /* 当前站点上下文：null = 景区级（地图） */
var curSrc = '';
var lastSiteId = '';
var revertTimer = null;
var listeners = [];

function userOff() { try { return wx.getStorageSync(OFF_KEY) === 1; } catch (e) { return false; } }
function setUserOff(v) { try { wx.setStorageSync(OFF_KEY, v ? 1 : 0); } catch (e) {} }
function siteBgm() { var s = content.site(); return (s && s.bgm) || ''; }
function stationBgm(id) {
  if (!id) return '';
  var list = content.stations();
  for (var i = 0; i < list.length; i++) if (list[i].id === id) return list[i].bgm || '';
  return '';
}
function available() {
  if (siteBgm()) return true;
  var list = content.stations();
  for (var i = 0; i < list.length; i++) if (list[i].bgm) return true;
  return false;
}
function resolveSrc() { return stationBgm(stationId) || siteBgm(); }
function isOn() { return started && !userOff() && !!curSrc; }
function state() { return { avail: available(), on: isOn() }; }
function notify() { listeners.slice().forEach(function (f) { try { f(state()); } catch (e) {} }); }
function onChange(fn) {
  listeners.push(fn);
  return function () { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
}
function ensureCtx() {
  if (ctx) return ctx;
  ctx = wx.createInnerAudioContext();
  ctx.loop = true;
  ctx.volume = ducked ? duckVol : 0.3;
  ctx.obeyMuteSwitch = false;
  ctx.onError(function () { /* 音乐加载失败静默：不打扰游玩 */ });
  return ctx;
}
/* 开讲时压低（0.08）、讲完/暂停恢复（0.3）：导览类产品常规做法 */
function duck(on, vol) {
  ducked = !!on;
  if (typeof vol === 'number' && vol >= 0 && vol <= 1) duckVol = vol;
  if (ctx) ctx.volume = ducked ? duckVol : 0.3;
}
/* 按当前上下文对齐播放源；用户已交互且未关开关时才真正出声 */
function apply() {
  var src = resolveSrc();
  if (!src) {
    if (ctx) ctx.pause();
    if (curSrc) { curSrc = ''; notify(); }
    return;
  }
  var ac = ensureCtx();
  if (src !== curSrc) { curSrc = src; ac.src = src; }
  if (started && !userOff()) ac.play();
  notify();
}
/* 首次交互入口：页面任意点击时调 */
function kick() {
  if (started) return;
  started = true;
  apply();
  notify();
}
function toggle() {
  started = true;
  if (userOff()) { setUserOff(false); apply(); }
  else { setUserOff(true); if (ctx) ctx.pause(); }
  notify();
  return isOn();
}
function enterStation(id) {
  if (revertTimer) { clearTimeout(revertTimer); revertTimer = null; }
  if (stationId === id) return;
  stationId = id;
  apply();
}
/* 离站回主题曲稍延迟：时光门→站点页 redirect 时 enterStation 会先取消，避免来回切歌 */
function leaveStation() {
  if (revertTimer) clearTimeout(revertTimer);
  revertTimer = setTimeout(function () {
    revertTimer = null;
    if (stationId !== null) { stationId = null; apply(); }
  }, 400);
}
function suspend() { if (ctx) ctx.pause(); }
function resume() { if (started && !userOff()) apply(); }

/* 清单更新/切换景区：换了景区则清站点上下文，按新清单对齐播放源与开关可见性 */
content.onUpdate(function () {
  var sid = content.currentSiteId();
  if (lastSiteId && sid !== lastSiteId) stationId = null;
  lastSiteId = sid;
  apply();
  notify();
});

module.exports = {
  available: available, isOn: isOn, state: state, onChange: onChange,
  kick: kick, toggle: toggle, duck: duck,
  enterStation: enterStation, leaveStation: leaveStation,
  suspend: suspend, resume: resume
};
