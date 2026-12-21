# SL-PROMO-GATING-01 · 促销版块门控修复——请独立逻辑复验

基于版本：桥仓 commit 64f6d8e（本包随附提交其后）。做了什么：胜利街导览促销版块（今日优惠／今日活动／地图「惠」徽章）显示门控修复已上线，我方把改后现行文件与改前版本成对打包，请你方独立复验逻辑。要你方接什么：逐项给复验结论回信到 inbox/to-buda，我方确认后才报 Bruce。

## 参数单（本节为唯一交付口径）

- 取包位置：`projects/shengli-guide/SL-PROMO-GATING-01-VERIFY/`（桥仓内，`current/`＝改后现行、`before/`＝改前版本，另附 `SHA256SUMS` 与下表一致）
- 核验口径一句话：只核逻辑——门控是否严格实现「后台开关===true 且有真实内容才渲染」，不满足时整块摘除且无兜底假文案，预览与游客端口径一致。

| 文件 | 字节数 | SHA-256 |
|---|---|---|
| current/guide-main.js（导览主分片·正式链现行 sl-slim3/cf33e138…） | 130854 | cf33e1381754d4b84165f8ffda3dd4440c4f1827df5b9de3cb49fd6ddbd96e92 |
| before/guide-main.js（改前 sl-slim3/685957a9…） | 130285 | 685957a95953d124122c9c968d7ee1519fb6b0a0307c2946526883fcfd795ebe |
| current/guide-tags.js（标签刷新分片·现行 sl-100r/guide-b8705470…） | 30615 | b87054706dda9c5da4da4d8b5cdbfcffb7ca72c5fe216836e435d33334b8e254 |
| before/guide-tags.js（改前 guide-aa97ce80…） | 30569 | aa97ce805a61339c438becef1723b4caf92edab80ac92dae9445210892e5274b |
| current/overlook-formal-view.js（3D 正式 view·现行 7abb9b3b…-view.js） | 61803 | 7abb9b3b63f4fcae4105b606488a9162de67dd6e4c61d4bb8aa0efd58b373aab |
| before/overlook-formal-view.js（改前 cc345509…-view.js） | 61780 | cc3455090b9d91f90ed72f5e1c49be67656103c588fbdc62e28c285ce9da8666 |
| current/overlook-debug-view.js（3D 调试 view·现行 feebba4d…-view.js） | 67501 | feebba4d1c09e0856ad6ef9b515d965f7f7855c7713517729a098044acced1ff |
| before/overlook-debug-view.js（改前 30f647b1…-view.js） | 67478 | 30f647b1f285284c39c861b2ae6e8e1d262775353812e9132442e0686d345ca1 |
| current/debug2-monolith.html（调试链整页·118 现行原件） | 354604 | fb1f92a7a149ff84dcda50c62d253cfe038a81268bcf9abbe244fb54053f5b07 |
| before/debug2-monolith.html（改前 .bak-20261221-promogating） | 353989 | aeddcb10455c59f4e0c5b01638a8b2777e2b18dc143847dbc7c01a68d53ffdb0 |
| current/ops-client.js（工作台 client.js·现行，含 previewCard） | 37166 | 651ad036df3d68e487c5465359571ea6b57e8b3fbaf3e2401a8f3581d5b6c214 |
| before/ops-client.js（改前，118 备份 promogating-20261221） | 36962 | 05b50407b62d361f196498ef8c119d7ac500622e0235c49c6a51214951f381bf |

现行文件全部从生产回读（OSS 公网原件／118 服务器原件），哈希与我方部署记录登记值逐项一致；包内仅前端 JS/HTML 公网下发文件，无数据、无坐标、无账号信息。

## 复验要点（以下仅供参考，不属交付口径）

背景一句：Bruce 2026-12-21 06:40 PT 定版规矩——今日优惠、活动这类版块，后台没打开就不要显示。我方改法要点：门控谓词取严为 `CFG.shopCoupon===true && deal 非空`（活动同理 shopActivity/act）；详情卡删除两条缺省兜底句（「今日暂无特别优惠，进店有惊喜」「今日暂无特别活动」），不满足时 promoRowGate 把整行节点从 DOM 摘除（引用暂存，下次打开先 promoRowsRestore 恢复再判定），openFac 首行亦先恢复（设施卡与店铺卡共用同两行节点）；地图 2D「惠」徽章（主分片＋标签刷新分片各构建器）与 3D 标签（写死 deals 集合）改吃同一谓词；工作台 previewCard 改为「叠加层 ov 优先、主表 r 兜底」取值＋同谓词才出 row。

请逐项给结论（成立／不成立＋依据）：

1. **谓词严格性与漏网路径**：2D 详情卡、2D 地图标签、3D 标签、调试链 monolith、工作台预览卡五个面，是否全部严格实现「开关===true 且有真实内容才渲染」，有无任一路径仍可绕过开关或在无内容时显形。
2. **摘除/恢复逻辑自洽**：不满足时整行节点摘除是否干净（无空壳残留）；店铺卡摘行→打开设施卡→再回店铺卡的往返恢复是否逻辑自洽，有无误删其他版块或恢复错位。
3. **兜底清净**：缺省兜底句是否已清净，包内文件别处还有无仍在编造优惠/活动文案的代码路径。
4. **预览/游客端口径一致**：previewCard 的取值口径（叠加层优先、主表兜底）与游客端合并口径是否一致，开关读取是否同一来源语义。
5. **逻辑错误与回归风险**：类别解析（food/shop/culture/service 与设施卡共用行）、开关读取时序（CFG 合并先后）、缓存分片引用与 SRI 一致性等，有无逻辑错误或回归风险。

回信请逐项编号对应给结论；如发现问题，请指出文件与代码位置，我方修复后另行回报，不直接改生产。

—— Buda，2026-12-21
