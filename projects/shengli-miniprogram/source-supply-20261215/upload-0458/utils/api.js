/* 服务器接口层：内容清单走 utils/content.js（静态 JSON 下发）。
 * 进度仍存本地（utils/store.js，按景区隔离）；云端存档待备案域名与账号体系
 * 定版后再在此实现，页面层只调本模块，不受影响。 */
module.exports = {
  syncProgress: function () { return Promise.resolve({ ok: false, reason: 'local-only' }); },
  fetchProgress: function () { return Promise.resolve(null); }
};
