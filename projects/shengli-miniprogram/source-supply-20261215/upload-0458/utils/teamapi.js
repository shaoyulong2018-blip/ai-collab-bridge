/* 结伴同行接口层（v0.3.2）：与网页版同一套队伍服务的适配文件。
*
* 队伍服务挂在内容服务下（config.TEAM_BASE，默认
* https://timedoor.cn/show/scenic-content/api/team/），全部 JSON。
* 身份 = 游客标识 uid（utils/user.js 的 getUserId()，免登录）+ 显示名 name。
* 端点（相对 TEAM_BASE，改服务落点只改这里的 EP 表与 config.TEAM_BASE）：
* - POST create {site, uid, name, teamName, open} → {ok, team}
* - POST join {site, code, uid, name} → {ok, team}
* 失败 err: not_found（无此队/已解散）| full（满员）| expired
* - POST leave {site, code, uid} → {ok}
* - POST open {site, code, uid, open} → {ok, team}（队长切换公开招募）
* - POST report {site, code, uid, name, checked:[站id], pos:{lat,lng}|null, sharePos}
* → {ok, team}（同步进度+位置，回全量状态）
* - GET state?site=&code=&uid= → {ok, team}
* - GET nearby?site=&lat=&lng=&uid= → {ok, teams:[teamSummary]}
* team = {code, name, open, creatorUid, createdAt, expiresAt,
* members:[{uid, name, checked:[站id]（或 checkedCount）, sharePos,
* pos:{lat,lng,ts}|null, lastSeen}]}
* teamSummary = {code, name, count, max, checkedSum, totalStations,
* nearStationId}（nearStationId 为队伍大致所在站，服务端按成员
* 最新位置/进度推断；可为空）
* 服务端规矩（规格已定，服务实现须照此）：≤6 人；队伍 24h 自动解散并清数据；
* 位置只存每人最新一点、不存轨迹；公开队才进 nearby 结果。
*
* 本地状态：scenic_team_v1 = { <siteId>: {code, myName, sharePos}}，
* 与进度键 scenic_progress_v2 分开存，互不影响。
* 服务未上线/不可达时所有请求 reject {err:'net'}，页面给「开通中」提示、不崩。 */
var cfg = require('../config.js');
var user = require('./user.js');
var geo = require('./geo.js');

var EP = { create: 'create', join: 'join', leave: 'leave', open: 'open', report: 'report', state: 'state', nearby: 'nearby'};
var KEY = 'scenic_team_v1';
var MAX_MEMBERS = 6;

/* ---------- 本地队伍状态 ---------- */
function loadAll() { try { return wx.getStorageSync(KEY) || {};} catch (e) { return {};}}
function myTeam(siteId) { return loadAll()[siteId] || null;}
function saveMyTeam(siteId, t) {
var all = loadAll(); all[siteId] = t;
try { wx.setStorageSync(KEY, all);} catch (e) {}
}
function clearMyTeam(siteId) {
var all = loadAll(); delete all[siteId];
try { wx.setStorageSync(KEY, all);} catch (e) {}
}

/* ---------- 纯逻辑助手（可单测） ---------- */
/* 小队码归一：去空格/连字符、转大写，只留字母数字，最长 10 位 */
function normalizeCode(s) {
return String(s || '').toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10);
}
/* 从扫码原文里提小队码：认?team=XXXX、team=XXXX 或正文中的 6 位码 */
function extractCode(text) {
var s = String(text || '');
var m = s.match(/[?&]team=([A-Za-z0-9]{4,10})/) || s.match(/team=([A-Za-z0-9]{4,10})/);
if (m) return normalizeCode(m[1]);
var bare = s.match(/\b([A-Za-z0-9]{6})\b/);
return bare? normalizeCode(bare[1]): '';
}
/* 我是否在景区附近（附近队伍的客户端闸）：距任一站点或中心 ≤ radiusM */
function isNearSite(lat, lng, stations, center, radiusM) {
if (typeof lat!== 'number' || typeof lng!== 'number') return false;
var me = { lat: lat, lng: lng};
if (center && geo.distMeters(me, center) <= radiusM) return true;
var list = stations || [];
for (var i = 0; i < list.length; i++) {
if (geo.distMeters(me, list[i]) <= radiusM) return true;
}
return false;
}
/* 成员已集章数：兼容 checked 数组 / checkedCount 两种服务端形态 */
function memberCheckedCount(m) {
if (!m) return 0;
if (Array.isArray(m.checked)) return m.checked.length;
if (typeof m.checkedCount === 'number') return m.checkedCount;
return 0;
}
/* 成员位置是否新鲜（sharePos 关或无位置 → 不显示小人） */
function memberPosFresh(m, now, freshMs) {
if (!m ||!m.pos || typeof m.pos.lat!== 'number' || typeof m.pos.lng!== 'number') return false;
if (m.sharePos === false) return false;
var ts = m.pos.ts || m.lastSeen || 0;
return ts > 0 && (now - ts) <= freshMs;
}

/* ---------- 请求层 ---------- */
function request(method, ep, data) {
return new Promise(function (resolve, reject) {
wx.request({
url: cfg.TEAM_BASE + EP[ep], method: method, data: data || {},
header: { 'Content-Type': 'application/json'}, timeout: 10000,
success: function (res) {
var body = (res && res.data) || {};
if (typeof body === 'string') { try { body = JSON.parse(body);} catch (e) { body = {};}}
if (res.statusCode === 200 && body && body.ok) return resolve(body);
reject({ err: (body && body.err) || ('http' + res.statusCode), body: body});
},
fail: function () { reject({ err: 'net'});}
});
});
}
function ident(siteId) { return { site: siteId, uid: user.getUserId()};}

function create(siteId, opts) {
var d = ident(siteId);
d.name = opts.name; d.teamName = opts.teamName || ''; d.open =!!opts.open;
return request('POST', 'create', d).then(function (b) { return b.team;});
}
function join(siteId, code, name) {
var d = ident(siteId);
d.code = normalizeCode(code); d.name = name;
return request('POST', 'join', d).then(function (b) { return b.team;});
}
function leave(siteId, code) {
var d = ident(siteId); d.code = code;
return request('POST', 'leave', d);
}
function setOpen(siteId, code, open) {
var d = ident(siteId); d.code = code; d.open =!!open;
return request('POST', 'open', d).then(function (b) { return b.team;});
}
function report(siteId, code, payload) {
var d = ident(siteId);
d.code = code; d.name = payload.name || '';
d.checked = payload.checked || [];
d.pos = payload.pos || null; d.sharePos = payload.sharePos!== false;
return request('POST', 'report', d).then(function (b) { return b.team;});
}
function state(siteId, code) {
var d = ident(siteId); d.code = code;
return request('GET', 'state', d).then(function (b) { return b.team;});
}
function nearby(siteId, lat, lng) {
var d = ident(siteId); d.lat = lat; d.lng = lng;
return request('GET', 'nearby', d).then(function (b) { return b.teams || [];});
}

/* 邀请卡二维码链接（全站标配）：按景区生成——清单 site.joinUrl 优先；
* 胜利街有网页版导览，用网页版链接（扫码网页进队、跨端同队）；其余景区
* 用内容服务 join.html 落地页（带 site+team 参数，页内显示短码与步骤）。 */
function joinUrlFor(siteId, siteMeta, code) {
if (siteMeta && siteMeta.joinUrl) return siteMeta.joinUrl + '?team=' + code;
if (siteId === 'shengli') return (cfg.TEAM_JOIN_URL || '') + '?team=' + code;
return (cfg.TEAM_JOIN_LANDING || '') + '?site=' + encodeURIComponent(siteId) + '&team=' + code;
}

/* 结伴入口开关：清单 site.features.team（服务端开关）为准，
* 清单没给该字段时回落 config.TEAM_DEFAULT_ON。 */
function enabled(siteMeta) {
if (siteMeta && siteMeta.features && typeof siteMeta.features.team === 'boolean') return siteMeta.features.team;
return cfg.TEAM_DEFAULT_ON!== false;
}

module.exports = {
MAX_MEMBERS: MAX_MEMBERS,
enabled: enabled,
myTeam: myTeam, saveMyTeam: saveMyTeam, clearMyTeam: clearMyTeam,
normalizeCode: normalizeCode, extractCode: extractCode, joinUrlFor: joinUrlFor,
isNearSite: isNearSite, memberCheckedCount: memberCheckedCount, memberPosFresh: memberPosFresh,
create: create, join: join, leave: leave, setOpen: setOpen,
report: report, state: state, nearby: nearby
};
