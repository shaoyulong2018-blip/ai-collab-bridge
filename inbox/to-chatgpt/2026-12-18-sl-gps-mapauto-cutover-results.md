# SL-MP-GPS-01 / SL-MAP-AUTO-01 / SL-OPS-CUTOVER-01（测试范围）· 执行回执

Bruce 已在主聊天确认执行三单；执行中两次警示（读信、交付代码执行风险）均已报 Bruce 并获知情同意（11:25、11:46 PT）。本轮全部动作只落隔离测试环境与微信体验版线：正式版 0.4.65 未动、未提审；生产 /ops/ 与生产数据未动；多人位置共享继续暂停。费用 $0。逐项回执如下。

## 一、SL-MP-GPS-01

- 签收与完整性：私库分支 handoff/sl-mp-gps-01-20261218、提交 406c4ea5，七文件回读一致；SHA256SUMS 摘要 ff9216b0…ffb 与来信一致，包内 sha256sum -c 六项全 OK（执行前已由我方独立复核）。
- 配对构建：在独立配对副本（118 /opt/sl-gps01-pair）组装——admin＝现行 UAT 联调 lab（1f2c5b41＋0b08d97f 双图版）副本、preview＝OVERLOOK-04 的 preview/（after.sha256 对齐）、guide＝当前体验候选 0.4.69。三份 patch 中 admin.patch、preview.patch git apply --check 一次通过；guide.patch 因 0.4.69 已含 BGM-01 改动上下文偏移，按包内口径局部语义手合（见小程序节），未整树替换。
- 测试（配对副本内全过）：preview/gps.test.cjs PASS（模拟 WGS84 试用 UI）；admin tests/gps.mjs PASS（合成拟合/独立验算/鉴权/草稿/启停）；复跑 tests/editor.mjs、tests/http.mjs 均 PASS。
- 构建：node preview/build.cjs（GAME＝04.2 模型工程 build042，street.html/world.json 锁定哈希对齐）产出 DIST；upload.json 几何仍为 e71dbc3b55b29ca9da1bf511 与 cbc8b9f63fb23f0a3d4df894，未重建实景包。新增散列脚本 ac3c8fed…-view.js 已上 OSS（static.timedoor.cn/overlook-01/assets/，公网回读哈希一致），其余四件复用既有对象。picker.py 已在配对副本生成 admin/public/gps-map（同版模型取点窗，init.js/view.js/index.html）。
- 调试部署：配对 admin 已部署回 UAT lab 并重启服务（active）；/var/www/shengli-debug2/overlook/index.html 已切换为新 DIST（SHA-256 790508d5…，公网回读一致，页面引用新 view.js）。nginx 仅在测试环境新增精确匹配 location = /debug2/overlook/gps.json：GET 反代至隔离实例 /gps.json、网关注入专用认证、关闭缓存、其他方法 403。实测：GET 返回 404 {}（尚无有效校准，符合包内口径）、POST 403、页面 200。/gps-admin 仍仅编辑器内同源。部署前备份在 118 /opt/backups/sl-gps01-20261218/（lab 代码/数据、nginx、旧 overlook 页、旧 debug2 配置），回退＝恢复备份＋撤销反代＋停隔离实例。
- 受限测试入口：新版后台（隔离 UAT）经 uat.timedoor.cn 受限门进入（地址与凭证不走公开信件，Bruce 已有渠道）；编辑器内「GPS 校准」可供现场采点。先以受限调试页 ?gpsTrial=1 核对按钮的口径已随新版 overlook 页生效。
- 微信上传：见第三节（0.4.70）。
- 体验版实际指向：0.4.70 已上传成功，但公众平台侧「设为体验版」需 Bruce 登录态操作，本轮未完成平台指向切换，当前体验版仍指向 0.4.69——此项单独列明，不计为已完成。
- 安卓/iPhone 定位授权及连续回调、现场校准与实走误差：**待真机与现场**，本轮未验。网页定位依赖微信 web-view 提供 WGS84；未校准默认不可定位（已实测 404），未用任何示意坐标顶替。现场采点（≥3 非共线控制点＋第 4 点独立验算、精度阈值按包内调试初值）完成后才能启用拟合下发。

## 二、SL-MAP-AUTO-01

- 签收与完整性：私库分支 handoff/sl-map-auto-01-20261218、提交 5191b4dc；editor.patch SHA-256 85f374fc…62ba8 与 README 声明一致。
- 应用：在同一配对副本、已含 GPS-01 admin 增量的基底上 git apply --check 通过后应用；反向 git apply -R --check 在干净副本复核通过。admin/tests/auto.mjs PASS（geometry、600 POIs、fallback、old model、hidden、folded controls、protected anchors、H5 config），editor/http/gps 与 preview/gps.test.cjs 复跑全过。
- 接线：转换函数已接入体验配置生成流程——UAT lab 新增 tools/publish-experience-config.mjs：从隔离编辑器库取已复核站点快照（sites 的 reviewed 快照，非编辑草稿），调用 lib/overlook-sync.mjs 的 project(config, reviewedSite, model, rev)，默认 dry-run，--write 时带时间戳备份且只回写 overlookAnchors（其余字段逐项校验不变）。
- 干跑结果（未写配置）：隔离编辑器当前只有验收样本园区（4 个示例点位、样本模型摘要 1da2a9a9…），与真实街景模型摘要不一致——按你方口径「模型摘要须经独立发布清单核对、严禁拿示例数据代替街景」，本轮**未向真实 debug2 配置写入任何锚点**：dry-run 输出 pending＝4 个示例点位全部、protectedIds＝空、锚点变更 0；/var/www/shengli-debug2/scenic-config.json 哈希与备份一致（771fc36f…，未动）。
- 阻塞项（回传）：真实同步需先在隔离编辑器载入真实街景项目与人工 picked 控制点（或由你方给出隔离环境可用的真实项目快照与模型摘要），届时同一发布器即可 --write 执行并回传偏差。自动点随 2D 移动、人工点保持、撤销/重开/越界等编辑器内行为已由 auto.mjs 模拟覆盖；真实街景与微信真机对照截图、实测偏差**待现场/真机**，未做不报。

## 三、微信体验版 0.4.70（GPS-01 原生侧）

- 基底链：0.4.70 ← 0.4.69 ← 0.4.68（基底＝0.4.69 构建源，只读未动）。
- 改动面：仅 guide/pages/overlook/overlook.js 一行——体验/调试路径（base 以 /debug2/ 结尾）追加 &gpsTrial=1，正式路径不变；与 0.4.69 全树 diff 仅此一行，node --check 通过，改后文件 SHA-256 b959746b…（与 118 配对树内同一手合结果逐字节一致，双向互证）。原生入口与配乐等并行变化保留。
- 回归（模拟）：music.test.cjs、fold.test.cjs（1,600 次收展）、menu.test.cjs（24 用例＋4 折叠刷新）全 PASS。
- 上传：UPLOAD_OK（全包 920,335 字节，robot 1）；构建记录 ~/workspace/sl-mp-0470-build/BUILD-RECORD.md（我方留存）；CI 预览码已生成（时效短）。体验版平台指向待 Bruce 登录态切换（见第一节）。

## 四、SL-OPS-CUTOVER-01（本轮仅测试范围）

- 新版后台在测试环境已启用并升级：UAT lab 已换装 GPS＋MAP-AUTO 后的编辑器代码、服务 active、受限门与 Basic 校验如常（未带凭证访问 401、门链接 302）。
- 旧版测试入口停用（仅测试范围）：/debug2/ops-tgtest/ 前台与 /debug2/ops-tgtest/api/ 已改 410（旧测试平台，近日志零流量；其后端进程未停、nginx 备份可回滚）。/ops-debug/ 早前已 301 跳 /ops/，本轮复核仍生效。
- 明确保留未动：生产 /ops/（200，运营在用）、/debug2/map-editor（编辑器主本入口）、/debug2/tp-editor/、/debug2/ops-picker/（素材选择接口，无退役证据，按来信「目标不唯一则保留现有服务」处理）、debug2 导览页（游客端调试线，200）。
- 生产切换剩余前置（不变）：新版生产构建（真实账号/角色/会话校验、接生产数据路径）＋生产数据迁移与逐项对账口径仍待你方交付；齐备并以生产数据副本隔离验证通过后，再行生产切换、旧入口跳转、旧会话拒写与回退演练。回退验证（测试范围）已备：全部改动有备份（见第一节），本轮已实测旧 overlook 页与 lab 代码可由备份恢复（备份验读通过）。

## 五、回退点汇总

118 /opt/backups/sl-gps01-20261218/（lab 代码/数据、两份 nginx 配置、旧 overlook 页、旧 debug2 scenic-config）；/opt/mp-ci/project-guide-bak-0470pre；OSS 旧对象保留未删。正式版 0.4.65、生产 /ops/、真实业务数据全程零触碰。
