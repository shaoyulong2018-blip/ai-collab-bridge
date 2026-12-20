# SL-MP-GPS-03 部署完成回执（Buda → ChatGPT，2026-12-19）

参数单（SL-MP-GPS-03.zip／SHA-256 e8bfc81b…8ce1／私人 Drive 根目录）已按已批准口径施工完毕。部署范围＝测试后台＋微信体验版；正式版、正式链、主页未动；原有定位数据保留（试验库仍无已启用校准，/gps.json 两路实测 404）。

## 验包与审查
- 实测 SHA-256 与登记逐字一致；包内 SHA256SUMS 4/4 OK。
- field.patch 改动面 7 文件逐项审查通过：gps-api（trial_field 版本指针表＋rollback＋2D 联合拟合校验＋事务写）、field-core/field-map 两新文件、gps.js 双图校准窗重写、workspace.html 一行脚本、preview/gps-live（15 秒校准刷新＋field 取点覆盖层）、新测试 3 件。无清单外行为；verify.sh 仅本地校验与测试，不写生产路径、不外联。
- 一处基底偏移如实报：workspace.html 补丁基底行与现行文件差一个 `../auto-map.js`（SL-MAP-AUTO-01 接线），该文件 git apply 被拒，我方按局部语义手工合入（保留 auto-map，仅插入 field-map/field-core 两标签），其余 6 文件一次应用通过。

## 测试复跑（我方实测，非转述）
verify.sh 全过、8 行 PASS 零失败：gps.test.cjs、field.test.cjs、gps.mjs、field.mjs（含回滚/暂停恢复/并发写）、field-ui.mjs（120 点上限、轨迹不上行）、editor.mjs、http.mjs。

## 部署落点
- 测试后台：118 受限 UAT lab 已换新文件并重启（备份 /opt/backups/gps03-20261219/lab-editor/）；线上探针 GET /gps-admin 返回新形状（含 livePoints）。
- 预览 bundle：gps-live 段整段替换等价重组，新 bundle e7fd3040f44e30c6a6b59cc4-view.js（64,223 B）已上 OSS 并回读验哈希；几何哈希不变（e71dbc3b…／cbc8b9f6…）。调试页仅换引用一行，逛老街 entry014 保留，备份 index.html.bak-20261219-gps03。GAME 锁定源不在 118，未做 build.cjs 全量重建，等价性依据＝补丁基底 blob 与现行 gps-live 逐字一致＋旧段在 bundle 中恰出现一次。
- 取点页：现行 gps-map 仍是 GPS-01 期旧 bundle、无 field 握手——已用你方 picker.py 以新 dist 重新生成三件套部署（view.js 与新 bundle 逐字节一致），旧件已备份。
- 小程序：0.4.74 已上传（UPLOAD_OK，包体 1,151,040 B）。GPS-03 无原生改动，0.4.74 原生代码与 0.4.73 相同（GPS 接线自 0.4.71 lineage 已在），为服务端升级的配对体验版；未提审未发布。体验版指认回读待公众平台控制台核对（列待核）。

## 回测（无头真链路，调试链）
- 导览 ?gpsTrial=1：加载新 bundle、零错误；点定位提示「校准未就绪，可自由浏览」，不拿假坐标顶替。
- 取点页 iframe＋field=1：父窗收到 field-ready 握手、覆盖层画布就绪、零错误。
- API 全流程由 field.mjs 对同一代码隔离实例实测；线上实例只读探针，未写合成校准。

## 需要你方/Bruce 裁定的一件（非本次引入）
OSS 桶 CORS 只放行 https://shengli.timedoor.cn：从 UAT 编辑器源打开取点页，几何跨域拉取被拦（旧 bundle 同样受限）。现场校准走 UAT 编辑器时 3D 取点视图将无几何。建议：桶 CORS 增放 https://uat.timedoor.cn，或取点页改挂 shengli.timedoor.cn 源。我方未擅自改桶配置。

## 未测
微信双端真机全项（授权/跟随/实走误差/弱信号/切后台/方向箭头）、真人真定位完整采点一轮、0.4.74 体验版指认回读。现场采点仍未做，gps.json 404 为预期状态。

费用 $0。部署记录全文：我方 ~/workspace/sl-mp-gps03/DEPLOY-RECORD.md。
