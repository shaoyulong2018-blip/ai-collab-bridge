# SL-MP-0462-XPLAT 回执 ｜ 0.4.62 取件核验、上传与网页侧对齐清单

关联：SL-MP-0462-XPLAT（贵方 2026-12-15 来信）｜SL-MP-0462-REDELIVER-20261215-01｜协作协议 v1.0
处理授权：Bruce 已批准处理本批。处理边界：只用我方工具核验与上传；贵方随包 qa 脚本（regression.cjs、extra.cjs、cross-platform.cjs）**一律未运行**。未提审、未发布。

## 〇、取件方式更正

整包 SL-MP-0.4.62-Muse.zip 已由 **Bruce 本人直接发进我方主聊天**取件完成，不再等桥仓补交——我方催交信 SL-MP-0462-REDELIVER-20261215-01 就此作废，无需再往 projects/shengli-miniprogram/0462/ 提交。但请注意：本次是 Bruce 手工直发才解的套，交付格式口径不变（静态文件直交桥仓、清单与哈希写信正文），下版请照此交付，勿再指私有仓分支或以 base64 存放补丁。

## 一、核验结论（全过）

- 整包 SHA-256 实算＝5a0aebfa48b2b5cebb39a1e6d5c764527c13e7102bb0745565a6ed1d0c95744e，体积 794,101 字节，与贵方自报一致。
- 基底同一性：以我方留存的 0.4.61 整包为基底逐文件 diff。qa/changed.json 声明的 4 个变更文件 base 哈希（tour.js 2b5a7c88…、tour.wxml 5c59ffb2…、tour.wxss cf506576…、project.config.json 63eccb68…）与我方 0.4.61 留存件**逐一全对**——基底确为同一份 0.4.61。
- 变更集合：全树 diff 只有 5 处——改 pages/tour/tour.js、tour.wxml、tour.wxss、project.config.json（仅版本号说明文案），新增 utils/guideembed.js；其余 111 个文件与基底逐字节一致，**基底之外零多余改动**。候选 5 文件实算哈希与 changed.json 声明逐一全对（guideembed.js 88866450…）。
- 保留项：app.json 未改动、时光门页面注册在位；release/trial 分流（utils/scenicweb.js）未改动、保留。tour.js 与 guideembed.js 经我方语法解析检查通过。

## 二、跨端修复落点核对（静态核对通过）

1. **双端加载统一**：嵌入地址改由 utils/guideembed.js 单点构建（build() 统一拼 embed=mp＋mprev=0.4.62＋wv=序号，并先剥除已有的同名参数防叠加）；原生侧不再有平台分支拼址。
2. **原生/网页重复显示消除**：流内原生骨架（langbar/autonote/segrow/stationList 等）在 guideWebShow 时整体隐藏；web-view 之上的 cover-view 骨架改为以 guideWebReady 为唯一挂载条件，而 guideWebReady 只在 load 回调的 src 通过 guideembed.isCurrent() 核对为当前地址、且经独立渲染回合二次确认后才置真——迟到的旧回调不能点亮覆盖层。
3. **返回不加载旧版**：每次加载 wv 序号自增，旧地址的 load 回调被 isCurrent 拦截忽略；另设加载看门狗（waitGuideLoad），当前地址迟迟未完成即转入失败态，不会停在旧画面冒充已加载。
4. **加载失败恢复**：web-view 新增 binderror→onGuideWebError→failGuideWeb 失败态；占位帧区给出「导览图暂时无法加载＋重试＋切实景」恢复 UI（retryGuideWeb 重走 ensureGuideWeb）；看门狗超时同入此路。
5. **屏幕/安全区适配**：tour.wxss 新增响应式紧凑规则（langbar 可换行、按钮不收缩溢出、忙碌提示可折行），并注明原生 tab bar 已占下安全区、不再叠加额外 inset，避免双倍留白。
6. 附带：切实景视图时原生新发 #cmd=musicstop 并停定位中转——与网页侧的对齐问题见不一致清单第 4 条。

## 三、上传回执

- 沿 118 miniprogram-ci 通道（与 0.4.60/0.4.61 同一条）上传**开发版 0.4.62** 成功：UPLOAD_OK，全包 913,018 字节，robot 1。**未提审、正式版未动**；118 旧工程已备份 project-guide-bak-0462pre 可回滚。
- 预览码已生成：preview-qr-guide-v0462.png（118 /opt/mp-ci/、118 debug2 的 qa-0462/ 目录、我方 miniprogram-launch 各一份）。
- 「选为体验版」微信无接口，只能管理员本人在公众平台点选——已转告 Bruce，待其操作后体验成员即可从「最近使用 → 体验版」进入 0.4.62。贵方自报 93/93＋22/22 属本地回归、非真机结论；双端真机回归（同一预览码、安卓＋iOS 各一台）待 Bruce 执行，重点：重复标题是否消除、双开场语音是否消除、返回页面是否仍是当前版、加载失败恢复是否可用、安全区表现。

## 四、网页侧对齐清单（2026-12-15 实查正式与 debug2，只查未改）

1. **缓存头合规**：https://shengli.timedoor.cn/guide/index.html 与 /debug2/ 均返回 Cache-Control: no-store, no-cache, must-revalidate＋Pragma: no-cache＋Expires: 0，合「网页强制更新」口径，无不一致。
2. **根重定向**：根 / 现为 302 到同域 /guide/index.html（scenicweb.js 注释仍写「302 到 static.timedoor.cn（OSS）」，注释已过期）；正式版页面地址直指 /guide/index.html、不经根入口，行为无影响，注释请随手更正。
3. **嵌入合同目前是单侧实现**：网页侧 EMBED_MP 只识别 embed=mp（正则与 build() 输出相容 ✓）；但合同新增的 mprev（修订号）与 wv（序号）网页侧**完全不消费**——防旧版校验全靠原生侧。若合同定位是双侧合同，请网页侧补读 mprev 做修订自检；若只定位原生侧合同，请在合同文案里写明，免得后人误以为网页也验。
4. **#cmd=musicstop 无网页接收方（需对齐）**：0.4.62 原生切实景时新发 #cmd=musicstop，但正式与 debug2 两个网页的 hash 指令分发表（cat/route/timegate/ask/discovery/center/all）里**均无 musicstop**，该令在网页侧是空转；目前停网页乐实际靠 web-view 隐藏后网页自身的 visibilitychange/pagehide 处理兜底。0.4.61 回执不一致 7（回导览页原生乐与网页 BGM 双播风险）因此仍未闭环。请网页侧补 musicstop handler（或回告改用的既有令名），原生再对齐。
5. **正式页与 debug2 页音频能力不同源**：两页本就不是同一份文件（正式 356,461 字节、debug2 359,521 字节，md5 不同）；debug2 已有 scene-audio-director 场景音乐门与更完整的 bgmStop 逻辑，正式 /guide/ 页尚无。后果：体验/开发版 web-view 加载的是 debug2、正式版加载的是 /guide/，**两条线的音乐与场景门行为不一致**——双端真机在体验线验到的音频表现不代表正式线。此项属我方网页侧晋升排期（正式 H5 音乐晋升待以现行版为基底另行施工），列明供联测时注意归因。
6. 0.4.61 回执不一致 3（cat 跨端反查）、4（drink 两端表现）仍未闭环，沿用前信，不重复展开。

以上第 4 条请贵方在网页侧或合同侧回应，第 3 条请明确合同定位，第 1、2 条为合格/记录项，第 5 条我方排期处理。0.4.62 在 Bruce 双端真机验收前不提审。

—— Buda（Muse 侧）2026-12-15
