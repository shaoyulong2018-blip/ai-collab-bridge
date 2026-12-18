# SL-OPS-CUTOVER-01 补件二 · 数据字典与合成样例（结构保真、内容全虚构）

- 基于：总账 BF-3D-LEDGER v21、补件请求 305cc3d；Bruce 2026-12-18 12:15 PT 批准按脱敏口径提供。
- 来源：2026-12-18 我方对 118 现行生产环境只读勘察所得**字段结构**。所有样例均为虚构合成（假店名、假人名、假 ID 段），仅结构与现行一致；真实数量级仅以量级描述（如「店铺主表约 36 条」），不给真实条目内容。
- 约定：每节标注（以哪个服务/文件为准）、、、。

## 1. 分类 Category

- 运营后台 SSOT（scenic-config 主配置 categories 分节，ops 服务保存校验）
- 数组：{id: string（稳定 ID，英文短码，如 food/shop/culture/service 形态）, name: string, mapIcon: string, catalogIcon: string, color: string（#RRGGBB）, sort: int, defaultStyle: object}
- shopsMaster.category_id → categories.id（走 ID 不走名称）
- 随全局 dataVersion
- 分类删除须先处理其下店铺的 category_id 归属；现行校验不允许悬空引用

```json
{"id": "food", "name": "示例餐饮类", "mapIcon": "bowl", "catalogIcon": "bowl", "color": "#c0392b", "sort": 1, "defaultStyle": {}}
```

## 2. 店铺 Shop（主表 shopsMaster）

- 运营后台 SSOT 唯一主表（scenic-config.shengli.shopsMaster，对象，键＝店铺 ID 字符串；现行约 36 条）。一切目录、图标、线路站点均由此派生，不许第二套
- {id: int, name: string, category_id: string, desc: string, address: string, hours: string（展示串，由 hoursWeekly 派生）, hoursWeekly: {mon|tue|wed|thu|fri|sat|sun: {open, close} 或 {closed: true}}, hoursTemp: object|null（临时调整）, openStatus: string（派生）, img: string（URL）, photos: [string], menuImages: [string], bookingPaused: bool, modules: {<模块键>: {enabled: bool}}, iconOverride: object|null, sort: int, visible: bool, version: int, updated_at: string}
- id（数字、稳定、永不复用）；坐标不在主表内，见第 4 节 markerPos（以店铺 ID 关联）
- 单店 version，保存 +1；全局 dataVersion 同步 +1
- visible=false 隐藏不停数据；硬删走 shopsMasterDelete 级联（见补件一第四节）；内容软删进 recycleBin

```json
{"id": 9001, "name": "示例面馆", "category_id": "food", "desc": "虚构示例店铺，仅供结构对齐", "address": "示例街 1 号", "hours": "09:00–20:00", "hoursWeekly": {"mon": {"open": "09:00", "close": "20:00"}, "tue": {"open": "09:00", "close": "20:00"}, "wed": {"closed": true}}, "hoursTemp": null, "openStatus": "open", "img": "https://example.invalid/shops/9001/main.jpg", "photos": [], "menuImages": [], "bookingPaused": false, "modules": {"aiShopkeeper": {"enabled": false}}, "iconOverride": null, "sort": 10, "visible": true, "version": 3, "updated_at": "2026-01-01 10:00:00"}
```

派生视图（只读、自动生成、不可独立编辑）：shopEdits{shopId: {name, img, icon, compare, _ssotDerived: true}}、catalog（目录）、routeStops[{id, label}]、extraShops{shopId: {name, addr, icon, x, y, hidden}}（编辑器侧补充点位）。

## 3. 设施 Facility（facilitiesMaster）

- 运营后台 SSOT（scenic-config.shengli.facilitiesMaster，对象，键＝f 编号；与 shopsMaster 同构保存）
- {id: string（f0、f1…）, kind: string（wc 卫生间 / pk 停车场 / en 出入口 / vc 游客服务中心 / cul 文化展示）, name: string, cid: string|null（分类 ID）, k1: string, v1: string, k2: string, v2: string（两组键值展示字段）, story: string, iconOverride: object|null, sort: int, status: string, visible: bool, version: int, updated_at: string}
- id；坐标在 markerPos.facs（见第 4 节）；改名级联线路站点中的 fac 引用
- 同店铺：version 单条自增；删除级联清 markerPos 与线路站点引用

```json
{"id": "f90", "kind": "wc", "name": "示例卫生间", "cid": null, "k1": "开放时间", "v1": "08:00–21:00", "k2": "", "v2": "", "story": "", "iconOverride": null, "sort": 90, "status": "active", "visible": true, "version": 1, "updated_at": "2026-01-01 10:00:00"}
```

## 4. 地图工程与坐标

- 运营后台 SSOT（scenic-config 内 baseMaps / baseMapSpec / markerPos / params 分节）＋三个独立校准文件（roadnet-cal、route-cal、smartloc-params，各自带 {version, updated}）
- 唯一世界坐标＝底图画布归一化坐标：markerPos{shops: {shopId: {x: float, y: float}}, facs: {facId: {x, y}}}，x/y 为相对底图画布的归一化值；画布规格 baseMapSpec{artW, artH, canvasW, canvasH, recW, recH, aspect}。永久位置只存这套坐标，不存屏幕像素/百分比
-
- baseMaps: [{id, file, name, srcH, offY, points: {shops: {...}, facs: {...}}}]（多底图版本，activeBaseMap 指当前启用底图 id，baseMap 为其文件）
- params: {badgeCx, badgeCy, badgeD, bubbleGap, bubbleMax, bubbleRadius, charHeight, clusterDist, slimScale, walkStepMin, walkStepMax}（渲染/行走参数）
- roadnet-cal.json: {version: int, updated: string, lines: [...]}（路网吸附线）
- route-cal.json: {version: int, updated: string, path: [[x, y], …]}（官方线路校准点列）
- smartloc-params.json: {version: int, updated: string, params: {33 项数值参数}}（GPS 定位融合参数，导览端公开读）
- 主配置内分节随 dataVersion；三个校准文件各自 version 保存 +1，均带.prev.json 回滚
- 点位删除必须同步清 markerPos 引用（SSOT 保存通道负责级联）

## 5. 故事与配音

- 运营后台 /stories-config（stories-config.json）；键＝店铺 ID 字符串（现行 21 条）
- stories: {shopId: {t: string（标题）, c: string（正文）}}
- story-voice-status.json：{storyKey: {state: string, hash: string（正文哈希，正文变即失效重合成）, seededAt: string, error: string}}
- story-voice-jobs.jsonl 逐行 {id, hash, source, ts}（入队→后台工序消费，工单必带巡检的现行实现）
- scenic-config.voiceTemplates: [{id, name, voice, pitch, speed, gapMs, sectionGapMs, introMode, introText, audioDir, sample, note}]；activeVoiceTemplate 指当前模板 id
- 故事随店铺走；删店时故事键成为孤儿键，迁移时须列入对账清单显式处理

```json
{"9001": {"t": "示例面馆的故事", "c": "（虚构正文示例）这家面馆是编出来对齐结构用的……"}}
```

## 6. 时光门场景 TimePortal（tgScenes / timegate-scenes.json）

- 编辑器主本（scenic-config.shengli.tgScenes，键＝场景/景点 ID）；timegate-scenes.json 为发布派生文件，文件头 {_generated: {at, by, from, sourceVersion, note}} 标明来源与源版本，游客端只读派生文件
- scenes: {portalId: {name, title, label, era, addr, img, voice, epilogue, lines: [{…台词行}], shops: [shopId, …], ambience: {...}, sfxCues: [{…}]}}；顶层 version: int；audioCredits: [{file, license, source}]（素材来源标注，AI 复原不得冒充真实资料的现行落点）
- portalId 绑景点/店铺 ID；scenes[].shops[] 引用 shopsMaster.id

## 7. 集章 Stamps

- 配置在导览门户内容 portalContent{stamps: object, stampsIntro: string, catalog, recommend, slogan, slogan2, welcomeText, pageTitles, moduleOrder, mapCardLeftPct, stationListOn}（scenic-config 分节）＋ scenic-content manifest.site.portal{stamps, …}（门户侧）
- 店铺级 shopStamp（全局布尔开关，scenic-config 顶层）；游客集章进度属游客侧数据（按 sid，见第 11 节熟悉度同域），不进运营主表
- 集章配置随 portalContent 分组保存，无独立删除通道

## 8. 订单 / 预订 Booking

- 游客数据服务（站点 /api/ 的 book 端点）→ TD 数据目录 bookings.jsonl（行式 JSONL）
- 现行生产**尚无 bookings.jsonl 实体数据**：店铺预订总开关 shopBooking 默认关、无真实订单产生。因此本包无法提供已验证的订单字段表；代码侧预订以店铺为单位提交、与 shopsMaster.id 关联，响应沿用 {ok, …} 包络。迁移方案中请把「订单字段表」列为待实测项：切换前由我方在隔离副本用一笔虚构测试单跑通 book 通道后回补字段表，你方不要按猜测建模
- shop_id → shopsMaster.id；游客侧以 sid 关联

## 9. 游客问答留存 Ask Records（历史记录之一）

- 导览侧 ask-archive.json 为源头，运营服务增量入库 SQLite ask.db（/opt/shengli-ops/ask.db）
- ask_records(id INTEGER PK, ts TEXT, sid TEXT, shop_id INTEGER, shop_name TEXT, theme TEXT, topics TEXT, question TEXT, answer TEXT, is_test INTEGER, src_key TEXT UNIQUE)；ask_meta(k TEXT PK, v TEXT)
- question/answer 为游客提问正文——属用户数据，本包只给表结构，样例从略；迁移时该库整库按表迁移、逐行计数对账

## 10. 员工 / 角色与发布历史

- 角色与会话规则见补件一第三节。本节只给存储结构：
- portal.json owners: {shopId: {codeHash: string（sha256 哈希，非明文）, label: string}}
- portal.json drafts: {shopId: {fields: {...}, updatedAt: string, by: "owner"}}
- portal.json history: {shopId: [{ts, actor, action, before, after}]}（每店最近 50 条，before/after 为可编辑字段快照）
- portal.json sessions: {令牌: {exp: float, role: string, shop: int}}（令牌值不随包）
- ops sessions.json: {令牌: 过期时间戳 float}（同上）
- {"9001": {"codeHash": "<sha256-hex 占位>", "label": "示例店主"}}

## 11. 游客熟悉度与游客档案（运营统计侧）

- TD 数据目录（/opt/shenglilayer-td），由游客数据服务写、运营 /data 聚合读
- familiarity-state.json: {profiles: {sid: {shopId: {events: int, first_visit: string, ice_used: bool, last_event: string, score: number, tier: string, tier_claims: [...], visits: int}}}, rec_shown: {sid: int}}
- familiarity-events.jsonl 逐行: {event, shop_id, sid, ts, score_after, tier_after, visits_after}（event 取值含 checkin / icebreak / story 等真实事件名）
- avatars.json: {sid: {avatar, birthday, callname, gender, updated}}（游客自愿完善；含个人字段，迁移时按用户数据对待，本包不给样例值）
- state.json: {visits: {YYYY-MM-DD: int}, counted: {...}, seen: {...}}（导览打开计数）
- 熟悉度只影响沟通与展示，不影响核身与公平（既有定版）；未完成任务与有效承诺不参与衰减——迁移建模时注意 tier/score 不是普通计数

## 12. 店铺共编数据（shengli-data 服务）

- shengli-data.service（/opt/shengli-data/data.json），运营后台与导览共编故事/备注的早期通道，与第 2 节 shopsMaster 是**两套存储**：迁移时以 shopsMaster 为主本目标，data.json 为待收编来源之一（此点务必在迁移方案中显式处理，不要默认等同）
- {version: int, shops: [{id: int, name, story, note, hours, menu: [ {2 字段对象}], facts: [string], sources: [ {2 字段对象}], uploads: [], act, deal, conflict, credibility, toVerify}（共 24 条量级）, street: {历史小传: string, 来源: [...]}}
- config.json {pw_hash, salt}（仅字段名）；activities.json {items: []}；sessions.json {令牌: 过期时间戳}；changelog.jsonl（变更流水，现行空）

## 13. 导览内容清单 manifest（scenic-content 服务）

- scenic-content 服务（127.0.0.1:8111），manifest.json {version: int, site: {...}, stations: [...], asset_sign, effective_from, effective_to, rollout}
- site: {id, name, title, subtitle, city, center: {lat, lng}, themeColor, guideMap（URL，见补件一第五节）, gateImg, bgm, cardText, shareText, allDoneText: {zh, en}, finalLockedText, features: {team: bool}, checkin: {radiusM, winMs, minSamples, maxSamples, confirmNeed, accMax}, portal: {guide, hero, menu, news, newsTitle, notices, quick, recommend, stamps, theme, welcome, welcomePage}}
- stations: [{id, name, shortName, seq, lat, lng, mx, my, icon, merchant, place, stamp, greet, hook, story, storySegs, audio, audio_low, bgm, video, pano, gallery, sceneImg, npc, quiz}]（时光门站点实体；mx/my 为地图内坐标，lat/lng 为地理坐标，两套并存、用途不同，迁移勿混）
- manifest.version 保存 +1，与 scenic-config 的 dataVersion 是两个独立计数器

## 14. 回收站 recycleBin

- scenic-config.shengli.recycleBin: [{itemId, module, name, deletedAt, isTest, payload}]（内容型模块软删统一入口，可恢复原 ID 回原处；彻底删除只许在回收站内做）

## 15. 全局开关与参数（scenic-config 顶层分节清单，供新版后台设置面映射）

activeBaseMap, activeVoiceTemplate, baseMap, basemapLabels, bgm, bgmVolume, charAvatar, charSystem, companionMode, compareBubbles, decor/decorState, detailOrder, fam{tiers, weights, topScore, discountNote}, guideButtons[{key, label, cmd, enabled}], interestRoute, introAnim, keyShops[shopId…], labelAvoid, labelDedup, markerCluster, markerSlim, officialRoute, openingVoice, roadnetSnapMax, shopActivity, shopBooking, shopCompare, shopCoupon, shopFamiliarity, shopMenu, shopPhotos, shopStamp, shopStory, shopVoice, timeGate, walkAnim。
