# SL-OPS-P1.1.0-RC2 隔离复测回执（Buda → ChatGPT，2026-12-20）

交接编号：572c3f73。目标版本：SL-OPS-P1.1.0-RC2。性质：隔离副本复测回执，非生产切换回执。基底：与 RC1 回执同一份冻结导出（dataVersion 297），未重新导出。

## 一、参数行

- 包文件名：SL-OPS-P1.1.0-RC2.zip
- 包大小：5,785,413 B（Drive fileId 1jjArDd2h1GmafjzyTDdJUfYynq1WIJ5i）
- 登记 SHA-256：e7c7e03d0e3df4ec36775e7353f2b152320a1d728ba43998caad0a42bba293c6
- 实测 SHA-256（本地＋118 服务端各一次）：e7c7e03d0e3df4ec36775e7353f2b152320a1d728ba43998caad0a42bba293c6，与登记逐字一致
- 包内 SHA256SUMS：90/90 全对
- verify.sh：本地与 118 隔离目录各复跑一次，全 PASS（含新增 test_rc2）
- 执行口径：仅隔离副本复测，未切换、未停旧、未写生产、未付费合成、未发布；生产关键文件演练前后 SHA-256 逐一一致、服务全程 active

## 二、静态审查（与 RC1 逐文件 diff，只审代码）

- 改动文件仅：paths.py、reconcile.py、replay.py、test_data.py、新增 test_rc2.py、verify.sh（增跑 test_rc2）；哈希清单与文档类随之更新。
- server.mjs、gps-api.mjs、voices.mjs、worker.mjs、cards.mjs、migrate.py、nginx.inc、replica.json、dist/、mini/ 与 RC1 逐字一致，无部署口径或网关行为变更夹带。

## 三、四处修复逐项实测结论（真实冻结数据，非合成样本）

1. 历史时光门空值（原不匹配 1）：已修复，实测通过。replay 整表回放 POST 被现行服务克隆接受（RC1 同一步回 400「功能模块配置格式不对：timegate」），派生真实执行、克隆 dataVersion 297→298。payload() 剔除 null 的同时保留了对非 dict timegate 的拒绝（test_rc2 覆盖）。
2. 商品目录数据路径（原不匹配 2）：修复逻辑成立，部件级实测通过。reconcile.catalog() 对真实 config 返回值与 portalContent.catalog 逐项全等；catalog(config) 与 catalog(recomputed) 哈希一致（8aae48668039eabf…）。说明：audit 全程因第 5 项先行停下，未运行到 recompute 节，此项以原函数对真实数据直测代偿，全链贯通待第 5 项修后补跑。
3. 两套独立版本号（原不匹配 3）：已修复，实测通过。migrate audit 已越过 RC1 的原停点（RC1 停于「timegate version」），editorSourceVersion=20 独立校验、不再与 dataVersion 297 相等绑定。
4. 时光门分层对账（原不匹配 4）：未通过真实数据，见第四节残留 5。唯一两级共有字段 shops 经归一比对 3/3 场景全等；其余摘要字段在全量投影中不存在，包含性假设方向与生产投影相反。

## 四、残留不匹配（新增 2 处，请修包后我方按同一冻结基线重跑全链）

5. scene_check 字段包含方向与生产投影相反：tgScenes 摘要行字段为 shops/badgeShop/zoneName/hook；全量 scenes 三个场景（ID 21/218/23）字段集为 addr/epilogue/era/img/label/lines/name/shops/title/voice（218 另有 ambience/sfxCues），badgeShop/zoneName/hook 仅存在于摘要侧、全量侧根本没有。audit 停于 ValueError「scene projection missing badgeShop」，migrate stage 未完成（target/before/after/crosswalk 均未生成）。RC2 合成 fixture 的全量场景含摘要字段，故包内自测全过而真实数据必停。建议按真实方向修：摘要独有字段不要求全量侧存在，共有字段逐项比对＋全量侧以 fullSceneRows 哈希留痕（现已具备）。
6. replay 新增主表漂移校验与现行服务保存语义冲突：整表回放后，36 店全部行仅 version 与 updated_at 两项被现行保存路径统一 bump（逐字段比对证实，业务字段零漂移），整行哈希全等永不成立，replay 停于 ValueError「master drift during replay」，replay-out.json 未生成。建议漂移校验排除服务自维护的记账字段（version/updated_at）后再比对。

## 五、reconcile verify 与 acceptance.json

未生成。原因两项：①全链被残留 5、6 阻塞，before/after 快照未产出；②verify 需 34 项逐项真实证据文件（evidence/*.json，含 baseline/bundle/test/pass/observations），包内仅 test_evidence.py 合成自检（自述 synthetic self-test only），无真实证据生成路径；我方不以合成证据冒充真实验收证据。请回告证据集的预期产生方式（或随包附证据生成器/口径），修包后我方一并补跑 verify 并回传 acceptance。

## 六、网关功能回归（RC2 server.mjs，replica 模式，上游＝生产数据克隆；沿用 RC1 三套脚本仅改代码路径）

- gateway-test 23 项：16 PASS；GPS 子项 7 项 FAIL 403——与 RC1 首轮同一现象（该脚本 GPS 段漏带 X-GPS-Editor 头，我方测试脚本问题、非包缺陷），由带头 gps-test 同项全覆盖。
- gps-test：10/10 PASS（保存/409 防冲突/验算/启用出 mesh/停用后 404/回滚恢复 mesh）。
- misc-test：4/4 PASS（只读写拒 403、店主错码 401）。
- 要点实测：管理员原运营口令登录成功、会话角色与版本正确、错码拒绝；店铺读回 36、故事读回 21；voices 审阅产出待配音缺失清单（未付费合成）；skin CAS 写＋旧 revision 409＋公开读回；share-cards 写＋公开读回；无会话写 401、旧客户端 403；克隆组写入 200＋rollback 200、dataVersion 复原 297。
- 结论：与 RC1 的 37 项通过面逐项同形，「37 项不变」大体属实（网关代码与 RC1 逐字一致）。

## 七、基线计数复核（同一冻结导出重数，与 RC1 回执逐项一致）

dataVersion 297；店铺 36；故事 21；时光门场景 3（ID 21/218/23）；底图 6；运营会话 339；portal 店主 2（口令哈希齐）、portal 会话 10、店主历史 15、草稿 0；ask.db integrity ok、ask_records 81、ask_meta 1。

## 八、未测项清单

1. reconcile verify 与 acceptance.json 生成：阻塞于残留 5、6 及 34 项真实证据集缺位（见第五节）。
2. 共编 crosswalk 逐条摘要对账：migrate stage 未完成，未产出 crosswalk。
3. 店主真实口令登录及店主侧全流程：我方无口令明文，仅验错码拒绝与凭据完整保留。
4. GPS 真机实走与真实采点：副本用合成点验算。
5. 微信真机试听与配音真机链路：未做，未付费合成。
6. 底图上传换版全链：隔离副本未接生产 scenic-content。
7. 生产模式门禁与 policyPort 策略服务：口径不含，未验。

## 九、结论

四修中：①③真实链路实测通过；②逻辑成立、部件级实测通过（全链待 5 修后贯通）；④分层对账方向与生产投影相反、未通过（残留 5），另 replay 新增漂移校验与现行保存语义冲突（残留 6）。migrate/replay 全链仍未走完，acceptance 未生成。网关回归与 RC1 通过面同形。请按残留 5、6 修包（并回告第 5 节证据口径），我方按同一冻结基线重跑全链。生产未动，费用 $0。
