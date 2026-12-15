/* 景区入口页（导览变体 guide 的启动页）：源码在 guide-pages/home/，组包时
* 覆盖到产物 pages/home —— 与花歌门面版首页同路径、不同内容（见 VARIANTS.md）。
* 入口规则（2026-11-26 Bruce 亲定，推翻 2026-11-25 的「隐藏清单」口径）：
* 双入口并行——
* 1) 启动带景区参数（scene / site / siteId）且是合法景区 → 直达该景区
* 地图，不被定位覆盖（直达码体验，保持不变）；
* 2) 无参数 → 启动即取定位：落在某景区围栏（sites.json 的 geofence，
* haversine 距离 <= radiusM）内 → 自动进该景区（多围栏命中取中心
* 最近的一个），等同点卡片进去的效果；
* 3) 不在任何围栏内 / 定位失败 → 停在本页：搜索框＋全部景区清单，
* 人不在附近也能按名字搜、点开先进导览页参观（地图/介绍/故事
* 都能看）。清单有定位时按距景区围栏中心的距离升序并显示距离，
* 没定位时按清单原序。打卡/盖印不在本页放开——仍走地图页
* judge 原链 GPS 到场判定，远程打开站点页时打卡按钮是禁用态
* 「还没到本站（距离 …）」，本页一行判定都不碰；
* 4) 定位被拒（auth deny）→ 清单照常可搜可进，顶部多一条提示＋
* 「去开启定位」（openSetting）＋「重新定位」；
* 5) 清单拉不到且无缓存 → 离线提示＋重试（无数据可搜，不拼假清单）。
* 6) 名录层导入后首页口径（2026-12-05 Bruce 亲令，随 0.4.12 生效）：
* 无搜索词＋有定位 → 全部条目按距离只列最近 10 家；无定位 → 只列
* 141 深度景区并给开定位提示；搜索仍走全量目录。 */
var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var store = require('../../utils/store.js');
var geo = require('../../utils/geo.js');
var i18n = require('../../i18n/lang.js');
var track = require('../../utils/track.js').track;
var avatarprofile = require('../../utils/avatarprofile.js');
var privacy = require('../../utils/privacy.js');

/* 景区搜索（独立函数，页面只管调用、不感知数据源）：
* 现在对已加载的 sites.json 在本地按景区名（中/英）＋城市做子串匹配。
* 景区量大到本地清单装不下时，把本函数换成服务端全量
* 搜索接口：入参仍是 (rawSites, query)、出参仍是命中的 raw site 数组，
* 页面层与 WXML 一律不用改。（与 pages/all 的 searchSites 同口径） */
function searchSites(rawSites, query) {
var q = String(query || '').trim().toLowerCase();
var list = rawSites || [];
if (!q) return list.slice();
return list.filter(function (x) {
/* 2026-12-05 备（随 0.4.12 生效）：名录层条目带 aliases/province，
   一并进匹配串——「紫禁城」这类非子串别名与按省搜都能命中。 */
var hay = [x.name_zh, x.name_en, x.city, x.province].concat(x.aliases || []).join(' ').toLowerCase();
return hay.indexOf(q) >= 0;
});
}

/* 距离文案：<1km 米、<10km 一位小数、再远取整（如 12 km） */
function fmtKm(m) {
if (m === null || m === undefined ||!isFinite(m)) return '';
if (m < 1000) return Math.round(m) + ' m';
var km = m / 1000;
return (km < 10? km.toFixed(1): String(Math.round(km))) + ' km';
}

Page({
data: {
lang: 'zh', t: {}, mode: 'loading', authDenied: false,
query: '', shown: [], noMatch: false, hasLoc: false, noLoc: false,
listMode: 'featured',
/* 小人形象（0.4.23，全部自愿）：头像/称呼/性别/生日 + 隐私弹窗状态 */
prof: { avatar: '', gender: '', birthday: '', callname: '', age: '' },
/* profPrivacyNeed 默认 true（0.4.34 定因补丁）：privacy.check 回来前先渲染
 * 隐私按钮，杜绝「检查未回、chooseAvatar 按钮先上、人点了被微信隐私门
 * 静默拦下」的竞态；check 确认无需授权后自动换回头像按钮。 */
profPrivacyNeed: true, profShowPrivacy: false, profUploading: false
},
onLoad: function (options) {
this._paramId = content.parseSiteQuery(options || {});
this._stayList = !!(options && options.from === 'map');
this._entered = false;
this._searchSeq = 0;
this._searchRev = 0;
this._seqLongest = '';
this._seqFinal = true;
this._searchTimer = null;
this._rawSites = null;
this._me = null;
this.refreshLang();
try { wx.setNavigationBarTitle({ title: this.tt('pickTitle')});} catch (e) {}
this.start();
},
onShow: function () { this.refreshLang();},
onHide: function () { this._searchFlush('unload');},
onUnload: function () { this._dead = true; this._searchFlush('unload');},
tt: function (k, vars) { return i18n.t(this.data.lang, k, vars);},
refreshLang: function () {
var app = getApp();
var lg = app && app.getLang? app.getLang(): store.getLang();
var tt = {};
Object.keys(i18n.STR[lg]).forEach(function (k) { tt[k] = i18n.t(lg, k);});
this.setData({ lang: lg, t: tt});
if (this._rawSites && this.data.mode === 'list') this.renderList();
},
toggleLang: function () {
var app = getApp();
app.setLang(this.data.lang === 'zh'? 'en': 'zh');
this.refreshLang();
},
/* 入口判定主流程：清单 → 带参直达 / 定位自动进 / 围栏外清单 / 离线 */
start: function () {
var self = this;
this.setData({ mode: 'loading', authDenied: false});
avatarprofile.hydrate(function () { self.refreshProfile(); });
content.loadSites().then(function (list) {
if (self._dead) return;
self._rawSites = list || [];
if (self._stayList) { self.showList(false); return; }
if (self._paramId) {
var known = self._rawSites.some(function (x) { return x.id === self._paramId;});
/* 清单在手且参数不是已知景区 → 不乱进，落到定位/清单流程；
清单拉不到（空表）时信任自家码面参数直达——地图页自有
空状态兜底，不会拼出别的景区的数据。 */
if (known ||!self._rawSites.length) { self.enter(self._paramId, false); return;}
self.autoByLocation();
return;
}
if (!self._rawSites.length) { self.showOffline(); return;}
self.autoByLocation();
}).catch(function () {
if (self._dead) return;
if (self._paramId) { self.enter(self._paramId, false); return;}
self.showOffline();
});
},
/* 无参数第二优先：定位落围栏自动进（多命中取中心最近）；
命中判定口径：用户坐标与 geofence 中心的 haversine 距离 <= radiusM。
没命中也不再是死胡同——记下坐标，落到可搜索的清单（按距离排）。 */
autoByLocation: function () {
var self = this;
wx.getLocation({
type: 'gcj02', isHighAccuracy: true,
success: function (res) {
if (self._dead) return;
var me = { lat: res.latitude, lng: res.longitude};
self._me = me;
var best = null, bestDist = Infinity;
(self._rawSites || []).forEach(function (x) {
var f = x.geofence;
if (!f || typeof f.lat!== 'number' || typeof f.lng!== 'number' || typeof f.radiusM!== 'number') return;
var d = geo.distMeters(me, f);
if (d <= f.radiusM && d < bestDist) { best = x; bestDist = d;}
});
if (best) self.enter(best.id, true);
else self.showList(false);
},
fail: function (err) {
if (self._dead) return;
var msg = (err && err.errMsg) || '';
self.showList(/auth|deny|permission/i.test(msg));
}
});
},
/* 围栏外 / 定位失败：搜索＋清单就是第二入口（2026-11-26 新规）。
被拒授权时 authDenied=true，WXML 顶部多给开启定位的入口。 */
showList: function (authDenied) {
this.setData({ mode: 'list', authDenied:!!authDenied, hasLoc:!!this._me, noLoc: !this._me});
this.renderList();
this.refreshProfile();
},
showOffline: function () {
this.setData({ mode: 'offline', authDenied: false});
},
/* 清单渲染（2026-12-05 备，随 0.4.12 生效；Bruce 09:54 亲令「首页只
   显示附近 10 家」）：
   - 有搜索词：全量目录过滤（searchSites），有定位按距离升序，行为不变；
   - 无搜索词＋有定位：全部条目（141 深度站＋名录）按距围栏中心距离
     升序，只渲染最近 10 家；名录条目行内带「待添加」标；
   - 无搜索词＋无定位（被拒/失败）：兜底只列深度景区 141 条（清单原序），
     名录走搜索与「全部景区」页——首页任何情况下都不渲染数千行。 */
renderList: function () {
var lang = this.data.lang;
var me = this._me;
var hasQuery = String(this.data.query || '').trim().length > 0;
var matched = searchSites(this._rawSites, this.data.query);
var listMode = 'search';
if (!hasQuery && me) {
matched = matched.filter(function (x) {
var f = x.geofence;
return f && typeof f.lat === 'number' && typeof f.lng === 'number';
});
listMode = 'nearby';
} else if (!hasQuery) {
matched = matched.filter(function (x) { return !x.directory; });
listMode = 'featured';
}
var rows = matched.map(function (x, idx) {
var d = null;
var f = x.geofence;
if (me && f && typeof f.lat === 'number' && typeof f.lng === 'number') d = geo.distMeters(me, f);
return {
id: x.id,
name: lang === 'en'? (x.name_en || x.name_zh || x.id): (x.name_zh || x.name_en || x.id),
city: x.city || '',
pending: !!x.directory,
dist: d, distText: fmtKm(d), _idx: idx
};
});
if (me) rows.sort(function (a, b) {
var da = (a.dist === null? Infinity: a.dist), db = (b.dist === null? Infinity: b.dist);
return (da - db) || (a._idx - b._idx);
});
if (listMode === 'nearby') rows = rows.slice(0, 10);
rows.forEach(function (r) { delete r._idx;});
this._shownIds = rows.map(function (r) { return r.id;});
this.setData({
shown: rows, listMode: listMode,
noMatch: hasQuery && rows.length === 0
});
},
/* 搜索需求记录（2026-12-05 Bruce 亲点）：游客搜了什么、找没找到都要
留痕——没找到的词进服务端的未收录搜索榜，就是名录补录队列。记录时机
不只挂在「搜索」按钮上：输入停顿（防抖 1 秒）先记一条快照；失焦 /
点搜索 / 清空 / 离开页面时以本轮最长文本再记一条最终校正。同一轮
输入 = 同 seq、rev 递增，服务端只认最高 rev，半截碎片不单独上榜。
清单没加载成功时命中数无从判断，不记。 */
_searchBeginRound: function (text) {
this._searchSeq += 1;
this._searchRev = 0;
this._seqLongest = text;
this._seqFinal = false;
},
_searchReport: function (via, isFinal) {
var q = this._seqLongest || '';
if (!q) return;
if (!this._rawSites || !this._rawSites.length) return;
this._searchRev += 1;
if (isFinal) this._seqFinal = true;
track('search', {
q: q, hits: searchSites(this._rawSites, q).length,
page: 'home', via: via, seq: this._searchSeq, rev: this._searchRev,
final: !!isFinal
});
},
_searchFlush: function (via) {
if (this._searchTimer) { clearTimeout(this._searchTimer); this._searchTimer = null;}
if (!this._seqFinal && this._seqLongest) this._searchReport(via, true);
},
/* 输入即过滤，全程页内、不跳转（全站按钮不跳转规矩） */
onSearchInput: function (e) {
var v = (e && e.detail && e.detail.value) || '';
this.setData({ query: v});
this.renderList();
var t = String(v || '').trim();
if (!t) { this._searchFlush('clear'); return;}
if (this._seqFinal || !this._seqLongest) this._searchBeginRound(t);
if (t.length > this._seqLongest.length) this._seqLongest = t;
var self = this;
if (this._searchTimer) clearTimeout(this._searchTimer);
this._searchTimer = setTimeout(function () {
self._searchTimer = null;
self._searchReport('input', false);
}, 1000);
},
onSearchClear: function () {
this._searchFlush('clear');
this.setData({ query: ''});
this.renderList();
},
onSearchBlur: function () { this._searchFlush('blur');},
/* 点「搜索」按钮或键盘确认：只剩 1 个匹配 → 直接进那个景区；
多个匹配时列表已经过滤好，留在页内让用户点行 */
onSearchConfirm: function () {
this._searchFlush('confirm');
if (this._shownIds && this._shownIds.length === 1) this.enter(this._shownIds[0], false);
},
onRetry: function () { this.start();},
onOpenSetting: function () {
var self = this;
wx.openSetting({
success: function (res) {
if (res && res.authSetting && res.authSetting['scope.userLocation']) self.start();
}
});
},
/* 进景区走现行同一通道（setSite＋switchTab 到地图页），与带参直达、
定位自动进完全一致；远程进入只是参观，打卡仍由地图页 judge 判。 */
enter: function (id, auto) {
if (this._entered) return;
this._entered = true;
content.setSite(id);
if (auto) {
var name = id;
(this._rawSites || []).forEach(function (x) {
if (x.id === id) name = this.data.lang === 'en'? (x.name_en || x.name_zh || id): (x.name_zh || x.name_en || id);
}, this);
var app = getApp();
if (app && app.globalData) app.globalData.autoSiteNotice = { siteId: id, name: name};
}
wx.switchTab({ url: '/pages/map/map'});
},
openCard: function (e) { this.enter(e.currentTarget.dataset.id, false);},
/* 转发好友/分享朋友圈（0.4.11 补齐）：标题、落点、分享图统一走 utils/share.js */
onShareAppMessage: function () {
  return { title: share.title(), path: share.pathFor('/pages/map/map'), imageUrl: share.image() };
},
onShareTimeline: function () {
  return { title: share.title(), query: share.query(), imageUrl: share.image() };
},
/* ---------- 小人形象（0.4.23）：全部自愿、可跳过，不填不拦任何功能 ---------- */
refreshProfile: function () {
var p = avatarprofile.get();
p.age = avatarprofile.ageGroup(p.birthday);
/* 小人实时预览（0.4.34）：与 prof 同步重算，改头像/性别/生日立刻换图 */
this.setData({ prof: p, charPrev: avatarprofile.charPreview(p) });
var self = this;
privacy.check(function (need) { self.setData({ profPrivacyNeed: need }); });
},
onPrivacyNeed: function () { this.setData({ profShowPrivacy: true }); },
onPrivacyOpen: function () { this.setData({ profShowPrivacy: true }); },
onPrivacyAgree: function () {
this.setData({ profShowPrivacy: false, profPrivacyNeed: false });
privacy.agree();
},
onPrivacyLater: function () {
this.setData({ profShowPrivacy: false });
privacy.disagree();
},
onAvatarTap: function () {
/* 点按心跳＋看门狗（0.4.34 头像卡死定因补丁）：bindtap 先于
 * bindchooseavatar 触发，先落一条 tap:avatarbtn 回执；8 秒内
 * chooseavatar 没回来，再落一条 watchdog 回执——下次真机再犯，服务端
 * 能立刻区分「按钮没点到」与「选图器没回调」。看门狗只落诊断、不弹
 * 提示，不打扰正在选图的人。 */
avatarprofile.diag('tap:avatarbtn');
if (this._avatarWatchdog) clearTimeout(this._avatarWatchdog);
this._avatarWatchdog = setTimeout(function () {
avatarprofile.diag('watchdog:no-chooseavatar-callback');
}, 8000);
},
onChooseAvatar: function (e) {
var self = this;
if (this._avatarWatchdog) { clearTimeout(this._avatarWatchdog); this._avatarWatchdog = null; }
var url = e && e.detail && e.detail.avatarUrl;
/* 诊断心跳（0.4.32）：点按一进来先落一条服务端回执，下次再出问题能立刻
 * 区分「点到了但选图器没回文件」还是「上传回调失败」；没拿到文件不再
 * 静默 return，弹提示让游客重选。0.4.34 修正：原版此页 self 在赋值前
 * 就被 no-url 分支引用（me 页用的是 this.tt、此页抄漏），选图器一旦
 * 回空必抛 TypeError、提示弹不出来——已把 var self 提到函数头。 */
avatarprofile.diag('tap:chooseavatar ' + (url ? 'has-url' : 'no-url'));
if (!url) { wx.showToast({ title: self.tt('profNoAvatar'), icon: 'none', duration: 2500 }); return; }
this.setData({ profUploading: true });
var p = avatarprofile.get();
avatarprofile.uploadAvatar(url, { gender: p.gender, birthday: p.birthday, callname: p.callname }, function (err) {
self.setData({ profUploading: false });
if (err) { wx.showToast({ title: self.tt('profUploadFail') + (err.shortMsg ? '：' + err.shortMsg : ''), icon: 'none', duration: 3500 }); return; }
self.refreshProfile();
wx.showToast({ title: self.tt('profSaved'), icon: 'success' });
});
},
onCallname: function (e) {
var v = ((e && e.detail && e.detail.value) || '').trim();
var self = this;
avatarprofile.saveFields({ callname: v }, function () { self.refreshProfile(); });
},
onGender: function (e) {
var g = (e.currentTarget.dataset && e.currentTarget.dataset.g) || '';
var self = this;
avatarprofile.saveFields({ gender: g }, function () { self.refreshProfile(); });
},
onBirthday: function (e) {
var v = (e && e.detail && e.detail.value) || '';
var self = this;
avatarprofile.saveFields({ birthday: v }, function () { self.refreshProfile(); });
},
onBirthdayClear: function () {
var self = this;
avatarprofile.saveFields({ birthday: '' }, function () { self.refreshProfile(); });
}
});
