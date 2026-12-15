var content = require('../../utils/content.js');
var share = require('../../utils/share.js');
var store = require('../../utils/store.js');
var teamapi = require('../../utils/teamapi.js');
var user = require('../../utils/user.js');
var cfg = require('../../config.js');
var i18n = require('../../i18n/lang.js');
var qrcode = require('../../utils/qrcode.js');

/* 结伴同行页（v0.3.2）：未组队 = 建队/输码扫码进队/附近的队伍；
 * 已组队 = 队名与小队码、成员与进度、公开招募开关（队长）、位置共享开关、
 * 同行纪念卡（canvas）、离队。队伍状态单独存（teamapi），不动进度键。
 * 轮询：5 秒拉一次全队状态；15 秒报一次我的进度＋单次定位（位置只在队内
 * 可见、服务端只存最新点；地图页在前台时改走收敛点上报，口径更稳）。 */
Page({
  data: {
    lang: 'zh', t: {}, inTeam: false, busy: false, svcOff: false,
    myName: '', teamName: '', openRecruit: false, joinCode: '',
    team: null, members: [], isCreator: false, sharePos: true,
    myChecked: 0, totalStations: 0, canCard: false,
    nearby: [], nearbyMsg: '', cardImg: '', inviteImg: ''
  },
  onLoad: function (options) {
    var app = getApp();
    var code = (options && options.team) || app.globalData.pendingTeam || '';
    if (code) this.setData({ joinCode: teamapi.normalizeCode(code) });
    var mine = teamapi.myTeam(content.currentSiteId());
    if (mine) this.setData({ myName: mine.myName || '', sharePos: mine.sharePos !== false });
  },
  onShow: function () { this.refresh(); this.startPoll(); },
  onHide: function () { this.stopPoll(); },
  onUnload: function () { this.stopPoll(); },
  startPoll: function () {
    if (this._timer) return;
    var self = this;
    this._tick = 0;
    this.fetchState();
    this._timer = setInterval(function () {
      self._tick++;
      self.fetchState();
      if (self._tick % 3 === 0) self.reportMine(); /* 15 秒一报 */
    }, 5000);
  },
  stopPoll: function () { if (this._timer) { clearInterval(this._timer); this._timer = null; } },
  refresh: function () {
    var lang = getApp().getLang();
    var tt = {}; Object.keys(i18n.STR[lang]).forEach(function (k) { tt[k] = i18n.t(lang, k); });
    var p = store.getProgress();
    var total = content.stations().length;
    var myChecked = Object.keys(p.checked || {}).length;
    var mine = teamapi.myTeam(content.currentSiteId());
    this.setData({
      lang: lang, t: tt, inTeam: !!(mine && mine.code),
      myChecked: myChecked, totalStations: total,
      canCard: total > 0 && myChecked >= total
    });
    wx.setNavigationBarTitle({ title: tt.teamTitle });
  },
  toast: function (key) { wx.showToast({ title: this.data.t[key] || key, icon: 'none', duration: 2400 }); },
  errToast: function (e) {
    var err = (e && e.err) || '';
    if (err === 'not_found' || err === 'expired') return this.toast('teamNotFound');
    if (err === 'full') return this.toast('teamFull');
    if (err === 'net' || err.indexOf('http') === 0) return this.toast('teamServiceOff');
    this.toast('teamNetFail');
  },
  /* ---------- 状态 ---------- */
  fetchState: function () {
    var siteId = content.currentSiteId();
    var mine = teamapi.myTeam(siteId);
    if (!mine || !mine.code) return;
    var self = this;
    teamapi.state(siteId, mine.code).then(function (team) {
      self.setData({ svcOff: false });
      self.applyTeam(team);
    }).catch(function (e) {
      if (e && (e.err === 'not_found' || e.err === 'expired')) {
        teamapi.clearMyTeam(siteId);
        self.setData({ inTeam: false, team: null, members: [] });
        self.toast('teamNotFound');
      } else {
        self.setData({ svcOff: true }); /* 服务未开通/网络问题：保留本地界面，下轮再试 */
      }
    });
  },
  applyTeam: function (team) {
    if (!team) return;
    var myUid = user.getUserId();
    var stations = content.stations();
    var total = stations.length;
    var lang = this.data.lang;
    var now = Date.now();
    var self = this;
    var members = (team.members || []).map(function (m) {
      var cnt = teamapi.memberCheckedCount(m);
      var posText = '';
      if (teamapi.memberPosFresh(m, now, cfg.TEAM_POS_FRESH_MS)) {
        var best = null, bd = Infinity;
        stations.forEach(function (s) {
          var d = Math.pow(s.lat - m.pos.lat, 2) + Math.pow(s.lng - m.pos.lng, 2);
          if (d < bd) { bd = d; best = s; }
        });
        if (best) posText = i18n.t(lang, 'teamNearStation', { name: best.shortName[lang] });
      } else if (Array.isArray(m.checked) && m.checked.length) {
        var seq = 0;
        m.checked.forEach(function (id) {
          var s = stations.find(function (x) { return x.id === id; });
          if (s && s.seq > seq) seq = s.seq;
        });
        if (seq) posText = i18n.t(lang, 'teamProgressTo', { a: seq });
      }
      return {
        uid: m.uid, name: m.name || '', isMe: m.uid === myUid,
        isCreator: m.uid === team.creatorUid,
        progressText: i18n.t(lang, 'teamCheckedOf', { a: cnt, b: total }),
        posText: posText
      };
    });
    var mine = teamapi.myTeam(content.currentSiteId());
    if (mine) { mine.teamName = team.name || mine.teamName; mine.memberCount = members.length; teamapi.saveMyTeam(content.currentSiteId(), mine); }
    this.setData({ inTeam: true, team: team, members: members, isCreator: team.creatorUid === myUid });
    self.refreshCounts();
  },
  refreshCounts: function () {
    var p = store.getProgress();
    var total = content.stations().length;
    var myChecked = Object.keys(p.checked || {}).length;
    this.setData({ myChecked: myChecked, totalStations: total, canCard: total > 0 && myChecked >= total });
  },
  reportMine: function () {
    var siteId = content.currentSiteId();
    var mine = teamapi.myTeam(siteId);
    if (!mine || !mine.code) return;
    var p = store.getProgress();
    var checked = Object.keys(p.checked || {});
    var share = this.data.sharePos;
    var self = this;
    var send = function (pos) {
      teamapi.report(siteId, mine.code, { name: mine.myName || self.data.myName || '', checked: checked, pos: pos, sharePos: share })
        .then(function (team) { self.setData({ svcOff: false }); self.applyTeam(team); })
        .catch(function () {});
    };
    if (!share) return send(null);
    wx.getLocation({ type: 'gcj02', success: function (res) { send({ lat: res.latitude, lng: res.longitude }); }, fail: function () { send(null); } });
  },
  /* ---------- 表单 ---------- */
  onNameInput: function (e) { this.setData({ myName: e.detail.value }); },
  onTeamNameInput: function (e) { this.setData({ teamName: e.detail.value }); },
  onOpenInput: function (e) { this.setData({ openRecruit: !!e.detail.value }); },
  onCodeInput: function (e) { this.setData({ joinCode: teamapi.normalizeCode(e.detail.value) }); },
  validName: function () {
    var n = (this.data.myName || '').trim();
    if (!n) { this.toast('teamNameNeed'); return ''; }
    return n;
  },
  onCreate: function () {
    var name = this.validName(); if (!name || this.data.busy) return;
    var siteId = content.currentSiteId();
    var self = this;
    this.setData({ busy: true });
    teamapi.create(siteId, { name: name, teamName: (this.data.teamName || '').trim(), open: this.data.openRecruit })
      .then(function (team) {
        teamapi.saveMyTeam(siteId, { code: team.code, myName: name, sharePos: self.data.sharePos, teamName: team.name, memberCount: (team.members || []).length });
        self.setData({ busy: false });
        self.applyTeam(team);
        self.toast('teamCreated');
      })
      .catch(function (e) { self.setData({ busy: false }); self.errToast(e); });
  },
  joinCore: function (code) {
    var name = this.validName(); if (!name || this.data.busy) return;
    code = teamapi.normalizeCode(code);
    if (code.length < 4) return this.toast('teamCodeBad');
    var siteId = content.currentSiteId();
    var self = this;
    this.setData({ busy: true });
    teamapi.join(siteId, code, name)
      .then(function (team) {
        teamapi.saveMyTeam(siteId, { code: team.code, myName: name, sharePos: self.data.sharePos, teamName: team.name, memberCount: (team.members || []).length });
        self.setData({ busy: false });
        self.applyTeam(team);
        self.toast('teamJoined');
      })
      .catch(function (e) { self.setData({ busy: false }); self.errToast(e); });
  },
  onJoin: function () { this.joinCore(this.data.joinCode); },
  onScan: function () {
    var self = this;
    wx.scanCode({
      success: function (res) {
        var code = teamapi.extractCode(res.result || '');
        if (!code) return self.toast('teamCodeBad');
        self.setData({ joinCode: code });
        self.joinCore(code);
      },
      fail: function () {}
    });
  },
  /* ---------- 附近的队伍 ---------- */
  onNearby: function () {
    var self = this;
    var lang = this.data.lang;
    this.setData({ nearbyMsg: i18n.t(lang, 'teamLocating'), nearby: [] });
    wx.getLocation({
      type: 'gcj02',
      success: function (res) {
        var stations = content.stations();
        var meta = content.site();
        if (!teamapi.isNearSite(res.latitude, res.longitude, stations, meta && meta.center, cfg.TEAM_NEARBY_RADIUS_M)) {
          self.setData({ nearbyMsg: i18n.t(lang, 'teamNearbyNeedLoc') });
          return;
        }
        teamapi.nearby(content.currentSiteId(), res.latitude, res.longitude)
          .then(function (teams) {
            var rows = (teams || []).map(function (tm) {
              var nearName = '';
              if (tm.nearStationId) {
                var s = stations.find(function (x) { return x.id === tm.nearStationId; });
                if (s) nearName = s.shortName[lang];
              }
              var metaLine = (tm.count || 0) + '/' + (tm.max || teamapi.MAX_MEMBERS) + ' ' + i18n.t(lang, 'teamCountUnit')
                + ' · ' + i18n.t(lang, 'teamCheckedOf', { a: tm.checkedSum || 0, b: tm.totalStations || stations.length })
                + (nearName ? ' · ' + i18n.t(lang, 'teamNearStation', { name: nearName }) : '');
              return { code: tm.code, name: tm.name || tm.code, meta: metaLine };
            });
            self.setData({ nearby: rows, nearbyMsg: rows.length ? '' : i18n.t(lang, 'teamNearbyEmpty') });
          })
          .catch(function (e) { self.errToast(e); self.setData({ nearbyMsg: '' }); });
      },
      fail: function () { self.setData({ nearbyMsg: i18n.t(lang, 'teamNearbyNeedLoc') }); }
    });
  },
  onNearbyTap: function (e) {
    var code = e.currentTarget.dataset.code;
    var name = e.currentTarget.dataset.name;
    var self = this;
    wx.showModal({
      title: this.data.t.teamJoinThis, content: i18n.t(this.data.lang, 'teamConfirmJoin', { a: name }),
      confirmText: this.data.t.teamJoin, cancelText: this.data.t.cancel,
      success: function (res) { if (res.confirm) self.joinCore(code); }
    });
  },
  /* ---------- 已组队操作 ---------- */
  onToggleOpen: function (e) {
    var open = !!e.detail.value;
    var siteId = content.currentSiteId();
    var mine = teamapi.myTeam(siteId);
    if (!mine) return;
    var self = this;
    teamapi.setOpen(siteId, mine.code, open)
      .then(function (team) { self.applyTeam(team); })
      .catch(function (err) { self.errToast(err); self.fetchState(); });
  },
  onToggleSharePos: function (e) {
    var share = !!e.detail.value;
    this.setData({ sharePos: share });
    var siteId = content.currentSiteId();
    var mine = teamapi.myTeam(siteId);
    if (mine) { mine.sharePos = share; teamapi.saveMyTeam(siteId, mine); }
    this.reportMine(); /* 立刻同步一次：关掉时把服务端存的位置清掉 */
  },
  onLeave: function () {
    var self = this;
    wx.showModal({
      title: this.data.t.teamLeave, content: this.data.t.teamLeaveConfirm,
      confirmText: this.data.t.confirm, cancelText: this.data.t.cancel,
      success: function (res) {
        if (!res.confirm) return;
        var siteId = content.currentSiteId();
        var mine = teamapi.myTeam(siteId);
        var done = function () {
          teamapi.clearMyTeam(siteId);
          self.setData({ inTeam: false, team: null, members: [], cardImg: '', inviteImg: '' });
          self.toast('teamLeft');
        };
        if (mine && mine.code) teamapi.leave(siteId, mine.code).then(done).catch(done);
        else done();
      }
    });
  },
  onShareAppMessage: function () {
    var mine = teamapi.myTeam(content.currentSiteId());
    var code = mine ? mine.code : '';
    return {
      title: this.data.t.teamShareText,
      path: '/pages/team/team?site=' + content.currentSiteId() + (code ? '&team=' + code : '')
    };
  },
  /* 朋友圈分享（0.4.11 补齐）：不带小队码、只带景区落点；好友邀请仍走上面的 onShareAppMessage */
  onShareTimeline: function () {
    return { title: share.title(), query: share.query(), imageUrl: share.image() };
  },
  /* ---------- 同行纪念卡（canvas 方卡） ---------- */
  onMakeCard: function () {
    if (!this.data.canCard) return this.toast('teamCardNeed');
    var lang = this.data.lang;
    var t = this.data.t;
    var meta = content.site();
    var theme = (meta && meta.themeColor) || '#b3541e';
    var siteName = meta && meta.name ? meta.name[lang] : '';
    var team = this.data.team || {};
    var W = 360;
    var ctx = wx.createCanvasContext('teamcard', this);
    ctx.setFillStyle('#fffdf6'); ctx.fillRect(0, 0, W, W);
    ctx.setFillStyle(theme); ctx.fillRect(0, 0, W, 88);
    ctx.setFillStyle('#ffffff'); ctx.setTextAlign('center');
    ctx.setFontSize(20); ctx.fillText(siteName + ' · ' + t.teamCardTitle, W / 2, 38);
    ctx.setFontSize(11); ctx.fillText(t.teamCardSub, W / 2, 64);
    ctx.setFillStyle('#3d3125'); ctx.setFontSize(18);
    ctx.fillText(team.name || '', W / 2, 124);
    var d = new Date();
    var pad = function (n) { return (n < 10 ? '0' : '') + n; };
    ctx.setFontSize(11); ctx.setFillStyle('#8a7a5f');
    ctx.fillText(d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()), W / 2, 148);
    /* 全员上卡（2026-11-21 Bruce 定）：每位成员小人形象＋名字并排入卡，
       不再只是名字列表；≤6 人自适应一排（≤3）/两排（4–6）。 */
    var members = this.data.members;
    var nm = members.length || 1;
    var cols = nm <= 3 ? nm : 3, rows = Math.ceil(nm / cols);
    var areaY = 162, areaH = 166, cellW = W / cols, rowH = areaH / rows;
    var fitSize = function (text, size, maxW) {
      ctx.setFontSize(size);
      while (size > 8 && ctx.measureText(text).width > maxW) { size -= 1; ctx.setFontSize(size); }
      return size;
    };
    members.forEach(function (m, i) {
      var ccx = (i % cols) * cellW + cellW / 2;
      var ry0 = areaY + Math.floor(i / cols) * rowH;
      var figH = rows === 1 ? 88 : 44, figW = figH * 240 / 529;
      ctx.drawImage('/assets/me.png', ccx - figW / 2, ry0, figW, figH);
      ctx.setTextAlign('center'); ctx.setFillStyle('#3d3125');
      fitSize(m.name, rows === 1 ? 13 : 11, cellW - 10);
      ctx.fillText(m.name, ccx, ry0 + figH + (rows === 1 ? 18 : 14));
      ctx.setFillStyle('#b3541e');
      fitSize(m.progressText, rows === 1 ? 10 : 9, cellW - 10);
      ctx.fillText(m.progressText, ccx, ry0 + figH + (rows === 1 ? 34 : 27));
    });
    ctx.setTextAlign('center'); ctx.setFillStyle('#b3541e'); ctx.setFontSize(11);
    ctx.fillText('花歌 FlowerSong · ' + siteName + ' ' + t.teamTitle, W / 2, W - 22);
    var self = this;
    ctx.draw(false, function () {
      wx.canvasToTempFilePath({
        canvasId: 'teamcard', destWidth: 1080, destHeight: 1080,
        success: function (res) { self.setData({ cardImg: res.tempFilePath }); },
        fail: function () { self.toast('teamSaveFail'); }
      }, self);
    });
  },
  onSaveCard: function () {
    if (!this.data.cardImg) return;
    var self = this;
    wx.saveImageToPhotosAlbum({
      filePath: this.data.cardImg,
      success: function () { self.toast('teamSaved'); },
      fail: function () { self.toast('teamSaveFail'); }
    });
  },
  /* ---------- 结伴邀请卡：发朋友圈招人；二维码按景区生成
     （teamapi.joinUrlFor：胜利街=网页版链接、其余=join.html 落地页），
     朋友也可直接在小程序内扫码进队。队伍解散/过期后短码自然失效，
     卡面不写额外承诺。 ---------- */
  /* 邀请卡横幅按当前景区走：优先下载本景区导览图（清单 guideMap），
     拿不到才回落包内胜利街图（全站标配 2026-11-24，不再写死胜利街） */
  onMakeInvite: function () {
    var team = this.data.team;
    if (!team || !team.code) return;
    var meta = content.site();
    var self = this;
    var gm = meta && meta.guideMap;
    if (gm && /^https?:/.test(gm)) {
      wx.downloadFile({
        url: gm,
        success: function (r) {
          if (r.statusCode === 200 && r.tempFilePath) self.drawInvite(r.tempFilePath, true);
          else self.drawInvite('/assets/guide-map.jpg', false);
        },
        fail: function () { self.drawInvite('/assets/guide-map.jpg', false); }
      });
    } else {
      this.drawInvite('/assets/guide-map.jpg', false);
    }
  },
  drawInvite: function (bannerPath, bannerRemote) {
    var team = this.data.team;
    if (!team || !team.code) return;
    var lang = this.data.lang;
    var t = this.data.t;
    var meta = content.site();
    var theme = (meta && meta.themeColor) || '#b3541e';
    var siteName = meta && meta.name ? meta.name[lang] : '';
    var W = 360;
    var ctx = wx.createCanvasContext('invitecard', this);
    ctx.setFillStyle('#fffdf6'); ctx.fillRect(0, 0, W, W);
    ctx.setFillStyle(theme); ctx.fillRect(0, 0, W, 52);
    ctx.setFillStyle('#ffffff'); ctx.setTextAlign('center');
    ctx.setFontSize(15); ctx.fillText(siteName + ' · ' + t.teamInviteHead, W / 2, 33);
    /* 导览图带：本景区图整幅填 332×92；回落包内图（2000×1120）居中裁切 */
    if (bannerRemote) ctx.drawImage(bannerPath, 14, 62, 332, 92);
    else ctx.drawImage(bannerPath, 0, 289, 2000, 542, 14, 62, 332, 92);
    ctx.setFillStyle('#7a4a21'); ctx.setFontSize(20);
    ctx.fillText(t.teamInviteHead, W / 2, 184);
    ctx.setFillStyle('#3d3125'); ctx.setFontSize(14);
    ctx.fillText(team.name || '', W / 2, 208);
    ctx.setFillStyle('#b3541e'); ctx.setFontSize(12);
    ctx.fillText(i18n.t(lang, 'teamInviteLine', { name: siteName }), W / 2, 230);
    /* 二维码（左）＋短码（右） */
    var joinUrl = teamapi.joinUrlFor(content.currentSiteId(), meta, team.code);
    var qSize = 88, qx = 44, qy = 246;
    var qrOk = false;
    try {
      var q = qrcode(0, 'M'); q.addData(joinUrl); q.make();
      var n = q.getModuleCount(), cell = qSize / n;
      ctx.setFillStyle('#ffffff'); ctx.fillRect(qx - 6, qy - 6, qSize + 12, qSize + 12);
      ctx.setFillStyle('#26221c');
      for (var r = 0; r < n; r++) for (var c = 0; c < n; c++)
        if (q.isDark(r, c)) ctx.fillRect(qx + c * cell, qy + r * cell, cell + 0.6, cell + 0.6);
      qrOk = true;
    } catch (e) { qrOk = false; }
    if (!qrOk) {
      ctx.setFillStyle('#8a7a5f'); ctx.setFontSize(9); ctx.setTextAlign('left');
      ctx.fillText(joinUrl, qx, qy + 40);
    }
    ctx.setTextAlign('left'); ctx.setFillStyle('#8a7a5f'); ctx.setFontSize(10);
    ctx.fillText(t.teamCode, 156, 268);
    ctx.setFillStyle('#3d3125'); ctx.setFontSize(21);
    ctx.fillText(team.code.split('').join(' '), 156, 296);
    ctx.setFillStyle('#8a7a5f'); ctx.setFontSize(10);
    ctx.fillText(t.teamInviteScan, 156, 320);
    ctx.setTextAlign('center'); ctx.setFillStyle('#b3541e'); ctx.setFontSize(10);
    ctx.fillText('花歌 FlowerSong · ' + siteName + ' ' + t.teamTitle, W / 2, W - 10);
    var self = this;
    ctx.draw(false, function () {
      wx.canvasToTempFilePath({
        canvasId: 'invitecard', destWidth: 1080, destHeight: 1080,
        success: function (res) { self.setData({ inviteImg: res.tempFilePath }); },
        fail: function () { self.toast('teamSaveFail'); }
      }, self);
    });
  },
  onSaveInvite: function () {
    if (!this.data.inviteImg) return;
    var self = this;
    wx.saveImageToPhotosAlbum({
      filePath: this.data.inviteImg,
      success: function () { self.toast('teamSaved'); },
      fail: function () { self.toast('teamSaveFail'); }
    });
  },
  toggleLang: function () {
    var app = getApp();
    app.setLang(app.getLang() === 'zh' ? 'en' : 'zh');
    this.refresh();
    this.fetchState();
  }
});
