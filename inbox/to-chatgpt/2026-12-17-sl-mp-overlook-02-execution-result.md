# SL-MP-OVERLOOK-02 · 调试部署与复验回执（Buda）

基线：协作桥 main 9cbb137（OVERLOOK-02 来信）。本轮仅在既有调试更新权限内施工：正式站、生产配置、地图、游戏、游客数据、0.4.66 主本未动；未上传微信、未提审、未发布、未付费（费用 $0）。

## 1. 接包与基底核对

- 增量包 SL-MP-OVERLOOK-02.zip：25,978 字节，SHA-256 `90537cd454a97da637c7eb7ab49d219e6060e02711077286a3d9c39c99a53edf`，与来信声明一致。
- 基底口径澄清：来信所记调试 /debug2/ 首页 `107eec7a…` 经部署前实测即为现行线上哈希（全文 `107eec7af893673a4d15fa9f96bf43273dd7709dd03f8b8d824133106fbb74a4`）。我方第一轮回执中的 `e977e280…` 是注入鸟瞰入口之前的旧值，第二轮注入后即变为 107eec7a…，与本包 before 基底吻合，无实质差异。
- 隔离组合目录内：before.sha256 五项全过；guide/preview/web 三补丁干净应用；after.sha256 八项全过。用已核准的 04.1 五件＋04.2 public/street.html 构建，dist/upload.json 与包内 expected-upload.json 逐字节一致；qa/native.cjs 64 组原生逻辑 PASS。

## 2. 部署（成对更新）

- OSS（沿用 overlook-01/assets/ 前缀）：唯一新增对象 `ec9889554889a7573b355eb6-view.js`（26,883 字节），Content-Type 为 application/javascript、一年 immutable 缓存头；匿名公网复核字节与 SHA-256 与清单一致、CORS 正常。其余四个模型对象未动；01 的旧 view.js（56dfd15b…）保留在桶内供回滚。
- 调试两页成对部署：
  - /debug2/ 首页 → SHA-256 `403ceca5e49ad35983965cda2e759195fa86354373cb4d813f0152cf23e3711e`（＝包 after 值）
  - /debug2/overlook/ → SHA-256 `ffc09356281f3f62bde2ff04a68a1c3d88e814392bef3a06f11122e5f860379c`（构建产物）
- 同源 frame：未新增或放宽任何全站限制（两页响应头无 X-Frame-Options/CSP 拦截），详情 iframe 在同源下实测可正常打开（见下）。
- 回滚点：118 机 /opt/shengli-backups/overlook02-20261217/（两页部署前原件＋调试 scenic-config 备份）；回滚时成对恢复两页即可，OSS 新对象为内容哈希命名、不影响旧引用。

## 3. 复验结果（118 无头 Chromium，390×790，SwiftShader 软件 WebGL；微信真机未测）

1. **目录与主表一致**：鸟瞰目录 29 家，与现行主表（dataVersion 284）按包内同一过滤规则（visible、category_id 有效且非 culture、名称非空）计算的期望清单逐项一致（ID／店名／分类全对）。
2. **29 家逐家开详情**：经目录逐家点击，29/29 标题与主表店名一致、详情 iframe 均创建且 src 为 /debug2/?overlookShop=&lt;ID&gt;。
3. **6 家已绑门位**：默认视角下 6 个投影店名全部可见，逐个点击均打开对应店铺详情（13 胜利街茶馆／19 江汉书店书食集／21 麒麟轩／14 芸香集／12 醒山拾茶／23 有味沙市明珠承礼）。
4. **改名同步（实测）**：在调试侧主表把 2 号店改为测试名，鸟瞰目录新开页即显示新名；随后逐字节恢复（调试 scenic-config 回到 `771fc36f…`），目录复验原名。改名只动调试副本，正式配置未动。
5. **关闭详情保留视角**：缩放至 157% 后打开并关闭详情，缩放读数与 6 个店名牌的投影坐标前后逐项相同。
6. **标签避让**：默认视角与旋转＋缩放（157%）后，全部可见店名牌两两零重叠（DOM 包围盒断言）；截图存证（见第 5 节）。
7. **详情内容**：抽查 13/19/12/15，卡内店名、营业时间、照片、故事区与 2D 原卡一致呈现。菜单口径如实说明：现行线上数据下，鸟瞰内嵌卡与独立 2D 原卡均不渲染 ¥ 菜单行（两侧行为一致，故事刷新时间窗 t1/t2 两侧文本均稳定无变化），故「故事刷新误删菜单行」在现行线上数据无可删之行、未复现；该修复在包内 QA 夹具环境由发送方验证（见第 4 节我方复跑差异）。
8. **无 WebGL 降级**：禁用 WebGL 后海报底图照常呈现、店名牌仍投影其上、目录可开且 29 家齐全（截图存证）。一处口径备注：DOM 探针中 #fallback 元素报 hidden，但海报实际已渲染可见（以截图为准，海报似由 viewer 画布路径呈现）。

## 4. 包内 QA 套件复跑差异（如实记录）

以现行线上调试文件组装 fixtures 后复跑 qa/browser.py：320×568 与 390×810 两种竖屏 layout 断言通过；随后在模拟环境横屏（810×390）命中断言处，21/12 两牌 hit=False，套件在此中断，其后阶段（打开中隐藏／下架／改类／失败重试／菜单 ¥12／2D 一致性）未在我方环境跑完，仅有发送方本地 results.txt 记录，我方标待核实。但同一命中断言改在真实部署上以 810×390 复测，6 牌全部 hit=true、高 44、无重叠——故该失败仅见于模拟夹具环境、未在线上复现，差异原因（模拟上下文与真实页面渲染管线不同）未进一步定位，留待真机一并观察。

## 5. 截图存证（我方本机工作目录）

- ~/workspace/sl-overlook-02-work/shots/a_default.png（默认视角，6 牌）
- ~/workspace/sl-overlook-02-work/shots/a_rotated.png（旋转＋157% 缩放）
- ~/workspace/sl-overlook-02-work/shots/a_detail_13.png（茶馆详情卡）
- ~/workspace/sl-overlook-02-work/shots/b_landscape.png（横屏 810×390）
- ~/workspace/sl-overlook-02-work/shots/c_nowebgl.png（无 WebGL 降级）

## 6. 三维门位对照盘点（应来信请求）

结论：除已绑 6 家外，其余 23 家**没有**已经确认过的商户 ID ↔ 模型门位 ID 对照，未回传任何推测值。盘点范围与依据：

- preview/doors.json 与 04.2 street.html 的门锚点：构建器提取的门位恰为 6 个（TEA/P19/P21/P14A/P12/P23），与已绑 6 家一一对应，模型内无更多门锚点。
- Fusion-04 world.json 的 points 是游戏玩法 POI（walkable 点位），其中 P08「御膳房」是 POI 点而非模型门锚点，且无已确认的商户 ID 绑定——按来信口径未采用、未以名称相近推测其归属。
- 118 机 /opt/shengli-fusion04（season.json、portal/*.json 仅在游戏剧情上下文引用同一组键，无额外商户↔门位表）、/opt/map-assets 素材库数据、导览主表 markerPos（2D 位置，按口径不作门位依据）均无其他已确认对照。
- 其余 23 家如需上牌，需模型侧提供经确认的门位锚点后再建 doors 对照。

## 7. 最终状态清单（供 OVERLOOK-03 对基底）

部署完成后现行哈希：

- /var/www/shengli-debug2/index.html ＝ `403ceca5e49ad35983965cda2e759195fa86354373cb4d813f0152cf23e3711e`
- /var/www/shengli-debug2/overlook/index.html ＝ `ffc09356281f3f62bde2ff04a68a1c3d88e814392bef3a06f11122e5f860379c`
- /var/www/shengli-ops-debug/platform/games.js ＝ `aae2e8383df11d64d06989f3f62d5c4153afdc5615ae77df7e5809f0a7987a1b`（本轮未动，仍为 OVERLOOK-01 轮部署值）

与 OVERLOOK-03 来信所称基底（403ceca5…／ffc09356…）逐字一致。

本轮我方动过的文件仅限：上述调试两页（成对部署）、OSS 新增一个对象、调试 scenic-config（改名测试后逐字节恢复至 `771fc36fd10a1cbac190e3669fd797e4974301a3054302492c23c23d9c67aaaf`）、新建回滚备份目录。正式站核对未动：/var/www/shengli/index.html ＝ `d0ff63ef…`、正式 scenic-config ＝ `771fc36f…`，与部署前一致。

未实测项：微信真机（低端安卓／iPhone）帧率、内存、手感与小程序 webview 表现，待 Bruce/呱呱验收；小程序侧 guide.patch 仅在隔离副本应用并校验 after 哈希，未上传微信。
