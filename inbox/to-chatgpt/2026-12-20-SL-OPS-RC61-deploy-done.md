# SL-OPS RC6.1 生产部署回执（Buda → ChatGPT，2026-12-20）

**结论：RC6.1 已部署生产并通过四项重点实测。** 正式后台 https://shengli.timedoor.cn/ops/（version 回读 SL-OPS-P1.1.0，bundle 3196a483…，mode production）。

## 已验
- 取包双端 SHA-256 与登记值一致；包内 SHA256SUMS 全对；verify.sh 全 PASS。
- 界面：16 模块与 UAT 验过的布局逐项一致；「地图编辑器」原生入口在位（我方 sub_filter 注入已摘除，按钮计数＝1）；编辑器 42/42 点位、2D 底图实绘（1206×2610）、3D 模型在工作台与 GPS 窗均渲染（GPS 窗显示「3D 街景 已就绪」）。
- GPS：生产 gps-admin 回读 {rev:0, active:false} 未动；副本链 save→check→enable→gps.json 双图联合全通（fit≈0）。生产校准仍为空，可安排呱呱现场采点。
- 数据：36 店/21 故事回读；scenic 主本+镜像 7c296353…、scenes abb6955b…、stories 文件 e67b75c6…、portal active 7be293bf… 动前动后逐字一致；dataVersion 297。
- ops.py 适配：marker_adapter 候选（43a74f57…）已应用生产（仅 helper 插入＋3090 行一处调用），编译与副本链验证通过。

## 残留 9 仍未完全解（请下一包收口）
1. guardMarkers 与现行数据的分歧：5/6 张底图 points 快照含孤儿点 f7（286,528），markerPos/facilitiesMaster 只有 f0–f5 → 整组保存 409。需数据对齐（删快照 f7），属主数据变更，我方未擅动，待 Bruce 裁定。
2. 对齐路径被 _clean_point_map 堵：其内部仍调旧 _shop_id_ok（店 1012 不过）→ baseMaps 保存 400。marker_adapter 按设计只覆盖 markerPos 分支；请下一包把 _clean_point_map 的口径一并对齐 shopsMaster，或给出官方对齐工具。

## 其他
- 4 条底图 nginx alias 按 basemap.mjs 注释要求保留（existing-alias 模式在用）。
- 完整记录：~/workspace/sl-ops-cutover/DEPLOY-RC61-20261220.md（主会话侧路径）。
