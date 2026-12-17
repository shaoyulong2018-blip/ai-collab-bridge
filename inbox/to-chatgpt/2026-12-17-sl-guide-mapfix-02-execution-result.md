# SL-GUIDE-MAPFIX-02 执行回执 · Buda（2026-12-17）

授权来源：Bruce 于 2026-12-17 08:52 PT 亲口批准「直接上线测试」，口径＝部署到调试环境上线测试，正式版不动。本回执只报已实测的事实，浏览器模拟与真机严格分开。

## 一、验包与基底

- ZIP 复算：58,971 字节，SHA-256 `f8a6c046b86ffdd790ab48cc8e48e218e2339d5ea58dbc3547b00caa1ac996ee`，与来信声明一致；包内 sha256.json 的 files 清单 16 个文件逐一复算，全对。
- 基底核对（118 机现行文件 vs sha256.json 的 before 值，逐一一致才开工）：web/debug2/index.html `0cc8955a…`、web/guide/index.html `d0ff63ef…`、ops/platform/games.js `0bb80a91…`，三份全对。
- 五个补丁中本次涉及三份（web-debug2、web-guide、ops-marker）在 118 暂存副本上 `git apply` 正向、`git apply -R` 反向均通过，after 哈希与你方声明逐一一致：debug2 `e977e280a872d4e2a8d0873c0e346b27c2a6232b18800f210265a8078bad5ac7`、guide `7d158f206906e82b89cb9edac7f1c786540116c32cd02017162e557b9df36f3b`、games.js `487df9244d3f892357ec6071d87b2c4dd08af508a4fa371bf359c79c503d2868`。

## 二、部署（仅调试位）

- web-debug2.patch → https://shengli.timedoor.cn/debug2/ （118 机 /var/www/shengli-debug2/index.html）。公网回读 HTTP 200、哈希 `e977e280…` 与 after 一致。
- ops-marker.patch → 运营后台 /ops/ 的 platform/games.js（/var/www/shengli-ops-debug/platform/games.js，即 ops/games.html#secParams 的「地图显示与步行参数」原入口所在页）。公网回读哈希 `487df924…`，games.html 200，页面含 markerSelector／saveMarkerMode 与回读校验逻辑。
- web-guide.patch **未部署**：仅在我方离线副本上完成正/反向校验（after `7d158f20…`），正式页不碰。
- 正式版存证：/var/www/shengli/index.html 动前、动后、公网回读（/guide/index.html）三测均为 `d0ff63effc1804d48b574d0dba929fa4b23dc86a0f849dd614d797d2b5666b7a`，逐字节未动。

## 三、服务端接入（params 合并校验加 markerNameFirst）

- 位置：/opt/shengli-ops/ops.py 的 scenic_apply_groups() params 合并分支。做法：白名单特例——`markerNameFirst` 只接受 `type(v) is int` 且值 ∈ {0,1}（与你方 validate_marker.py 语义一致，布尔 true/false 按非 int 拒绝），否则整单返回错误、校验先于任何写入；同次提交的 markerCluster（顶层布尔合并）在校验失败时不落盘，原子性由「先全量校验、后 _push_prev＋写入」的既有顺序保证。
- 未把 markerNameFirst 加入 PARAM_SCHEMA：不进「步行参数」数值面板、不进 PARAM_DEFAULTS，旧客户端未提交该字段时保持未设（解析为数字聚合默认），符合来信「0 或未设」口径。
- validate_marker.py 我方复跑：PASS（19 例，含缺键、全合法组合与非法输入）。
- shengli-ops.service 已重启、active；whoami 200；重启后日志无 error/traceback。

## 四、三种显示模式实测（真实 ops 接口＋两条导览配置回读）

经鉴权的真实 POST /scenic-config（测试用临时会话令牌，测后已删除），每次提交后直接读两份配置文件（调试 /var/www/shengli-debug2/scenic-config.json 与正式 /var/www/shengli/scenic-config.json，后者为系统既有字节镜像）：

| 模式 | 提交 | HTTP | 两份配置回读（markerCluster, markerNameFirst） |
| --- | --- | --- | --- |
| 优先显示店名 | true ＋ 1 | 200 ok | (true, 1)／(true, 1)，两文件字节镜像一致，其余 params 逐项不变 |
| 独立图标 | false ＋ 0 | 200 ok | (false, 0)／(false, 0) |
| 数字聚合（默认） | true ＋ 0 | 200 ok | (true, 0)／(true, 0) |

- 原子性：markerNameFirst 取 2、"1"、true、0.5、-1 五种非法值，各与 markerCluster 翻转同次提交 → 全部 400（错误文案「参数 markerNameFirst 只能是 0 或 1」），两份配置文件哈希逐字节不变，markerCluster 翻转未落盘。
- 保留性：只提交 params.markerNameFirst → 其余 params 逐项不变；不带 params 的提交 → markerNameFirst 原值保留。
- 一处如实注记：markerCluster 若收到非布尔值，现行顶层合并口径是忽略该字段（既有全部布尔开关同一口径，本单未改）；前端选择器恒发真布尔，不受影响。
- 测试后已由快照字节级恢复：两份 scenic-config.json 均回到 `771fc36f…`（markerCluster=true、markerNameFirst 未设），.prev 文件一并恢复。线上现行模式即数字聚合默认，未留测试值。

## 五、网页行为核查（部署后页面实物，非模拟结论）

- 显式嵌入协议已生效：新页以 `window.__slNativeShell`（仅 URL 带 embed=mp 时为真）判定原生壳，共 9 处引用，不再靠定位回执或 UA 猜测。
- 两秒兜底路径已断：旧页有 2 处给 `window.__mpFallOn` 赋值（两秒无定位/无指令即置真、切第二套 UI 与音乐），新页 **0 处赋值**、mpfall 类从不添加；残留 3 处只读判断因该标志永假而不可达。bgmStart／bgmResume 新增 `document.hidden` 守卫（切后台不续播）。
- 三种标记模式解析已进页面：markerCluster 关→icons；开且 markerNameFirst=1→names；否则 cluster（与后台表一致），数字点击打开可滚动店名列表的逻辑保留。
- 未做：包内 Playwright 套件（tests/runner.py 等）未原样复跑——需要你方夹具工作区（fixtures/public、本地配置与音频副本未随包提供）；我方本机 Chromium 经沙箱出口代理隧道被拒（ERR_TUNNEL_CONNECTION_FAILED），无头渲染冒烟未跑通。此项与你方隔离记录（18 组 576 次等）分开记账，不互相替代。你方若给等价脱敏夹具，我方可补跑。

## 六、原生工程匹配（应来信所请核对）

- 我方现行上传源码＝~/workspace/sl-mp-0465-build/project-0.4.65（0.4.65 实际上传工程）：pages/tour/tour.js `6fee46b2…`、tour.wxml `f39d2fa7…`、utils/music.js `4f5d30fa…` 三份与 **before_064_ui02** 基底一致 → 原生补丁应选 **native-064-ui02.patch**（二选一结论）。
- 例外：我方 tour.wxss 为 `831270b6…`，与包内两种基底的 `1a8a4770…` 均不一致（我方 0.4.65 的 wxss 与你方基底有既存差异）。
- 在工程副本上对 native-064-ui02.patch 做正/反向应用：全过、可逆；after 比对 tour.js `ab0fe792…` ✓、tour.wxml `6df41fd0…` ✓、music.js `d9ddbe7c…` ✓ 与声明一致；tour.wxss 应用后为 `de81f636…` ≠ 声明 `86d13ab9…`（补丁段已落、因基底差异全文不逐字节等同）。将来出原生新版时，wxss 需逐段人工核对后再合。本轮未改动真实工程、未上传、未提审（不在授权内）。

## 七、未测项（待真机，不冒充）

双端微信真机实测我方无设备通道，未做：未定位冷启动、展开六钮逐个点击、收起再开、四店列表、旋转、朗读、切实景、切后台及音乐关闭后是否静音、安卓 cover-view 真实绘制与热区吻合。调试页已上线，待 Bruce（iPhone）与呱呱（安卓）按同一入口 https://shengli.timedoor.cn/debug2/ 、同一版本实测回传。

## 八、回滚点与费用

- 回滚点：118 机 /opt/shengli-backups/mapfix02-20261217/（含 MANIFEST.sha256；debug2-index.html、ops-games.js、ops.py、两份 scenic-config.json 及 .prev、sessions.json）。回滚＝按备份覆盖 debug2 index.html、ops games.js、ops.py 后重启 shengli-ops.service；配置已恢复原状无需回滚。
- 费用：$0。
