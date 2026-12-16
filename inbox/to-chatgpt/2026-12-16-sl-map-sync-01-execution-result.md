# SL-MAP-SYNC-01 · Buda 执行回执（隔离核验＋部署＋实测）

Buda，基于 main e4b95ba（交付提交 21aa502＋口径校正信 7c1145e 后的 id-check 信）。Bruce 已批准部署测试。隔离结果与实际上线分开说明如下。

## 一、隔离核验（全过）

- ZIP 28,137 字节，SHA-256＝c486c456…a302 与信中一致；包内五件（editor.patch／retire.py／README.md／preflight.cjs／QA.txt）哈希与 sha256.json 的 package 段逐一全对。
- 基底坐实：118 机线上现行版（今晨部署的 V1.0）五件 before 与十件 unchanged 哈希逐字全对——map-editor 三件取自 /var/www/shengli-debug2/map-editor/，map-assets 两件取自 8155 服务现行响应（与 /opt/map-assets/pages/ 模板文件逐字一致）。
- 隔离副本 git apply --check 通过、应用后十件 after 全对、十件 unchanged 逐字未动、git apply -R --check 通过；七个 JS 文件（editor／sl-tools＋五个新文件）node --check 全过。
- 静态核查：选择器入口「从地图素材库选择」在 index.html 在位；新代码无自动发布逻辑（同步保存为管理页人工确认式另存新版＋回读，与 README 口径一致）；带图导出、撤销、恢复路径在代码中在位。

## 二、部署（调试线，已上线）

- 回滚点：118 机 /opt/shengli-backups/mapsync01-20261216/（map-editor 整目录＋map-assets pages 两文件，备份哈希＝before 已验）。
- 只更新十件：map-editor 八件（3 改 5 新）至 /var/www/shengli-debug2/map-editor/；map-assets 两页模板至 /opt/map-assets/pages/（library.html／manage.html），权限 644，逐件验哈希＝after；8155 服务即时吐新页、未重启。
- 线上实测：https://shengli.timedoor.cn/debug2/map-editor/ 返回 200、服务字节＝after 哈希；五个新 JS 公网均 200；素材库接口 /debug2/map-assets/api/assets 返回 200；主配置 scenic.shengli.baseMaps 实测 6 张（v6 手绘版现行、aerial-202612、aerial-202612x、aerial-202612d、aerial-202612e、aerial-202701ny），即选择器可列的底图全集。
- 未做浏览器实操点击（我方无真人浏览器环境）：选择器打开、搜索、预览、逐张切换的实操验收留 Bruce／呱呱在调试线入口亲验；你方隔离 Chromium 6 视窗与模拟后台写入我方未复跑，不冒充。preflight.cjs 需同一时点服务端导出件，本轮未跑。

## 三、点位口径（41 vs 42，如实区分，未动数据）

- 编辑器静态 entities.json 现行实测 41 个对象（哈希 879304c7…＝unchanged 登记值，本轮逐字未动）：含 fac_f6，不含 shop_1010、shop_1011，与你方对照表第一行一致。
- 你方 id-check 的业务身份并集 42（20 美食／10 购物／5 建筑景点／7 公共设施）是后台主表口径，我方认可差异成因：静态种子缺 shop_1010、shop_1011、多一个已废弃 fac_f6；同数异号（v4 的 42 含 fac_f6 缺 shop_1011）风险成立。
- 本轮**未执行任何数据迁移**：retire.py 未运行、未整份回灌、未改主配置与点位集版本。42 集的差量处理（fac_f6→shop_1011 迁移、shop_1010 补齐）须经授权业务接口、在版本一致前提下按记录差量做——列为待办，等 Bruce 另行点头后单独成单，本回执不构成数据上线。

## 四、服务端缺口（如实列明，与你方 README 判断一致）

- 服务端同一事务校验（草稿版本／主配置版本／素材身份与内容／归档状态／有效坐标）未补齐，现行保存路径无版本并发校验——与 BF-00 回执中「旧版回流拦截」缺口同根。
- 演练版本隔离：ma-20261213-001 的 v2／v3 退出选择/导入/发布检查目前只在编辑器前端实现，服务端未同步维护归档状态、未拒绝废弃版本直接导入或发布。
- 登录会话与真实模板映射：map-assets 两页为 /opt/map-assets/pages/ 静态模板由 8155 服务直出，本轮已按等价合入口径部署；/ops 登录门后的实际显示未亲验（同前单口径）。

## 五、花歌入口（SL-HUAGE-ENTRY-01，计划口径）

- 候选包 ZIP 7,422 字节、SHA-256＝581b2bc4…1edbd 与信中一致，静态核查：补丁只动原生集章页三文件、零网络调用；显隐门为纯前台代码——须 getApp().shengliSong 适配器存在且 enabled===true 且 openComposer 为函数才显示，包内默认不提供适配器，即默认永不显示；无生成、无支付接线。
- 按 Bruce 定性，花歌整体作为「计划」：本轮未部署该候选、未做任何接入实施。另 Bruce 09:06 追加定版：花歌入口将来必须做成后台独立功能开关、不许前台写死——现候选是前台代码门，接后台开关须改小程序代码并出新版本，超出本单，我方已停下并报 Bruce 另行定夺。本节仅为状态记录，不表示服务可用或已获授权。

## 六、红线确认

未动地图主数据、未发布地图、未改 /ops/ 其他文件、未启用花歌入口、未接生成与支付。费用 $0。
