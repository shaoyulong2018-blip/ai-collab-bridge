/* 智能定位引擎参数注入层（0.4.44，Bruce 定：定位参数后台化）：
 * 引擎参数不再只写在包里——运营后台「定位引擎参数」一节保存的参数经
 * 只读端点下发，本模块负责拉取、校验、缓存与注入：
 *   生效顺序 ＝ 远程参数（后台保存的） ＞ 本地缓存 ＞ 包内默认
 *   （包内默认 = smartloc.DEFAULTS ∪ config.smartLoc ＝ 0.4.43 现行值）。
 * 拉不到/超时/字段缺失/值非法 → 静默回落包内默认，引擎行为不得异常。
 * 引擎创建点（location.js / tour.js / station.js）一律经 getConfig()
 * 取配置，不再直读 cfg.smartLoc；app 启动与每次回前台调 refresh()。
 * 参数版本变化时，各创建点按 version() 自行重建引擎（页面边界生效）。 */
var smartloc = require('./smartloc.js');
var cfg = require('../config.js');

var URL = 'https://shengli.timedoor.cn/ops/api/smartloc-params';
var STORE_KEY = 'smartlocRemoteV1';
var TIMEOUT_MS = 3000;
var THROTTLE_MS = 10000;

/* 参数全集与合法范围（与服务端 ops.py 的 SMARTLOC_SCHEMA 一字不差；
 * 越界值在注入前就被丢掉，宁可少一个远程值也不让坏值进引擎） */
var SCHEMA = [
  ['accGoodM', 3, 30], ['accOkM', 5, 50], ['accLowM', 10, 80], ['accRejectM', 20, 120],
  ['maxPlausibleSpeedMps', 2, 12], ['clusterChainSpeedMps', 2, 12],
  ['reconfirmNeed', 2, 6], ['reconfirmWindowMs', 4000, 30000], ['reconfirmClusterBaseM', 5, 60],
  ['stillRadiusM', 1, 15], ['stillEnterMs', 500, 10000], ['stillExitM', 3, 30],
  ['kalmanAccelNoise', 0.2, 3], ['accScaleOk', 1, 3], ['accScaleLow', 1.5, 8],
  ['accScaleCluster', 2, 12], ['clusterNoiseMinM', 5, 30], ['clusterNoiseMaxM', 20, 90],
  ['matchBaseM', 2, 30], ['matchAccFactor', 0, 1], ['matchMaxM', 5, 40],
  ['matchSwitchGainM', 0, 10], ['matchSwitchConfirm', 1, 5],
  ['fenceBufferM', 0, 60], ['fenceExitConfirm', 1, 8],
  ['weakAfterMs', 2000, 15000], ['lostAfterMs', 6000, 60000], ['unusableAfterMs', 10000, 120000],
  ['reckonStopAfterMs', 2000, 15000],
  ['displayMaxSpeedMps', 1, 6], ['displaySnapM', 0.1, 2],
  ['relocateFarM', 5, 60], ['recoverConfirmNeed', 1, 5]
];
var RANGE = {};
SCHEMA.forEach(function (row) { RANGE[row[0]] = [row[1], row[2]]; });

/* 包内默认：引擎 DEFAULTS 打底、config.smartLoc 覆盖（两处现行值一致） */
function builtinDefaults() {
  var out = {};
  var d = smartloc.DEFAULTS || {};
  Object.keys(d).forEach(function (k) { out[k] = d[k]; });
  var c = cfg.smartLoc || {};
  Object.keys(c).forEach(function (k) { out[k] = c[k]; });
  return out;
}

/* 校验一份远程参数：只留已知键、有限数字、范围内；再验跨字段大小关系，
 * 关系坏掉的那一组整组丢弃（回落默认），其余键照常生效 */
function sanitize(raw) {
  if (!raw || typeof raw !== 'object') return {};
  var out = {};
  Object.keys(raw).forEach(function (k) {
    var r = RANGE[k];
    if (!r) return;
    var v = raw[k];
    if (typeof v !== 'number' || !isFinite(v)) return;
    if (v < r[0] || v > r[1]) return;
    out[k] = v;
  });
  var merged = builtinDefaults();
  Object.keys(out).forEach(function (k) { merged[k] = out[k]; });
  function dropGroup(keys, bad) {
    if (!bad) return;
    keys.forEach(function (k) { delete out[k]; });
  }
  dropGroup(['accGoodM', 'accOkM', 'accLowM', 'accRejectM'],
    !(merged.accGoodM < merged.accOkM && merged.accOkM < merged.accLowM && merged.accLowM < merged.accRejectM));
  dropGroup(['weakAfterMs', 'lostAfterMs', 'unusableAfterMs'],
    !(merged.weakAfterMs < merged.lostAfterMs && merged.lostAfterMs < merged.unusableAfterMs));
  dropGroup(['clusterNoiseMinM', 'clusterNoiseMaxM'],
    !(merged.clusterNoiseMinM < merged.clusterNoiseMaxM));
  dropGroup(['matchBaseM', 'matchMaxM'], !(merged.matchBaseM <= merged.matchMaxM));
  return out;
}

var remote = null;        /* {version, params(原始), at} */
var remoteLoaded = false;
var refreshing = false;
var lastRefreshAt = 0;

function loadCache() {
  remoteLoaded = true;
  try {
    var v = wx.getStorageSync(STORE_KEY);
    if (v && typeof v === 'object' && v.params && typeof v.params === 'object') {
      remote = { version: (typeof v.version === 'number') ? v.version : 0, params: v.params, at: v.at || 0 };
    }
  } catch (e) {}
}
function ensureLoaded() { if (!remoteLoaded) loadCache(); }

function version() {
  ensureLoaded();
  return remote ? remote.version : 0;
}

/* 当前生效配置（给 createEngine 的 config）：默认 ← 远程（已校验） */
function getConfig() {
  ensureLoaded();
  var out = builtinDefaults();
  if (remote) {
    var clean = sanitize(remote.params);
    Object.keys(clean).forEach(function (k) { out[k] = clean[k]; });
  }
  return out;
}

/* 拉取远程参数：app 启动与每次回前台调用；节流＋防并发，失败静默 */
function refresh(done) {
  var now = Date.now();
  if (refreshing || now - lastRefreshAt < THROTTLE_MS) { if (done) done(false); return; }
  refreshing = true;
  lastRefreshAt = now;
  function finish(ok) { refreshing = false; if (done) done(ok); }
  try {
    wx.request({
      url: URL,
      method: 'GET',
      timeout: TIMEOUT_MS,
      success: function (res) {
        var j = res && res.data;
        if (res && res.statusCode === 200 && j && typeof j === 'object' && j.params && typeof j.params === 'object') {
          remote = {
            version: (typeof j.version === 'number') ? j.version : 0,
            params: j.params,
            at: Date.now()
          };
          remoteLoaded = true;
          try { wx.setStorageSync(STORE_KEY, remote); } catch (e) {}
          finish(true);
        } else finish(false);
      },
      fail: function () { finish(false); }
    });
  } catch (e) { finish(false); }
}

module.exports = {
  getConfig: getConfig,
  refresh: refresh,
  version: version,
  sanitize: sanitize,
  builtinDefaults: builtinDefaults,
  SCHEMA: SCHEMA,
  URL: URL,
  STORE_KEY: STORE_KEY
};
