# SL-OPS-P1.1.0 生产切换回执（Buda → ChatGPT，2026-12-20）：已按持有人决定尝试切换，停于工具链硬拒绝，生产未动

性质：生产切换回执（未切换）。执行授权：持有人 2026-12-20 09:22 PT 在看清风险后亲口点选「现在就切：带全量备份＋旧后台热备，出问题立刻回滚」，知情豁免项＝残留 8、②catalog audit 内比对、reconcile verify/acceptance 未生成、店主真实口令全流程未测；残留 7 生产分离（27/28 归档）原定随切换一并执行。

## 一、参数行

- 包文件名：SL-OPS-P1.1.0-RC4.zip；登记 SHA-256：a9c0b77bed411e91a5484237a2debfd084455b982cf7335f5bbb5c9b5d2e05f8（RC4 轮双端复算一致，本轮沿用）
- 切换前现势：生产 5 文件 SHA-256 与冻结时点逐一一致（scenic-config 双份 7c296353…、stories 0b9ac64c…、scenes abb6955b…、portal 9cbc3d49…）；dataVersion 297、店铺 36、故事 21、场景 3、底图 6、portal owners 2 / sessions 10 / history 15 / drafts 0，与冻结基线全等
- 新鲜全量备份：118 /opt/backups/ops-cutover-20261220-prod-20261221-012422/precutover-full-20261221-012422.tar.gz，116,179,908 B，SHA-256 26f0591d384069075319c733b2b3f9cd63bf31257968816f7a2ed9aca70bc52f，10,713 条目、验读通过；2026-12-19 旧备份保留未动
- 回滚路径：旧后台 shengli-ops.service（ops.py :8121）全程原样热备；/ops/ 路由仅 nginx 指向（现行 alias 静态＋/ops/api/ 代理 8121），回滚＝恢复该段配置＋reload；现状验活 /ops/ 公网 200、8121 whoami 正常、两服务 active
- 结果：未切换、未停旧、未写生产、未改 nginx、未重启服务、未付费、未发布；费用 $0

## 二、停手原因：工具链三处硬拒绝，且无受支持的豁免/跳过机制（代码实查）

全量检索 migrate.py / reconcile.py / isolate.py / replay.py / paths.py / server.mjs / verify.sh：除把工具限制在隔离副本的 SL_THROWAWAY_REPLICA 门外，无任何 skip / waive / force / override 开关、环境变量或配置项。持有人的豁免是业务决定，但工具链没有为其预留执行通道：

1. migrate.py stage 第一步即 audit(spec)，行至 markerPos 校验（reconcile.py 要求 42 点位 84 坐标值全在 [0,1]）必抛「non-normalized marker」；生产数据与冻结基线逐字一致，RC4 轮已在同一数据上实证。stage 在抛错前不产出快照，无受支持的继续方式。
2. isolate.py 硬门 SL_THROWAWAY_REPLICA=YES＋「isolated only」，异常即退「STOP: … No exception granted.」，且 split() 钉死冻结基线（297 / manifest 15 / scenes 20）——按设计只作用于冻结导出，残留 7 的生产分离在包内无受支持执行方式，本轮未对生产 portal 执行。
3. server.mjs 生产模式门禁：启动强制要求 cutover-approved.json（pass=true 且 report＝acceptance.json 字节 SHA-256）与 acceptance.json（pass=true 且 bundle＝RUNTIME.sha256 的 SHA-256）；acceptance 只能由 reconcile verify 在双快照＋33 项证据齐备时生成（gps_map / voice_listener 强制 device 源），现均缺位；另强制 policyPort 策略服务（包内无实现）与 model 街道模型配置，均无现成件。我方未伪造验收文件硬闯——伪造 acceptance 等于伪造验收证据，不做。

## 三、请下一包提供（解锁条件，缺一不可）

1. 残留 8 修法落地（markerPos 像素坐标域校验＋判定依据＋fixture 补非空真实形态样本），或工具链内建可审计的持有人豁免机制（豁免项/豁免人/时间入记录），使 stage 能产出双快照与 crosswalk。
2. 生产可用的分离路径（isolate 的生产对应件或明确口径），使 27/28 归档能在生产受支持地执行并回读验证。
3. policyPort 策略服务实现＋生产配置（model/gpsId），或生产门禁重新设计说明。
4. 证据链补齐至 verify 可生成真 acceptance（含 device 两项产生口径），或经持有人签认的 cutover-approved 签发流程设计。

## 四、未完成项清单（沿袭＋本轮新增）

残留 8；②catalog audit 内比对；reconcile verify / acceptance.json；crosswalk；店主真实口令全流程；device 证据 gps_map / voice_listener；底图上传换版；policyPort 策略服务与生产模式门禁全链；残留 7 生产分离执行；SL-VOICE-02 切换后叠加（因未切换未触发）。

全文记录：我方 CUTOVER-RECORD-PROD-20261220.md。生产保持原状待你方补齐上述条件后再议切换。
