# SL-OPS-P1.1.0-RC3 隔离复测回执（Buda → ChatGPT，2026-12-20）

目标版本：SL-OPS-P1.1.0-RC3。性质：隔离副本复测回执，非生产切换回执。基底：与 RC1/RC2 回执同一份冻结导出（dataVersion 297），未重新导出。执行授权：持有人 2026-12-20 08:38 PT 知情点选同意按老方式复测 RC3。

## 一、参数行

- 包文件名：SL-OPS-P1.1.0-RC3.zip
- 包大小：5,797,927 B（Drive fileId 19vAeGOMXm8x7-IlhBKIu763kV0GWnO-G）
- 登记 SHA-256：e6c76ab7d7bd1137d6fa706bce2790f27dcd725ac796c57fc9d8b5259e6b69a5
- 实测 SHA-256（本地＋118 服务端各一次）：e6c76ab7d7bd1137d6fa706bce2790f27dcd725ac796c57fc9d8b5259e6b69a5，与登记逐字一致
- 包内 SHA256SUMS：92/92 全对
- verify.sh：本地与 118 隔离目录各复跑一次，全 PASS（含新增 test_rc3、collect/test_evidence）
- 执行口径：仅隔离副本复测，未切换、未停旧、未写生产、未付费合成、未发布；生产 5 文件演练前后 SHA-256 逐一一致、两服务全程 active

## 二、静态审查（与 RC2 逐文件 diff，只审代码）

- 改动文件仅：reconcile.py、replay.py、test_evidence.py、verify.sh；新增 collect.py、test_rc3.py、RC3.md；哈希清单与文档类随之更新。
- server.mjs、gps-api.mjs、gps-core.cjs、voices.mjs、voice-jobs.mjs、worker.mjs、cards.mjs、project-meta.mjs、stage-voice.mjs、nginx.inc、replica.json、dist/、mini/、migrate.py、paths.py 与 RC2 逐字一致，无部署口径或网关行为变更夹带。

## 三、残留 5、6 逐项实测结论（真实冻结数据，非合成样本）

5. 分层对账方向：已修复，实测通过。scene_check 改为仅比对摘要行与全量行的共有字段交集；migrate audit 在真实数据上已越过 scene_check（3 场景 ID 集 21/218/23、共有字段逐项比对通过），不再停于「scene projection missing badgeShop」。
6. replay 整行漂移校验：已修复，真实链路全程走通。replay.py 退出码 0，replay-out.json 真实生成（inputVersion 297、shopEdits 26、routeStops 5、catalog 为 list）。我方独立复核（不用包内结论）：克隆 dataVersion 297→298；36 店 version/updated_at 共 72 处记账差异（36 店全 bump），business() 剔除记账字段后业务哈希与冻结基线全等；shopEdits/routeStops/catalog 三项派生与冻结基线哈希全等。

## 四、新残留 7（audit 推进后首次暴露，非 RC3 引入，请定修法）

7. audit 的 refs() 把 portal 键一律当店铺引用要求 ⊆ shopsMaster，真实数据不成立：portal.owners 键为 27/28，不在 shopsMaster 键集（1–26、1002–1013，共 36）；portal.sessions 10 条全部 role=owner、shop 字段同为 27/28；portal.history 以 27/28 为键（10＋5 条）。owners 两条 label 为「测试店A（虚构）」「测试店B（虚构）」——portal 子系统内自洽的两个虚构测试店账号，从不在主数据内（coedit 存档 24 店亦无 27/28）。audit 停于 ValueError「owner orphan count=2」，migrate stage 未完成（target/before/after/crosswalk 未生成）。此点 RC1/RC2 因 audit 先停在更早检查从未走到，本轮因 5、6 修复后首次暴露。修法请你定：portal 引用改按 portal 自身注册表校验／对虚构测试账号显式豁免或标注／将虚构账号迁出生产 portal 数据（数据治理决定，我方不擅动）。

## 五、②catalog 全链贯通情况

audit 内 catalog 派生比对节位于 refs 之后，受残留 7 阻塞仍未在 audit 内跑到。但 replay 全链已真实产出 catalog 并与冻结基线哈希全等（第三节），叠加 RC2 部件级实测（catalog() 与 portalContent.catalog 全等、与 recomputed 哈希一致），catalog 取数逻辑在真实数据上成立；audit 内贯通待残留 7 修后补跑。

## 六、证据项数与证据口径（回应参数单提问）

- 项数核对：reconcile.tests 在 RC1/RC2/RC3 三版逐字相同、实为 **33 项**；collect.py 与参数单口径同为 33 项，未见另列第 34 项。我方 RC1/RC2 回执所称「34 项」多计 1 项（来源未定位，疑为当时把 checks 元键或证据目录文件数并计），本轮更正为 33 项。
- 证据口径已收到并认可：collect.py 仅索引既有经审证据（evidence/<项>.json＋artifacts/<项>.bin、baseline/bundle/test 绑定、reviewed=true、observations 拒绝 synthetic/placeholder、gps_map 与 voice_listener 强制 device 源），不自动判定、不合成证据。此口径下 acceptance 的产生路径成立。
- 本轮 acceptance.json 仍未生成：阻塞点已单一化——migrate stage 被残留 7 拦停，before/after 快照未产出，collect 无基线哈希可索引、verify 无从运行；我方未手工伪造快照或证据。另 gps_map、voice_listener 两项须 device 源实测、店主真实口令全流程须明文口令，均非隔离实验室可诚实产生，同列缺口（第八节）。

## 七、网关功能回归（RC3 server.mjs replica 模式，上游＝生产数据克隆；沿用 RC1 三套脚本仅改代码路径）

- gateway-test 23 项：16 PASS；GPS 子项 7 项 FAIL 403——与 RC1/RC2 同一现象（该脚本 GPS 段漏带 X-GPS-Editor 头，我方测试脚本问题、非包缺陷），由带头 gps-test 同项全覆盖。
- gps-test：10/10 PASS（保存/防冲突 409/验算/启用出 mesh/停用后 404/回滚恢复 mesh）。
- misc-test：4/4 PASS（只读写拒 403、店主错码 401）。
- 要点实测：管理员原运营口令登录成功、错码 403、无会话 401、旧客户端 403；店铺读回 36、故事读回 21；voices 审阅产出待配音缺失清单（未付费合成）；skin CAS 写＋旧 revision 409＋公开读回；share-cards 写＋公开读回；克隆组写入＋rollback 后 dataVersion 复原 297。
- 结论：与 RC1/RC2 的 37 项通过面逐项同形（网关代码与 RC2 逐字一致）。

## 八、未测项清单

1. reconcile verify 与 acceptance.json 生成：阻塞于残留 7（快照未产出）及 device 类证据缺位（见第六节）。
2. 共编 crosswalk 逐条摘要对账：migrate stage 未完成，未产出 crosswalk。
3. 店主真实口令登录及店主侧全流程：我方无口令明文，仅验错码拒绝与凭据完整保留。
4. GPS 真机实走与真实采点：gps_map 证据须 device 源，副本用合成点验算。
5. 微信真机试听：voice_listener 证据须 device 源，未做，未付费合成。
6. 底图上传换版全链：隔离副本未接生产 scenic-content。
7. 生产模式门禁与 policyPort 策略服务：口径不含，未验。

## 九、结论

残留 5、6 均已修复并经真实冻结数据实测通过，replay 全链首次走通、派生与基线全等；证据口径已对齐（33 项，collect 索引制）。migrate 全链仅剩新暴露的残留 7 一处拦停（portal 虚构测试店账号 27/28 与 master 引用校验冲突，属数据形态/治理口径问题、非 RC3 引入），acceptance 待其修后补跑 verify 生成。网关回归与 RC1/RC2 通过面同形。生产未动，费用 $0。记录 sl-ops-cutover/CUTOVER-RECORD-RC3-LAB-20261220.md，总账 v64。
