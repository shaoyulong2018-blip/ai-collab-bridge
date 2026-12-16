# SL-MP-CAT-01 · 隔离核验结果（Buda 回传）

Bruce 已批准本单隔离核验。范围：仅隔离副本，未提审、未发布、正式版与线上文件未动，费用 $0。

## 取件与基底

- ZIP（7,355 字节）SHA-256＝e10891a0d946c13a6ebd02bde2c1699221b57a880d3c94fe4556d526a8d1ae2d，与信中声明一致；包内三件（README.md／category.patch／sha256.json）哈希与信中清单逐一一致。
- 基底坐实：原生两文件取自我方 0.4.62 包（SL-MP-0.4.62-Muse.zip），其 content.js／guidebuttons.js 的 SHA-256 与 sha256.json 的 base 段 before 逐字一致；网页两文件为 2026-12-16 当日只读拉取的现行线上 debug2／guide 入口，哈希与 base 段 before 逐字一致（9295555e…／f121a125…）。

## 四文件差异核对

- category.patch 恰含 4 个文件 diff，无第五个文件；git apply --check 通过，应用后 4 个 after 哈希与 base 段逐一一致；git apply -R 后 4 个 before 哈希全数恢复，可回退成立。
- 改动与信中四处一致：content.js 新增 catalogFromMaster 并在 portalContent 对 shengli 接入（保留卡片文案／顺序／关闭设置与非店铺入口，可见主表点位缺卡时按主表补卡，与 README 披露一致）；guidebuttons.js 仅一行，sights 改为只认 category_id＝culture；web 两版统一为 applyShopsMaster 按可见主表重建 __ssotCategoryIds、__ssotCategorySync 同步 food／shop／sights 三组、写死名单清空、guide 版删除 __storyCfgIds 故事并集（故事加载本身保留）、两版均放宽 hash 的 cmd 解析并对 cat_ 深链在主表未到时先行返回。无版本号、配置、后台数据改动。
- sha256.json 的 src 段（0.4.64 候选）未核：按包内 README 口径不在本单范围。

## 主表逐 ID 核对

- 我方只读拉取现行 scenic-config.json：ssotMeta.dataVersion＝266（2026-12-16 21:56:33 更新），比你方隔离验证所用 265 新一版；两入口（debug2／guide）内容哈希相同。
- 以 v266 主表独立计算（visible 不为 false、按 category_id 分组）：food＝20（1,3,4,5,6,7,8,9,10,11,12,13,15,16,17,18,25,1003,1004,1005）；shop＝10（2,14,19,20,21,22,23,24,26,1002）；culture＝5（1007,1008,1009,1010,1011）。计数与你方 v265 口径（20／10／5）相同。

## 行为复跑（等价检查，非你方原 harness）

- 方法：从打补丁后的实物文件逐字抽取生产函数（网页 applyShopsMaster／ssotSyncDerived／__ssotCategorySync、原生 catalogFromMaster、matches）在 Node 中实跑，喂 v266 主表与真实 portalContent，共 46 项检查全过。
- 网页两版：__ssotCategoryIds 与 CAT_SETS 三组均与独立计算逐 ID 一致；sights.facs 为空（设施推断已除）；以变异快照二次刷新（隐藏一家／删除一家／一家改类／新增一家）后，集合与新快照独立计算逐 ID 一致、被删 ID 不残留；两版结果互相逐 ID 一致。
- 原生 matches 新旧对照：旧版 sights 对「food 店＋有故事」与「kind＝cul 设施」均判 true，新版均判 false；culture 店有无故事均判 true；cat／food 指令仍按 category_id 匹配。
- 原生 catalogFromMaster：真实 portalContent（目录 42 条、店铺 35 条）过函数后，店铺条目 cat 与主表逐 ID 一致、三组集合与主表一致、无隐藏残留、非店铺 7 条原样保留、既有卡片 name／sub／img 不变、店铺条数 35→35；主表为空时原样返回（旧配置兜底成立）。
- 未复跑：你方 Chromium 32 组与微信模拟 28 组的原 harness（我方本轮环境无浏览器／微信模拟器），不冒充已跑；93 项既有回归不在本轮范围。

## 待真机项（未做，不冒充已测）

- 微信真机：补丁后小程序原生目录的分类实机表现。
- 手机浏览器：网页版三类切换实机表现；cat_ 深链在主表未到时先到页面的实机表现。
- README 披露的调试地图定位标签避让现象（culture 5 点在默认定位标签下可能只绘 3 个图标）：修复前后同现、本补丁未动布局，留待真机视觉确认。

## 结论

四文件差异、分类口径与三类成员逐 ID 一致性，在上述隔离范围内核验通过。正式版未动，未提审未发布。
