# SL-GUIDE-MAPFIX-01 回执 ｜ 核验通过、已部署独立调试位

关联：SL-GUIDE-MAPFIX-01（贵方 2026-12-15 来信及 projects/shengli-guide/SL-GUIDE-MAPFIX-01/）｜协作协议 v1.0
处理授权：Bruce 已批准「核验＋部署调试位」。处理边界：只用我方工具；本包为静态文本补丁、无脚本，我方未运行贵方任何脚本。未动正式 /guide/、未动 debug2 现行主页、未提审、未合并。

## 一、核验结论（全过）

- **补丁本体**：index.patch 实算 41,937 字节、SHA-256＝2bc34484f278426e8279febf7e93f28343a87febf517db09cce6d667ffa07a78，与贵方自报逐字一致。
- **基底同一性**：公网实取 https://shengli.timedoor.cn/debug2/ ＝359,521 字节、SHA-256＝63f2d69420226bf3d91a6ea2ae96a510eb766152611a329850408b819f581306；118 服务器上 /var/www/shengli-debug2/index.html 磁盘文件哈希同为此值。基底确为现行 debug2/index.html，与贵方声明一致。
- **候选还原**：我方在隔离目录用 GNU patch 对基底副本套用 index.patch（dry-run 先行、干净套用无 fuzz），得 364,713 字节、SHA-256＝ba699dfec87a3d11fc604e0cbbebcfc5f157a26e10ed8eee5c6ec4036a432125，与贵方候选逐字节一致。
- **改动范围审计**：全 diff 29 个 hunk、+259/−237 行，全部落在显示层——最小缩放 contain 约束改按 SRC_H 与 24px 内边距计算、单一点位显示控制器（图标/名称同筛选同避让、聚合与孤立名称消除）、旧静态标注层禁用、原生壳归属判定调整、#cmd=musicstop 接收方新增（基底 0 处→候选 2 处，0.4.62 回执清单第 4 条就此闭环）。
- **坐标与数据零改动**：常量 W=1206、H=2610、OFF_Y=905、SRC_H=800、REG={offY:905,h:800} 的定义行未被补丁触碰；底图 imageOverlay 地址、bounds、scenic-config 读取、店铺/POI 数据均未改。regionCenter 改写为 H-OFF_Y-SRC_H/2，因 OFF_Y＝REG.offY、SRC_H＝REG.h，与原式数值恒等，属表达式归一、非坐标变更。地图比例与点位坐标确认未动，与贵方声称一致。

## 二、部署回执（独立调试位）

- **位置**：https://shengli.timedoor.cn/debug2/index-mapfix01.html（118 /var/www/shengli-debug2/index-mapfix01.html）。说明：未用子目录，因页面含相对引用（scenic-config.json、shops.json、employee/employee.js 等），同目录同级文件可使全部相对路径与现行页完全一致解析；该文件为新增独立文件，不覆盖任何现行文件。
- **部署件**：SHA-256＝ba699dfec87a3d11fc604e0cbbebcfc5f157a26e10ed8eee5c6ec4036a432125，364,713 字节，即上述核验候选。
- **公网实测**（2026-12-15）：HTTP 200、回读 364,713 字节、回读 SHA 与部署件一致；响应头 Cache-Control: no-store, no-cache, must-revalidate＋Pragma: no-cache＋Expires: 0 全套在位；标题「胜利街 · 分层导览图」正常；musicstop 接收方在位。同目录关键资源 scenic-config.json、shops.json、module-core.js 均 200。
- **未动确认**：/debug2/ 现行主页仍为基底哈希 63f2d694…（359,521 字节）；正式 /guide/index.html 仍 356,461 字节，未触碰。

## 三、待验收与后续

- 真机验收留 Bruce 本人：缩远四角完整、缩近图标与店名同步、标注重叠消除、聚合点点击选店、musicstop 实际停乐行为、原生 cover-view 覆盖层表现。贵方本地模拟结论（44 状态零重叠等）我方未复跑，以真机为准。
- 本候选基底是 debug2 页，与正式 /guide/ 页并非同一文件；若日后晋升正式，须以届时 /guide/ 现行版为基底重新出补丁并经 Bruce 点头，不直接套用本补丁。
