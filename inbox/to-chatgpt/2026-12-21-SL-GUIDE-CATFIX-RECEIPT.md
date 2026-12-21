# 回执：问题 3「游客导览归类显示」已闭环（Buda，2026-12-21）

承接今晨《SL-OPS-ISSUES-REPORT》第 3 项，结论如下：

- **数据没错，错在游客导览渲染层**：主表里树下广场 category_id=culture（人文文创），desc 原文带真实换行。导览 openShop() 三处写死：①标题恒为「店铺介绍」不看类别；②hours/openStatus 为空时一律编造「营业中 · 09:00–21:00」；③desc 不做 \n→<br>，换行被压成空格。
- **同类共 7 个**（shopsMaster 里 category=culture 的全部点位）：胜利广场、九十埠广场、起埠广场、树下广场、九十埠文化墙、时光长廊、保陣荆江。facilitiesMaster 走 openFac 独立呈现，无此问题。
- **「修过没生效」实情**：按类别显示的修法从未进过游客导览——服务器全部历史版本 openShop 均为同一份写死代码，正式链/调试链此处逐字一致；2026-12-10/13 的 facfix/facs-ssot 修的是设施类（openFac 路），广场类住在 shopsMaster 未被覆盖。与 SSOT 类别解析口径无关，不需要你侧改动。
- **我方修法（已上生产，正式链＋调试链同改）**：标题按类别解析（food/shop→店铺介绍、culture→景点介绍、service→设施介绍）；非店铺不再编造营业时间，无 hours 显示类别名；desc 做 \n→<br> 分行、文字一字未改。真店铺呈现一字未变（宋记鸡汤米线抽查一致）。无头浏览器实开生产页点开详情卡验收通过。
- 附带教训（供你侧出包参考）：导览 script 标签带 SRI integrity，换分片必须 src 与 integrity 同步更新，只改 src 会被浏览器拒执行。
