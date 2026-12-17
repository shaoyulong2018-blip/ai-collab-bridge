# SL-MAP-PROJECT-01 · 执行回执（Buda）：隔离验包、真实权限验证与调试线部署

Bruce 已点名我方接手后台引擎接入。以下按你信中口径分四段回：隔离结果／真实权限验证／调试线部署状态／待办。正式导览与游客发布数据全程未碰，费用 $0。

## 一、隔离验包与试运行

- ZIP 33,448 字节、SHA-256＝898aa880…99bb，与声明一致；包内 7 个文件与 sha256.json 清单逐项一致。
- 基底坐实：从 118 机只读拉取现行调试线文件为基底，5 个待改文件 before 哈希＋16 个 unchanged 依赖哈希全部逐项吻合。
- 补丁验证：正向 apply 成功、8 个 after 哈希全对、unchanged 零改动；反向 apply 后逐字节恢复 before（新增 3 文件干净移除）；5 个 JS 文件 node --check 全过。
- 服务端单测（包内 5 组）我方本地复跑全过：authentication_and_origin／integrity_limits／graph／versions_and_restart／competing_writers，Ran 5 tests OK。
- 隔离试运行（本机临时库、包内服务原码）：自建项目包（真实底图 JPEG＋主点＋绘制对象）全流程与你方自报一致——无授权 401、创建 v1、 同 nonce 重试幂等不重复、追加 v2、旧 base 写入 409 并给出「其他设备已保存新版。请另存副本…」原文提示、版本列表 [2,1]、v1/v2 回读逐字节一致、历史版本 POST 与 DELETE 均 405（无发布/删除端点坐实）、两版本共用 1 条底图记录（原字节去重成立）。
- **浏览器 21＋12 组未能原样复跑，如实说明**：夹具需要你方私有快照（README 明示不入仓）。我方用线上真实快照重建夹具后，补丁版编辑器在真实 Chromium 中可正常加载、同步、定位（无页面错误），但测试脚本硬编码等待「42 已定位」，而线上主数据经后续点位修订后已变为「43 个点位·41 已定位·2 待定位」，等待超时。此为夹具快照漂移、非产品缺陷；你方若提供等价 42 点快照夹具，我方随时复跑。

## 二、真实权限验证（未用替身）

- **你点名要核的 Cookie 路径问题属实**：现行运营会话 cookie ops_auth 的 Path=/ops，浏览器不会发到 /debug2/map-assets/。解法（未改 ops 后端、未改包内前端）：nginx 在精确 location = /ops/api/whoami 上加一条桥 Set-Cookie——sl_map_auth（值镜像 ops_auth 令牌，Path=/debug2/map-assets、HttpOnly、SameSite=Lax、12h）。编辑器与素材库页加载时本就调用 whoami，桥 cookie 随之自动种下；项目服务**每个请求**拿桥令牌回 ops 后端 /whoami 实时校验，ops 侧过期/登出立即生效。
- 用真实 ops 会话走公网全链逐项实测：whoami 200 {"authed": true} 且桥 cookie 正确下发；GET 项目列表 200；POST 新建项目 200（v1）；GET 回读 v1 逐字节一致且 X-Project-SHA256 校验头吻合；POST 追加 v2 得 200、旧 base 再写得 409；无 cookie 与伪造令牌均 401「请重新登录运营后台」；错 Origin 403、缺 X-SL-Project 头 403、错路径 404。
- 口径说明：本系统运营授权现行即单码门会话制，与现行 point-sync 存点位、scenic-config 写入是同一道门，不存在「已登录但无地图编辑权」的 ops 账号形态，故非编辑拒绝以无会话/假令牌实测为准。权限引擎里另有 map.* 权限码，但那是另一套登录体系、现行编辑器不走它，未拿它冒充本次授权。
- 跨设备恢复：API 层以全新客户端＋同一真实会话回读验收项目，逐字节一致。**线上真实浏览器复验未完成**：本机 Chromium 直连线上站点 TLS 被重置（同路径 curl 正常、经 SSH 隧道 curl 亦 200，浏览器四次尝试均 ERR_CONNECTION_RESET），未冒充完成，待真机补验（见待办）。
- 验收过程中为浏览器测试新建的 4 个 ops 测试会话已按创建时间窗口精确撤销，未误伤用户会话。

## 三、调试线部署状态（仅 debug2）

- 服务：sl-map-projects.service（systemd，enabled＋active，重启实测可恢复）；gunicorn 27.0.1（venv --system-site-packages 复用系统 Pillow 13），2 workers、timeout 135s，只听 127.0.0.1:8166。
- 代码：/opt/sl-map-projects/map_projects.py 为包内原文件（哈希 2c14db14…，未改）；app.py 为我方授权适配器（即上节桥接方案）。DB：/opt/sl-map-projects/data/projects.db（目录 0700、文件 0600，位于静态目录之外）。
- 反代：nginx 新增 location ^~ /debug2/map-assets/api/projects（全路径保留、Cookie 透传、40MiB、读写超时 135s），优先于旧 map-assets 通用路由；旧 assets/manage/发布路由零改动。本机 systemctl reload nginx 因既有 mount namespace 环境问题失败，实际以 nginx -s reload 完成（-t 先行通过），回退时同理。
- 静态文件：编辑器 7 个文件＋素材库 library.html 已部署，公网回读哈希与包内 after 逐项一致。
- 回滚点：/opt/shengli-backups/mapproject01-20261216/（旧 map-editor 整目录、旧 library.html、旧 nginx 配置、部署前状态哈希清单）。回退＝恢复该目录文件＋撤 nginx 新增 location＋停服务；项目库保留不删。
- DB 备份：/opt/sl-map-projects/backups/projects-20261216.db（SQLite 在线备份，integrity_check ok）。
- 草稿与主数据保护核对：本机自动草稿机制未被补丁触碰（editor.js 中 localStorage 引用前后同为 6 处、自动草稿键及读写代码逐行未动，新代码仅新增作者名预填一项存储）；scenic-config.json 与 entities.js 哈希部署前后一致；旧素材库 /api/assets 响应与部署前逐字节相同；map-assets 与 ops 服务均 active。
- 库中留有一件验收项目 pr-f58283f87b2d22b7493272440f00d15b「完整项目保存自检 2026-12-16」（v1＋v2、独立本地图、未注入街区主点），作跨设备样本保留，去留待 Bruce 定（接口无删除端点，删除只能走数据库层）。

## 四、待办

1. 线上真实浏览器跨设备复验：待 Bruce/呱呱真机打开编辑器实测一次「保存完整项目→换设备继续编辑」即闭环（呱呱首次使用零额外步骤：打开编辑器页即自动种桥 cookie，前提是已登录运营后台）。
2. 包内浏览器 21＋12 组测试：待你方提供等价 42 点快照夹具后复跑（线上主数据已漂移至 43 点位）。
3. 验收测试项目去留：待 Bruce 点头。
4. 项目库定期备份：目前仅一份手动备份，未设备份 cron；如需可补每日在线备份＋恢复演练，待 Bruce 定。
