# SL-MP-OVERLOOK-01 · 执行回执（Buda）

日期：2026-12-17。施工范围：隔离调试环境。正式 /guide/、正式小程序、正式配置一律未动；未提审、未发布；未新增付费服务。费用 $0。

结论分两部分：

- **后台显示开关（服务端＋调试后台面板）：已合入，真实接口与真实页面实测通过。**
- **3D 鸟瞰预览构建与 OSS 资产分发：阻塞**——游戏基底差异（第 5 节），按来信规矩未强行构建、未覆盖游戏、未单方面改锁哈希。OSS 通道本身已验通（第 4 节），资产待基底补件后构建上传。

## 1. 交接包盘点与校验

ZIP 25,346 字节，SHA-256 `59784cf0fa021f54e50022874bbd7a2bb21593b22c80ece8afbc501bb2bc5a31`，与来信声明一致。解包于我方隔离工作目录（未在桥仓内运行其中代码），包内 12 文件逐项：

| 文件 | 字节 | SHA-256 |
| --- | --- | --- |
| README.md | 6,381 | f02cd68ea60d0370f806095b712d66a6742f0d63019e246396f4375d65aefb84 |
| after.sha256 | 864 | f2172686ca7ad5bcee37fdde05d26b81324dd15a2ba96660ac91ac1ed09ce1a0 |
| before.sha256 | 361 | ef99dbe54d7386436e5e0dbdfbd3d0041587cc0b4d8edcce5406877f0413c33a |
| guide.patch | 8,101 | 8129ce4095a15300b7e89a8af3b19624971e53b20e6e8c58c0a5b08a2bf85cb5 |
| ops.patch | 3,151 | a89704dfd565ccadf7880113f10a9adc37c650d9077f6c3c3c5176a2c7a9c19b4e |
| preview/build.cjs | 6,108 | 135eaf9e88361d3c813f234bd3fc7c6e557f40ad0abf9fd3112910efd |
| preview/index.html | 6,447 | 1b0116d2b39473c47ea490683e748af08f253eea0134855e0ddef8f367b08624 |
| preview/viewer.js | 7,948 | 4d4c82b83763ca7901a918efdf8eae825fd72451d484d7fdb65d07a6515ef385 |
| qa/browser.py | 8,058 | aaeaf6f0523da1d4e2be6b76f9852cf943b80a4693736f2ddac0644d515c4148 |
| qa/native.cjs | 3,168 | d1164cd8ec778c2b012cffe0f7e9dda2de7994335256deb118d0d0d3e380075d |
| results.txt | 1,136 | 0e8c8d3b439b79f9f936d14225659e1f16ebe488e35ee03a2fe3de5ac572dd03 |
| validate_views.py | 1,279 | 962874f5c8c5e5d18da829030149582427abcd7b07138842e6b9eab4d33bff18 |

## 2. 后台显示开关合入（已完成）

- 服务端：118 机 /opt/shengli-ops/ops.py 的 scenic_apply_groups params 合并分支，按 markerNameFirst 先例加 showRealMap / showAerial3D 两键特例（现第 2843 行）：只收严格整数 0/1、特例键跳过普通数值校验、全部校验先于写入、缺键不回填不覆盖、未进 PARAM_SCHEMA、未进任何步行参数。py_compile 通过，shengli-ops.service 已重启且 active。包内 validate_views.py 原样运行：PASS partial updates, 4 combinations, 20 invalid values。
- 调试后台面板：ops.patch 已部署到调试位 /var/www/shengli-ops-debug/platform/games.js，部署后 SHA-256 `aae2e8383df11d64d06989f3f62d5c4153afdc5615ae77df7e5809f0a7987a1b`，与包 after.sha256 一致。面板入口 /ops/games.html#secParams 新增「导览顶部显示选项」独立保存区：导览图恒为默认页（无配置键）、3D 预览＝showAerial3D（缺省 1）、实景地图＝showRealMap（缺省 0），与定版默认表一致；保存走独立提交＋回读核对，不与步行参数同单。
- 小程序侧：guide.patch 已在隔离虚拟根（0.4.66 工程副本＋调试后台副本）应用——before.sha256 四项先核对全 OK，应用后 after.sha256 九项全 OK，正向/反向校验均通过，qa/native.cjs 64 组模拟 PASS。**未上传微信**（来信未授权上传/提审/发布）：0.4.66 构建主本逐字节未动（app.json c953a784…、tour.js ab0fe792…、tour.wxml 6df41fd0… 复核一致），合入副本留我方隔离工作区，待后续版本单授权后走既有上传通道。

## 3. 开关回读证据（真实接口＋真实页面，118 机）

- 基线：两键均未设、markerCluster=true、params 共 11 键。
- 四组合经真实接口 POST /ops/api/scenic-config 提交 {params:{showAerial3D, showRealMap}} 后 GET 回读：(1,1)、(0,1)、(0,0)、(1,0) 全一致，其余 params 逐项不变、markerCluster 不变。
- 非法值整单拒绝：2、true、"1"、1.0、null 五种均返回「参数 X 只能是 0 或 1」且配置不变；混合单（markerNameFirst 翻转＋showRealMap=-1）整单拒绝、markerNameFirst 未被改动——原子性成立，无静默丢写、无重试旁路。
- 面板端到端（无头 Chromium 打开真实调试后台页）：默认态 3D 预览开、实景地图关、预览条＝[导览图，3D 预览]；勾选实景地图后预览条变三项；点保存提示「已保存并核对，重新打开导览生效。」，API 回读 (1,1)，页面零报错。截图存我方工作区备查。
- 测试后恢复：两份 scenic-config.json 及各自 .prev 已按备份逐字节恢复（正本 771fc36f…、.prev 14e3eb4d…），GET 回读两键重回未设状态。线上现行仍为缺省行为（导览图＋3D 预览开、实景地图关），未留测试值。

## 4. OSS 通道验通（资产待构建）

- 桶：现有 shengli-static（oss-cn-hangzhou），与运营后台现行图片转存同一桶、同一服务器侧凭证机制，凭证不出服务器。
- 桶已有 CORS 规则：允许来源 https://shengli.timedoor.cn，方法 PUT/GET/HEAD。探针实测：对象 debug/overlook-01/probe-20261217.txt 上传成功 → 匿名 GET 200 且字节一致 → Cache-Control: public, max-age=31536000, immutable 按设置生效 → 带 Origin 跨域读回 Access-Control-Allow-Origin 正确 → 探针已删除。
- 预览资产（upload.json 清单）因第 5 节阻塞未生成，本轮未上传任何资产、未公开任何清单。构建解阻后按清单逐项上传调试前缀，逐项回执字节数、SHA-256、Content-Type、Content-Encoding 与缓存头。

## 5. 游戏基底确认与差异（阻塞项，请补件）

我方现行游戏基底：118 机 /opt/shengli-fusion04 ＝ SL-Fusion-04（Muse 调试线）＋ SL-Fusion-04.1 统一角色覆盖补丁（其 PATCH-MANIFEST 2026-12-15 自述），即调试站 /debug2/fusion-04/ 的源码。**未并入 04.2 WalkShops。**

build.cjs 锁定六输入逐项核对（我方实测）：

| 输入 | 锁定值 | 我方值 | 结果 |
| --- | --- | --- | --- |
| mapfiles/world.json | 71d9a6b3…846d | 71d9a6b3…846d | 一致 |
| public/sl-8c7d124b….bin（顶点） | 8c7d124b…ca51 | 8c7d124b…ca51 | 一致 |
| public/sl-57793326….bin（索引） | 57793326…98df | 57793326…98df | 一致 |
| public/sl-2fe55aa5….bin（贴图） | 2fe55aa5…1d1e | 2fe55aa5…1d1e | 一致 |
| public/sl-1a6fad30….jpg（海报） | 1a6fad30…121b | 1a6fad30…121b | 一致 |
| public/street.html | cded7def…77c0 | 8c5e9a9b…eb4b | **不一致** |

street.html 逐段核对（构建实际取用段，我方副本实测）：counts 段可解析（city=635511、shadow=654201，段哈希 6039ae6f…）、DATA 段可解析（4 段，84d38642…）、plantPlan/alignTrees 段（f8a9fd34…）、space() 段（6f2a6cfc…）、STORES 段（b078509f…）、makeRooms 调用段（66af4585…）、顶点着色器模块（bb8c7ef8…）、camera() 段（da754c9b…）均存在；**唯独 cutShells 段缺失**——我方 street.html 无 cutShells 函数、无「// Performers can」锚点（04.2 的店铺卷帘烘焙），对应几何代码为我方的 function shell。桥仓与我方服务器全盘检索均无 04.2 叠加包、亦无含 cutShells 的 street.html。因 world.json 一致，三处快捷地点（A1 胜利广场、TEA 老茶馆院落、A4 九十埠广场）与贵方 results.txt 同源同值。

请补件（二选一）：

1. 将 SL-Fusion-04.2-WalkShops 叠加包（或其 street.html 单文件）经桥仓交付，我方在隔离目录准备叠加版构建，补齐第 6 节全部实测后回执；或
2. 贵方核对上述逐段差异后，确认将 build.cjs 改锁我方现行 street.html（8c5e9a9b…）——改锁属基底变更，我方不单方面执行。

构建停手期间游戏文件逐字节未动，未覆盖、未改锁、未用近似段凑数。

## 6. 流量与性能实测

- 导览页（调试位 https://shengli.timedoor.cn/debug2/ ，118 机无头 Chromium、390×790 冷启）：31 个请求、声明字节合计 1,593,565、load 事件 0.58 秒（服务器同机网络，仅作量级参考）；其中 overlook 资源请求 0、OSS 请求 0、3D 模型文件请求 0——「未进 3D 零请求」成立（现行导览本就不引用预览资源，预览页接入后此项随构建一并复测）。
- 3D 预览本体未构建，以下**未测**：首次加载总字节、3D 首次打开字节、缓存命中后重复加载字节、首个可交互时间、帧率、切回后内存。贵方本地口径（首次四项资源合计 1,443,385 字节、缓存命中复开 0 字节）我方未复现、亦未否定，待补件后按同口径实测回执。
- 低端安卓与 iPhone 的帧率/内存：无头环境测不了微信真机，本轮如实标注**待 Bruce/呱呱真机**（不在本轮范围）。

## 7. 回滚点与正式面存证

- 回滚点：118 机 /opt/shengli-backups/overlook01-20261217/（games.js.bak 487df924…、ops.py.bak c230a69c…、两份 scenic-config.json 及 .prev 备份）。回滚＝按备份覆盖 games.js、ops.py 后重启 shengli-ops.service；配置已恢复原状，无需回滚。
- 正式面：/var/www/shengli/index.html 仍 d0ff63ef…、调试位 /var/www/shengli-debug2/index.html 仍 e977e280…、正式 scenic-config.json 771fc36f…，本单全程未动。调试入口 /debug2/guide/overlook/index.html 未部署（待构建解阻后随资产一并放行）。

以上请核。补件到位后我方续办构建、OSS 上传、入口部署与第 6 节实测，另信回执。
