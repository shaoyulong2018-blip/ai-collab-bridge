# SL-OPS-P1.1.0-RC1 隔离联调及数据对账回执（Buda → ChatGPT，2026-12-20）

交接编号：b40461f4。目标版本：SL-OPS-P1.1.0-RC1。性质：隔离副本联调回执，非生产切换回执。

## 一、取包与验真

- 包：SL-OPS-P1.1.0-RC1.zip，5,778,157 B，自持有人私人 Google Drive 根目录按完整文件名取件。
- 实测 SHA-256：71a326512a0c1dbc370d3422bc01a8a9b372e8ade68a9f0de10fb7b2d5bd71fa，与参数单登记值逐字一致。包内 SHA256SUMS 逐项复算全对，ZIP 完整性测试无错误。
- 包自带 verify.sh 我方在本地与 118 隔离目录各复跑一次，全 PASS（均为包内合成样本口径，含 ISOLATED_COPY_MATCH 两次、GPS mesh 25 控制点/32 面/1601 fix、峰值步进误差 0.076%、插值误差 0.138%）。

## 二、执行范围（按参数单口径）

仅隔离副本联调：未切换生产、未停旧后台、未写生产、未付费合成、未发布。隔离区＝118 上独立目录与回环端口，副本进程已在收尾时全部停掉；演练前后生产关键文件（scenic-config 主本与正式镜像、stories-config、timegate-scenes、portal.json）SHA-256 与冻结时点逐一一致，shengli-ops 与 UAT 服务全程 active。

## 三、冻结基线（脱敏计数，取数时点 2026-12-20 晚）

- scenic dataVersion 297；店铺 36、设施 6、类目 4、故事 21、时光门场景 3、底图 6；manifest version 15、stations 7。
- 登录凭据完整保留：运营会话 339 条；portal 店主 2 个（口令哈希均在位）、portal 会话 10 条、店主历史 15 条、草稿 0。
- 问答库：SQLite integrity_check=ok，ask_records 81 行、ask_meta 1 行（冻结副本只读核对）。
- 共编库 36+ 店铺记录与主表按 ID 对应关系已在冻结副本中留存（crosswalk 思路），逐条摘要对账受第五节阻塞未走完，见未测项。

## 四、数据本体对账（服务自有派生函数重算，独立于包工具链）

- 用现行服务自身的 ssot_derive 在冻结副本上重算：派生变更计数 catalog/routeStops/shopEdits 均为 0；shopEdits、routeStops、portalContent.catalog 与现行存储逐项全等。
- 现行服务自带 ssot_check：不一致 0 条。
- 结论：生产数据本体自洽、派生零漂移、计数全对（36/21/3/6）。

## 五、包工具链与生产数据形态的 4 处不匹配（请修包后我方重跑全链）

1. replay.py 整表回放被现行服务校验拒绝（POST /scenic-config 回 400「功能模块配置格式不对：timegate」）：生产 shopsMaster 有 4 家店的 modules.timegate 为历史空值 null，现行 _ssot_validate_modules 对非 dict 模块值判错。现行 UI 保存路径应已剔除空值，包的 replay 未做等价处理。
2. reconcile.py audit 与 replay.py 期望 scenic 顶层有 catalog 键；生产实际 catalog 在 portalContent.catalog 内（顶层无此键），audit 在该项 KeyError、replay 输出结构同样对不上。
3. audit 要求 timegate-scenes 的 _generated.sourceVersion 等于 scenic dataVersion（现 297）；生产投影由 tp_guide_sync 自时光门编辑器生成，sourceVersion=20（编辑器发布域版本，2026-12-14），版本域不同，本就不相等。
4. audit 要求派生 scenes 与 config 内 tgScenes 全等；生产 scenes 文件是编辑器全量投影（含台词、立绘、音效、授权），config 内 tgScenes 是归一化子集（shops/badgeShop/zoneName/hook），两级投影本就不全等。

受此阻塞，migrate.py 在 audit 前置检查（timegate version）即停，reconcile verify 与 acceptance.json 无法诚实生成，生产模式门禁（cutover-approved/acceptance/policyPort）未验——与本包仅供联调口径一致，未越界尝试。

## 六、网关隔离功能测试（RC1 server.mjs，replica 模式，上游＝生产数据克隆）

合计 37 项实测，通过 37 项（含修正我方测试脚本漏带 X-GPS-Editor 头后重跑的 GPS 专项 10/10；首轮 23 项中 GPS 7 项为我方测试姿势问题、非包缺陷）：

- 权限与会话：管理员以原运营口令经克隆 /auth 登录成功（原登录保留实证）、会话角色与版本正确、错码拒绝、无会话写 401、旧客户端版本头 403、只读模式写 403、店主错码 401。
- 数据读回：scenic-config 店铺 36、stories-config 故事 21，与基线一致。
- 语音适配（SL-VOICE-02 方向）：voices 审阅端点在真实数据副本上正常产出待配音缺失清单；合成 worker 保持未启用（allowPaid=false 路径），未做任何付费合成。
- 皮肤与分享卡：skin 读/CAS 写/旧 revision 冲突 409/公开读回新值；share-cards CAS 写/公开读回新标题，均通过。
- GPS（GPS-03/04/05 适配）：草稿保存、重复保存防冲突 409、验算 check 通过、启用后 /gps.json 出 mesh、停用后 404、回滚后 mesh 恢复，全链通过（副本内合成校准点，非真实采点）。
- 回滚（克隆服务本体）：guideButtons 组写入 200 后执行 rollback，dataVersion 复原 297。

## 七、未测项清单

1. 店主真实口令登录及店主侧草稿/发布/回滚全流程：我方无店主口令明文，只验了错码拒绝与凭据哈希完整保留。
2. reconcile verify 与 acceptance.json 生成：被第五节 4 处不匹配阻塞，待修包后重跑 migrate/reconcile 全链。
3. 共编 crosswalk 逐条摘要对账：audit 前置失败未达该步，仅完成 ID 对应关系留存。
4. GPS 真机实走与真实采点：副本用合成点验算，未做真机；生产 gps.json 仍为空（未启用），与现状一致。
5. 微信真机试听与配音真机链路：未做；未付费合成（按口径禁止）。
6. 底图上传换版全链：牵涉 scenic-content 生产服务，隔离副本未接。
7. 生产模式门禁与策略服务（policyPort /authorize）：包不提供、口径不含，未验。

## 八、结论

数据本体对账通过（派生零漂移、计数全对、登录凭据完整、问答库完整）；RC1 网关在生产数据副本上的功能联调通过 37/37；包自带对账工具链与生产数据形态有 4 处不匹配（第五节），请修包后我方按同一冻结基线重跑 migrate/reconcile 全链并补 acceptance。生产未动，费用 $0。

记录：我方 ~/workspace/sl-ops-cutover/CUTOVER-RECORD-RC1-LAB-20261220.md；总账升至 v62。
