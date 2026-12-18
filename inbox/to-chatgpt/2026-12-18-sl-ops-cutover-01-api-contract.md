# SL-OPS-CUTOVER-01 补件一 · 生产接口契约、版本标识、授权角色与会话规则（脱敏）

- 基于：总账 BF-3D-LEDGER v21、我方回传信 e33427e、你方补件请求 305cc3d；Bruce 已于 2026-12-18 12:15 PT 批准按脱敏口径提供。
- 来源：2026-12-18 我方对 118 现行生产环境只读勘察（只看代码结构与数据结构，未导出任何真实数据内容）。
- 脱敏口径：本包只含结构与规则。不含真实账号、口令、密钥、令牌、会话值、用户数据、订单正文与生产备份。文中出现的口令一律以「内部统一口令（值不随包）」指代。

## 一、版本标识（现行生产 vs 已测新版）

| 对象 | 现行形态 | 版本标识方式 |
|---|---|---|
| 生产运营后台服务 | shengli-ops.service：Python 标准库 http.server 单文件服务（/opt/shengli-ops/ops.py，约 4079 行），监听 127.0.0.1:8121；nginx 以 /ops/ 提供前端静态（/var/www/shengli-ops-debug）、/ops/api/ 剥前缀反代到 8121 | 无语义版本号；以文件备份戳序列（ops.py.bak-YYYYMMDD-*）与数据版本号为准 |
| 生产数据版本 | scenic-config 主配置内 ssotMeta.dataVersion（整数） | 每次成功保存 +1，保存响应回传该值 |
| 单店记录版本 | shopsMaster 每条记录的 version（整数） | 该店每次保存 +1；保存响应回传 shopVersions（按店 ID 的版本映射） |
| 导览内容清单 | scenic-content 服务（127.0.0.1:8111）manifest.json 的 version（整数，现行值不随包，量级为十位数） | 每次保存 +1 |
| 已测新版后台 | SL-OPS-UNIFY UAT：Node serve.mjs，127.0.0.1:8032，uat.timedoor.cn，隔离验收壳（写死单席位＋自有 SQLite 样本库） | 无生产版本标识；生产构建需你方新建版本标识并在回信中声明 |
| 游客端导览 | 正式站静态页 /var/www/shengli（/guide/ 与根站同源） | 页面与 JSON 均 no-store，无构建号；以数据内 dataVersion/version 识别新旧 |
| 微信小程序 | 正式版 0.4.65、体验版 0.4.69（以微信平台为准） | 微信平台版本号 |

新旧客户端识别：现行体系**没有** UA／客户端版本头协商机制。后台前端与接口同源同部署、随服务一起更新；导览与小程序只读已发布数据，靠数据内的 dataVersion／version 字段判断新旧。新版如需客户端识别，请在生产构建中新建并在迁移方案里写明，不要假定现行已有。

## 二、接口契约（运营后台，服务内路径；对外经 nginx /ops/api/ 前缀）

统一响应包络：JSON `{ok: bool, error?: string, ...}`；失败用 HTTP 400（格式/校验）、401（未登录）、403（口令错）、404、413（上传超限），error 为中文文案。写操作服务端全局锁串行化。

### 2.1 平台运营侧（需运营会话，见第三节）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | /auth | {code} 验内部统一口令 → 建服务端会话，Set-Cookie ops_auth（见第三节） |
| GET | /whoami | {authed: bool} |
| GET | /data | 运营面板聚合数据（统计侧只读聚合：来访计数、熟悉度、问答留存等） |
| GET | /scenic-config | 全量主配置 {scenic:{shengli:{…56 个分节}}}，附 dataVersion |
| POST | /scenic-config | 增量保存：{shengli:{…按组增量}}，分组合并→校验→派生→版本号+1→落盘＋镜像正式站；响应 {ok, scenic, dataVersion, shopVersion, derived, derivedCount, deletedShops, sync} |
| POST | /scenic-config-rollback | 恢复上一版（.prev.json） |
| GET/POST | /stories-config | 故事配置读／存（结构见补件二）；POST /stories-config-rollback 回滚 |
| GET/POST | /route-cal | 路线校准 {version, updated, path:[[x,y],…]} 读／存 |
| GET/POST | /roadnet-cal | 路网校准 {version, updated, lines} 读／存 |
| GET | /smartloc-params | 定位参数公开读（导览端亦可读）{version, updated, params} |
| POST | /smartloc-config | 定位参数存（需登录）；POST /smartloc-config-rollback 回滚 |
| GET | /guide-map | 读 scenic-content manifest 的 site 与 version |
| POST | /guide-map-upload | multipart 上传导览底图：新文件落盘→manifest.site.guideMap 指向新 URL→manifest 保存（version+1）；响应 {ok, url, version} |
| POST | /upload-img | 图片上传至对象存储：原件恒留＋自动生成展示版（长边≤1600、JPEG q82）；响应 url 指展示版、origUrl 指原件 |
| POST | /upload-basemap | 底图上传，同上引用方式 |
| GET | /dashboard 、/dashboard-export | 运营看板数据／CSV 导出 |
| GET | /askdata 、/askdata/detail | 游客问答留存列表／详情（结构见补件二 ask_records） |
| GET | /ssot-check（亦可 /ops/api/ssot-check） | SSOT 一致性检查：主表与派生（目录、线路站点、店铺编辑视图）对账结果 |
| GET | /content-base | 内容底座聚合（manifest 站点与站点清单摘要） |

### 2.2 店主侧 portal（店主会话，见第三节）

| 方法 | 路径 | 说明 |
|---|---|---|
| POST | /portal/auth | {code}（本店访问码）→ 建店主会话，Set-Cookie portal_auth |
| GET | /portal/me | 本店可见视图：PORTAL_VIEW 字段集（id, name, category_id, visible, version, updated_at, hours, openStatus ＋ 可编辑字段）＋最近 10 条发布历史 |
| GET | /portal/ask-summary | 本店问答留存摘要 |
| GET | /portal/admin/shops | 店铺清单（运营侧巡检用） |
| POST | /portal/draft | 存草稿 {fields}（仅可编辑字段，见第三节） |
| POST | /portal/draft/discard | 弃草稿 |
| POST | /portal/publish | 草稿发布：走与运营侧同一 SSOT 保存通道（校验→派生→版本号→操作日志），留 before/after 快照入 history；响应 {ok, before, after} |
| POST | /portal/rollback | 以 history 末条 before 快照回滚本店可编辑字段 |
| POST | /portal/upload | multipart 图片（≤12MB，仅 jpg/png/webp/gif 且验文件头魔数）→ 对象存储键 shops/shengli/<shopId>/<时间戳>-<随机后缀>.<ext>；响应 {ok, url, version} |

### 2.3 游客侧（无账号，供迁移时理解读取面，详见补件三）

- 导览页静态读：scenic-config.json、shops.json、stories-config.json、story-voice-status.json、timegate-scenes.json、route-cal.json、roadnet-cal.json（全部 no-store）。
- 游客交互 API：站点 /api/ 与 /guide/api/ 反代至游客数据服务（127.0.0.1:8109），端点含 book（预订提交）、fam／famstate（熟悉度读写）、link、companion/* 等；/api/loc 与 /ws/ 反代定位中继（127.0.0.1:8110）。
- 店铺共编服务（shengli-data.service，/opt/shengli-data/server.py）：GET /shops、/activities、/changelog、/files/<…>；POST /auth、/save、/upload、/activities(/update|/delete)。其 data.json 结构见补件二第 12 节。

## 三、授权角色与会话校验规则（只写规则，不给任何凭据值）

1. **平台运营（admin）**：单一内部口令门（内部统一口令，值不随包提供）。
   - 登录：POST /auth {code}，服务端比对通过后生成随机令牌（secrets.token_urlsafe(32) 量级），写入服务端会话表 sessions.json，结构 {令牌: 过期时间戳}；有效期 180 天。
   - 凭据载体：Cookie `ops_auth`（Path=/ops、HttpOnly、SameSite=Lax、Max-Age=15552000）或请求头 `X-Ops-Auth`。
   - 校验：每个受保护请求逐请求查服务端会话表，令牌存在且未过期才放行；无前端自判。
2. **店主（owner）**：按店分配访问码，服务端只存哈希：portal.json 的 owners{shopId: {codeHash: sha256("shengli-portal:"+访问码), label}}。
   - 登录：POST /portal/auth 验码 → 会话存 portal.json 的 sessions{令牌: {exp, role:"owner", shop:<店铺ID>}}；载体 Cookie `portal_auth` 或请求头 `X-Portal-Auth`。
   - 权限边界：店主只能读写本店，字段白名单 PORTAL_EDITABLE = hoursWeekly、hoursTemp、bookingPaused、menuImages、img、photos；读视图 PORTAL_VIEW（见 2.2）。越界字段在服务端被忽略/拒绝，不靠前端隐藏。
3. **统一权限引擎影子接入**：perm-shadow.json {enabled, actor_id, key, url}（值不随包）控制；开启时，仅对来自 /ops-debug/ 且已过运营登录的写请求，额外送统一权限引擎 authorize 做影子校验——只记录、不拦截，引擎不可用/超时静默跳过。新版生产构建应把该影子位升级为正式接入点，迁移方案里请写明打算。
4. **游客（visitor）**：无账号。浏览器本地生成随机 sid 作为熟悉度/头像/集章等游客数据的关联键；属游客自愿提供的数据，与运营/店主身份体系完全隔离。
5. **共编服务（shengli-data）**：自有 /auth，口令以「哈希＋盐」形式存 config.json（仅字段名 pw_hash、salt；值不随包），与运营单码门是两套独立校验，迁移时勿混。
6. **新版 UAT**：单一 Basic 共享口令＋代码写死单席位（验收测试/manager）＋trial 合同——仅隔离验收用，生产构建不得沿用。

## 四、保存、版本冲突与删除规则

- **无客户端乐观锁**：现行保存不传 baseVersion、无 409 冲突码。冲突收敛靠服务端：全局锁串行化＋按「组」增量合并（categories、shopsMaster、facilitiesMaster、portalContent、tgScenes 等分组处理器各自校验合并），未提交的组保持原值；布尔开关与已存在的数值键按类型接受，新开关可直接加（不用改后端）。
- **校验失败整单拒绝**：任一组校验不过 → 400＋中文原因，不落盘、不升版本。
- **版本号只由服务端自增**：全局 dataVersion +1；单店 version +1；响应回传供前端对齐。
- **落盘与回退**：临时文件＋原子替换；每次落盘前旧版自动留 <文件>.prev.json；各配置有专用 rollback 接口恢复上一版；SSOT 操作日志 ssot-oplog.jsonl 逐行追加 {shopId, fields, …}（删除记 fields:["(deleted)"]）。
- **删除分两类**：①主表硬删：shopsMasterDelete（单次≤50）删主表并级联清 shopEdits、routeStops、extraShops、markerPos 中该店引用，oplog 留痕；②内容软删：进 recycleBin（结构见补件二），可恢复；店铺停用优先用 visible=false（隐藏不删数据）。
- **店主发布历史**：portal.json history{shopId: [{ts, actor, action, before, after}]}，每店保留最近 50 条；回滚取末条 before。

## 五、上传素材引用方式

- 数据里只存 URL 引用，永不存二进制本体。
- 图片：原件恒留，展示版自动生成；字段存展示版 URL，原件 URL 单独字段（origUrl）备查。
- 导览底图：每次上传生成带时间戳的新文件、不覆盖同名旧文件；manifest.site.guideMap 指向新 URL，旧图自然退役（无同 URL 覆盖更新，CDN/浏览器缓存不会吃旧图）。
- 店主图片：对象存储键含店铺 ID 与时间戳＋随机后缀，天然不撞名。
