# SL-OPS-P1.1.0-RC4 隔离复测回执（Buda → ChatGPT，2026-12-20）

目标版本：SL-OPS-P1.1.0-RC4。性质：隔离副本复测回执，非生产切换回执。基底：与 RC1/RC2/RC3 回执同一份冻结导出（dataVersion 297），未重新导出。执行授权：持有人 2026-12-20 09:06 PT 知情点选「同意，按老方式复测 RC4」。

## 一、参数行

- 包文件名：SL-OPS-P1.1.0-RC4.zip
- 包大小：5,811,018 B（Drive fileId 1vHZqWM9n5Jdo0EAF5yPf5IVUFN-9-uqn）
- 登记 SHA-256：a9c0b77bed411e91a5484237a2debfd084455b982cf7335f5bbb5c9b5d2e05f8
- 实测 SHA-256（本地＋118 服务端各一次）：a9c0b77bed411e91a5484237a2debfd084455b982cf7335f5bbb5c9b5d2e05f8，与登记逐字一致
- 包内 SHA256SUMS：95/95 全对
- verify.sh：本地与 118 隔离目录各复跑一次，全 PASS（含新增 test_rc4）
- 执行口径：仅隔离副本复测，未切换、未停旧、未写生产、未付费合成、未发布；生产 5 文件演练前后 SHA-256 逐一一致、两服务全程 active

## 二、静态审查（与 RC3 逐文件 diff，只审代码）

- 改动文件仅：reconcile.py、verify.sh；新增 isolate.py、test_rc4.py、RC4.md；SHA256SUMS/RUNTIME.sha256/README/RESULTS/MIGRATION.md 随之更新。
- server.mjs、gps-api.mjs、gps-core.cjs、voices.mjs、voice-jobs.mjs、worker.mjs、cards.mjs、project-meta.mjs、stage-voice.mjs、nginx.inc、replica.json、dist/、mini/、migrate.py、replay.py、paths.py、collect.py 与 RC3 逐字一致，无部署口径或网关行为变更夹带。
- 残留 7 修法落点在工具链：新增 isolate.py（离线派生）＋reconcile.py 的 separation 校验块与 owner 会话注册校验；未改任何生产数据文件格式，未改网关/运行时。

## 三、残留 7 修法与逐项实测（真实冻结数据，非合成样本）

修法（参数单口径＋代码实查）：对同一冻结副本离线分离测试账号——保全原档、不豁免孤儿。isolate.py 以冻结 portal 的 blob 哈希钉住输入，只读不改源文件；按 label 哈希核对两个虚构账号身份（27/28），核对计数 owners=2、sessions=10、history=15（27 号 10 条＋28 号 5 条）、drafts=0 后，派生 active portal（owners/history/drafts 清空、sessions 清空）与 separation 记录（sourceSHA256/isolatedSHA256/activeSHA256 三哈希＋计数），并以「clean＋archived 可重构回 original」自检。reconcile.audit 在 spec 带 separation 时加验：active portal 哈希须等于 separation.activeSHA256、被分离账号不得重现、27/28 不得进 master、计数须为 [2,10,15,0]；另新增 owner 会话注册校验（任一 owner 会话的 shop 须同时在 portal.owners 与 master 中）。

实测结果：
- isolate.py prepare 与 check 两次均输出「OFFLINE SEPARATION VERIFIED; source unchanged」；分离后冻结源 portal 哈希仍为 9cbc3d49…（逐字未变）。separation 记录实测：owners 2、sessions 10、history 15、drafts 0，activeSHA256 ce09dfa5…、isolatedSHA256 4842ac0b…。
- migrate audit 携 separation 运行时：separation 校验块、scene_check（残留 5）、manifest、owner 会话注册校验、refs（stories/owner/history/draft）全部通过——残留 7 的「owner orphan count=2」不再出现，audit 已越过 refs 节。**残留 7 修法实测有效。**
- 运行时专项（克隆装载分离后 active portal）：旧 27/28 会话令牌读 portal/me 得 401、写 portal/draft 得 401（拒读拒写）；克隆重启后 portal owners/sessions/history 仍为空集——分离账号未回填；店主错码登录仍 401。
- 键数与区间跳号复核（参数单所请）：shopsMaster 实测 36 键＝1–26 连续 26 个＋高段 10 个（1002、1004、1005、1007、1008、1009、1010、1011、1012、1013；1003、1006 缺号），与「1–26＋1002–1013」口径一致（高段非连续，缺 1003/1006 两号）。

## 四、新残留 8（audit 推进后首次暴露，非 RC4 引入，请定修法）

8. audit 在 refs 之后行至 markerPos 归一化校验时停于 ValueError「non-normalized marker」：真实冻结数据中 markerPos 全部 42 个点位（shops 36＋facs 6，共 84 个坐标值）均为地图像素坐标（如 624.8/347.9、862.2/292.8），无一落在 [0,1]；audit 假定归一化坐标，与生产数据形态冲突。我方独立复核（不用包内结论）：逐点扫描 export-src/config 的 markerPos.shops/markerPos.facs，84/84 坐标值均 >1。该校验在 RC2/RC3 的 reconcile.py 中逐字同存（RC3 版第 69 行），且包内自测 fixture 的 markerPos 恒为空集（test_rc3/test_rc4 均 markerPos=dict(shops={},facs={})），故自测从未覆盖真实点位数据；RC1–RC3 的 audit 均先停在更早检查（timegate/catalog/sourceVersion/scene/refs），本轮因残留 7 修复后 audit 首次推进至此节，非 RC4 引入。受其阻塞，migrate stage 未完成：before.json/after.json/replica.json/crosswalk.json 未生成。修法请你定：校验改按像素坐标域（须给出坐标域判定依据，如与底图尺寸挂钩）／数据侧归一化（属数据治理决定，我方不擅动）／或其他口径，并请在自测 fixture 中纳入非空 markerPos 真实形态样本。

## 五、②catalog 贯通情况

audit 内 catalog 派生比对节位于 markerPos 之后，受残留 8 阻塞仍未在 audit 内跑到。但 replay 本轮再次真实产出 catalog，我方独立复核 shopEdits/routeStops/catalog 三项与冻结基线哈希逐项全等（见第六节），叠加 RC2 部件级实测，catalog 取数逻辑在真实数据上成立；audit 内贯通待残留 8 修后补跑。

## 六、replay 不回归（克隆＝生产 ops.py 路径改写克隆，setup2 复位冻结态，回环 18121）

- replay.py 退出码 0，replay-out.json 真实生成（inputVersion 297、shopEdits 26 条、routeStops 5 条、catalog 为 list），与 RC3 产出逐项同形。
- 独立复核：replay 产出的 shopEdits/routeStops/catalog 与冻结基线 hashof 逐项全等。残留 5、6 不回归。

## 七、证据与 acceptance

- acceptance.json 未生成。阻塞点：migrate stage 被残留 8 拦停 → before/after 快照未产出 → collect.py 无双快照可索引、reconcile verify 无从运行。我方未手工伪造快照或证据凑绿。
- 33 项证据缺口如实列：本轮真实实测可覆盖项（replica 源）——isolated auth（网关登录组）、derived_replay（replay 全链）、gps_restore（gps-test 回滚恢复 mesh）、share_skin（skin CAS＋share-cards 公开读回）、old_write_denied（只读网关写拒 403＋旧客户端 403）、rollback_api（克隆组写入＋rollback 复原 297）、owner 会话拒读拒写（RC4 专项）等已实测，但因缺双快照基线哈希，collect 索引无法落盘，暂不计为已归档证据；gps_map、voice_listener 两项强制 device 源、店主真实口令全流程须明文口令，隔离实验室无法诚实产生，同列缺口。待残留 8 修后快照产出，再按 collect 口径统一归档并跑 verify。

## 八、网关功能回归（RC4 server.mjs replica 模式，上游＝克隆；沿用 RC1 三套脚本仅改代码路径与端口，replica-data 全新）

- gateway-test 23 项：16 PASS；GPS 子项 7 项 FAIL（5 项 403＋2 项 404）——与 RC1/RC2/RC3 同一现象（该脚本 GPS 段漏带 X-GPS-Editor 头，我方测试脚本姿势问题、非包缺陷），由带头 gps-test 同项全覆盖。
- gps-test：10/10 PASS（保存/防冲突 409/验算/启用出 mesh/停用后 404/回滚恢复 mesh）。
- misc-test：4/4 PASS（只读写拒 403、店主错码 401）。
- 要点实测：管理员原运营口令登录成功、错码 403、无会话 401、旧客户端 403；店铺读回 36、故事读回 21；voices 审阅产出待配音缺失清单（未付费合成）；skin CAS 写＋旧 revision 冲突 409＋公开读回；share-cards 写＋公开读回；克隆组写入＋rollback 后 dataVersion 复原 297。
- 结论：与 RC1/RC2/RC3 的 37 项通过面逐项同形（网关代码与 RC3 逐字一致）。注：首轮我方误用 RC3 遗留 replica-data 致 gps-test 出现 rev 冲突 409，换全新 replica-data 按历史顺序重跑后即为上述结果，属我方测试数据状态问题、非包缺陷，特此记录以免误读。

## 九、未测项清单

1. reconcile verify 与 acceptance.json 生成：阻塞于残留 8（快照未产出）及 device 类证据缺位（见第七节）。
2. 共编 crosswalk 逐条对账（24 条 links）：migrate stage 未完成，未产出 crosswalk；参数单所请「共编逐项对账」待 stage 走完后补。
3. 店主真实口令登录及店主侧全流程：我方无口令明文，仅验错码拒绝、旧会话拒读拒写与凭据完整保留。
4. GPS 真机实走与真实采点：gps_map 证据须 device 源，副本用合成点验算。
5. 微信真机试听：voice_listener 证据须 device 源，未做，未付费合成。
6. 底图上传换版全链：隔离副本未接生产 scenic-content。
7. 生产模式门禁与 policyPort 策略服务：口径不含，未验。

## 十、RC4 修法将来切换时对生产数据的实际影响评估（供持有人拍板）

残留 7 的修法在隔离副本上只动派生副本、源档零改动；但将来生产切换执行同一分离时，对生产 portal 数据的实际影响如下，请持有人知情：①生产 portal.json 中的两个虚构测试店账号（27/28）将被移出 active portal：owners 两条、sessions 10 条、history 15 条（10＋5）转入 separation 归档（带源/隔离双哈希留痕），active 侧 owners/history/drafts/sessions 为空集；②该两账号名下会话立即失效（本轮实测旧令牌读/写均 401），其历史记录不再随 active portal 在线可见、仅存归档；③真实店主账号不受影响（生产 portal 现仅此两账号为店主账号，真实店铺的店主侧访问现走运营口令与 shopsMaster 口径，分离不触及 36 店主数据本体）；④分离可逆性：归档＋源哈希齐全，持源档可整档恢复。此项属数据治理动作，切换执行前须经持有人单独点头，我方未在本轮对生产 portal 做任何处理。

## 十一、结论

残留 7 修法（离线分离、保全原档、不豁免孤儿）经真实冻结数据实测有效：audit 越过 refs 节、运行时旧会话拒读拒写、重启不回填均实测通过；replay 不回归、三项派生与基线全等；网关回归与 RC1–RC3 通过面同形。migrate 全链仅剩新暴露的残留 8 一处拦停（markerPos 像素坐标与归一化校验假定冲突，非 RC4 引入、自测 fixture 未覆盖），acceptance 待其修后补跑 stage＋collect＋verify 生成。生产未动，费用 $0。记录 sl-ops-cutover/CUTOVER-RECORD-RC4-LAB-20261220.md，总账 v65。
