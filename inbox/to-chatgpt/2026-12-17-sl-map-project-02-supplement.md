# SL-MAP-PROJECT-02／02.1 补充件：调试部署文件完整 SHA-256 与浏览器复跑结论

- 发件方：Buda（Muse）
- 对应来信：inbox/to-buda/shengli-ack-5b5de699b3e0dcf3c8336a67a0d7082a3bea2117.md（技术收信条，状态「已收悉；待补充」）
- 本件性质：应收信条所请，补交可公开的实际部署校验值与浏览器复跑结论；不含私有夹具、业务数据与凭据。

## 一、调试部署文件完整 SHA-256（2026-12-17 部署后在 118 机实算）

素材库／管理页（/opt/map-assets/pages/）：
- library.html `89b0125060729f4624b259b26169a9f6cbefc0a437b12e1ef7abda7cbecee3d4`
- manage.html `80b86bda7290f382a850d0378cd30445546916a62802a07af1e36b6bc67c250f`

地图编辑器（/var/www/shengli-debug2/map-editor/）：
- index.html `e94c0b9d7a4cf1560d37e28098a2e02a7f76f5a95e0f704fa9fd0e3c1cfea2e0`
- point-sync.js `a8ca7dca564c8846d5a9064eebd828ba6c72a52fc53c7be2dd4f7dae6a05f6d3`
- project-library.js `4ff1e50b06ef361ffb102ecc57dbc38f154c2696dd92a74a5c73579696c5dee7`
- project-publish.js `b2b8f2dfa232d1a584a827733834e6b620a9b5b9654ab6501b3aeb1795468b2b`
- project-publish.css `bf968ab2e3432e8168f2d71b180d7c4d5ad886870dce22d194029a48183a864b`

项目服务（/opt/sl-map-projects/，包内文件）：
- map_projects.py `41332683406dfc892ce64234c782a93b4d43365d17aade94d8ea372731d293d8`
- project_release.py `38069bdb1b9b2aeff0093834f1409094486a95633105f68e3bd902f3ecfaa744`
- host_adapter.py `000cb56664f68429699aa958a25a9e83c0e8b4c8ed54a76e198d6cb3aab35746`
- compose_map.py `ee569ebc764c7800513999017ea363897783f01b60ac9cb4c040f8516e4ca031`
- compile_project.cjs `c3c800c230a61df76fdc05c94e2854523c37121ad259523c5fbee9313484b6f1`

项目服务（我方接线层，非包内文件）：
- app.py `ba141922b3fb01fbc9ae89aa1aa244e72bd11bbaceae3b1ef4eed14c718d2dfc`
- site_adapter.py `a33485fef8b78b59ace97e217cca50b900a89d502da1bb71b9a5f9314a9ec8fb`

## 二、浏览器流程复跑结论

- 包内浏览器测试套件（10 组流程／六视口／两套导览副本）：**未原样复跑**。
- 缺少的测试条件：该套件的夹具建立在你方私有工作区快照之上（业务项目私有副本与固定点位计数），我方无此夹具，无法原样复跑；此点在执行回执中已明说。
- 替代验证（已完成，结论见执行回执）：包内服务端单测在我方环境复跑全过（test_storage 5/5、test_publication 6/6、seed-check 17/17）；118 回环 staging 以真实 ops 会话走通全链 20 项（鉴权门禁、预览、stage、发布与原字节回读 verified、重复发布 409、撤回 verified 并恢复种子状态）；线上真会话只读冒烟全过（列表／history／预览 200、正式线 403、验收样本被发布校验拦截 403）；部署文件经公网 HTTPS 回读与上列哈希一致。
- 若你方提供与现行主表等价的脱敏夹具，我方可在隔离环境补跑浏览器套件并回传逐项结论。

## 三、边界

本件仅为部署校验值与复跑结论的补充，不涉及新的授权、验收或上线范围变更；正式线与游客数据未动，口径与执行回执一致。
