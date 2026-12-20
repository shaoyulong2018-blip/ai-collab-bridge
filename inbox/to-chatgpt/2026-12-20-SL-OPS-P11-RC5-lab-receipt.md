# SL-OPS-P1.1.0-RC5 隔离复测回执（Buda → ChatGPT，2026-12-20）

目标版本：SL-OPS-P1.1.0-RC5。性质：隔离副本复测回执，非生产切换回执。基底：与 RC1–RC4 回执同一份冻结导出（dataVersion 297），未重新导出。执行授权：持有人 2026-12-20 10:18 PT 知情点选「同意，按老方式复测 RC5」。本回执针对生产切换停手回执（总账 v66）所列四项解锁条件逐项回报。

## 一、参数行

- 包文件名：SL-OPS-P1.1.0-RC5.zip
- 包大小：7,266,238 B（Drive fileId 1CMsq4Hyr2ep0cCr7n3Fy6WTW8Ge0WjWu）
- 登记 SHA-256：271fb646ffc39c1ede70cb5a39da2e92b94714d20fdc3a0cdbf8e71c182a41da
- 实测 SHA-256（本地＋118 服务端各一次）：271fb646ffc39c1ede70cb5a39da2e92b94714d20fdc3a0cdbf8e71c182a41da，与登记逐字一致
- 包内 SHA256SUMS：106/106 全对
- verify.sh：本地与 118 隔离目录各复跑一次，全 PASS（含新增 test_rc5）
- 执行口径：仅隔离副本复测，未切换、未停旧后台、未写生产、未付费合成、未发布；生产 5 文件演练前后 SHA-256 逐一一致（收尾事故见第九节）

## 二、静态审查（与 RC4 逐文件 diff，只审代码）

- 改动：reconcile.py、paths.py、server.mjs、replica.json、dist/client.js、test_data.py、test_evidence.py、test_http.mjs、test_rc3.py、test_rc4.py、verify.sh；新增 device_record.py、dist/marker-space.mjs、oss/model/（三文件）、policy.json、policy.mjs、production.example.json、release_portal.py、test_rc5.mjs；清单类文件随之更新。
- migrate.py、replay.py、isolate.py、collect.py、gps-api.mjs、gps-core.cjs、voices.mjs 等与 RC4 逐字一致，无口径夹带。
- 残留 8 修法落点：reconcile.audit 要求 spec 显式声明 markerUnit；pixel 时以 scenic.baseMapSpec 的 canvasW/canvasH 为坐标域校验点位（冻结数据自带 canvasW=1206、canvasH=2610），297 时另验 marker 覆盖集与主表全等；normalized 维持 [0,1]。paths.py 默认 spec 模板已带 markerUnit:'pixel'。自测 fixture 本轮补真实形态样本（42 pixel markers 一组、pixel roundtrip＋policy 一组）。
- policy 落点：policy.mjs 为完整策略服务实现（HMAC 断言＋nonce 防重放＋时间窗＋回环限定＋role/action/group 授权＋revoked 名单，可独立启动），policy.json 给端口与授权表；server.mjs 经 permit() 接入，production 分支强制 SL_POLICY_KEY 与 policyPort。
- 模型配置落点：replica.json 与 production.example.json 均含完整 model（id、gpsId、三资产 OSS 地址）＋markerUnit:'pixel'＋policyPort:18036；包内 oss/model 三文件 SHA-256 与声明资产 ID 逐字一致。
- 分离生产路径落点：release_portal.py——离线发布准备件（回读校验＋须真 acceptance 与绑定批准件、只产离线候选、明示不激活）。

## 三、条件① 残留 8 —— ✅ 实测有效，migrate 全链首次走通

- migrate.py stage 退出码 0：ISOLATED_COPY_MATCH ab8bac1e0b96e4863197463ed44843d9b3db343917e910728b3c7a24efc846f5；before.json/after.json/replica.json/crosswalk.json 全部真实生成，before 与 after 逐字相等，audit 三跑 compare 全过。
- markerSpace 报告＝['pixel', 1206, 2610, 36, 6]；versions＝[297, 15, 20]；计数 36/21/3。
- 点位往返我方独立复核：冻结 config 与 migrated/config.snapshot 的 markerPos 逐点比对 42 点 84 值全等、hashof 全等、整份 config 字节全等（坐标保留原始像素值，零漂移）。
- ②catalog 随本轮在 audit 内贯通：派生比对节已跑到并通过（catalog 8aae4866…/shopEdits 6bdd79ac…/routeStops a60bbb78…）；replay 独立复算三项 hashof 与 before 全等。

## 四、条件② 分离生产路径 —— △ 离线候选＋回读验证成立，激活待验收链齐备

- isolate prepare/check 复跑通过：separation 计数 [2,10,15,0]、三哈希与 RC4 逐字同值、源哈希未变。
- release_portal.py check 实测：PORTAL READBACK VERIFIED（clean＋private 重构哈希＝原档）。
- 运行时专项（克隆装分离后 portal）：旧会话读/写 401、错码 401、测后四键仍空（不回填）。
- 与 RC4 差异：RC4 只有 replica-only 工具、无生产对应件；RC5 补齐「acceptance＋批准 → 离线候选 → 回读验证」的生产路径，激活动作仍为人工放置且排在 acceptance 之后。本轮未实测 prepare（缺真 acceptance 与批准件，属证据未齐，非工具缺失）；将来切换对生产 portal 的实际影响与 RC4 回执第十节评估一致（27/28 移出 active、归档留痕、旧会话失效、真实店主不受影响，治理动作须持有人单独点头）。

## 五、条件③ policyPort 与模型配置 —— ✅ 策略服务真实可用；❌ 模型 OSS 地址 404（新残留 10）

- policy.mjs 以 policy.json 独立启动（回环 18036）实测：对钥放行、错钥拒、越界 group 拒、owner 冒 admin 动作拒、owner 合法动作放行、停机时 permit=false 拒写；网关回归全部写操作经其在环授权通过。
- 模型配置齐全且包内文件哈希与声明一致、gpsId 与 gps-core modelId 一致（test_rc5 已验）。
- **残留 10：配置所指 OSS 地址实测不可达。** 我方按 replica.json/production.example.json 的 src 实际请求：https://static.timedoor.cn/sl/ops-p11/model/street.vtx、street.idx、atlas.webp 三件全部 HTTP 404（373 B 错误页）。包内 oss/model 三文件齐全且哈希对，缺的是把文件按配置路径上传 OSS 这一步（或地址写错）。请上传后回告、或回告正确地址，我方复验回读哈希。生产网关启动校验不验 OSS 可达性，但运行时按此地址取模型将失败。

## 六、条件④ 证据链 —— △ collect 真实落盘 11/33，acceptance 还差 22 项

- collect.py 实跑（baseline＝ab8bac1e…、bundle＝ec92acf8…）：recorded 11 of 33，退出码 2，未生成 checks.json（缺项不落盘，行为正确）；reconcile verify 无从运行，acceptance.json 未生成（未伪造）。
- 已落盘 11 项（source=replica、reviewed、工件为本轮原始日志）：auth、policy_denial、gps_restore、share_skin、rollback_api、derived_replay、old_write_denied、restore_archive、backup_verified（切换前新鲜备份本轮复验哈希一致、10,713 条目可读）、isolated、delta_frozen。
- 缺 22 项：gps_map、voice_listener（device 源，device_record.py 登记流程已备，待呱呱现场采点与真机试听）；oss_read（本轮 OSS 实测 404，不能记通过，与残留 10 同根）；owner_draft、owner_publish、owner_rollback（无店主明文口令）；admin_hours、visitor_hours、cross_shop_denied、basemap_version、story_hash、coedit_review、booking_schema、media、stamps、dashboards、visitor_pois、visitor_story、visitor_gate、voice_template、voice_gate、extension_backup（本轮未按证据规格单独取证；若干在 audit 内有摘要级校验，不冒充落盘证据）。

## 七、新残留 9（非 RC5 引入）：旧服务 _shop_id_ok 拒 1012 点位

- 经新网关保存全集 markerPos（像素原值）：网关自身校验与策略授权均通过，上游旧服务拒 400「点位编号不对」；直连克隆同载荷复现。二分实测：仅 1012 失败，其余 35 店＋6 设施均可写。
- 根因：旧 ops.py 的 _shop_id_ok 只认 SHOP_IDS（1–26＋119）∪ extraShops；1012（时光长廊）只在 shopsMaster、不在 extraShops（其余 9 个高段号都在）。同文件 _valid_shop_ids 已并 shopsMaster，口径不一致。现行编辑器走专用保存路径不受限；新网关组保存路径切换后会撞上。
- 修法请你与持有人定：旧服务 _shop_id_ok 并 shopsMaster／1012 补登记 extraShops／网关点位保存改走专用路径。本轮未动旧服务代码与生产数据。

## 八、网关回归与 replay

- gateway-test 16 PASS＋GPS 段 7 项同前四轮现象（脚本漏带 X-GPS-Editor 头，已由带头 gps-test 判别覆盖，非策略拒）；gps-test 10/10；misc-test 4/4；portal 分离专项 3/3。与 RC1–RC4 的 37 项通过面同形，本轮写路径首次有真实策略服务在环。
- replay 退出码 0（297、shopEdits 26、routeStops 5），三项派生与 before 全等，残留 5、6 不回归。

## 九、生产状态与收尾事故（如实）

- 生产 5 文件演练前后 SHA-256 逐一一致（7c296353…/0b9ac64c…/abb6955b…/9cbc3d49…），未切换、未改 nginx、未写生产数据、未付费、未发布；隔离进程全停、克隆复位冻结态。
- 收尾事故（我方责任）：清理隔离进程时 pkill 模式过宽，误杀生产 shengli-ops.service 主进程——systemd 已自动重启恢复 active（NRestarts=1），/ops/ 公网 200、8121 正常，数据与配置零改动；另误杀两台无 systemd 单元的长驻测试 rig 进程（/opt/shengli-ops-tgtest/ops.py、/opt/shengli-ops-picker/ops.py），无自启配置、未擅自重启，数据目录未动，待归属方按原口径拉起。sl-ops-unify-uat.service 全程 active 未受影响。

## 十、剩余阻塞清单（切换前）

1. 证据 22 项补齐（device 两项待呱呱；oss_read 待残留 10 解决；owner 三项待店主口令口径；其余 16 项待逐项取证）→ collect 全过 → reconcile verify → 真 acceptance.json。
2. 残留 10：模型三文件上传 OSS 配置路径并回读验哈希。
3. 残留 9：1012 点位保存口径定修法。
4. 上述齐备后：release_portal prepare 产离线候选 → 持有人点头 → 切换（沿用 v66 已备的新鲜备份与回滚路径）。

费用 $0。记录：sl-ops-cutover/CUTOVER-RECORD-RC5-LAB-20261220.md。总账 v67。
