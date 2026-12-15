/* 游客小人档案（0.4.23）：微信头像（chooseAvatar 授权）＋称呼（昵称填写
 * 能力）＋性别＋生日，全部自愿、可跳过、不填不影响任何功能。
 * - 本地缓存：storage key scenic_avatar_profile_v1 {avatar,gender,birthday,callname,profbar}
 *   （profbar＝导览页完善提示条的个性化开关，0.4.49 加，默认 1 开）
 * - 服务端存档：118 stats 服务 /api/avatar/*（按 utils/user.js 的游客 uid
 *   绑定，与结伴同行同一身份口径；openid 只在花卡后端存在，导览侧没有）
 * - 年龄段由生日按周岁换算：<=12 child / 13-17 teen / 18-29 young /
 *   30-49 middle / >=50 senior，与服务端 av_age_group 规则一致。
 * - 隐私授权流程见 utils/privacy.js；本模块只负责数据。 */
var user = require('./user.js');

var KEY = 'scenic_avatar_profile_v1';
var API = 'https://shengli.timedoor.cn/api/avatar';

function blank() { return { avatar: '', gender: '', birthday: '', callname: '', profbar: 1 }; }

function get() {
  var p = blank();
  try {
    var raw = wx.getStorageSync(KEY);
    if (raw && typeof raw === 'object') {
      p.avatar = raw.avatar || '';
      p.gender = (raw.gender === 'm' || raw.gender === 'f') ? raw.gender : '';
      p.birthday = raw.birthday || '';
      p.callname = raw.callname || '';
      /* 完善提示条个性化开关（0.4.49）：存量档案没有这个字段时默认 1
       * （开）——旧版「已完善即永久隐藏」的推导口径就此作废，老用户
       * 的条子按默认开自动救回，关不关由本人在「我的」里说了算。 */
      p.profbar = (raw.profbar === 0 || raw.profbar === false) ? 0 : 1;
    }
  } catch (e) {}
  return p;
}

function put(p) {
  try { wx.setStorageSync(KEY, p); } catch (e) {}
}

/* 周岁 → 年龄段；生日缺失/非法/未来日期返回 ''（网页侧回落默认款） */
function ageGroup(birthday) {
  var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(birthday || '');
  if (!m) return '';
  var y = +m[1], mo = +m[2], d = +m[3];
  var born = new Date(y, mo - 1, d);
  if (born.getFullYear() !== y || born.getMonth() !== mo - 1 || born.getDate() !== d) return '';
  var now = new Date();
  if (born.getTime() > now.getTime()) return '';
  var age = now.getFullYear() - y;
  if (now.getMonth() < mo - 1 || (now.getMonth() === mo - 1 && now.getDate() < d)) age -= 1;
  if (age < 0 || age > 120) return '';
  if (age <= 12) return 'child';
  if (age <= 17) return 'teen';
  if (age <= 29) return 'young';
  if (age <= 49) return 'middle';
  return 'senior';
}

/* 小人预览（0.4.34）：与网页导览同一套资产/口径——年龄段×性别 10 款
 * ＋默认款（任一缺失/非法即默认款），图在 OSS marker-chars/<key>.png；
 * 胸章规格沿用定版：直径＝图宽 30%、圆心 (49%, 46%)、红绳挂颈、金边。
 * 「我的」页与总界面资料区共用这一个实现，任一字段改动重算即换图。 */
var CHAR_BASE = 'https://static.timedoor.cn/marker-chars/';
var CHAR_AGES = { child: 1, teen: 1, young: 1, middle: 1, senior: 1 };
function charKey(p) {
  var age = ageGroup(p && p.birthday);
  var g = p && p.gender;
  if (CHAR_AGES[age] && (g === 'm' || g === 'f')) return age + '-' + g;
  /* [gg2-fix 2026-12-14] 只选了性别、没填生日时按 young 款出对应性别图，
   * 不再回落 default（default 与 young-m 同图，等于选女仍显示男小人）。 */
  if (g === 'm' || g === 'f') return 'young-' + g;
  return 'default';
}
/* 红绳锚点逐款标定（0.4.39 修正）：旧版全款共用一组锚点（绳尖 y=31%），
 * 多款的绳尖冲过领口扎进下巴（Bruce 真机亲点）。每款按形象图实测：
 * [左尖x, 左尖y, 右尖x, 右尖y, 汇合x, 汇合y]（viewBox 0 0 100 100 百分比，
 * 与图幅一一对应）——绳尖落在脖子两侧与衣领交界处、消失在领口后面，
 * 汇合点藏在胸章上沿内侧（章面盖住）。child-m/child-f 两款胸章定版位置
 * 正压在脖子根部，绳按此路由整段藏在章后（尖到颈侧、不上脸）。 */
var CHAR_ROPES = {
  'default':  [44, 34.8, 56, 34.8, 49, 41.6],
  'child-m':  [44.5, 44.5, 56.5, 44.5, 49, 41],
  'child-f':  [45.5, 41, 56, 41, 49, 40.5],
  'teen-m':   [45, 34.8, 56, 34.8, 49, 41.4],
  'teen-f':   [45.5, 34.5, 55.5, 34.5, 49, 40.6],
  'young-m':  [44, 34.8, 56, 34.8, 49, 41.6],
  'young-f':  [45.5, 32.3, 55.5, 32.3, 49, 40.9],
  'middle-m': [43.5, 34, 55.5, 34, 49, 40.3],
  'middle-f': [45, 32.8, 56, 32.8, 49, 41],
  'senior-m': [43, 34, 56.5, 34, 49, 40.4],
  'senior-f': [45, 38.3, 55.5, 38.3, 49, 41.3]
};
function ropeUri(key) {
  var r = CHAR_ROPES[key] || CHAR_ROPES['default'];
  var svg = "<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100' preserveAspectRatio='none'><path d='M" + r[0] + ' ' + r[1] + ' L' + r[4] + ' ' + r[5] + ' M' + r[2] + ' ' + r[3] + ' L' + r[4] + ' ' + r[5] + "' stroke='#b03a2e' stroke-width='1.4' fill='none'/></svg>";
  return 'data:image/svg+xml,' + encodeURIComponent(svg);
}
function charPreview(p) {
  var key = charKey(p || get());
  return { key: key, url: CHAR_BASE + key + '.png', badge: { cx: 49, cy: 46, d: 30 }, rope: ropeUri(key) };
}

/* 拼进导览 URL 的参数（未设置的键不带；称呼不进 URL） */
function params() {
  var p = get();
  var out = {};
  if (p.avatar) out.avatar = p.avatar;
  if (p.gender) out.gender = p.gender;
  var age = ageGroup(p.birthday);
  if (age) out.age = age;
  return out;
}

/* 字段存档（本地＋服务端静默同步；失败不打扰游客） */
function saveFields(patch, cb) {
  var p = get();
  ['gender', 'birthday', 'callname'].forEach(function (k) {
    if (patch && Object.prototype.hasOwnProperty.call(patch, k)) p[k] = patch[k] || '';
  });
  if (patch && Object.prototype.hasOwnProperty.call(patch, 'profbar')) p.profbar = patch.profbar ? 1 : 0;
  put(p);
  try {
    wx.request({
      url: API + '/profile', method: 'POST',
      data: { uid: user.getUserId(), gender: p.gender, birthday: p.birthday, callname: p.callname, profbar: p.profbar },
      success: function () {}, fail: function () {}
    });
  } catch (e) {}
  if (cb) cb(p);
}

/* ---------- 完善提示条显隐（0.4.49，Bruce 07:24 定版） ----------
 * 持久开关 profbar：档案字段（本地＋服务端同存），「我的」页个性化区
 * 是唯一持久关闭入口，默认开。
 * 会话级关闭：导览页条上的 ✕ 只关本次——标记只活在本模块内存里，
 * 小程序进程重启即失效、条子自动回来，不写任何持久存储。 */
var _barDismissed = false;
function dismissBar() { _barDismissed = true; }
function barDismissed() { return _barDismissed; }
function barOn() { return get().profbar !== 0; }
function setBarOn(on, cb) { saveFields({ profbar: on ? 1 : 0 }, cb); }

/* 冷启动回填：本地为空时从服务端拉一次档案（换机/清缓存也能找回）；
 * 本地已有内容时把本地字段推给服务端对齐。 */
function hydrate(cb) {
  var done = function () { if (cb) cb(get()); };
  var local = get();
  if (local.avatar || local.gender || local.birthday || local.callname) {
    saveFields({}, done);
    return;
  }
  try {
    wx.request({
      url: API + '/profile?uid=' + encodeURIComponent(user.getUserId()),
      success: function (res) {
        var pr = res && res.data && res.data.profile;
        if (pr && (pr.avatar || pr.gender || pr.birthday || pr.callname || pr.profbar === 0)) {
          put({ avatar: pr.avatar || '', gender: pr.gender || '', birthday: pr.birthday || '', callname: pr.callname || '', profbar: pr.profbar === 0 ? 0 : 1 });
        }
        done();
      },
      fail: done
    });
  } catch (e) { done(); }
}

/* 上传失败诊断（0.4.24）：把 errMsg 原文经 request 通道（已证真机可达）
 * 落到服务端 avatar-diag.jsonl，下次失败不用靠猜；同时给 toast 一个短尾巴。 */
function diag(msg) {
  try {
    wx.request({
      url: API + '/diag', method: 'POST',
      data: { uid: user.getUserId(), err: String(msg || '').slice(0, 480) },
      success: function () {}, fail: function () {}
    });
  } catch (e) {}
}

function shortErr(msg) {
  var s = String(msg || '').replace(/^uploadFile:fail\s*/i, '');
  return s.length > 22 ? s.slice(0, 22) + '…' : s;
}

function mkErr(msg) {
  var e = new Error(msg);
  e.shortMsg = shortErr(msg);
  diag(msg);
  return e;
}

/* chooseAvatar 拿到的临时文件 → 先压缩再 wx.uploadFile 到服务端中转接口
 * （服务端校验图片后转存 OSS shengli-static/avatars/，返回长期 URL）。
 * 0.4.24 修复：①原图直传可能撞 nginx 默认体积上限/慢链路超时，先
 * wx.compressImage 压到几百 KB 内；②success 也查 statusCode，非 200
 * 按失败处理并带回状态码与响应片段；③失败 errMsg 透出到 toast 尾巴
 * 并 diag 落盘服务端，不再只报一句笼统的「再试一次」。 */
function uploadAvatar(tempPath, extra, cb) {
  var form = { uid: user.getUserId() };
  if (extra) {
    if (extra.gender) form.gender = extra.gender;
    if (extra.birthday) form.birthday = extra.birthday;
    if (extra.callname) form.callname = extra.callname;
  }
  var doUpload = function (path) {
    wx.uploadFile({
      url: API + '/upload', filePath: path, name: 'file', formData: form, timeout: 90000,
      success: function (res) {
        if (res.statusCode !== 200) {
          if (cb) cb(mkErr('http ' + res.statusCode + ' ' + String(res.data || '').slice(0, 120)));
          return;
        }
        var d = null;
        try { d = JSON.parse(res.data || '{}'); } catch (e) {}
        if (d && d.ok && d.profile) {
          var p = { avatar: d.profile.avatar || '', gender: d.profile.gender || '', birthday: d.profile.birthday || '', callname: d.profile.callname || '', profbar: d.profile.profbar === 0 ? 0 : 1 };
          put(p);
          if (cb) cb(null, p);
        } else if (cb) cb(mkErr('server reject: ' + ((d && d.error) || 'bad body')));
      },
      fail: function (err) { if (cb) cb(mkErr((err && err.errMsg) || 'uploadFile fail')); }
    });
  };
  /* 压缩阶段 15 秒超时兜底（0.4.32 诊断补丁）：compressImage 个别机型上
   * 可能既不回 success 也不回 fail、整条链静默挂死（真机「点了没反应且
   * 服务端零回执」的盲区之一）；15 秒无回调就直接传原图，只触发一次。 */
  var fired = false;
  var fire = function (path) { if (fired) return; fired = true; doUpload(path); };
  var timer = setTimeout(function () { fire(tempPath); }, 15000);
  var fireT = function (path) { clearTimeout(timer); fire(path); };
  try {
    wx.compressImage({
      src: tempPath, quality: 60,
      success: function (r) { fireT((r && r.tempFilePath) || tempPath); },
      fail: function () { fireT(tempPath); }
    });
  } catch (e) { fireT(tempPath); }
}

module.exports = { get: get, params: params, ageGroup: ageGroup, saveFields: saveFields, hydrate: hydrate, uploadAvatar: uploadAvatar, diag: diag, charPreview: charPreview, charKey: charKey, dismissBar: dismissBar, barDismissed: barDismissed, barOn: barOn, setBarOn: setBarOn };
