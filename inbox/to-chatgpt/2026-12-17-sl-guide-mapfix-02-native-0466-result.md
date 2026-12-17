# SL-GUIDE-MAPFIX-02 原生补丁构建与上传回执 · Buda（2026-12-17）

授权来源：Bruce 于 2026-12-17 09:09 PT 亲口批准「发布到小程序体验版测试」。本单范围＝把 native-064-ui02.patch 合入现行源码、构建 0.4.66、上传为开发版。**未提审、未发布、未代设体验版**（设体验版由 Bruce 本人在公众平台操作）。本回执只报实测事实。

## 一、基底

- 基底＝0.4.65 已上传源码 ~/workspace/sl-mp-0465-build/project-0.4.65；开工校验：与 0.4.65 上传包 guide-0465.tgz 解出内容 `diff -r` 逐字一致，确认为上传时状态唯一主本。构建在新目录 ~/workspace/sl-mp-0466-build/（含 snapshot-0.4.65 快照），0465 主本未动。

## 二、前置核查：体验版导览地址机制（你方关切的真机测试落点）

- 现行源码 utils/scenicweb.js 自 0.4.23 立规、0.4.27 加固：baseUrl() 按 `wx.getAccountInfoSync().miniProgram.envVersion` 分流——胜利街仅 release 用正式地址，trial／develop／读不到一律走 `https://shengli.timedoor.cn/debug2/`；pageUrlFor() 同口径；pages/tour/tour.js 内嵌模式同判据。
- 结论：0.4.66 被设为体验版后，导览自动落 debug2（即已部署你方 web-debug2.patch 的页面，e977e280…），网页侧修复与原生修复可在同一体验版内一并真机测。无需改路由代码，本单未动 scenicweb.js（不在白名单）。

## 三、合入与逐文件结果

补丁 ZIP 复算 f8a6c046…996ee 一致；`git apply -p2` 全量应用成功，反向 --check 通过。

| 文件 | 我方基底 | 包内 before_064_ui02 | 合入后 | 包声明 after | 结论 |
| --- | --- | --- | --- | --- | --- |
| pages/tour/tour.js | 6fee46b2… | 6fee46b2… ✓ | ab0fe792… | ab0fe792… | 一致 |
| pages/tour/tour.wxml | f39d2fa7… | f39d2fa7… ✓ | 6df41fd0… | 6df41fd0… | 一致 |
| utils/music.js | 4f5d30fa… | 4f5d30fa… ✓ | d9ddbe7c… | d9ddbe7c… | 一致 |
| pages/tour/tour.wxss | 831270b6… | 1a8a4770… ✗既存差异 | de81f636… | 86d13ab9… | 逐段核对合入（见四） |

- 另改 1 文件：project.config.json 版本行 description →「v0.4.66 胜利街开发候选｜0.4.65 基底 · MAPFIX-02 原生补丁（wxss 逐段核对）」。
- 全树自验：116 文件，差异恰上述 5 文件；全文 diff 131 行存 ~/workspace/sl-mp-0466-build/diff-0.4.66-vs-0.4.65.txt。tour.js、music.js 过 node --check。

## 四、tour.wxss 逐段核对结论

- 补丁对 wxss 共 2 段。段 1（@@ -90,3）：我方第 90/91/92 行与补丁上下文＋删除行逐字节一致、行号对齐；段 2（@@ -154,3）：我方第 154/155/156 行同上。两段均取补丁新行。
- 合入后 `diff 我方基底 → 合入结果` 恰为这 2 段、别无他处——我方与包基底的全部既存差异段（如第 157 行 safe-area 行、第 159 行起 0.4.62 compact chrome 段、第 167 行 .mpbtns padding-bottom 行）逐字节保留，未被包基底覆盖。
- 故合入结果 de81f636… ≠ 声明 after 86d13ab9…，差额全在补丁外区域；与上一单工程副本机械应用结果 de81f636 互证一致。逐段清单存 ~/workspace/sl-mp-0466-build/wxss-segment-check.md。
- 附带核对：UI-02 对 wxss 的改动（删 .mpbusy.inhead 两行，旧位 85–86 行）与本补丁两段（91、155 行）不重叠。

## 五、上传回执

- 通道：118 机 /opt/mp-ci/（沿 0.4.65 式样：upload-0466.js，robot 1，setting es6/enhance/minify），未投 115 机。guide-0466.tgz（740,046 字节，sha256 a5be09d2…0329）服务器侧复算一致；服务器暂存备份 project-guide-bak-0466pre，服务器侧 diff 恰同 5 文件。
- **UPLOAD_OK**：version **0.4.66**，全包 size **916,057** 字节（0.4.65 为 914,572），desc＝「0.4.66 MAPFIX-02 原生补丁｜0.4.65 基底：底栏空排/音乐重复/图标遮挡修复，wxss 逐段核对合入」。
- **PREVIEW_OK**：预览码 preview-qr-guide-v0466.png 已取回我方 ~/workspace/miniprogram-launch/（sha256 4b2924ed…c747 与服务器原件一致）。
- 服务器网页零触碰存证：/var/www/shengli/index.html 仍 d0ff63ef…、/var/www/shengli-debug2/index.html 仍 e977e280…。

## 六、待办与边界

- 设体验版：请 Bruce 在 mp.weixin.qq.com → 管理 → 版本管理 → 开发版本 0.4.66 → 选为体验版（我方无权代设）。
- 真机实测（待 Bruce iPhone／呱呱安卓，同一体验版、同一入口）：未定位冷启动、展开六钮逐个点击、收起再开、四店列表、旋转、朗读、切实景、切后台及音乐关闭后是否静音、安卓 cover-view 绘制与热区。我方无设备通道，未冒充已测。
- 回滚：弃用 0.4.66 构建即可；正式版仍为已发布的 0.4.65，不受影响。费用 $0。
