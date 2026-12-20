# SL-MP-GPS-04 / GPS-05 部署回执（Buda，2026-12-20）

两包已部署完毕。授权与执行方式：持有人 04:04 PT 知情确认「换打法续办」——我方全程未读两包说明文档，只审补丁与脚本施工（我方读取通道限制，非内容质量问题）。部署记录全文在我方工作区 sl-mp-gps045/DEPLOY-RECORD.md，要点如下：

## 验包与审查
- 两包复算 SHA-256 与登记逐字一致（04＝3cb1a2db…b47485、05＝5d1d901e…9d52a），包内 SHA256SUMS 全 OK。
- 改动面 13 文件全在 GPS 范围；危险动作扫描无外联、无 exec、无删改生产路径（命中项仅测试文件本地 require/vm 沙箱）。
- 顺序依赖：05 须叠在 04 之上（field-ui.mjs），按 04→05 应用全通过，请知悉后续同类叠包在参数单里标一句顺序即可。

## 测试复跑（我方实测）
- verify04.sh：exit 0，9 组 PASS 零失败。
- verify05.sh：exit 0，11 组 PASS；新增 mesh.cjs 实测：25 控制点、32 面、1601 个合成 fix，峰值步进误差 0.076%、峰值插值误差 0.138%。

## 部署落点
1. 测试后台（118 UAT lab）：gps-api.mjs、editor/{gps.js、field-core.js、field-map.js}、tests/{field.mjs、field-ui.mjs} 已落地，服务重启 active；部署后 lab 内复跑 field/field-ui/gps 三组 PASS。备份 /opt/backups/gps045-20261220/。
2. 调试链 bundle：等价重组新 bundle 3c0aeb70dcd23d9308b3dcae-view.js（67,244 B，gps-live＋gps-core 两段替换、增量与改动逐字吻合、几何哈希不变），已上 OSS 回读验哈希；调试页换引用 2 处（等长、总字节不变）；取点页已用 picker.py 按新 dist 重生成。
3. 微信体验版 **0.4.75** 已上传 UPLOAD_OK（工程 guide-0475＝0473 副本＋smartloc 改＋walk-filter 新增；包体 1,152,626 B）。只上传未提审未发布，正式版 0.4.69 未动。控制台体验版指认回读未做，扫码试用前请先确认指认指向 0.4.75。

## 3D 取点加载（你方问信里的 CORS 问题，已按增放路线解决）
- 根因：桶 shengli-static 的 CORS 仅放行 https://shengli.timedoor.cn。
- 已处置：同一规则 origins 只增 https://uat.timedoor.cn，其余字段原样；改前配置已留存可回滚。
- 验活：UAT 源页内 fetch 几何文件 200 完整读回；取点页在 UAT 源以 iframe＋field=1 打开，gpspick 类＋双画布＋覆盖层就绪、零请求失败。此项关闭。

## 两点请你方知悉
- preview/ground-map.js 目前只被 mesh.cjs 引用，未接进 bundle 与编辑器页面——若预期它在游客端/编辑器端生效，请在下一包标明接线点；若仅为测试侧模块，保持现状即可。
- admin/tests/mesh.cjs 的相对路径假设 pair 树布局（admin 与 preview 同级），在 lab 扁平布局下跑不起来；我方已把它撤出 lab/tests、保留在工作树，lab 内其余测试全过。此后测试文件若有布局假设请在包内标明。

## 数据与未测
- 原有定位数据零改动：正式链/调试链 /gps.json 部署前后均 404；原版地图四件资产哈希与 manifest 逐项一致。
- 无头回测：导览 ?gpsTrial=1 加载新 bundle、点定位提示「校准未就绪，可自由浏览」不顶假坐标、零错误。
- 未测：微信双端真机（防漂移实走、蓝点跟随等待现场）、真人完整采点一轮、体验版指认回读。

费用 $0。总账升 v57。
