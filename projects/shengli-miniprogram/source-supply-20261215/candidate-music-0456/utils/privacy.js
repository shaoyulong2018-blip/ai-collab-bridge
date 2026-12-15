/* 微信隐私授权流程（0.4.23 新增，纯增量模块）。
 * 背景：基础库 2.32.3+ 起，调用涉及隐私的接口（chooseAvatar 等）前须完成
 * 《小程序用户隐私保护指引》授权，否则接口被拦、提审也会被驳回。
 * 机制：wx.onNeedPrivacyAuthorization 注册全局回调——微信在需要授权时
 * 唤起当前页面的 onPrivacyNeed() 展示自定义隐私弹窗；弹窗内按钮必须用
 * open-type="agreePrivacyAuthorization"，用户点同意后微信回调 resolver
 * 兑现原接口调用。游客点「暂不」则 resolver 以 disagree 兑现，接口
 * 失败回落默认小人，不拦路、不影响任何其他功能。 */
var _resolver = null;

function init() {
  if (typeof wx === 'undefined' || !wx.onNeedPrivacyAuthorization) return;
  wx.onNeedPrivacyAuthorization(function (resolve) {
    _resolver = resolve;
    try {
      var pages = getCurrentPages();
      var cur = pages && pages[pages.length - 1];
      if (cur && typeof cur.onPrivacyNeed === 'function') cur.onPrivacyNeed();
    } catch (e) {}
  });
}

/* 查询当前是否需要隐私授权（needAuthorization=true 表示还没同意过） */
function check(cb) {
  if (!wx.getPrivacySetting) { cb(false); return; }
  wx.getPrivacySetting({
    success: function (res) { cb(!!(res && res.needAuthorization)); },
    fail: function () { cb(false); }
  });
}

/* 弹窗内「同意」按钮的 bindagreeprivacyauthorization 回调里调用 */
function agree() {
  if (_resolver) {
    var r = _resolver;
    _resolver = null;
    try { r({ buttonId: 'privacyAgreeBtn', event: 'agree' }); } catch (e) {}
  }
}

function disagree() {
  if (_resolver) {
    var r = _resolver;
    _resolver = null;
    try { r({ event: 'disagree' }); } catch (e) {}
  }
}

module.exports = { init: init, check: check, agree: agree, disagree: disagree };
