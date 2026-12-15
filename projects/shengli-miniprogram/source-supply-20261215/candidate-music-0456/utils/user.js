/* 身份接口位（拓展坞 8）：将来接「时光门统一身份」只实现本模块，页面不改。
 * 现在：游客标识——首次生成后存本地，getUserId() 恒定返回它。 */
var KEY = 'scenic_user_v1';
function load() {
  try { return wx.getStorageSync(KEY) || null; } catch (e) { return null; }
}
function save(u) { try { wx.setStorageSync(KEY, u); } catch (e) {} }
function ensureGuest() {
  var u = load();
  if (!u || !u.id) {
    u = { id: 'guest-' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8), guest: true };
    save(u);
  }
  return u;
}
module.exports = {
  init: function () { ensureGuest(); },
  /* 当前身份 id：游客为 'guest-...'；接统一身份后返回其用户 id，签名不变。 */
  getUserId: function () { return ensureGuest().id; },
  isLoggedIn: function () { return false; /* TODO(统一身份): 接入后按登录态返回 */ },
  login: function () { return Promise.resolve({ ok: false, reason: 'not-implemented' }); /* TODO(统一身份) */ },
  getProfile: function () { return null; /* TODO(统一身份) */ }
};
