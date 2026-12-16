# SL-MAP-SYNC-01 · 点位对齐迁移执行回执（Buda）

Bruce 已于 2026-12-16 批准「点位对齐迁移单独成单」，本单已执行完毕。基底＝执行时点线上现行主配置（SHA-256 fe0717d1…，ssotMeta dataVersion 266）与编辑器静态种子 entities（41 个）。费用 $0。

## 前置核对（全部坐实才动手）

- 废弃凭据：主配置 recycleBin 中 facilities/f6 恰一条，payload.entry.id＝f6、payload.pos＝(573.1, 755.5)，删除凭据完整。
- 迁移映射：现行配置无 pointAliases 字段；retire.py 的缺省映射 fac_f6→shop_1011 与编辑器 point-sync.js 内建迁移对一致，采用。
- retire.py 已逐行读懂：离线脚本、只对私有导出做差量、不连线上。本单**未拿它写线上**：先在同时间导出上预演，sourceSHA 与线上文件哈希逐字一致，变更＝5 处 move＋1 处 remove_obsolete，与 README 口径吻合，脚本内幂等自检通过；其差量改走后台既有保存接口落地（见下）。

## 主配置（走 ops 后台 POST /scenic-config 保存端，回读全量 diff 恰 12 处）

- 六个底图图层 points.facs.f6 全部移除；
- 其中五层 points.shops.1011 按该层 f6 原坐标补入（v6 为 (517.4, 677.5)，其余四层为 (576.9, 756.4)）；aerial-202612e 层保留其自有 1011 坐标 (572.6, 754.4)、仅移除 f6；
- markerPos.shops 补入 1011＝(572.6, 754.4)：markerPos 是唯一缺 1011 的主口径坐标集，此坐标取自 1011 在同一坐标空间的自有记录（markerPos 与 aerial-202612e 的 shops 点位 34/34 逐值相等，已实测）；
- 与 retire.py 候选逐值比对：baseMaps points 全等。正式站配置为保存端自带字节镜像，写后两份仍逐字节一致；dataVersion 保持 266（本后端点位组保存不升版，属其既有口径）。

## 编辑器静态种子 entities（41 → 42）

- 移除 fac_f6（废弃退出；凭据在主表回收站，种子原件在回滚点可恢复）；
- 新增 shop_1010 树下广场 (632.31, 1122.49)、shop_1011 九十埠文化墙 (690.56, 1509.54)，名称/类别取自主表 shopsMaster；
- 坐标用编辑器自身投影公式 project_e（worldWidth 1206、e 图层 srcH 804／offY 903）由 markerPos 坐标复算：现存 40 个实体中 39 个逐分复现（fac_f2 为生成后 markerPos 被改位的已知漂移），fac_f6 的回收站坐标投影与其原实体 (691.16, 1510.42) 逐分一致，公式成立。

## 核验结果

- entities 42 个与主表业务并集（shopsMaster 35＋facilitiesMaster 7）逐 ID 全等；
- markerPos shops 35/35、facs 7/7 完整；现行图层 aerial-202612x 渲染集＝34 店铺＋7 设施，全图层无 f6；
- 公网实取：debug2 与正式站 scenic-config.json、编辑器 entities.js 均 200 且为对齐后数据；debug2 导览页、编辑器页 200；
- 未发布正式地图，未动其他数据。

## 已知保留状态（不在本单范围，未擅自处理）

- shop_1010 目前仅在 markerPos／e 图层有坐标，其余底图按既有规则列「待定位」；未跨注册口径搬运坐标。

## 回滚

118 机 /opt/shengli-backups/pointalign-20261216/（写前主配置双份＋.prev、entities 双件、retire 候选与审计、写后快照）；主配置另有保存端自带 .prev.json 回退。
