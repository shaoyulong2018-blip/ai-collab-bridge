/* ============================================================================
 * 音乐系统 · 小程序原生侧（通用模板 v1.0）
 * ----------------------------------------------------------------------------
 * 解决的问题（2026-12-14 胜利街导览实证）：旧 BGM 模块是「全壳常开」设计——
 * 只有小程序切后台才暂停，页面返回 / 切 tab / 进 web-view 页都不停，
 * 站级曲离站后还自动切回主题曲接着播，用户在导览之外的页面听着音乐
 * 却找不到开关（开关只在导览页），表现为「音乐退不出去、关不掉」。
 *
 * 本模块的口径（场景制）：
 *  - 音乐属于「场景」：页面 onShow 进场景、onHide/onUnload 离场景；
 *  - 离开场景 = 停掉该场景的音乐（stop，不自动接播别的曲子）；
 *  - 切到新场景 = 先停旧、再起新（同一时刻最多一条音乐在播，单例 ctx）；
 *  - 小程序切后台 suspend（暂停）、回前台仅当场景仍在场才 resume；
 *  - 用户开关全局生效、持久化；开关状态在任何页面都可读（state/onChange），
 *    宿主可把开关放到任意页面，不再绑死在某一页；
 *  - 人声（讲解/故事）走独立通道时用 duck() 压低音乐让路，口径不变；
 *  - 曲目全部由配置解析（configure 注入 resolver），模块内不写死任何 URL。
 *
 * 接入（3 步，详见 docs/INTEGRATION.md）：
 *  1) app.js onLaunch: music.configure({ resolveTrack, isAvailable })
 *  2) 页面 onShow: music.enterScene(sceneKey)；onHide/onUnload: music.leaveScene(sceneKey)
 *  3) 任意点击处 music.kick()（微信不许自动出声，首次交互才解锁）
 * ==========================================================================*/
'use strict';

var OFF_KEY = 'scenic_bgm_off_v1';   /* 与旧 bgm 模块同键：用户关过的选择不丢失 */

var resolver = null;        /* function(sceneKey) -> src|'' */
var availableFn = null;     /* function() -> bool：本项目有没有任何可播曲目 */
var baseVolume = 0.3;
var duckVolume = 0.08;

var ctx = null;             /* 全局唯一 InnerAudioContext */
var unlocked = false;       /* 已发生首次交互 */
var curScene = null;        /* 当前场景 key；null = 无场景（静默） */
var curSrc = '';
var ducked = false;
var duckVol = duckVolume;
var suspended = false;
var listeners = [];

function userOff() { try { return wx.getStorageSync(OFF_KEY) === 1; } catch (e) { return false; } }
function setUserOff(v) { try { wx.setStorageSync(OFF_KEY, v ? 1 : 0); } catch (e) {} }
function resolve(sceneKey) {
  if (!resolver || sceneKey == null) return '';
  try { return resolver(sceneKey) || ''; } catch (e) { return ''; }
}
function available() {
  if (availableFn) { try { return !!availableFn(); } catch (e) { return false; } }
  return !!resolve(curScene || 'site');
}
function isOn() { return unlocked && !userOff() && !!curScene && !!curSrc && !suspended; }
function state() { return { avail: available(), on: isOn(), scene: curScene }; }
function notify() { var s = state(); listeners.slice().forEach(function (f) { try { f(s); } catch (e) {} }); }
function onChange(fn) {
  listeners.push(fn);
  return function () { var i = listeners.indexOf(fn); if (i >= 0) listeners.splice(i, 1); };
}
function ensureCtx() {
  if (ctx) return ctx;
  ctx = wx.createInnerAudioContext();
  ctx.loop = true;
  ctx.volume = ducked ? duckVol : baseVolume;
  ctx.obeyMuteSwitch = false;   /* 用户明确要听时不被静音键闷掉（与旧口径一致） */
  ctx.onError(function () { /* 加载失败静默，不打扰游玩 */ });
  return ctx;
}
function stopPlayback() {
  if (!ctx) return;
  try { ctx.stop(); } catch (e) { try { ctx.pause(); } catch (e2) {} }
}
function apply() {
  var src = curScene == null ? '' : resolve(curScene);
  if (!src) {
    stopPlayback();
    if (curSrc) curSrc = '';
    notify();
    return;
  }
  var ac = ensureCtx();
  if (src !== curSrc) {
    stopPlayback();
    curSrc = src;
    ac.src = src;
  }
  ac.volume = ducked ? duckVol : baseVolume;
  if (unlocked && !userOff() && !suspended) ac.play();
  notify();
}

/* ---------------- 对外 API ---------------- */
function configure(opts) {
  opts = opts || {};
  if (typeof opts.resolveTrack === 'function') resolver = opts.resolveTrack;
  if (typeof opts.isAvailable === 'function') availableFn = opts.isAvailable;
  if (typeof opts.baseVolume === 'number') baseVolume = opts.baseVolume;
  if (typeof opts.duckVolume === 'number') { duckVolume = opts.duckVolume; duckVol = duckVolume; }
  notify();
}
/* 进场景：切到该场景的曲子（先停旧）。页面 onShow 调。 */
function enterScene(sceneKey) {
  if (curScene === sceneKey) { apply(); return; }
  curScene = sceneKey;
  suspended = false;
  apply();
}
/* 离场景：停掉该场景的音乐，不自动接播任何曲子。页面 onHide/onUnload 调。 */
function leaveScene(sceneKey) {
  if (sceneKey != null && curScene !== sceneKey) return;
  curScene = null;
  stopPlayback();
  curSrc = '';
  notify();
}
/* 全停：场景清空 + 停播（进时光门专页、退出导览等强切场景用）。 */
function stopAll() {
  curScene = null;
  stopPlayback();
  curSrc = '';
  notify();
}
/* 首次交互解锁：页面任意点击处调。 */
function kick() {
  if (unlocked) return;
  unlocked = true;
  apply();
  notify();
}
/* 用户开关：关了立即停、开了按当前场景续播；选择持久化。 */
function toggle() {
  unlocked = true;
  if (userOff()) { setUserOff(false); apply(); }
  else { setUserOff(true); stopPlayback(); }
  notify();
  return isOn();
}
/* 人声让路：on=压低到 duckVol，off=恢复 baseVolume。 */
function duck(on, vol) {
  ducked = !!on;
  if (typeof vol === 'number' && vol >= 0 && vol <= 1) duckVol = vol;
  if (ctx && curSrc) ctx.volume = ducked ? duckVol : baseVolume;
}
/* 小程序切后台/回前台（app.js 转发）。 */
function suspend() {
  if (!ctx || !curSrc) return;
  suspended = true;
  try { ctx.pause(); } catch (e) {}
  notify();
}
function resume() {
  if (!suspended) return;
  suspended = false;
  if (curScene != null) apply(); else notify();
}
/* 测试/诊断句柄 */
function _debug() {
  return { scene: curScene, src: curSrc, unlocked: unlocked, off: userOff(), suspended: suspended, hasCtx: !!ctx };
}

module.exports = {
  configure: configure,
  enterScene: enterScene, leaveScene: leaveScene, stopAll: stopAll,
  kick: kick, toggle: toggle, duck: duck,
  suspend: suspend, resume: resume,
  available: available, isOn: isOn, state: state, onChange: onChange,
  _debug: _debug
};
