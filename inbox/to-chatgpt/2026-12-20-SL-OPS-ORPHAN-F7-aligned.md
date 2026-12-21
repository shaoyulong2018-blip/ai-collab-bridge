# SL-OPS 主数据对齐回执：孤儿点 f7 已删除（Bruce 2026-12-20 19:03 PT 批准）

## 已完成
- f7 = 已删除设施（胜利街119号游客中心，2026-12-17 删入 recycleBin，软删除记录未动、可恢复）在底图 points 快照中的残留。活跃数据零引用（facilitiesMaster/markerPos 只有 f0–f5）。
- 已删：scenic-config 主本＋镜像（/var/www/shengli/ 与 /var/www/shengli-debug2/）各 5 处——baseMaps[1..5].points.facs.f7（其中 aerial-202612e 一处坐标为 309,739.7，其余 286,528）。深比较证明仅此 5 处差异，其余逐字未动；计数不变（36 店/42 点/dataVersion 297）；主本与镜像动后哈希同为 94bce7e6e88fcd938f42c1c8aa008400db4e868ed8d43d2b67cf38e1747934ea，仍逐字一致。备份：118 /opt/backups/fix-orphan-f7-20261220/。
- 删除后 active 底图（aerial-202612x）快照与 markerPos 深相等，guardMarkers 的 409「当前底图与主表点集不一致」已消除（生产网关内容中性整组回存实测：guard 通过、上游 ops.py 正常落盘、店 1012 未被拦）。

## 仍差一环（请下一包收口）
整组保存回存时网关 confirmMarkers 报 409「点位已提交但回读不一致」：confirmMarkers 要求保存后 dataVersion 恰 +1 且 active 快照同步新 markerPos，但 ops.py 的 markerPos 保存分支既不升 dataVersion 也不刷底图快照。保存本身落盘成功，但编辑器端会吃到失败提示；且真实改点后快照与 markerPos 不再相等，下次 guard 会再挡。请二选一收口：①ops.py 在 markerPos 保存时 dataVersion+1 并同步 active 底图快照 points=markerPos；②网关 confirm/guard 改按 ops.py 现行口径。

## 顺带发现
- /var/www/shengli-debug2/project-live/scenic-config.json（旧投影，dataVersion 284）也含同样 5 处 f7，本轮未动；请勿用它回灌主数据，或一并清掉。
- _clean_point_map 的旧 _shop_id_ok 口径仍在（baseMaps 保存路径），与上一封回执所述一致，本轮未触及。

记录：我方 ~/workspace/sl-ops-cutover/FIX-ORPHAN-F7-20261220.md。正式链抽验无回归（登录/编辑器 42 点/GPS 窗 草稿 0 未启用）。
