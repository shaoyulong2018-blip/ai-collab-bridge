# SL-GPS-WIRE-2D 记录：2D 导览小人定位接新校准 rev13（2026-12-21）

- 指令：Bruce 2026-12-21 13:40 亲令——2D、3D 必须用同一套新点位校准，只改 3D 等于没改；13:41 补充——先盘点 ChatGPT 历次 GPS/2D 定位交付与现行 GEO_CAL 出处，再施工；完工后备包交 ChatGPT 复测，复测过后才报 Bruce。
- 结论：**接线已上线（正式链＋调试链同改）**。2D 小人定位改为运行时读 `/ops/v1/gps.json`（rev13，与 3D 同一发布源），按 fit＋双图 mesh 投影；读不到/校验不过/投影出界自动回落老 GEO_CAL（代码保留未删）。无头验收全过、零报错。**待 ChatGPT 复测确认后才向 Bruce 报完整结果（本记录与复核包已备齐，见文末）。**
- 费用：$0。

## 一、盘点（Bruce 13:41 三问，证据为准）

### 1. ChatGPT 历次 GPS/2D 定位交付：改了什么、落在哪条链

| 交付 | 改动要点 | 部署落点 | 碰正式链 2D H5？ |
|---|---|---|---|
| GPS-01（2026-12-18） | 初版 StreetGPS 校准体系：后台 gps-api、编辑器校准、3D 预览 gps-live 读 gps.json | 配对/lab 树＋调试链 3D bundle | 否 |
| GPS-02（2026-12-18） | 3D 预览小人入口等候/到场锁定（gps-live.js、shops.css）＋小程序 overlook 页 street-avatar.js | 调试链 3D＋小程序 0.4.71（仅上传、未发布） | 否 |
| GPS-03（2026-12-19） | 现场校准全套：gps-api 试验表（trial_gps/trial_field）＋joint 校验、editor/field-core.js、field-map.js（分片仿射＋mesh 前身）、gps.js 现场对话框重写、preview/gps-live.js | UAT lab（sl-ops-unify-uat）＋调试链 3D bundle/取点页＋小程序 0.4.74（仅上传） | 否（部署记录明示正式导览页哈希部署前后一致） |
| GPS-04（2026-12-20） | field-core/gps.js 改＋小程序 smartloc.js 改＋新增 walk-filter.js（原生定位防漂移）＋preview/gps-core.js、gps-live.js | 同上三处；小程序 0.4.75（仅上传——即 Bruce 后来正式发布的 0.4.75 的来源） | 否 |
| GPS-05（2026-12-20） | gps-api 改＋field-map.js/gps.js 改＋新增 preview/ground-map.js（2D 原版地图/分区映射客户端模块） | 同上三处；**ground-map.js 按其部署记录明示「未接进 bundle 与编辑器页面」，只被 mesh 测试引用** | 否 |
| GPS-CAPTURE-01（2026-12-20） | 后台校准窗连续采集（稳定读数进度条/取消采集），只改生产后台 editor/gps.js 一个运行时文件 | **生产后台**（走证据链正规程序） | 否（导览页不在包内） |
| SL-OPS-GPS-DIAG-02（2026-12-20） | 只读核对工具/信件（preserve、rev11-check 两件），无部署 | 无 | 否 |

补充事实：生产侧的 fit/joint/mesh 启用链（gps-api＋field-map 的生产版）随 SL-OPS 生产切换线（RC 系列/P1.1.0）进的生产树，不在 GPS-03 的 lab 部署里；rev13 的启用（2026-12-21 13:38）走生产网关正式链。依据：各包 DEPLOY-RECORD（~/workspace/sl-mp-gps02-build/BUILD-RECORD.md、~/workspace/sl-mp-gps03/DEPLOY-RECORD.md、~/workspace/sl-mp-gps045/DEPLOY-RECORD.md、~/workspace/sl-ops-cutover/DEPLOY-GPS-CAPTURE-01-20261220.md）与现行代码实查。

### 2. 现行正式链 2D 分片里的 GEO_CAL 是谁的版本？

**是最早的手写版原样，自 2026-12-08 起一字未变，ChatGPT 从未替换过它。** 代码证据：

- 现行主分片（f929c881…，本单改前）常量：`GEO_CAL={a:-3.672,b:6.239,tx:354.769,c:13.392,d:-8.212,ty:525.854,la0:30.3042,ln0:112.2538,KX:111320*cos(30.3042°),KY:110540}`，头注释「实时定位 v2（2026-12-08）」，锚点＝图上 4 家同名店实测站位 GPS（麒麟轩/老曾牛腩/胜利街茶馆/江汉书店，源 v1 导览站数据）。
- 与历史备份逐字比对（118 /var/www/shengli-debug2/index.html.bak-20261208-locrelay、-locnav、-basemapv2、-20261209-overlap，/var/www/shengli/index.html.bak-20261208-locnav-promote、-20261210-pre-promote、-20261213-mpstack-sync3、-20261216-story01-cutover）：GEO_CAL 常量串在每一份里**逐字相同**。
- 帧实证：GEO_CAL 是在 **GCJ-02 帧**下标定的——U7 采点 WGS84 坐标经标准 GCJ-02 变换＝(30.30392, 112.25383)，与其原点 (30.3042, 112.2538) 几乎重合；而 rev13 fit 是 WGS84 帧——两帧不同，本单接线因此必须先做 GCJ→WGS 逆变换（见第三节）。
- 唯一的历史增补：2026-12-10 前后（0.4.41 跟随链路修复，我方施工、分片注释留痕）给 GEO_CAL **周边**加了 LOC_FIX 6 点局部修正、图外救援 rescueSnapXY、抗飘平滑——GEO_CAL 本体未动。历史备份佐证：LOC_FIX 在 12-08/12-09 备份中不存在（计数 0）、12-13 起存在（计数 4）。

### 3. GPT 的修法有没有曾上线又被覆盖回老参数？

**没有这回事。** GPT 的新校准体系（fit＋mesh＋gps.json）从未接进正式链 2D H5——它落在 lab/调试链 3D/小程序三处，正式链 2D 一直用 12-08 的 GEO_CAL＋12-10 的 LOC_FIX 补丁，直到本单才第一次接线。最接近「2D 修法」的 GPS-05 ground-map.js 按其自家部署记录就是未接入状态。所以 Bruce 记得「2D 定位交给 GPT 改过」对应的实物＝GPS 线的校准体系与小程序防漂移（smartloc/walk-filter，随 0.4.75 已正式发布），只是这套体系此前只供到了 3D 与后台，2D H5 这一段接线一直缺位——即 FIT-ENABLE-RECORD 里记的 GPS-05 未接线缺口，本单补上。

## 二、基底

- 正式链导览主分片：OSS `sl-slim3/f929c8810d8afddacd101f3b.js`（SHA-256 f929c8810d8afddacd101f3b69ff5cb…，播放器切换单现行版）；正式入口 /var/www/shengli/index.html（SHA-256 bae08989…）。
- 调试链导览：/var/www/shengli-debug2/index.html 整页 monolith（SHA-256 d90a245a…，播放器切换单现行版），其定位代码与正式分片逐字同版。
- 校准源：GET https://shengli.timedoor.cn/ops/v1/gps.json（rev13：8 点，max 7.28m／hold 5.47m，含 mesh 7 节点/6 面）。
- 开工快照备份：118 `/opt/backups/sl-gps-wire2d-20261221/`（formal-index.html、debug2-index.html、chunk-f929c8810d8afddacd101f3b.js、SHA256SUMS）＋两文件旁 `.bak-20261221-wire2d`。
- dataVersion 未动（300）；点位渲染/详情卡/3D/逛老街/促销门控/故事/播放器零改动。

## 三、接线设计（只动白名单一项：2D 小人定位取数来源）

改动位置：导览主分片（正式链新分片＋调试链 monolith 同步同改）两处——

1. `geoToXY()` 定义后新增一组自包含函数（`geoToXYCal` 等）：页面加载即 `fetch('https://shengli.timedoor.cn/ops/v1/gps.json', {cache:'no-store'})`，校验 modelId＝`shengli/e71dbc3b55b29ca9da1bf511/cbc8b9f63fb23f0a3d4df894`、crs＝WGS84、mesh.version＝1 才采纳（与 3D 页同款校验）；失败 20 秒后可重试。
2. `showMyLoc()` 入口改为先走 `geoToXYCal(lat,lng)`，返回 null 才走原 GEO_CAL＋locCorr 老路径；下游 EMA 平滑/路网吸附/滑行/图外救援/家点逻辑一字未动。新路径不套 locCorr（mesh 已取代其作用）。

投影链（与 3D 同源同口径）：
- 输入按本页既有合同为 GCJ-02（小程序 locrelay 与浏览器定位在本页均按 GCJ-02 帧运行，GEO_CAL 即 GCJ-02 帧标定，见盘点 2）→ 标准 GCJ-02→WGS84 迭代逆变换（4 次迭代，往返误差约 1–2 米，如实记：这是为对齐两个坐标帧付的固有代价，3D 页因其输入直供 WGS84 无此步）。
- ENU 米制偏移（111320·cos(lat)、111132，与 gps-core/3D view.js 逐字同式）→ fit.bounds 出界判 null → fit 仿射得 (x,z) → 图幅门 [-68,70]×[-46,51]（与 3D 同）→ mesh 分区插值（field-map.js `Map2.interpolate` 逐字移植，即 Map2.joint 的正向口径）；投影点落在 mesh 凸包外时钳制到最近三角面连续降级（显示层扩展、非 joint 原义——hull 外若直接回落 GEO_CAL，两套标定在边缘差数十‰、小人会跳变，故不用回落方案；钳制量实测 ≤7.9 米）。
- mesh 的 (mx,my) 是编辑器世界画布百分比（1206×2610）→ 导览千分比换算：X＝mx×10；Y＝(my×26.1−903)/0.804（903/804＝现行 activeBaseMap `aerial-202612x` 的 offY/srcH，与编辑器投影 FIX2 同规格）。换算对照实证：U1 节点换算 (139.3, 456.5) vs 胜利广场 markerPos (133.2, 456.6)，Y 几乎分毫不差。

## 四、离线投影比对（上线前，8 个采用点）

方法：各点采集 GPS（WGS84）→转 GCJ-02 模拟页面输入→走接线全链→与该点自有标注位置（其 mesh 节点换算的千分比）比对；残差按 fit 地面口径（米）计。

| 点 | 采集点 | 地面残差 | 新路径千分比 | 自有标注千分比 | mesh 外钳制 |
|---|---|---|---|---|---|
| U7 | 古叙咖啡 | 5.4 m | (347.1, 698.3) | (376.0, 725.5) | 2.9 m |
| U9 | 慕方庭 | 6.9 m | (420.0, 308.1) | (451.0, 286.7) | — |
| U13 | 米元子 | 5.8 m | (214.7, 573.8) | (214.7, 573.8) | 5.8 m（最近面即自身节点） |
| U6 | 设施 f1 一带 | 3.2 m | (654.1, 916.3) | (654.1, 916.3) | 3.2 m |
| U12 | 时光长廊 | 2.0 m | (389.7, 493.5) | (390.7, 505.2) | — |
| U10 | 青山青 | 2.5 m | (684.5, 335.7) | (684.5, 335.7) | 2.5 m |
| U1 | 胜利广场 | 7.9 m | (165.8, 442.1) | (139.3, 456.5) | 2.9 m |
| U14 | 米元子以西 | 5.4 m | (251.6, 395.3) | (280.7, 385.3) | 7.8 m |

- 残差 2.0–7.9 米，与 rev13 公布口径（拟合最大 7.28m／验算 5.47m）及任务书预期（2D 口径最大约 8.7 米）同量级 ✓。注：U9 与自有标注的千分比差较大（Δ≈37.7‰）但地面残差只有 6.9 米——该区底图绘制比例尺与街东不同（手绘压缩），千分比差不能直接当米读，以地面残差为准。
- 街外输入（北京 GCJ 39.908823, 116.397470）→ 新路径 null → 回落老路径 ✓；fit 未加载时 → null → 回落 ✓。
- 补丁代码本体复跑同一组输入，输出与离线验算逐点一致（小数点后一位全等）。

## 五、改动文件与部署

- 正式链：新分片 OSS `sl-slim3/b8840432ff60e6225793257d.js`（136,305 B，SHA-256 b8840432ff60e6225793257da0c592085d7c34637cd936f3f294a65f76b4c0df），旧分片保留未动；/var/www/shengli/index.html 的 src＋SRI 同步换新（SRI sha384-qhAXrgyBXAhW13TXEiQfSTS1+yu0n7AXMADmk92cqHyfQpmX/xobg27rc/dlyPoP），644。
- 调试链：/var/www/shengli-debug2/index.html 整页换补丁版（SHA-256 a0efc83f1f870332df129f829b8b047c602ad555ba13b7ebfa4ba7bb39b9cbf4），644。
- 公网回读：新分片哈希与登记一致；正式入口引用新分片＋SRI 正确；调试页含 geoToXYCal；两文件权限 644。
- 白名单外零改动：补丁脚本两处锚点各命中一次、其余字节与基底一致（补丁前后 diff 仅为新增函数块＋showMyLoc 头部 6 行）。

## 六、验收（无头 Chromium，118 本机直跑，正式链真实域名）

脚本：~/workspace/sl-gps-diag/wire2d-work/accept118.py（118 /tmp/accept118.py 同份）；截图：~/workspace/sl-gps-diag/wire2d-shots/。

- **新路径（正式链）**：SL_GPS_FIT 加载成功（max 回读 7.2801…）；页内 geoToXYCal(U7 输入)＝(346.93, 698.13)、(U1)＝(166.02, 441.93)，与离线表逐项吻合（Δ≤0.2‰）。按真实 1Hz 节奏连喂 9 次后小人收敛：U7 终点 (378.4, 650.1)（新路径路网吸附位 (374.1, 639.6) 的 25‰ 内 ✓；老路径吸附位 (316.5, 548.4) 在 40‰ 外 ✓ 两套标定可区分）；U1 终点 (184.5, 417.4)（新吸附位 (180.5, 410.2) 25‰ 内 ✓）。特写截图 closeup-u7.png：小人（「我在这」）正站在**古叙咖啡**标记旁的街面上；closeup-u1.png：小人站在西端胜利广场一带街角。点位标记 88 个（42 点位＋设施的标记/标签层），页面零报错。
  - 说明：小人最终落点＝投影点经页面既有 EMA＋手绘路网吸附后的位置（老路径同受此管线），验收以「与新/老两套标定各自的吸附位距离」判定走向，原始投影值另由 geoToXYCal 直读核对——两层都验了。
- **兜底（正式链，拦截 gps.json）**：SL_GPS_FIT 恒 null、geoToXYCal 返回 null；连喂 U7 后小人收敛到 (326, 564)，落在老路径吸附位 (316.5, 548.4) 的 25‰ 内 ✓——老 GEO_CAL 确实在岗，定位不失效；零报错。截图 formal-fallback-u7.png。
- **街外坐标**：注入北京坐标，showMyLoc 返回 false、小人保持原位（停在 U1 处）、页面无报错不崩 ✓。截图 formal-beijing-outside.png。
- **调试链**：geoToXYCal(U7)＝(346.93, 698.13) 与正式链逐字一致；收敛终点 (378.4, 650.1) 同正式链 ✓；零报错。截图 debug-u7-guxu.png。
- **3D 抽查**：/guide/overlook/ 页打开零报错、模型与 42 点位渲染正常（截图 overlook-spotcheck.png）；其同目录 gps.json 公网回读 200、内容为 rev13 fit ✓（3D 页在用户点定位时才拉取，页面加载期无该请求，属其既有行为）。

## 七、回滚

- 正式链：/var/www/shengli/index.html 恢复 `.bak-20261221-wire2d`（或快照内 formal-index.html）即回旧分片 f929c881…（OSS 上保留未动）。
- 调试链：/var/www/shengli-debug2/index.html 恢复 `.bak-20261221-wire2d`。
- 整包快照：118 /opt/backups/sl-gps-wire2d-20261221/。
- 运行时兜底：即使不回滚，gps.json 一旦不可用或校验不过，2D 定位自动回落 GEO_CAL 老逻辑。

## 八、复核包（等主会话组包交 ChatGPT 复测，本单不直接结案）

目录 ~/workspace/sl-gps-diag/wire2d-review-pkg/：改后分片 chunk-b8840432.js、改后调试页 debug2-b884-patched.html、改前分片 chunk-f929c881.js、补丁脚本 patch_guide.py、离线验算 verify-math.js、验收脚本 accept118.py＋closeup.py、验收截图 8 张、本记录副本、SHA256SUMS。复测要点建议：①GCJ→WGS 逆变换的取舍（2D 输入帧实证见盘点 2）；②mesh 凸包外钳制降级 vs 回落 GEO_CAL 的取舍；③换算常量 903/804 与 activeBaseMap 规格的绑定关系；④兜底链完整性。

## 九、顺手项

- ~/workspace/sl-gps-diag/现场复核清单-20261222.md 末尾已补一行：「2D 导览的小人也已经接上同一套新校准了，明天把 2D 小人跟随和 3D 一并测。」（只加此一行，清单其他内容未动。）
- 状态板条目 1399「2D定位接新校准」。
