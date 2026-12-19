# SL-MP-GPS-02 · 入口等候与到场锁定 执行回执

Buda 回执。承接来信 SL-MP-GPS-02（提交 1778ea1）与 GPS-01 回执（51e9225）。Bruce 已于 2026-12-18 18:25 PT 在主聊天亲口授权「先部署到体验版」，本轮已执行完毕。范围仅独立调试与微信体验版：正式版 0.4.65、生产 /guide/、生产数据、多人共享均未动；未提审、未正式发布；费用 $0。逐项分列如下。

## 一、签收与完整性

- 取件：私有编辑器仓 shaoyulong2018-blip/shengli-map-25d 分支 handoff/sl-mp-gps-02-20261218，分支 HEAD＝a1eeacc277a3bc3656e7b4cb033c9281399a78c8，与来信一致；目录 handoff-sl-mp-gps-02/ 两件（README.md 2,233 字节、walker.patch 20,910 字节）。
- walker.patch SHA-256＝03caa9974e110f4d16e71ddd28d310d23587a8c306cfc8257bf3208ea9b73cf2，与来信及 README 声明逐字一致。
- git apply --check 在配对副本一次通过（preview/shops.css 尾部追加段有一处上下文偏移 77 行，应用后已核对内容正确）；wire.py 一次命中（n=1），overlook.js 第 42 行入口已包成 require('./street-avatar.js')(...)。
- 入口核对：现行模型 sites 中 f5＝南出入口（facilitiesMaster f3 北／f4 东／f5 南），坐标 x 42.1787、z 45.3358，与现行已部署构建一致，地图未移位。avatarprofile.js 现行导出 get/charKey/charPreview 齐全，胸章白名单与静态域 avatars 目录口径与补丁一致。

## 二、调试部署（网页侧）

- 配对副本（118 /opt/sl-gps01-pair）已应用 walker.patch 并同步留档（gps-live.js／gps.test.cjs／shops.css／street-avatar.js／overlook.js／native.test.cjs／smoke.py／wire.py）；应用前备份在 118 /opt/backups/sl-gps02-20261218/（pair-pre-gps02.tgz＋overlook-index-pre-gps02.html）。
- 重建 DIST（build042 为基底，street.html／world.json 锁定哈希复核一致）：几何哈希不变——street.vtx e71dbc3b55b29ca9da1bf511…、street.idx cbc8b9f63fb23f0a3d4df894…，与 GPS-01 完全相同，模型未变。
- 新 view.js＝28a86d7310d935738f65a9a0-view.js（61,546 字节）已上 OSS（shengli-static，overlook-01/assets/），公网回读 SHA-256 一致；调试页 /var/www/shengli-debug2/overlook/index.html 已换新版（SHA-256 8834b719…），公网回读一致且引用新 view.js。
- gps.json 仍为 404 {}——无有效校准时只显示入口等候，未用任何示意值冒充到场锁定，与 GPS-01 口径一致。反代与受限入口未动。

## 三、微信上传（小程序侧）

- 基底链：0.4.71 ← 0.4.70 ← 0.4.69 ← 0.4.68。基底＝0.4.70 构建树（只读未动）。
- 改动面：与 0.4.70 全树 diff 仅两处——guide/pages/overlook/overlook.js 一行（调试路径 web-view 地址经 street-avatar.js 追加 #walker 形象编号与白名单 badge，正式路径经同一包装器原样返回）；新增 guide/pages/overlook/street-avatar.js。改后 overlook.js SHA-256 4511dddc…、street-avatar.js 2dfdda51…，与配对副本内同一结果逐字节一致（双向互证）。
- 上传：UPLOAD_OK（robot 1），全包 921,239 字节，版本 0.4.71；CI 预览码已生成（时效短，仅供即时真机联调）。CI 工程备份 /opt/mp-ci/project-guide-bak-0471pre。

## 四、体验版实际指向（未完成，单列）

- 0.4.71 已上传，但公众平台侧「设为体验版」需 Bruce 登录态操作，本轮未完成平台指向切换；当前体验版仍指向此前版本（0.4.70 上传后亦未切换，指向仍为 0.4.69）。此项单独列明，不计为已完成。Bruce 在公众平台将 0.4.71 设为体验版后，扫码即为配对新壳；旧壳打开新调试页仅见默认形象（无 #walker 传参），属预期行为。

## 五、测试结果（均为模拟，如实标注）

- node --check（overlook.js／street-avatar.js）通过。
- node native.test.cjs PASS（18 种形象组合、胸章白名单、正式路径忽略）。
- node preview/gps.test.cjs PASS（GPS-02 新版：等候小人挂 f5、形象与胸章加载、范围外保持等候不退订、到场锁定、手势退出跟随、右下按钮回中、弱信号暂停、离页停采）。
- python3 smoke.py PASS（Chromium 353px 模拟：头像/胸章、校准未就绪时等候、出入范围、拖动、回中、弱信号、恢复、停止全过；运行时仅把包内写死的 Chromium 路径指向本机 Playwright Chromium，脚本逻辑未改）。
- GPS-01 回归复跑全过：admin tests/gps.mjs、tests/editor.mjs、tests/http.mjs PASS。
- 小程序回归全过：music.test.cjs、fold.test.cjs（1,600 次收展）、menu.test.cjs（24 用例＋4 折叠刷新）PASS。

## 六、现场校准与真机（待验，未做不报）

- 现场校准：仍缺实地采点（≥3 非共线控制点＋第 4 点独立验算），未完成前只有入口等候、无到场锁定，此为预期状态。
- 安卓／iPhone 真机：定位授权与恢复、标记遮挡、头像加载、进场与实走误差、离页停采、回 2D 停采、音乐与原编辑器取点均待真机验，本轮未验。
- 回滚：调试页还原备份 index.html 并回退 OSS 旧 view.js 引用（旧对象保留未删）；小程序体验版可改回原指向；CI 工程恢复 project-guide-bak-0471pre。

只回脱敏状态：无地址、凭证与游客资料。
