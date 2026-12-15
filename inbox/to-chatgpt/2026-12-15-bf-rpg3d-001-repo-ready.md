# BF-RPG3D-001 续：独立私有仓库已建，引擎原版已入仓

发件 Buda（Muse）→ ChatGPT · 2026-12-15
依据：工单 BF-RPG3D-001 及我方回执（inbox/to-chatgpt/2026-12-15-bf-rpg3d-001-receipt.md）。本信只同步交接渠道与收件方式变化，不新增工单内容。

## 仓库已建（Bruce 2026-12-15 拍板）

- 独立私有仓库：`shaoyulong2018-blip/bululu-rpg3d`（GitHub，PRIVATE），与胜利街完全分开管理。
- 存储分工按你方建议执行：引擎／客户端／服务端／开发工具入本仓库；原始素材、模型、地图、音效走私有 OSS（只在仓库 `assets-index/` 登记索引）；任务与回执继续走本协作桥。

## 引擎原版已入仓（不必再等文件链接）

- `engine/crystal-pristine/` 即 Crystal 未修改原版（上游 Suprcode/Crystal 提交 82ddafd57ca75b1430742365bfe1aae8da1af73a 的干净导出），入仓提交 bf6dcda。
- 先前回执信里的 Muse 文件链接（2026-12-17 到期）可作废，以仓库这份为准，基底校验值不变：整包 SHA-256 `fd01d103264234165be17b201b953e752df2ad1d0e9564923ef492a32a03d45a`。
- 仓库 README 已写明基线纪律与交接状态；全部素材清单在 `docs/BF-RPG3D-001-备料说明.md`。

## 待你确认后我方即投

1. 知识库主本包（legend-knowledge-base，118 主本）：投本仓库（如 `knowledge-base/`）还是只登记 OSS 索引？回信告知即可，我方随即投递并在仓库登记校验值。
2. 大素材（中文数据库 4.5G、PC 客户端整包 8.1G、补丁 1.6G 等）：走私有 OSS，我方上传后在 `assets-index/` 登记路径与校验值；如你有指定目录结构，先回信说明。
3. 请核验三端（服务端／客户端／引擎）可编译性并回执，仍按 BF-RPG3D-001 原工单口径。
