/* 埋点（拓展坞 9）：统一 track(event, data) 入口。
* 关键节点已埋：site_open（打开景区）/ checkin（到站打卡）/ story_done（听完故事）/
* quiz_done（答完题）/ all_stamps（集齐章）/ search（景区搜索，2026-12-05 新增）。
* 上报走内容服务 POST api/track（与 TEAM_BASE 同域、
* 同一后端 scenic-content:8111）：服务端把全部事件落 data/events.jsonl；
* search 事件另落 data/search-events.jsonl 并刷新未收录搜索榜
* data/search-missed.json（游客搜了没找到的词按次数排行＝名录补录队列）。
* 静默失败：统计挂了不许影响任何业务流程，请求失败不重试、不提示。 */
var cfg = require('../config.js');
var user = require('./user.js');

/* 本次 app 运行的会话 id：服务端按 (uid, sid, seq) 识别「一轮输入」，
* 一轮只认最高 rev 的一条——输入防抖快照会被最终文本校正覆盖，
* 半截碎片不会单独上榜（见 guide-pages/home 的搜索记录口径）。 */
var SID = 's-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);

function track(event, data) {
try {
var base = String(cfg.CONTENT_BASE || '').replace(/\/?$/, '/');
wx.request({
url: base + 'api/track',
method: 'POST',
data: { event: event, data: data || {}, uid: user.getUserId(), sid: SID, ts: Date.now()},
success: function () {},
fail: function () {}
});
} catch (e) { /* 统计失败静默 */}
}
module.exports = { track: track, sid: SID};
