/* 集章之旅模块页（0.4.26 收编）：原原生地图页的全部能力——导览图/实景地图、
 * 七站列表与搜索、集章进度、到站自动开时光门、结伴队伍条与队友小人、
 * 分层导览图与定位小人入口——整页搬到这里，一字不删；开局直进判定已移交
 * 门户主页（pages/map），本页只做集章之旅本身。 */
var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var store = require('../../utils/store.js');
var geo = require('../../utils/geo.js');
var judgeMod = require('../../utils/judge.js');
var smartloc = require('../../utils/smartloc.js');
var smartloccfg = require('../../utils/smartloccfg.js');
var roadnet = require('../../data/roadnet.js');
var cfg = require('../../config.js');
var bgm = require('../../utils/music.js'); /* 2026-12-14 音乐系统模板接入：bgm 场景制替代（API 同名兼容：enterScene/leaveScene/kick/toggle/duck/onChange/state） */
var i18n = require('../../i18n/lang.js');
var project = require('../../utils/project.js');
var meMod = require('../../utils/me.js');
var teamapi = require('../../utils/teamapi.js');
var scenicweb = require('../../utils/scenicweb.js');
var avatarprofile = require('../../utils/avatarprofile.js');
var user = require('../../utils/user.js');
var markersMod = require('../../utils/markers.js');
var FALLBACK = require('../../data/fallback.js');

/* 图外站方向标（QA-001）：清单 mapInset 为中文方位词（北/南/东/西及组合），
   映射到导览图边缘位置类与箭头字。 */
function insetPos(v) {
  var s = String(v || '');
  var n = s.indexOf('北') >= 0, so = s.indexOf('南') >= 0, e = s.indexOf('东') >= 0, w = s.indexOf('西') >= 0;
  if (n && e) return { cls: 'ne', arrow: '↗' };
  if (n && w) return { cls: 'nw', arrow: '↖' };
  if (so && e) return { cls: 'se', arrow: '↘' };
  if (so && w) return { cls: 'sw', arrow: '↙' };
  if (n) return { cls: 'n', arrow: '↑' };
  if (so) return { cls: 's', arrow: '↓' };
  if (e) return { cls: 'e', arrow: '→' };
  if (w) return { cls: 'w', arrow: '←' };
  return { cls: 'n', arrow: '↑' };
}

/* 到站判定口径与站点页同源（清单 site.checkin 优先、缺省回落 config） */
function judgeCfg() {
  var meta = content.site();
  var c = (meta && meta.checkin) || {};
  var d = cfg.judge;
  return {
    radiusM: c.radiusM || cfg.checkinRadiusM,
    accMax: c.accMax || d.accMax,
    winMs: c.winMs || d.winMs,
    maxSamples: c.maxSamples || d.maxSamples,
    minSamples: c.minSamples || d.minSamples,
    confirmNeed: c.confirmNeed || d.confirmNeed
  };
}

Page({
  data: { lang: 'zh', t: {}, viewMode: 'guide', pins: [], insetBadges: [], list: [], markers: [], mapMarkers: [], polyline: [], center: { lat: 30.30415, lng: 112.25385 }, guideMap: '/assets/guide-map.jpg', siteTitle: '', siteSub: '', got: 0, total: 0, myLat: null, myLng: null, bgmAvail: false, bgmOn: false, meShow: false, meX: 0, meY: 0, meEdge: false, meDeg: 0, mePulse: false, teamOn: false, teamBarText: '', scenicWebLabel: '', profLabel: '', mates: [], loadFailed: false, locErr: false, locHint: '', locDbgOn: false, locDbgText: '', q: '', searchNone: false, guideW: 0, guideH: 560, guideVpH: 560, guideImgErr: false, gx: 0, gy: 0, gscale: 1, autoNote: '', guideWebUrl: '', stationListOn: true, busyText: '', guideWebShow: false, guideWebReady: false, mpFilter: '', mpBtnsOn: false, askOpen: false, opShow: false, opText: '', opOn: false },
  onLoad: function () {
    var self = this;
    this._unsub = content.onUpdate(function () { self.refresh(); self.locate(); });
    this._unsubBgm = bgm.onChange(function (st) { self.setData({ bgmAvail: st.avail, bgmOn: st.on }); });
    this._me = meMod.createTracker({});
    /* 智能定位纠偏引擎（2026-12-10）：本页定位链的唯一裁决者——原始采样先
     * 过引擎（有效性/精度分级/跳点过滤/卡尔曼/静止锁定/地图匹配/地理围栏），
     * 显示位置、队伍共享、到场判定喂入资格全部由引擎给出；disppos 显示链退役。
     * 围栏与路网按当前景区注入（scenicweb 入口表＋data/roadnet.js），
     * 无配置的景区引擎照常工作（无围栏/无匹配，过滤与平滑不缺）。 */
    this.buildSle();
    this._mateTrackers = {};   /* 结伴：每个队友一个 tracker（防抖/贴边，与我的小人同口径） */
    try { this.makeJudge(); } catch (e) {}   /* 判定链建不起来也不许拖死首屏渲染（v0.3.5 加固） */
    this.refresh();
    /* 0.4.38：小人档案冷启动回填——tour 页此前从不调 hydrate，本地缓存
     * 为空但服务端已有档案时（档案在「我的」页/别处完善、或本机缓存被
     * 清），refreshScenicBar 只读本地 → 误判未完善、横幅一直显示
     * （Bruce 10:04 录屏：实景模式横幅还在）。与「我的」页同口径：
     * onLoad 回填一次，档案落本地后重算横幅；两模式共用同一 profLabel
     * 数据（流内横幅与导览图骨架复刻横幅同源），一处修两处生效。 */
    try { avatarprofile.hydrate(function () { self.refreshScenicBar(); }); } catch (e) {}
    this.ensureGuideWeb();
  },
  onUnload: function () { this.destroyOpening(); if (this._unsub) this._unsub(); if (this._unsubBgm) this._unsubBgm(); this.stopAutoLoc(); this.stopTeamSync(); this.stopBusy(); this.stopSleTick(); if (this.data.viewMode === 'guide') scenicweb.relayStop(); },
  /* 建引擎（0.4.44）：参数经 smartloccfg 注入（后台远程参数优先）；
   * 后台改参后版本变化，onShow 时在页面边界重建一次引擎即生效 */
  buildSle: function () {
    var sleEntry = scenicweb.entryFor(content.currentSiteId(), 'map');
    this._sle = smartloc.createEngine({
      config: smartloccfg.getConfig(),
      fence: (sleEntry && sleEntry.fence) || null,
      roads: roadnet[content.currentSiteId()] || null
    });
    this._sleCfgVer = smartloccfg.version();
  },
  onShow: function () { if (this._sle && this._sleCfgVer !== smartloccfg.version()) this.buildSle(); this.refresh(); this.showAutoNote(); this.locate(); bgm.enterScene('site'); this.startAutoLoc(); this.measureGuide(); this.startTeamSync(); this.startBusy(); this.startSleTick(); if (this.data.viewMode === 'guide') this.ensureGuideWeb(); },
  /* 引擎节拍（1 秒）：推进信号状态机（弱/中断/不可用按时长判定，只能靠
   * 节拍不能靠采样——没采样时恰恰最需要它）＋显示追赶＋状态文案刷新。 */
  startSleTick: function () {
    if (this._sleTimer) return;
    var self = this;
    this._sleTimer = setInterval(function () {
      if (!self._sle) return;
      self._sle.tick(Date.now());
      self.updateMe();
    }, 1000);
  },
  stopSleTick: function () {
    if (this._sleTimer) { clearInterval(this._sleTimer); this._sleTimer = null; }
  },
  /* 总界面定位自动进站的一次性提示（home 经 globalData 交接）：只在
     提示针对的正是当前景区时出行，出现即消费，避免反复弹。 */
  showAutoNote: function () {
    var app = getApp();
    var n = app && app.globalData ? app.globalData.autoSiteNotice : null;
    if (!n) return;
    app.globalData.autoSiteNotice = null;
    if (n.siteId !== content.currentSiteId()) return;
    this.setData({ autoNote: i18n.t(app.getLang(), 'autoSiteNote', { name: n.name }) });
  },
  closeAutoNote: function () { this.setData({ autoNote: '' }); },
  /* 回景区总界面换景区（v0.3.7）：顶栏固定入口，一键到达 */
  goHome: function () { wx.navigateTo({ url: '/pages/home/home' }); },
  onHide: function () { this.stopAutoLoc(); this.stopTeamSync(); this.stopBusy(); this.stopSleTick(); if (this._opCtx && this._opState === 'playing') { try { this._opCtx.pause(); } catch (e) {} } bgm.leaveScene('site'); if (this.data.viewMode === 'guide') { this.sendMpCmd('musicstop'); scenicweb.relayStop(); } },
  /* 导览图模式＝内嵌网页导览（0.4.34，Bruce 定版）：地图区换成 web-view
   * 嵌现行网页导览（scenicweb.buildUrl 与全屏打开拼同一条地址），地图
   * 以后只改网页、不再重传小程序。首次进导览图模式时建一条 URL（带
   * locid 并已启动定位中转）；切回实景/页面隐藏时停中转，切回来续上。 */
  ensureGuideWeb: function () {
    var meta = content.site();
    if (!meta || meta.directory) return;
    if (!scenicweb.entryFor(content.currentSiteId(), 'map')) return;
    if (this.data.guideWebUrl) { scenicweb.relayResume(this._guideLocid, this._guideBase); return; }
    var b = scenicweb.buildUrl(content.currentSiteId());
    if (!b) return;
    this._guideLocid = b.locid; this._guideBase = b.base;
    this._guideUrlBase = b.url;   /* 0.4.35：记住无版本参数的原始地址，切回导览图时在此基础上加 wv 序号强刷（见 enterGuideWeb） */
    /* 0.4.37：内嵌导览一律带 embed=mp——网页只剩地图本体，chrome 归原生层 */
    var u0 = b.url + (b.url.indexOf('?') >= 0 ? '&' : '?') + 'embed=mp';
    this.setData({ guideWebUrl: u0, guideWebShow: true });
  },
  makeJudge: function () {
    var jc = judgeCfg();
    this._judgeSig = JSON.stringify(jc);
    this.judge = judgeMod.createJudge(jc, geo.distMeters);
  },
  /* 到站自动讲故事（免点）：地图页在前台时持续定位喂判定链（精度过滤＋收敛＋
     连续命中 3 次，与站点页同一条链）；判到站且该站没打过卡、没看过 → 自动开
     时光门（auto=1），同一站只自动弹一次（触发即记 seen，看过的站不再弹）。 */
  startAutoLoc: function () {
    var self = this;
    if (this._locOn || this._locPending) return;
    this._locPending = true;
    /* 权限闸（v0.3.5）：定位订阅链在授权已被拒绝时，可能在框架订阅分发层
       抛错并堵死页面数据更新（v0.3.4 真机地图页空白实证）。先查授权：
       明确已拒绝 → 不启动订阅链，只靠 onShow 里 locate() 的单次定位兜底
       （fail 静默）；未决定/已授权才走订阅链。getSetting 失败按未决定处理。
       定位链任何异常都不许影响页面内容渲染。 */
    try {
      wx.getSetting({
        success: function (res) {
          if (!self._locPending) return; /* 期间页面已隐藏/卸载：放弃订阅 */
          self._locPending = false;
          var auth = res && res.authSetting ? res.authSetting['scope.userLocation'] : undefined;
          if (auth === false) { self.setData({ locErr: true }); if (self._sle) self._sle.setPermissionDenied(true); return; }   /* QA-013：被拒要在页面上明说 */
          if (self._sle) self._sle.setPermissionDenied(false);
          self._startLocSub();
        },
        fail: function () {
          if (!self._locPending) return;
          self._locPending = false;
          self._startLocSub();
        }
      });
    } catch (e) {
      self._locPending = false;
      self._startLocSub();
    }
  },
  _startLocSub: function () {
    var self = this;
    if (this._locOn) return;
    this._locOn = true;
    try {
      wx.startLocationUpdate({
        success: function () {
          wx.onLocationChange(self._onLoc = function (res) {
            if (JSON.stringify(judgeCfg()) !== self._judgeSig) self.makeJudge();
            var stations = content.stations();
            if (!stations.length) return;
            self._rawLat = res.latitude; self._rawLng = res.longitude; /* 实例字段，不进 data 防高频渲染 */
            /* 原始采样先过智能定位引擎：调试模拟（仅非正式版、调试面板触发）
             * 可在此把采样改道/掐断，验证引擎对漂移与中断的处置。 */
            var sample = { lat: res.latitude, lng: res.longitude, acc: res.accuracy, t: Date.now() };
            if (self._dbgMuteUntil && Date.now() < self._dbgMuteUntil) { self.updateMe(); return; }
            if (self._dbgDriftUntil && Date.now() < self._dbgDriftUntil) {
              sample = { lat: sample.lat - 0.00045, lng: sample.lng, acc: sample.acc, t: sample.t };   /* 模拟向南漂移约 50m */
            }
            var verdict = self._sle ? self._sle.feed(sample) : { judgeOk: true };
            /* 游戏保护：只有引擎验收过的采样才许喂到场判定链（未验证坐标
             * 不得触发打卡/自动开门）；判定链自身的收敛＋连续命中口径不变。 */
            if (verdict.judgeOk) self.judge.feed({ lat: res.latitude, lng: res.longitude, acc: res.accuracy, t: sample.t }, stations);
            self.updateMe();
            var p = store.getProgress();
            for (var i = 0; i < stations.length; i++) {
              var s = stations[i];
              if (self.judge.isArrived(s.id) && !p.checked[s.id] && !p.seen[s.id]) {
                store.markSeen(s.id);
                wx.navigateTo({ url: '/pages/gate/gate?id=' + s.id + '&auto=1' });
                break;
              }
            }
          });
        },
        fail: function () { self._locOn = false; }
      });
    } catch (e) { self._locOn = false; }
  },
  stopAutoLoc: function () {
    this._locPending = false;
    if (!this._locOn) return;
    this._locOn = false;
    try { if (this._onLoc) wx.offLocationChange(this._onLoc); } catch (e) {}
    try { wx.stopLocationUpdate({}); } catch (e) {}
  },
  /* 导览图小人：投影标定按当前景区站点数据运行时重算（换景区/清单更新自动适配，
     标定签名 = 锚点 id+坐标+图位，变了才重建并复位小人）。
     锚点集 = 站点 + 带真实坐标与图位的标记（2026-11-26 northfix）：标记多在景区
     边缘（如南北湖北大门/东大门），站点全在中南部时边缘无锚点、外推必偏（露露
     实测人站北大门、小人偏到半山腰）；带 lat/lng/mx/my 的标记一并 fit 后边缘
     锚点严格过点。project.fit 本身按字段过滤，此处只负责把标记并进来。 */
  buildProj: function (stations, markers) {
    var anchors = (stations || []).slice();
    (markers || []).forEach(function (mk) {
      if (mk && typeof mk.lat === 'number' && typeof mk.lng === 'number' &&
          typeof mk.mx === 'number' && typeof mk.my === 'number') anchors.push(mk);
    });
    var sig = anchors.map(function (s) { return s.id + ':' + s.lat + ',' + s.lng + ',' + s.mx + ',' + s.my; }).join('|');
    if (sig === this._projSig) return;
    this._projSig = sig;
    this._proj = project.fit(anchors);
    if (this._me) this._me.reset();
    if (this.data.meShow) this.setData({ meShow: false, meEdge: false });
    this._outsideShown = false;
  },
  measureGuide: function () {
    var self = this;
    wx.createSelectorQuery().in(this).select('.guidewrap').boundingClientRect(function (rect) {
      if (rect && rect.width > 0) {
        self._wrapW = rect.width;
        /* _guideSize 语义 = 整图显示尺寸（小人/队友投影钳制用），只能取 data
           的 guideW/guideH；rect.height 自 QA-014 起是视口高，拿它填会把
           小人活动范围误钳到视口里。 */
        if (!self._guideSize && self.data.guideW > 0) self._guideSize = { w: self.data.guideW, h: self.data.guideH };
        if (!self.data.guideW) self.setData({ guideW: rect.width });
        /* QA-015 竞态补漏：图片 bindload 先于宽度量测到达时，onGuideLoad
           只存了原图尺寸（_guideNat）就返回，视口高永远停在初始 560px
           （约整屏高）——竖长图站点页照样拉不动。宽度一到手就在这里
           补算整图高与视口高，与 onGuideLoad 同一公式。 */
        if (self._guideNat && self._guideNat.width > 0) {
          var w2 = rect.width;
          var h2 = Math.round(w2 * self._guideNat.height / self._guideNat.width);
          var vp2 = self.vpFor(h2);
          self._guideSize = { w: w2, h: h2 };
          if (h2 !== self.data.guideH || w2 !== self.data.guideW || vp2 !== self.data.guideVpH) self.setData({ guideW: w2, guideH: h2, guideVpH: vp2 });
        }
      }
    }).exec();
  },
  /* 导览图视口高（QA-014）：area 不再等于整图高。旧法下竖长图（新市
     1120×2240、高宽比 2.0）整图高约两倍屏宽，area 占满整屏且与
     movable-view 等大：1 倍时平移量恒为 0（图拖不动），手势又被
     movable-view 全数截获不上交页面（页面滑不动、下方列表够不着）。
     改法：area 做定高视口 = 整图高与屏高 62% 取小，movable-view 保持
     整图尺寸——图比视口高时 1 倍即可单指上下平移看全图，捏合缩放
     不变；矮图（胜利街）视口高 = 整图高，行为与旧版一致。 */
  winH: function () {
    if (this._winH) return this._winH;
    var h = 0;
    try { var wi = wx.getWindowInfo ? wx.getWindowInfo() : wx.getSystemInfoSync(); h = wi.windowHeight || 0; } catch (e) {}
    this._winH = h > 0 ? h : 667;
    return this._winH;
  },
  vpFor: function (h) {
    var cap = Math.round(this.winH() * 0.62);
    return h > cap ? cap : h;
  },
  /* 导览图原图尺寸到手后按宽高比定可缩放画布大小（QA-003） */
  onGuideLoad: function (e) {
    var d = (e && e.detail) || {};
    if (!d.width || !d.height) return;
    /* QA-015：先存原图尺寸再说——宽度还没量到时靠它在 measureGuide
       回调里补算视口高，不许让 guideVpH 停在初始 560px。 */
    this._guideNat = { width: d.width, height: d.height };
    var w = this._wrapW || this.data.guideW || 0;
    if (!w) { this.measureGuide(); return; }
    var h = Math.round(w * d.height / d.width);
    this._guideSize = { w: w, h: h };
    var vp = this.vpFor(h);
    if (h !== this.data.guideH || w !== this.data.guideW || vp !== this.data.guideVpH) this.setData({ guideW: w, guideH: h, guideVpH: vp });
  },
  /* 小人位置更新（2026-12-10 智能定位定版）：数据源 = 引擎显示位置
     （displayPosition：滤波＋匹配＋围栏确认后的点，移动被步行速度封顶、
     永不瞬移）。引擎尚无显示点时回落判定链收敛点兜底（多采样收敛点、
     非原始单点）。出界呈现改由引擎围栏状态驱动：确认离开景区时显示
     位置已冻结在最后有效点，meEdge 只作「最后位置」标记＋箭头指向真实
     方向；clampToMap 退化为纯渲染安全钳，不再决定出界与否。
     「景区外」提示只在引擎状态跳进 OUTSIDE_AREA 时弹一次——围栏迟滞
     （缓冲带＋连续确认）＋状态跳变沿保证同状态不重复弹。 */
  updateMe: function () {
    if (!this._proj || !this._me) return;
    var es = this._sle ? this._sle.state() : null;
    var pt = es ? es.displayPosition : null;
    var fromEngine = !!pt;
    if (!pt && this.judge) pt = this.judge.point();
    if (!pt) { this.updateLocStatus(es); return; }
    var raw = this._proj.project(pt.lat, pt.lng);
    if (!raw || !isFinite(raw.x) || !isFinite(raw.y)) { this.updateLocStatus(es); return; }
    var st = this._me.update(raw, this._guideSize, { now: Date.now(), still: !!(fromEngine && es.movementState === 'STILL') });
    if (st) {
      var deg = st.arrowDeg;
      if (es && es.outside && es.filteredPosition) {
        /* 箭头指向真实位置方向（地理方位 → 屏幕旋转角） */
        var rad = Math.PI / 180;
        var ex = (es.filteredPosition.lng - pt.lng) * rad * 6371000 * Math.cos(pt.lat * rad);
        var ny = (es.filteredPosition.lat - pt.lat) * rad * 6371000;
        deg = Math.atan2(ex, ny) * 180 / Math.PI;
      }
      this.setData({
        meShow: true,
        meX: Math.round(st.x * 100) / 100,
        meY: Math.round(st.y * 100) / 100,
        meEdge: !!(es && es.outside) || st.edge,
        meDeg: Math.round(deg)
      });
    }
    var outsideNow = !!(es && es.status === 'OUTSIDE_AREA');
    if (outsideNow && !this._outsideShown) {
      this._outsideShown = true;
      wx.showToast({ title: this.data.t.meOutside || '', icon: 'none', duration: 2600 });
    }
    if (!outsideNow) this._outsideShown = false;
    this.updateLocStatus(es);
  },
  /* 定位状态轻提示（lochint 行）：正常时不显示；弱/恢复/中断/不可用/
   * 已离开/权限被拒各有其文案，不弹窗、不频繁打扰（状态不变不重设）。 */
  updateLocStatus: function (es) {
    es = es || (this._sle ? this._sle.state() : null);
    var hint = '';
    if (this.data.locErr) hint = this.data.t.locFail || '';
    else if (es) {
      var tt = this.data.t;
      if (es.status === 'PERMISSION_DENIED') hint = tt.locFail || '';
      else if (es.status === 'OUTSIDE_AREA') hint = tt.locOutsideArea || '';
      else if (es.status === 'SIGNAL_LOST') hint = es.signalUnusable ? (tt.locUnavail || '') : (tt.locLost || '');
      else if (es.status === 'RECOVERING' || es.status === 'SUSPECTED_DRIFT') hint = tt.locRecover || '';
      else if (es.status === 'LOW_ACCURACY' || es.signalWeak) hint = tt.locWeak || '';
    }
    if (hint !== this.data.locHint) this.setData({ locHint: hint });
    if (this.data.locDbgOn) this.refreshLocDbg();
  },
  /* 点状态行：中断/不可用时＝「重新定位」（只重开定位订阅与引擎恢复
   * 流程，不绕过任何过滤）；其余状态无动作。 */
  onLocHintTap: function () {
    var es = this._sle ? this._sle.state() : null;
    if (!es || es.status !== 'SIGNAL_LOST') return;
    this._sle.requestRelocate();
    this.stopAutoLoc();
    this.startAutoLoc();
    this.locate();
  },
  /* ---------- 定位调试面板（仅开发者：非 release 环境长按回小人位钮） ---------- */
  locDevOk: function () {
    try {
      var info = wx.getAccountInfoSync();
      return !info || !info.miniProgram || info.miniProgram.envVersion !== 'release';
    } catch (e) { return false; }
  },
  onLocDbgToggle: function () {
    if (!this.locDevOk()) return;
    var on = !this.data.locDbgOn;
    this.setData({ locDbgOn: on });
    if (on) this.refreshLocDbg();
  },
  refreshLocDbg: function () {
    if (!this._sle) return;
    var d = this._sle.getDebug();
    function f(p) { return p ? p.lat.toFixed(6) + ',' + p.lng.toFixed(6) : '—'; }
    var lines = [
      '状态 ' + d.status + ' · 运动 ' + d.movementState,
      '原始 ' + f(d.raw),
      '滤波 ' + f(d.filtered) + (d.matched ? ' · 已吸附路网' : ' · 未吸附'),
      '匹配 ' + f(d.matched),
      '显示 ' + f(d.display) + ' · 有效 ' + f(d.lastValid),
      '精度 ' + (d.acc === null ? '—' : Math.round(d.acc) + 'm') + ' · 速度 ' + d.speedMps + 'm/s · 朝向 ' + (d.headingDeg === null ? '—' : d.headingDeg + '°'),
      '距上次有效 ' + (d.sinceValidMs === null ? '—' : Math.round(d.sinceValidMs / 100) / 10 + 's') + ' · 围栏 ' + d.fenceState + (d.fenceTriggered ? '（已确认离开）' : ''),
      '最近拒绝 ' + (d.lastRejectReason || '—') + ' · 待验证 ' + d.pendingN + ' 点',
      '拒绝统计 ' + JSON.stringify(d.rejectCounts)
    ];
    var txt = lines.join('\n');
    if (txt !== this.data.locDbgText) this.setData({ locDbgText: txt });
  },
  onDbgDrift: function () { if (this.locDevOk()) this._dbgDriftUntil = Date.now() + 10000; },
  onDbgMute: function () { if (this.locDevOk()) this._dbgMuteUntil = Date.now() + 15000; },
  /* 回到我（靶心）：实景地图把镜头中心移到我的位置；导览图是整图适配显示、
     没有镜头可移，则把页面滚到导览图处并让小人脚圈闪两下指位。还没有定位
     结果时先触发一次定位并提示定位中。 */
  onLocateMe: function () {
    bgm.kick();
    this.kickOpening();
    var self = this;
    var lat = (this._rawLat != null) ? this._rawLat : this.data.myLat;
    var lng = (this._rawLng != null) ? this._rawLng : this.data.myLng;
    if (this.data.viewMode === 'real') {
      if (lat != null && lng != null) {
        this.setData({ center: { lat: lat, lng: lng } });
      } else {
        this.locate();
        wx.showToast({ title: this.data.t.locating || '', icon: 'none' });
      }
      return;
    }
    if (!this.data.meShow) {
      this.locate();
      wx.showToast({ title: this.data.t.locating || '', icon: 'none' });
    }
    var q = wx.createSelectorQuery().in(this);
    q.select('.guidewrap').boundingClientRect();
    q.selectViewport().scrollOffset();
    q.exec(function (res) {
      if (res && res[0] && res[1]) {
        wx.pageScrollTo({ scrollTop: Math.max(0, res[1].scrollTop + res[0].top - 12), duration: 300 });
      }
    });
    this.setData({ mePulse: true });
    setTimeout(function () { self.setData({ mePulse: false }); }, 1000);
  },
  onAnyTap: function () { bgm.kick(); this.kickOpening(); },
  onBgmToggle: function () { bgm.toggle(); },
  /* 开场语音（0.4.53，Bruce 2026-12-11 定版）：进导览页、游客首次点按后
   * 自动播一遍开场讲解（globalData.openingAutoDone 会话级只自动播一次）；
   * 播放走独立 InnerAudioContext（人声 1.0），BGM 经 bgm.duck 压到
   * config.OPENING_DUCK_VOL（0.15）垫底，暂停/结束/出错即恢复。与讲故事
   * 同一条让位总线，不另起播放器。左下胶囊可暂停/继续/重听。 */
  openingUrl: function () { var m = cfg.OPENING_VOICE || {}; return m[content.currentSiteId()] || ''; },
  ensureOpening: function () {
    if (this._opCtx) return this._opCtx;
    if (!this.openingUrl()) return null;
    var self = this;
    var ac = wx.createInnerAudioContext();
    ac.src = this.openingUrl();
    ac.volume = 1;
    ac.obeyMuteSwitch = false;
    ac.onPlay(function () { self._opState = 'playing'; bgm.duck(true, cfg.OPENING_DUCK_VOL); self.syncOpening(); });
    ac.onPause(function () { self._opState = 'paused'; bgm.duck(false); self.syncOpening(); });
    ac.onEnded(function () { self._opState = 'ended'; bgm.duck(false); self.syncOpening(); });
    ac.onStop(function () { self._opState = 'stopped'; bgm.duck(false); self.syncOpening(); });
    ac.onError(function () { self._opState = 'error'; bgm.duck(false); self.syncOpening(); });
    this._opCtx = ac;
    this._opState = 'idle';
    return ac;
  },
  syncOpening: function () {
    var st = this._opState || 'idle';
    var t = this.data.t || {};
    var text = t.opening || '开场语音';
    if (st === 'playing') text = t.openingPause || text;
    else if (st === 'paused') text = t.openingResume || text;
    else if (st === 'ended' || st === 'stopped' || st === 'error') text = t.openingReplay || text;
    var show = !!this.openingUrl();
    if (this.data.opShow !== show || this.data.opText !== text || this.data.opOn !== (st === 'playing')) {
      this.setData({ opShow: show, opText: text, opOn: st === 'playing' });
    }
  },
  kickOpening: function () {
    var app = getApp();
    if (!app || !app.globalData || app.globalData.openingAutoDone) return;
    var ac = this.ensureOpening();
    if (!ac) return;
    app.globalData.openingAutoDone = true;
    try { ac.play(); } catch (e) {}
  },
  onOpeningChip: function () {
    var ac = this.ensureOpening();
    if (!ac) return;
    if (this._opState === 'playing') { try { ac.pause(); } catch (e) {} return; }
    if (this._opState === 'ended' || this._opState === 'stopped' || this._opState === 'error') { try { ac.seek(0); } catch (e) {} }
    try { ac.play(); } catch (e) {}
  },
  destroyOpening: function () {
    if (this._opCtx) { try { this._opCtx.destroy(); } catch (e) {} this._opCtx = null; this._opState = 'idle'; bgm.duck(false); }
  },
  refresh: function () {
    var app = getApp(); var lang = app.getLang();
    var stations = content.stations();
    var siteMeta = content.site();
    var p = store.getProgress();
    var favs = store.getFavs();
    var list = stations.map(function (s) {
      /* 0.4.34：列表去掉 emoji 图标与实时距离文案（旧版按游客位置现算的
       * 距离出现过 11158 km 级假数，Bruce 点名不许再显示）；样式改门户
       * 规格（序号印章牌＋状态字），判定/进度口径一字未动。 */
      return { id: s.id, seq: s.seq, name: s.name[lang], label: s.shortName[lang], stamp: s.stamp[lang], checked: !!p.checked[s.id], quizPassed: !!p.quizPassed[s.id], fav: favs.indexOf(s.id) >= 0 };
    });
    this._baseList = list;
    /* 图钉只渲染有图幅坐标的站（QA-001）：无 mx/my 的站不再堆在左上角；
       带 mapInset 的图外站改走导览图边缘方向标（图缘箭头＋站名，可点进站）。 */
    var pins = stations.filter(function (s) { return typeof s.mx === 'number' && typeof s.my === 'number'; }).map(function (s) {
      return { id: s.id, seq: s.seq, label: s.shortName[lang], mx: s.mx, my: s.my, checked: !!p.checked[s.id], labelUp: !!s.labelUp, hl: false };
    });
    this._basePins = pins;
    var insetBadges = stations.filter(function (s) { return typeof s.mx !== 'number' && s.mapInset; }).map(function (s) {
      var pos = insetPos(s.mapInset);
      return { id: s.id, label: s.shortName[lang], cls: pos.cls, arrow: pos.arrow, checked: !!p.checked[s.id] };
    });
    var got = list.filter(function (x) { return x.checked; }).length;
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    var bgmSt = { avail: false, on: false };
    try { bgmSt = bgm.state(); } catch (e) {}
    /* 核心内容先行落屏（v0.3.5 加固）：标题/进度/图钉/站点列表是页面命根子，
       必须先 setData；后面的标记构造、队伍条、投影标定各自容错，
       任何一项失败都不许拖死整页（v0.3.4 真机空白教训）。 */
    /* 导览图换了（换景区/新版清单）→ 复位图片失败标记与缩放变换（QA-003/QA-006） */
    var gm = (siteMeta && siteMeta.guideMap) || '/assets/guide-map.jpg';
    if (gm !== this._gmSeen) { this._gmSeen = gm; this.setData({ guideImgErr: false, gx: 0, gy: 0, gscale: 1 }); }
    /* 换景区 → 内嵌导览 URL 作废重建（地址按景区分子域名，不许串站） */
    var sidNow = content.currentSiteId();
    if (this._webSiteSeen !== sidNow) { this._webSiteSeen = sidNow; this._guideUrlBase = ''; if (this.data.guideWebUrl) this.setData({ guideWebUrl: '', guideWebShow: false, guideWebReady: false }); }
    this.setData({
      lang: lang, t: tt, got: got, total: stations.length,
      bgmAvail: bgmSt.avail, bgmOn: bgmSt.on,
      /* 无清单（未缓存景区断网打开）→ 整页空状态（QA-006），不再拼混合错乱页 */
      loadFailed: !siteMeta,
      /* 名录层条目（2026-12-05 备，随 0.4.12 生效）：清单带 directory 标记
         时显示「待添加」提示行并隐藏进度/视图切换，不再装作有导览内容。 */
      dirPending: !!(siteMeta && siteMeta.directory),
      pendingText: (siteMeta && siteMeta.pendingText) ? (siteMeta.pendingText[lang] || siteMeta.pendingText.zh || '') : '',
      insetBadges: insetBadges,
      /* 打卡站列表开关（0.4.34）：门户内容配置 stationListOn，/ops/ 后台
       * 可拨，缺省开；关了只隐藏列表与搜索，地图与判定逻辑不受影响。 */
      stationListOn: (function () { var pc = null; try { pc = content.portalContent(); } catch (e) {} return !pc || pc.stationListOn !== false; })(),
      siteTitle: siteMeta && siteMeta.title ? siteMeta.title[lang] : tt.mapTitle,
      siteSub: siteMeta && siteMeta.subtitle ? siteMeta.subtitle[lang] : tt.mapSub,
      guideMap: gm,
      center: (siteMeta && siteMeta.center) || this.data.center
    });
    this.applyList();
    try {
      var markers = markersMod.stationMarkers(stations, lang, p.checked);
      this._stationMarkers = markers;
      /* 路线连线口径（QA-008）：site.routeLine='main' 只连主线站（支线远站不入线、
         不再出现数公里直穿城区/水面的长线），'none' 不画线；缺省（胜利街）全站
         直连、行为不变。无道路几何数据时连线仅作站序示意，实际导航走站点页。 */
      var lineStations = stations;
      var rl = siteMeta && siteMeta.routeLine;
      if (rl === 'none') lineStations = [];
      else if (rl === 'main') { var ms = stations.filter(function (x) { return x.route === 'main'; }); if (ms.length > 1) lineStations = ms; }
      var polyline = lineStations.length > 1 ? [{ points: lineStations.map(function (s) { return { latitude: s.lat, longitude: s.lng }; }), color: '#b3541e', width: 3, dottedLine: true }] : [];
      this._polylineBase = polyline;
      /* 实景图标记 = 站点钉（按现行类别筛选） + 队友钉（合成口径见 composeMarkers） */
      this.applyRealMapBits();
    } catch (e) {
      this._stationMarkers = this._stationMarkers || [];
      try { this.setData({ markers: this._visStations() }); } catch (e2) {}
    }
    try { this.refreshTeamBar(); } catch (e) {}
    try { this.refreshScenicBar(); } catch (e) {}
    this._navTitle = siteMeta && siteMeta.name ? (lang === 'en' ? siteMeta.name.en + ' Guide' : siteMeta.name.zh + '导览') : i18n.t(lang, 'appTitle');
    try { wx.setNavigationBarTitle({ title: this._navTitle }); } catch (e) {}
    try { this.buildProj(stations, (content.getManifest() || {}).markers); } catch (e) {}
    try { this.measureGuide(); } catch (e) {}
    if (this.data.viewMode === 'real') this.frameAllPoints();
    try { this.syncOpening(); } catch (e) {}
  },
  onGuideErr: function () {
    /* 导览图加载失败（QA-006）：只许回落本站兜底——当前景区就是兜底景区
       （胜利街）时才换包内图；其他景区置失败标记显示占位块，
       绝不借别景区的图冒充本站导览图。 */
    if (content.currentSiteId() === FALLBACK.site.id) {
      if (this.data.guideMap !== '/assets/guide-map.jpg') this.setData({ guideMap: '/assets/guide-map.jpg' });
    } else {
      this.setData({ guideImgErr: true });
    }
  },
  /* 列表呈现（QA-005）：搜索过滤（站名/简称）＋无搜索时收藏置顶＋距离文案合并；
     数据源为 refresh 存好的 _baseList/_basePins，本函数只做呈现层加工。 */
  applyList: function () {
    var base = this._baseList || [];
    var q = (this.data.q || '').trim();
    var list = base.map(function (item) { return Object.assign({}, item); });
    if (q) {
      list = list.filter(function (item) {
        return item.name.indexOf(q) >= 0 || (item.label || '').indexOf(q) >= 0;
      });
    } else {
      list = list.filter(function (x) { return x.fav; }).concat(list.filter(function (x) { return !x.fav; }));
    }
    var pins = (this._basePins || []).map(function (pin) {
      var c = Object.assign({}, pin);
      c.hl = !!q && (pin.label.indexOf(q) >= 0 || pin.id.indexOf(q) >= 0);
      return c;
    });
    this.setData({ list: list, pins: pins, searchNone: !!q && !list.length });
  },
  onSearchInput: function (e) { this.setData({ q: e.detail.value }); this.applyList(); },
  onSearchClear: function () { this.setData({ q: '' }); this.applyList(); },
  /* 空状态重试（QA-006）：重新拉清单，回来后整页重渲染 */
  onRetryLoad: function () {
    var self = this;
    content.refresh().then(function () { self.refresh(); self.locate(); });
  },
  locate: function () {
    var self = this;
    wx.getLocation({ type: 'gcj02', isHighAccuracy: true,
      success: function (res) {
        self.setData({ myLat: res.latitude, myLng: res.longitude, locErr: false });
        self.applyList();
      },
      fail: function () { self.setData({ locErr: true }); }   /* QA-013：定位失败要在页面上明说 */
    });
  },
  setView: function (e) {
    var mode = e.currentTarget.dataset.mode;
    if (mode === this.data.viewMode) return;
    if (mode === 'guide') {
      /* 0.4.35 修复（Bruce 08:39 真机：点实景后切不回导览图）：先只翻
       * viewMode 让实景 map 在独立一帧渲染里卸载，渲染回调里再走
       * enterGuideWeb 插入 web-view 并强刷地址——避免原生 map 卸载与
       * web-view 插入挤在同一帧、web-view 建成空白实例再不加载。 */
      var self = this;
      /* 0.4.37：第一段只翻模式并亮出与实景地图同高的占位框（静态导览图），
       * 页面骨架（标题/进度/切换条/列表）原地不动、不许整页跳；渲染回调
       * 里第二段才插入 web-view（guideWebShow），避免同帧增删原生组件。 */
      this.setData({ viewMode: 'guide', guideWebShow: false, guideWebReady: false }, function () { self.enterGuideWeb(); });
      return;
    }
    this.setData({ viewMode: mode });
    if (mode === 'real') {
      scenicweb.relayStop(); this._framedSig = '';
      /* 0.4.46（Bruce 2026-12-10 04:39 亲点）：实景地图已取消六钮筛选条，
       * 进实景先清掉导览图侧带过来的筛选态并按全量重放标记/连线——实景
       * 一律全图全点，不留「筛过的地图＋无钮可恢复」的死局。导览图侧
       * 六钮与筛选机制原样不动。 */
      if (this.data.mpFilter) this.setData({ mpFilter: '' });
      this.applyRealMapBits();
      this.frameAllPoints();
    }
  },
  /* 切回导览图模式的落点（0.4.35）：先按原口径续定位中转/必要时建址，
   * 再在原始地址上追加递增 wv 序号写回 guideWebUrl——地址一变，
   * web-view 必然重新加载现行网页导览，不再出现切回来一片空白、
   * 退不回导览图。wv 只是强刷参数，网页侧忽略未知参数、无副作用。 */
  enterGuideWeb: function () {
    this.ensureGuideWeb();
    var base = this._guideUrlBase;
    if (!base) return;
    this._wvSeq = (this._wvSeq || 0) + 1;
    var u = base + (base.indexOf('?') >= 0 ? '&' : '?') + 'wv=' + this._wvSeq;
    /* 0.4.37：导览地址带 embed=mp（网页只剩地图本体，按钮全归原生层） */
    if (u.indexOf('embed=mp') < 0) u += '&embed=mp';
    if (u !== this.data.guideWebUrl || !this.data.guideWebShow) this.setData({ guideWebUrl: u, guideWebShow: true });
  },
  /* web-view 加载完成（0.4.37）：网页 <title> 会被微信同步进导航栏
   * （嵌入态网页已把标题改成与本页同名「胜利街导览」），这里再按本页
   * 现行口径重申一次标题，双保险保证切换前后标题纹丝不变。 */
  onGuideWebLoad: function () {
    this.setData({ guideWebReady: true });
    /* 0.4.45：web-view 每次（重）加载完成，网页面板必为关闭态，
       原生问我开关态同步复位，避免钮组退场后回不来。 */
    if (this.data.askOpen) this.setData({ askOpen: false });
    if (this._navTitle) { try { wx.setNavigationBarTitle({ title: this._navTitle }); } catch (e) {} }
    /* 0.4.39：web-view 重载后网页侧筛选态清零，原生层若正持筛选态则重发
       一次同名指令对齐（网页侧 SET 语义、重复同令无副作用）。 */
    if (this.data.mpFilter) this.sendMpCmd(this.data.mpFilter);
  },
  /* ---------- 纯地图嵌入：原生按钮 → hash 指令（0.4.37） ----------
   * 按钮点击只改 web-view 地址的 hash（#cmd=<名>&n=<递增序号>），网页侧
   * 监听 hashchange 执行，不整页重载 web-view（地址主体与 wv 序号不动）。 */
  sendMpCmd: function (cmd) {
    if (!this.data.guideWebUrl) return;
    this._cmdSeq = (this._cmdSeq || 0) + 1;
    var base = this.data.guideWebUrl.split('#')[0];
    var u = base + '#cmd=' + cmd + '&n=' + this._cmdSeq;
    if (u !== this.data.guideWebUrl) this.setData({ guideWebUrl: u });
  },
  /* ---------- 类别真筛选（0.4.39，Bruce 亲点） ----------
   * 六钮任选一类 → 地图只留该类点位、其余全隐藏；再点同一钮恢复全部。
   * 筛选态由原生层持有（mpFilter，按钮高亮同源）：导览图模式经 hash
   * 指令让网页 SET 到同一筛选（网页侧 applyCat 真隐藏、cmd=all 清除）；
   * 实景模式按 scenicweb.stationCats 同源分类过滤站点钉（队友钉是人不
   * 是点位、不受筛选影响；连线只在全部态/官方动线态保留）。（注：
   * 时光门钮自 0.4.55 起不再经本筛选——点它直接跳专页，见 onMpTimegate；
   * 本筛选现只管 route/wc/food/drink/sights 五类。） */
  mpPick: function (cat) {
    var next = (this.data.mpFilter === cat) ? '' : cat;
    this.setData({ mpFilter: next });
    this.applyRealMapBits();
    if (this.data.viewMode === 'guide') this.sendMpCmd(next ? cat : 'all');
  },
  onMpPick: function (e) { this.mpPick(e.currentTarget.dataset.cat); },
  onMpRoute: function () { this.mpPick('route'); },
  /* 时光门（0.4.55 根治，Bruce 2026-12-12 04:21-04:22 重申定版：后台给
   * 景区单独设了时光门，就给它单独一个入口，点入口直接跳时光门专页）。
   * 本钮自此与其它五钮分家：不再走 mpPick 筛选 toggle——旧筛选做法下，
   * 从专页返回后 mpFilter 仍挂 'timegate'（钮呈已选中态），再点一次只
   * 发「清除」无可见变化、点第二次才恢复，用户误以为钮坏了。现行：
   * 点它直接 navigateTo 专页（pages/timegate，网页专页模式 ?tgpage=1），
   * 每次点击必进页；若页面内还残留旧 'timegate' 筛选态（同会话内由旧
   * 逻辑置上），跳页前先清掉，保证返回后地图全量、钮不高亮。其余五钮
   * （route/wc/food/drink/sights）的筛选 toggle 行为一律不变。 */
  onMpTimegate: function () {
    if (this.data.mpFilter === 'timegate') {
      this.setData({ mpFilter: '' });
      this.applyRealMapBits();
      if (this.data.viewMode === 'guide') this.sendMpCmd('all');
    }
    wx.navigateTo({ url: '/pages/timegate/timegate?site=' + encodeURIComponent(content.currentSiteId()) });
  },
  onMpWc: function () { this.mpPick('wc'); },
  onMpFood: function () { this.mpPick('food'); },
  onMpDrink: function () { this.mpPick('drink'); },
  onMpSights: function () { this.mpPick('sights'); },
  /* 当前筛选下可见的站点钉（未归类站点在任何筛选态都不显示） */
  _visStations: function () {
    var all = this._stationMarkers || [];
    var f = this.data.mpFilter;
    if (!f) return all;
    var cats = this._stationCats || {};
    return all.filter(function (m) { var c = cats[m.stationId]; return !!c && c.indexOf(f) >= 0; });
  },
  /* 实景标记/连线按现行筛选重放（筛选态切换与数据刷新共用） */
  applyRealMapBits: function () {
    this.composeMarkers();
    var f = this.data.mpFilter;
    this.setData({ polyline: (f && f !== 'route') ? [] : (this._polylineBase || []) });
  },
  /* 问我开关（0.4.45）：点按切换。开 → 发 ask 令并置 askOpen：原生钮组
     （问我钮＋回小人钮）整体退场、头部卡出「关闭问我」钮，不再压住网页
     面板的发送行；关 → 再发同一 ask 令（网页侧 fab 点击本身即开关）
     并复位。关闭钮与问我钮共用此切换，热区都走停靠列/头部卡的流内
     布局，与视觉严格重合。 */
  onMpAsk: function () {
    this.sendMpCmd('ask');
    this.setData({ askOpen: !this.data.askOpen });
  },
  onMpAskClose: function () {
    if (!this.data.askOpen) return;
    this.sendMpCmd('ask');
    this.setData({ askOpen: false });
  },
  onMpCenter: function () { this.sendMpCmd('center'); },
  /* ---------- 顶部实时人数（原生层，0.4.37） ----------
   * 数据与网页跑马灯同源：GET <导览根>api/stats（stats 服务，返回
   * {level, online, today}）；打开导览页拉一次、在前台每 30 秒刷新
   * （与网页原 refreshBusy 节奏一致）。网页嵌入态不再显示这行。 */
  startBusy: function () {
    if (this._busyTimer) return;
    this.fetchBusy();
    var self = this;
    this._busyTimer = setInterval(function () { self.fetchBusy(); }, 30000);
  },
  stopBusy: function () {
    if (this._busyTimer) { clearInterval(this._busyTimer); this._busyTimer = null; }
  },
  fetchBusy: function () {
    var base = '';
    try { base = scenicweb.baseUrlFor(content.currentSiteId()); } catch (e) {}
    if (!base) return;
    var self = this;
    wx.request({
      url: base + 'api/stats', method: 'GET',
      success: function (res) {
        var d = res && res.data;
        if (!d || typeof d.online !== 'number') return;
        var lang = self.data.lang || 'zh';
        var lvl = d.level || '';
        if (lang === 'en') lvl = { '清静': 'Quiet', '适中': 'Moderate', '热闹': 'Lively' }[lvl] || lvl;
        var text = i18n.t(lang, 'mpBusyFmt', { level: lvl, online: d.online, today: d.today });
        if (text !== self.data.busyText) self.setData({ busyText: text });
      },
      fail: function () {}
    });
  },
  /* 实景图初始视口框住全部站点（QA-004）：进实景模式/换景区后各框一次，
     之后用户自由拖动缩放、不再抢镜头（「回到我」仍可回本人位置）。 */
  frameAllPoints: function () {
    var stations = content.stations();
    if (!stations.length) return;
    var sig = content.currentSiteId() + ':' + stations.length;
    if (sig === this._framedSig) return;
    this._framedSig = sig;
    try {
      var ctx = wx.createMapContext('realmap', this);
      ctx.includePoints({ points: stations.map(function (s) { return { latitude: s.lat, longitude: s.lng }; }), padding: [60, 60, 60, 60] });
    } catch (e) {}
  },
  onMarkerTap: function (e) {
    /* markerId 是标记的 id 字段（站点钉 = 序号、队友钉 = 1000+），按 id 找、
       不再按数组下标；队友钉只看气泡不跳转。 */
    var m = null;
    for (var i = 0; i < this.data.markers.length; i++) if (this.data.markers[i].id === e.markerId) m = this.data.markers[i];
    if (m && m.stationId) this.openGate(m.stationId);
  },
  openStation: function (e) {
    this.openGate(e.currentTarget.dataset.id);
  },
  openGate: function (id) {
    wx.navigateTo({ url: '/pages/gate/gate?id=' + id });
  },
  /* ---------- 结伴同行（v0.3.2） ---------- */
  /* 入口条：开关 = 清单 site.features.team（服务端）回落 config；文案区分
     未组队（邀请结伴）/已组队（队名＋人数，人数取上次同步的缓存）。 */
  refreshTeamBar: function () {
    var on = teamapi.enabled(content.site());
    var mine = teamapi.myTeam(content.currentSiteId());
    var lang = this.data.lang || 'zh';
    var text = '';
    if (on) {
      if (mine && mine.code) {
        var cnt = mine.memberCount ? ' · ' + mine.memberCount + ' ' + i18n.t(lang, 'teamCountUnit') : '';
        text = i18n.t(lang, 'teamEntryIn') + '：' + (mine.teamName || mine.code) + cnt;
      } else {
        text = i18n.t(lang, 'teamEntry') + ' · ' + i18n.t(lang, 'teamEntryMake');
      }
    }
    if (on !== this.data.teamOn || text !== this.data.teamBarText) this.setData({ teamOn: on, teamBarText: text });
  },
  openTeam: function () { wx.navigateTo({ url: '/pages/team/team' }); },
  /* ---------- 景区网页嵌入入口（配置驱动，见 utils/scenicweb.js） ---------- */
  /* 入口条只在当前景区配有网页入口（position=map）时出现，文案与目标
     全部来自配置表；加新景区只加一行配置，本页代码不动。 */
  refreshScenicBar: function () {
    var e = scenicweb.entryFor(content.currentSiteId(), 'map');
    var label = e ? e.label : '';
    if (label !== this.data.scenicWebLabel) this.setData({ scenicWebLabel: label });
    /* 六钮筛选条（实景模式）只对配了网页导览的景区出现；站点分类表同源缓存 */
    var mpOn = !!e;
    if (mpOn !== this.data.mpBtnsOn) this.setData({ mpBtnsOn: mpOn });
    this._stationCats = scenicweb.stationCats(content.currentSiteId()) || {};
    /* 小人完善提示条（0.4.23 入口；0.4.49 按 Bruce 07:24 定版重做
     * 显隐口径，取代 0.4.36 的「已完善即永久隐藏」）：旧口径下资料
     * 一旦存过任一项，条子就按「已完善」推导永久消失、没有找回的
     * 路——Bruce 真机亲点「关掉应该只是关掉窗口，不是退出功能」。
     * 新口径只认两个信号：
     * ①个性化开关 profbar（档案字段、「我的」页个性化区可开关、
     *   默认开）：关掉才是持久不再出现，是唯一的持久关闭入口；
     * ②会话级关闭：条上 ✕ 只关本次会话（avatarprofile 内存标记），
     *   下次打开导览自动回来。
     * 已完善与否不再参与显隐；存量档案没有 profbar 字段时默认开，
     * 被旧口径「永久关掉」的条子自动救回。 */
    var pl = (e && avatarprofile.barOn() && !avatarprofile.barDismissed()) ? i18n.t(this.data.lang || 'zh', 'profBar') : '';
    if (pl !== this.data.profLabel) this.setData({ profLabel: pl });
  },
  /* 0.4.37：原 openScenicWeb（跳分层导览图独立页）已删——导览图只走本页
   * 内嵌 web-view 原地切换，本页不再有任何跳去网页导览独立页的路径
   * （Bruce 09:30 亲定：就在导览页原地换，不许跳页面）。 */
  openProfile: function () { wx.navigateTo({ url: '/pages/me/me' }); }, /* 定位小人设置入口（规格书 §4）：功能迁到「我的」页，地图内保留此快捷入口 */
  closeProfBar: function () { avatarprofile.dismissBar(); this.refreshScenicBar(); }, /* 提示条 ✕（0.4.49）：只关本次会话，不写持久标记，下次打开自动回来；持久关闭去「我的」页个性化区 */
  /* 同步回路：页面在前台且已组队时，每 10 秒把我的进度＋显示层位置（与我的
     小人同一条显示链 disppos，判定点不外报）报给队伍服务，拿回全队状态刷新队友小人。
     服务未开通/网络失败时静默跳过，不影响导览任何既有行为。 */
  startTeamSync: function () {
    this.refreshTeamBar();
    if (this._teamTimer) return;
    var mine = teamapi.myTeam(content.currentSiteId());
    if (!mine || !mine.code) return;
    var self = this;
    this.teamTick();
    this._teamTimer = setInterval(function () { self.teamTick(); }, 10000);
  },
  stopTeamSync: function () {
    if (this._teamTimer) { clearInterval(this._teamTimer); this._teamTimer = null; }
  },
  teamTick: function () {
    var siteId = content.currentSiteId();
    var mine = teamapi.myTeam(siteId);
    if (!mine || !mine.code) { this.stopTeamSync(); return; }
    var p = store.getProgress();
    /* 共享给队友的是引擎确认位置（与我的小人同源、已过纠偏链），
     * 判定点只用于到站判定，未确认坐标不外发 */
    var cs = this._sle ? this._sle.confirmedSample() : null;
    var pt = cs ? { lat: cs.lat, lng: cs.lng } : (this.judge ? this.judge.point() : null);
    var share = mine.sharePos !== false;
    var self = this;
    teamapi.report(siteId, mine.code, {
      name: mine.myName || '', checked: Object.keys(p.checked || {}),
      pos: (share && pt) ? { lat: pt.lat, lng: pt.lng } : null, sharePos: share
    }).then(function (team) { self.onTeamState(team); }).catch(function () {});
  },
  onTeamState: function (team) {
    if (!team || !team.members) return;
    var siteId = content.currentSiteId();
    var myUid = user.getUserId();
    var amIn = team.members.some(function (m) { return m.uid === myUid; });
    if (!amIn) { /* 队伍已解散/我已被移出：清本地队伍态与队友小人 */
      teamapi.clearMyTeam(siteId);
      this._mateTrackers = {}; this._matesSig = '';
      if (this.data.mates.length) this.setData({ mates: [] });
      this._mateMarkers = []; this._mateMarkersSig = ''; this.composeMarkers();
      this.refreshTeamBar(); this.stopTeamSync();
      return;
    }
    var mine = teamapi.myTeam(siteId);
    if (mine) {
      mine.teamName = team.name || mine.teamName;
      mine.memberCount = team.members.length;
      teamapi.saveMyTeam(siteId, mine);
    }
    this.refreshTeamBar();
    this.updateMates(team);
    this.updateMateMarkers(team);
  },
  /* 实景图队友钉（v0.3.4）：与导览图队友小人同一份队伍状态、同一新鲜度
     口径（markersMod.mateMarkers 内部复用 memberPosFresh），但落点用真实
     GCJ-02 坐标、不经投影；随 teamTick 的约 10 秒轮询一起更新，不另起
     同步回路。标记 id 按 uid 稳定分配（1000 起），避免每轮跳号闪烁。 */
  composeMarkers: function () {
    this.setData({ markers: this._visStations().concat(this._mateMarkers || []) });
  },
  updateMateMarkers: function (team) {
    if (!this._mateIds) this._mateIds = {};
    if (this._mateIdSeq == null) this._mateIdSeq = 1000;
    var self = this;
    var idOf = function (uid) {
      if (self._mateIds[uid] == null) self._mateIds[uid] = self._mateIdSeq++;
      return self._mateIds[uid];
    };
    var list = markersMod.mateMarkers(team.members, user.getUserId(), Date.now(), cfg.TEAM_POS_FRESH_MS, idOf);
    var sig = JSON.stringify(list);
    if (sig !== this._mateMarkersSig) { this._mateMarkersSig = sig; this._mateMarkers = list; this.composeMarkers(); }
  },
  /* 队友小人层：与我的小人同一投影（project.fit 按本站锚点标定）、同一素材
     （/assets/me.png）与防抖口径（me tracker）；仅渲染位置新鲜且开着位置
     共享的队友，超时离线自动消失。 */
  updateMates: function (team) {
    if (!this._proj) return;
    var now = Date.now();
    var myUid = user.getUserId();
    var seen = {}, list = [], self = this;
    (team.members || []).forEach(function (m) {
      if (!m || m.uid === myUid) return;
      if (!teamapi.memberPosFresh(m, now, cfg.TEAM_POS_FRESH_MS)) return;
      seen[m.uid] = true;
      var tr = self._mateTrackers[m.uid];
      if (!tr) { tr = meMod.createTracker({}); self._mateTrackers[m.uid] = tr; }
      var raw = self._proj.project(m.pos.lat, m.pos.lng);
      if (!raw || !isFinite(raw.x) || !isFinite(raw.y)) return;
      var st = tr.update(raw, self._guideSize, { now: now });
      var prev = null, i;
      for (i = 0; i < self.data.mates.length; i++) if (self.data.mates[i].uid === m.uid) prev = self.data.mates[i];
      if (!st) { if (prev) list.push(prev); return; }
      list.push({ uid: m.uid, name: m.name || '', x: Math.round(st.x * 100) / 100, y: Math.round(st.y * 100) / 100, edge: st.edge });
    });
    Object.keys(this._mateTrackers).forEach(function (uid) { if (!seen[uid]) delete self._mateTrackers[uid]; });
    var sig = JSON.stringify(list);
    if (sig !== this._matesSig) { this._matesSig = sig; this.setData({ mates: list }); }
  },
  toggleLang: function () {
    var app = getApp();
    app.setLang(app.getLang() === 'zh' ? 'en' : 'zh');
    this.refresh(); this.locate();
  },
  /* 转发好友/分享朋友圈（0.4.11 补齐）：标题、落点、分享图统一走 utils/share.js */
  onShareAppMessage: function () {
    return { title: share.title(), path: share.pathFor('/pages/tour/tour'), imageUrl: share.image() };
  },
  onShareTimeline: function () {
    return { title: share.title(), query: share.query(), imageUrl: share.image() };
  }
});
