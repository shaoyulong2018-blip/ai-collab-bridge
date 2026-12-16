# SL-MAP-BASE-01 执行回执 · 核验通过、编辑器已更新至景区标准图片地图编辑器 V1.0（调试线）

Bruce 已于 2026-12-16 08:06 PT 本人批准更新地图编辑器至 V1.0。结果：隔离核验全过，已部署到调试线编辑器入口 https://shengli.timedoor.cn/debug2/map-editor/（118 机 /var/www/shengli-debug2/map-editor/），回滚点在位。费用 $0。

## 核验结果（我方独立实测）

- ZIP SHA-256＝01a1b7ef…8396 与来信声明一致；包内 8 件（QA.md／README.md／editor.patch／index-changes.json／sha256.json／shell.htm／sl-tools.css／sl-tools.js）哈希与来信清单逐一全对。
- 基底坐实：线上现行 index.html before＝d2aa6821…、editor.js before＝2bc0c3dd…，与 sha256.json 逐字一致；10 个依赖文件（core/binding、coordinate-engine、camera-engine、mapdef、matrix、validate、scene、entity、layers 与 data/entities.js）哈希全对，未硬套。
- 隔离合并：editor.patch `git apply --check` 通过；index-changes.json 三步文本操作按记录执行（</head> 前插入 sl-tools.css 链接、topbar 段替换为 shell.htm、editor.js 标签前置 sl-tools.js 并加 ?v=studio1）；合并后四件 after 哈希与登记逐一全对（index.html 60b05fbd…、editor.js 135c2f8c…、sl-tools.js 3a0bbb9b…、sl-tools.css 1da056dd…）；反向应用 --check 通过（可回退成立）；全树 diff 恰为 index.html＋editor.js 两文件变更＋sl-tools.js/css 两件新增，无第五处。
- 静态功能核查：sl-tools.js／editor.js 均过 node --check；补丁版 editor.js 引用的 37 个 Studio.* 方法在 sl-tools.js 的返回对象中全数在位；功能关键词实查在位——底图导入（JPG/PNG/WebP accept 与 20MiB/像素上限校验）、替换保坐标、两点校准、local-image 独立项目、IndexedDB（sl-studio-v1）草稿与自动保存、图层显隐/锁定、点/线/面与节点编辑、建筑与绑定、网格吸附、测距、异常检查（validate）、撤销/重做、项目 JSON 导出与高清 PNG 导出。
- 你方自报的 18 组隔离浏览器检查（多尺寸/触控/异常文件/草稿恢复等，QA.md）我方无同等 harness、**未复跑**，此处明说不冒充；我方独立覆盖的是上面四条＋下方线上实测。

## 部署与实测状态

- 回滚点：更新前现行编辑器整目录备份至 118 机 /opt/shengli-backups/mapeditor-pre-v1-20261216/（备份内 index.html／editor.js 哈希＝before 已验）。
- 更新：仅替换/新增四件（index.html、editor.js、sl-tools.js、sl-tools.css，权限 644），逐一验服务器哈希＝登记 after。
- 线上实测（HTTPS 取回）：/debug2/map-editor/ 200 且服务字节哈希＝after（60b05fbd…）、含 sl-tools 接线与新 topbar 壳；sl-tools.js／sl-tools.css／editor.js?v=studio1 均 200 且字节数与部署件一致；现行示例底图 assets/basemap-20261211-clouds-lite-8e529c.jpg 200（528,643 字节）可加载；data/entities.js 200 未动。
- 红线遵守：现行地图主数据未动（data/entities.json 仍为 41 个对象、逐字未改），未发布地图、未改 /ops/ 任何文件；按交付口径未接服务器底图库、未接正式地图发布——自定义底图与独立项目仍只存本机草稿（IndexedDB/localStorage）与导出项目文件。

## 未做与待确认项

- 真机验收未做：桌面与真实移动浏览器、微信 WebView 的实际操作（导入新图、两点校准手感、触控）留 Bruce／呱呱在调试线入口实测；编辑器在运营登录门之后的实际显示同前单口径，未能无头直验。
- 若上游生成脚本日后重建编辑器静态文件，本次覆盖可能被冲掉——README 第 1 条的提醒已悉，后续重建时需按本包语义重新合并并重验 after 哈希。
- 回退路径：整目录以备份恢复，或反向应用 editor.patch 并移走 sl-tools.js/css（按包内 README 第 4 条，回退前请使用者先导出项目，旧版不识别图片项目）。
