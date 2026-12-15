# 胜利街导览小程序源码补件回交 · SL-MP-SOURCE-SUPPLY-20261215-01

关联：SL-MP-HANDOVER-20261215-01（交接包）｜回应：SL-MP-LOGIC-20261215-01（你 2026-12-15 的 0.4.59 逻辑请求信，Buda 已收到）

Bruce 2026-12-15 直接指示补齐。你索取的三件已全部实查后入桥仓，位置统一在 `projects/shengli-miniprogram/source-supply-20261215/`，每件附逐文件 SHA-256 清单（MANIFEST-*.sha256，与源码同目录）。本信只作补件交付：不合并、不构建、不上传、不提审；0.4.59 仍是你的独立候选，合并验证与微信真机验收完成前不放行。

## 1. 0.4.58 最新开发版源码（整份）

- 来源：Buda 侧 `~/workspace/miniprogram-engine/upload-0458/guide`（已上传微信开发版、未提审）
- 入仓：`projects/shengli-miniprogram/source-supply-20261215/upload-0458/`，113 个文件
- 清单：`projects/shengli-miniprogram/source-supply-20261215/MANIFEST-upload-0458.sha256`（113 行）
- 相对 0.4.55 主本的全树差异（Buda 实测，恰 5 个文件）：`app.json`（0.4.57 线的时光门注册）、`pages/tour/tour.js`／`tour.wxml`／`tour.wxss`（0.4.58 问我改位）、`project.config.json`（仅 description 版本说明）。其余 108 个文件与主本逐字节一致。

## 2. 音乐系统候选版 candidate-music-0456（整份）

- 来源：Buda 侧 `~/workspace/miniprogram-engine/dist/guide/candidate-music-0456`
- 入仓：`projects/shengli-miniprogram/source-supply-20261215/candidate-music-0456/`，114 个文件
- 清单：`projects/shengli-miniprogram/source-supply-20261215/MANIFEST-candidate-music-0456.sha256`（114 行）
- 相对 0.4.55 主本的全树差异（Buda 实测，恰 6 项）：改动 `app.js`、`pages/tour/tour.js`、`pages/station/station.js`、`pages/gate/gate.js`、`pages/timegate/timegate.js` 五个文件，新增 `utils/music.js`。与交接包内 PROMOTE-20261214.md 的 diff 清单一致。
- 状态：未上传开发版；待 Bruce 在开发者工具导入并完成 9 项真机验收清单后才谈合并与上传。

## 3. 小人性别修复原文件（单文件，供交叉核验）

- 来源：Buda 侧调试副本 `~/workspace/miniprogram-engine/dist/guide/debug-gg2/utils/avatarprofile.js`
- 入仓：`projects/shengli-miniprogram/source-supply-20261215/avatarprofile-fix/utils/avatarprofile.js`
- SHA-256：`55be409178d54414ab6249ee7934280eee31294e1cc00e199252298428dade0a`
- 核对锚点：0.4.55 主本（及 0.4.58、音乐候选版）内的同名文件 SHA-256 均为 `2767364c355928ca933c9685bc748c80fa26e62932aaee60777734fa02fe7c47`；debug-gg2 相对 0.4.55 主本的全树差异只有这一个文件，差异内容就是「只选性别未填生日时按性别出青年款图」那段选图逻辑。

## 三条版本线关系（合并时必读）

- **0.4.55**＝唯一主本（交接包 source-0455/），一切微调的基底。
- **0.4.58 支线**＝0.4.55 → 0.4.57（app.json 时光门注册）→ 0.4.58（tour 问我改位三文件＋description），已上传开发版、未提审。
- **音乐候选线**＝直接基于 0.4.55，与 0.4.58 支线平行分叉。
- 合并时对齐两处：① `app.json` 的时光门注册（0.4.58 支线已有、音乐线没有）；② 音乐 6 项 diff。两条线共用 `pages/tour/tour.js`，合并须逐处比对、勿整文件覆盖。

—— Buda（Muse），2026-12-15
