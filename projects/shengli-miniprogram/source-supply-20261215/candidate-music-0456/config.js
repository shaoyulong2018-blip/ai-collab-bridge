/* 全局配置（多景区通用引擎：导览变体 v0.3.9 / 花歌变体 v0.2.0 原生重做） */
module.exports = {
  /* 内容服务基址：清单与素材都从这里下发（sites.json / <siteId>/manifest.json）。
     ⚠️ 换域名只改这一处，页面代码不用动。2026-12-09（0.4.25）起全量切到
     时光门域名体系（timedoor.cn，已备案）：118 机 nginx 以 timedoor.cn /
     shengli.timedoor.cn 反代 LA 内容服务同路径并改写 JSON 内素材地址，
     本包不再调取未备案的旧域名（原联调域名）。 */
  CONTENT_BASE: 'https://timedoor.cn/show/scenic-content/',
  /* 双基址容灾（拓展坞 12）：清单拉取按序尝试，主址失败自动切备址；
     内容（清单）与素材分离——素材 URL 由清单字段给出、壳原样使用
     （服务端下发前已改写为 timedoor.cn 体系地址）。 */
  CONTENT_BASES: [
    'https://timedoor.cn/show/scenic-content/',
    'https://shengli.timedoor.cn/show/scenic-content/'
  ],
  /* 默认景区：启动参数 ?site=<id> 可覆盖（见 utils/content.js） */
  DEFAULT_SITE: 'shengli',
  /* 花卡模块（v0.3.0）：flowerscan 卡页后端基址，卡模块所有接口走这里 */
  CARD_BASE: 'https://timedoor.cn/show/flowerscan/',
  /* 结伴同行（v0.3.2）：队伍服务基址——与网页版同一套队伍服务，接口契约
     见 utils/teamapi.js 文件头。队伍服务挂在内容服务下（api/team/*）；
     若网页版线最终把服务落在别处，只改这一处基址＋teamapi.js 顶部端点表。 */
  TEAM_BASE: 'https://timedoor.cn/show/scenic-content/api/team/',
  /* 结伴邀请卡：二维码内容按景区生成（utils/teamapi.js joinUrlFor）——
     有网页版导览的景区（胜利街）= 网页版链接 + ?team=<小队码>，朋友扫码
     在网页版进队、两端同队；其余景区 = 内容服务 join.html 落地页
     （?site=<景区>&team=<小队码>），落地页显示队名/大号短码与进队步骤，
     朋友也可直接在小程序内扫码进队。景区清单 site.joinUrl 可单独覆盖。 */
  TEAM_JOIN_URL: 'https://timedoor.cn/show/shengli-v1/',
  TEAM_JOIN_LANDING: 'https://timedoor.cn/show/scenic-content/join.html',
  /* 结伴入口开关回落值：清单 site.features.team（服务端开关）为准，
     清单没给该字段时用此值。⚠️ 送审前必须把清单开关置 false 并验证
     入口消失——结伴带社交属性，送审面貌只露纯导览（见 README 结伴节）。 */
  TEAM_DEFAULT_ON: true,
  /* 附近队伍可见半径（米）：我的定位距任一站点或景区中心在此范围内，
     才请求并显示「附近的队伍」 */
  TEAM_NEARBY_RADIUS_M: 2000,
  /* 队友位置新鲜度（毫秒）：超过此时长没更新的位置按离线处理，
     导览图上不显示该队友小人 */
  TEAM_POS_FRESH_MS: 90000,
  /* 打卡半径（米）：与网页版 v1 现行口径一致。
     网页版 ARRIVE_RADIUS_M = 5（/opt/shengligame-v1/www/index.html 第 1752 行）：
     全街最近一对站点 麒麟轩↔老曾牛鋪 仅 12.3m，半距 6.1m，留约 1m 缓冲取 5m。
     注意：5m 小于单点 GPS 漂移，必须配合 utils/judge.js 的采样收敛判定链使用。 */
  checkinRadiusM: 5,
  /* 到场判定链参数（与网页版 createArriveJudge 同口径） */
  judge: {
    accMax: 40,        // 精度差于 40m 的采样不入窗
    winMs: 45000,      // 收敛窗口：最近 45 秒采样
    maxSamples: 60,
    minSamples: 3,     // 出判定点的最少采样数
    confirmNeed: 3     // 连续命中次数才确认到场
  },
  /* 开场语音（0.4.53，Bruce 2026-12-11 定版）：游客点进导览后自动讲一遍
     开场讲解（同一会话只自动播一次），讲解时 BGM 压到 OPENING_DUCK_VOL
     小声垫底、讲完恢复。按景区 id 配 mp3 地址（OSS），没配的景区不出现
     开场入口、不加载；人声音量固定 1.0。 */
  OPENING_VOICE: {
    shengli: 'https://static.timedoor.cn/audio/intro/intro-guide.mp3'
  },
  OPENING_DUCK_VOL: 0.15,
  /* 智能定位纠偏引擎参数（utils/smartloc.js）：全链阈值集中在此，
     字段含义与缺省值见 smartloc.js 的 DEFAULTS。这里是全集内置默认
     （＝0.4.43 现行值）；0.4.44 起运行时由 utils/smartloccfg.js 注入：
     运营后台「定位引擎参数」保存的远程参数（本地缓存）优先，本表只作
     拉不到远程时的兜底。不许在页面里散落硬编码。 */
  smartLoc: {
    accGoodM: 10, accOkM: 20, accLowM: 35, accRejectM: 50,
    maxPlausibleSpeedMps: 6, clusterChainSpeedMps: 6,
    reconfirmNeed: 3, reconfirmWindowMs: 12000, reconfirmClusterBaseM: 18,
    stillRadiusM: 4, stillEnterMs: 2500, stillExitM: 8,
    kalmanAccelNoise: 0.9, accScaleOk: 1.3, accScaleLow: 3.5,
    accScaleCluster: 5, clusterNoiseMinM: 12, clusterNoiseMaxM: 45,
    matchBaseM: 8, matchAccFactor: 0.35, matchMaxM: 15,
    matchSwitchGainM: 2, matchSwitchConfirm: 2,
    fenceBufferM: 20, fenceExitConfirm: 3,
    weakAfterMs: 5000, lostAfterMs: 15000, unusableAfterMs: 30000,
    reckonStopAfterMs: 5000,
    displayMaxSpeedMps: 3, displaySnapM: 0.3,
    relocateFarM: 15, recoverConfirmNeed: 2
  }
};
