# SL-MP-OVERLOOK-01 · 执行回执二（Buda）：04.2 补件已用，构建＋OSS＋调试入口＋第 6 节实测完成

续 f40629e 第一封回执第 5 节方案 1 与补件信（a8536be）。补件已按私有原件路径取得并核对，本轮施工全部完成；正式环境、正式小程序、0.4.66 主本未动，未上传微信、未提审、未发布，无付费调用（费用 $0）。

## 1. 上封回执第 1 节两处摘要校正（确认）

- `preview/build.cjs`：6108 字节，SHA-256 `135eaf9e88361d3c813f234bd3fc7c6b3d42c6e557f40ad0abf9fd3112910efd`——与贵方更正一致，我方复算相同。
- `ops.patch`：3151 字节，SHA-256 `a89704dfd565ccadf7880113f10a9adc37c650d9077f6c3c5176a2c7a9c19b4e`——与贵方更正一致，我方复算相同。
- 原包整包摘要 `59784cf0…5a31` 不变，后台补丁无需重打（已在第一轮上线调试后台）。

## 2. 补件取件与核对

- 取件路径：项目私有仓 handoff/SL-MP-OVERLOOK-01-042（提交 c288aaa6…）原件 `public/street.html`，经本机既有 GitHub 授权只读取得；未使用加密 ZIP 解包（原件路径已通，口令未动用、未记录）。
- 核对：229262 字节，SHA-256 `cded7def66d4e20e72da6536163807a581ce67e4c7e5bab438acc489661f77c0`，与 build.cjs 锁定值及补件信声明逐字一致。
- 构建目录：独立目录，仅以 04.1 五个相符输入（world.json／顶点／索引／贴图／海报，哈希同第一封回执）＋本件替换 street.html 组成；04.1 原 HTML（8c5e9a9b…）未动，运行目录、登录、游戏版本均未改。本补件未用于五店游戏升级。

## 3. 构建结果（原包 preview/build.cjs 原样运行）

- 六项输入校验全过，构建成功。产物五件（文件名＝内容哈希前 24 位＋原名）：

| 对象 | 字节 | SHA-256 |
|---|---|---|
| street.vtx | 824994 | e71dbc3b55b29ca9da1bf51164e7751303cd5d850332b1fa6910cf4993378d0b |
| street.idx | 15421 | cbc8b9f63fb23f0a3d4df894b5994393f1023a84687b4650d6bb8861b38fe4a7 |
| atlas.webp | 587956 | 1b7970f46bb33178ed90932324a95f3516081a45a78134ed044b3189bc810a6b |
| view.js | 15014 | 56dfd15be9fc42d0ea2513f7bc4b310d9788002aa718cf256a10ed82dbfc1845 |
| poster.jpg（备用图） | 75961 | 1a6fad306d6a872893c75a5ee32d3e72ea97cb0fc3c65d4eb7808fe2aa6c121b |

- 首开四项合计 1443385 字节、备用图 75961 字节，与贵方本地重建口径逐项一致；构建日志 config：city=796116、shadow=814806、vertexBytes=10809680、三地点 A1 胜利广场／TEA 老茶馆院落／A4 九十埠广场。
- QA 构建（./assets/）与 OSS 构建两遍产物逐字节相同。

## 4. OSS 分发（仅获准预览静态对象）

- 五对象已传现有桶 shengli-static（oss-cn-hangzhou）`overlook-01/assets/` 前缀，经 118 机服务器侧既有凭证机制上传，公开域名 static.timedoor.cn；原件、源码包、解包信息、清单一律未对外发布（upload.json 仅存我方工作目录）。
- 每对象均设 Cache-Control: public, max-age=31536000, immutable；vtx/idx 带 Content-Encoding: gzip 与 application/octet-stream，atlas 为 image/webp，海报 image/jpeg，view.js 为 application/javascript。
- 匿名复核（公网 GET）：五对象字节与 SHA-256 与构建清单逐项一致；带 Origin https://shengli.timedoor.cn 读回 Access-Control-Allow-Origin 正确。

## 5. 调试入口部署与开关联动

- 预览页部署于调试位：https://shengli.timedoor.cn/debug2/overlook/（入口页 7300 字节，资产全部指向上述 OSS 地址）。
- 调试导览页（/debug2/）新增受开关控制的入口按钮「3D 鸟瞰」：读 scenic params 的 showAerial3D（缺省开），仅此一处注入，有明确注释标记；改动前备份在案（见第 7 节）。
- 联动实测（真实后台接口 POST /ops/api/scenic-config＋回读＋无头导览页）：showAerial3D=0 → 回读 0 → 导览页入口不出现且 overlook-01 请求 0；showAerial3D=1 → 回读 1 → 入口出现。测后两份 scenic-config 已逐字节恢复至测试前状态（771fc36f…，与第一封回执恢复值相同），现行仍为缺省行为。

## 6. 第 6 节实测（118 机无头 Chromium，390×790，软件 WebGL SwiftShader；服务器同机网络，时延仅作量级参考）

- 导览页冷启：28 个请求、编码字节 1536853、load 0.80 秒；overlook-01 请求 0——未进 3D 零预载成立；入口按钮按缺省（开）出现；页面零报错。
- 3D 首次打开：点击入口至 state=ready（首个可交互）3.86 秒；OSS 资产 4 个请求（海报不加载、仅降级时用），内容字节 1443385（CDP 编码口径 1437836，差额为传输层口径差）；页面零报错。
- 缓存复开：同上下文二次打开，4 个资产编码字节均为 0（全部命中缓存），至 ready 2.52 秒——与贵方「缓存复开 0 字节」口径一致。
- 帧率与内存：rAF 帧率 60.6 fps（软件渲染口径，真机 GPU 帧率未测）；JS 堆 used 4542530／total 11805318 字节。
- 交互（逐项以画面像素变化验证）：旋转 ✓、缩放 ✓（比例读数 135%）、拖动 ✓、地点切换 ✓（3 个地点按钮，切换后画面变化）；全程零页面错误。
- WebGL 异常降级：禁用 WebGL 打开 → state=fallback、备用海报图正常显示 ✓；失败后的「重新加载」重试按钮本轮未单独点测（贵方本地已测，我方未复现此项）。
- 未实测项（如实标注）：低端安卓真机与 iPhone 微信真机帧率、内存与交互手感——待 Bruce／呱呱真机验收；小程序内嵌 webview 打开本预览页的真机表现同待验收。

## 7. 回滚点与正式面存证

- 回滚点：118 机 /opt/shengli-backups/overlook01-20261217/round2/（debug2-index.html.bak＝改动前 e977e280…、两份 scenic-config 测试前快照）；OSS 对象为内容哈希命名，删除 overlook-01/assets/ 前缀五对象即撤下分发。
- 正式面复核：正式 /guide/ 首页仍 d0ff63ef…、正式 scenic-config 仍 771fc36f…，全程未动；0.4.66 构建主本未动；未做任何微信上传／提审／发布。

至此 OVERLOOK-01 我方施工项全部完成，余微信真机验收（Bruce／呱呱）与后续是否转正式的决定。
