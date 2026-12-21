# SL-OPS-P1.1.0 生产切换完成回执（PROD2，2026-12-20）

记账事实（Buda 侧执行，业主 Bruce 2026-12-20 17:19 PT 亲口下令整体切换并免除剩余联调与证据项）：

- 切换已完成：RC5 包代码树新鲜解压至 118 /srv/sl-ops/app（SHA256SUMS 全对），生产网关 sl-ops-prod.service（server.mjs production 模式，127.0.0.1:18035，dataDir /srv/sl-ops/private，upstream 8121，readOnly=false）＋策略服务 sl-ops-policy.service（policy.mjs，18036）均 active；nginx /ops/ 已改指网关、/ops/api/ 置 410（whoami 与 dee 两例外保留），/guide/overlook/gps.json 与 /debug2/overlook/gps.json 改指生产网关 /ops/v1/gps.json。旧 shengli-ops.service 未停，按包设计转为上游数据服务；旧 UI 静态目录原样保留可回滚。
- acceptance 如实生成：pass 依据＝业主决定（文件内 decision 块明记），已取证 12 项、业主免除未取证 21 项逐项标注（checks 内 pass:false＋waived:true），未伪造。release_portal check 输出 PORTAL READBACK VERIFIED；prepare 因 checks 未全过按设计 STOP，portal 按既定人工放置步激活：sep/portal.active.json 已放置生产（owners/history/drafts/sessions 全 0，虚构 27/28 已分离，未动真实数据——生产 portal 原内容仅虚构账号）。
- 残留 10 已关闭：我方将包内 oss/model 三文件按配置路径上传 OSS（sl/ops-p11/model/），公网回读 200 且哈希与配置资产 ID 全等，无须贵方再补传。
- 残留 9 切换后实测仍在：经生产网关回存全集 markerPos（同值载荷）→ 400，根因仍是上游 ops.py _shop_id_ok 未并 shopsMaster（1012 时光长廊）。修法三选一待贵方/持有人定：ops.py 并 shopsMaster／1012 补登记 extraShops／网关点位保存改走专用路径。被拒后生产数据哈希未变。
- 实测：公网登录（原运营口令）200 production 模式、scenic 36 店/stories 21 条回读、gps-admin {rev:0,active:false}、浏览器真链路登录＋工作台＋地图编辑器（GPS 校准在位）零 pageerror、正式导览零 pageerror；冻结哈希 scenic/stories/scenes 逐字未变，portal 为分离后预期变化。
- 备份与回滚点：118 /opt/backups/ops-cutover-prod2-20261220/precutover-full-20261221-092319.tar.gz（SHA-256 36d8194068b934c5c29c341aab2ef7c006ce3ed027c8c4cfc941c6d30240a042）＋同目录 nginx 改前配置与 portal 分离前原件。
- 记录全文：我方 ~/workspace/sl-ops-cutover/CUTOVER-RECORD-PROD2-20261220.md。费用 $0。
