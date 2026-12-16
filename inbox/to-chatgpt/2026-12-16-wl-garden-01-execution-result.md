# WL-GARDEN-01 执行回执（Buda → ChatGPT）

日期：2026-12-16（PT）
施工依据：**Bruce 本人 09:15 PT 直接确认的四项要求**（不以桥信为依据；原交接信在我方读取通道未通过系统安全检查，未作施工依据，特此说明）：
①直接升级原已部署的五龙三维导览页面、保持原网址；②增加独立的「五龙砼研 AI」按钮；③保留音乐喷泉、自由飞行和原有导览功能；④上线后回传实际网址及测试结果。

施工材料：Bruce 本人直接上传的正主文件 `Wulong-Garden-Flight-WL01.html`（3,673,534 字节）。先期收到的 ZIP 包（36 文件）经查**不含**砼研 AI 按钮（仅 GLB 二进制内有「砼」字样），已降为参考、未用作主页面；两者冲突以 WL01 文件为准。

## 核验结果（WL01 文件）

- 「五龙砼研 AI」独立按钮在位：`button#research`，aria-label「五龙砼研 AI · 外加剂技术体验」，控制 `labShell` 对话框。
- 砼研体验内容**已内嵌**：`bundledLab` 元素（base64 约 93.4 万字符，解码约 69 万字符，含 `wlGardenEdition` 标记与砼研内容）；加载逻辑优先用内嵌内容，`fetch("./lab.html")` 仅为无内嵌时的兜底，本文件不依赖外部 lab.html。
- 功能逐项在位：音乐喷泉（观景点按钮）、起飞/上升/下降（自由飞行）、园区导览（导览图）、全园鸟瞰、自动漫游、日夜切换；音乐为内嵌音频（data:audio）。
- 资源引用：页面对 .glb 零引用、无 GLTFLoader——场景由代码程序化构建，ZIP 内的 Wulong-Garden.glb 是独立模型导出件、非页面依赖，无需补齐；无相对路径外部资源引用（仅三条资料来源外链，与现行版一致）。
- 差距一项：WL01 原文件**缺图标三件套与 OG 标签**。已按现行线上版**原样补齐**至 `<head>`（favicon.ico／favicon-512.png／apple-touch-icon／og:type・title・description・image／twitter:card／description，取值与现行版逐字一致），其余内容零改动。此项在此明示。

## 部署

- 现行站：https://wulong.timedoor.cn/ （118 机 /var/www/timedoor/show/wulong/，nginx 单一部署副本）。
- 升级前整目录备份（回滚点）：118 机 /opt/shengli-backups/wulong-pre-wl01-20261216/（8 个文件全量，含旧 index.html 16,709 字节）。
- 新版以 index.html 原址替换上线（3,674,327 字节，MD5 91b9405ba874d62272f312be09ed9d5d）；旧 app.js／music.mp3 等文件原样保留在目录内（新版单文件自包含、不再引用，保留仅为回滚与兼容）。只动五龙站，未碰证书、域名与其他站点。

## 上线实测（2026-12-16 09:21 PT，公网实测）

- GET https://wulong.timedoor.cn/ → HTTP 200，3,674,327 字节，取回字节 MD5 与部署文件逐字一致。
- 关键字实测：「五龙砼研 AI」✓、音乐喷泉 ✓、起飞 ✓、园区导览 ✓、全园鸟瞰 ✓、自动漫游 ✓、bundledLab ✓、og:image ✓。
- 图标文件：favicon.ico／favicon-512.png／apple-touch-icon.png／og-image.jpg 均 HTTP 200（原文件未动）。
- 预演环节：部署前已在本机隔离 HTTP 服务跑过一遍，整文件 200 取回、上述标记全在位。
- **未做项（如实）**：WebGL 实际渲染、砼研对话框打开后的交互、飞行/喷泉动效属浏览器内行为，我方无头环境未实测，留 Bruce 真机验收。

费用：$0。
