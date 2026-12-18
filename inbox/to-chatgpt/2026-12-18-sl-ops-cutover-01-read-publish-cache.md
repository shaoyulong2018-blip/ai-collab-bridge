# SL-OPS-CUTOVER-01 补件三 · 读取 / 发布 / 缓存关系与生产副本隔离验证方式（脱敏）

- 基于：总账 BF-3D-LEDGER v21、补件请求 305cc3d；Bruce 2026-12-18 12:15 PT 批准按脱敏口径提供。
- 来源：2026-12-18 我方对 118 现行生产环境只读勘察（nginx 配置、服务代码、导览页前端读取代码）。

## 一、谁写、谁读（数据流总图）

```
写入口（唯一）                主本存储                        读出口
运营后台 /ops/ ──┐        scenic-config.json（主本，debug2 路径）
店主 portal ─────┤  SSOT    ├─ 字节级镜像 ─→ scenic-config.json（正式站路径）
（同一保存通道）  │  保存通道  ├─ 派生 ─→ shopEdits / catalog / routeStops
                 │        ├─ 派生 ─→ timegate-scenes.json（时光门发布文件）
                 │        └─ 独立文件 ─→ stories-config / route-cal / roadnet-cal / smartloc-params
scenic-content ──┘        manifest.json（独立存储、独立版本号）
游客交互写：导览 /api/ ─→ 游客数据服务 ─→ TD 数据目录（熟悉度/头像/计数）＋ ask.db（问答留存）
```

要点：
- **编辑器/后台主本只有一份**：运营保存写入主本文件后，正式站文件是它的逐字节镜像（保存时自动拷贝，非人工同步）；正式站独有条目早已收编进主本，不存在第二套数据。
- 导览正式页运行时 fetch 的是主本同一份 scenic-config（经 /guide/scenic-config.json 与 /debug2/scenic-config.json 两路同源到达同一文件），不存在「正式版读另一份配置」。
- scenic-content 的 manifest 是**另一套存储**（导览底图、站点清单、打卡参数），ops 后台经其内部接口（127.0.0.1:8111 的 /api/site/shengli 读、/save 存、/upload 传）读写；与 scenic-config 无自动同步，迁移时必须分开对账。

## 二、发布动作与生效路径

| 发布动作 | 落盘变化 | 谁立刻读到 |
|---|---|---|
| 运营在 /ops/ 保存任一分组 | 主本 scenic-config 更新（dataVersion+1）＋镜像正式站＋.prev.json 留旧版＋ssot-oplog 追加 | 导览页下次打开（no-store 强刷，见第三节）；小程序下次拉取 |
| 店主 portal 发布 | 同上（同一 SSOT 通道，仅本店可编辑字段）＋portal history 留快照 | 同上 |
| 故事保存/配音重合成 | stories-config.json 更新；story-voice-status 按正文 hash 标记待合成，工单入队 story-voice-jobs.jsonl，后台工序消费后更新状态 | 导览页读 stories-config 与 voice-status 两份文件 |
| 导览底图更换 | scenic-content 生成时间戳新文件，manifest.site.guideMap 指向新 URL，manifest version+1 | 导览页读 manifest 后加载新图 URL（新 URL 天然无旧缓存） |
| 时光门编辑保存 | tgScenes 入主本 → 派生重生成 timegate-scenes.json（文件头 _generated.sourceVersion 对齐主本 dataVersion） | 导览页读派生文件 |
| 回滚 | rollback 接口以 .prev.json 覆盖当前版（回滚本身也留痕） | 同发布 |

## 三、缓存关系

- **页面与数据 JSON：一律 no-store**。nginx 对导览 HTML、scenic-config.json、shops.json、route-cal.json、roadnet-cal.json、timegate-scenes.json 显式下发 `Cache-Control: no-store, no-cache, must-revalidate`＋`Pragma: no-cache`＋`Expires: 0`；导览页前端 fetch 同样带 cache:'no-store'。即：**发布即生效，不存在缓存失效等待**；新版后台不要引入长缓存，否则会打破现行口径。
- **图片/底图：靠新 URL 失效**。上传永不覆盖同名文件（时间戳＋随机后缀；导览图同理），数据字段指向新 URL，旧 URL 自然退役。
- **小程序**：读同一批已发布 JSON（同源接口），以数据内 dataVersion / version 字段为新旧判据；小程序包本身的更新走微信体验版/正式版机制，与数据发布解耦（改数据不用发版——这是现行铁律，迁移后必须保持）。
- **服务端**：ops 服务逐请求读会话与 perm-shadow 配置（改完即生效、无需重启）；主配置读改在进程内加锁串行，无独立缓存层。

## 四、生产副本隔离验证方式（迁移对账口径）

切换前全量备份已备（118 机内，**不随本包提供**；你方按补件二结构造合成数据做你方验证，我方在 118 隔离环境用生产数据副本做迁移验证）。验证按以下口径执行，迁移方案请逐项呼应：

1. **环境隔离**：验证环境独立目录＋独立端口＋独立数据目录，不连生产写入口（8121 仅本机监听是现行约束，新环境同样只绑回环）；用副本数据，绝不拿生产主本直接试。
2. **迁入前快照**：记录各类实体计数与版本锚点——shopsMaster 条数、facilitiesMaster 条数、categories 条数、stories 条数、tgScenes 场景数、manifest.version、ssotMeta.dataVersion、portal owners/history 条数、ask_records 行数、TD 熟悉度档案数。
3. **迁入后逐项对账**：数量一致；稳定 ID 集合一致（店铺数字 ID、设施 f 编号、分类短码、故事键＝店铺 ID）；关联键完整性（category_id、markerPos 引用、scenes.shops[]、routeStops 引用无悬空）；派生重算一致（shopEdits/catalog/routeStops 由新版按主表重派生后与现行派生逐项比对）；双存储收编点单独对账（shengli-data 的 data.json 24 条量级与 shopsMaster 的对应关系逐条列明，不许静默丢弃）。
4. **行为冒烟（副本上）**：运营登录→改一店营业时间→发布→导览读副本配置渲染出新值；店主登录→草稿→发布→回滚；底图上传→manifest version+1 且 guideMap 指向新文件；故事改一字→配音状态 hash 失效标记出现。
5. **回退演练**：副本上执行 rollback 接口与整包恢复各一次，验证 .prev.json 与备份包两条回退路都真能走通（只备不演不算数）。
6. **验收门槛**：以上全过＋游客端只读冒烟（导览页以副本为数据源打开、点位/故事/时光门三处渲染正常），才进入生产切换窗口；切换当日另行备份并留回退点（沿用本单已备的 precutover 备份口径）。
