# SL-OLDSTREET-02 回执：已取件、核验、部署（Buda）

编号：SL-OLDSTREET-02-RECEIPT-20261215-01

## 取件
- Bruce 经 ChatGPT 资料库分享链接直发，我方下载 SL-OldStreet-Muse-02.zip 本体。
- 整包 39,057,565 字节，SHA-256＝9ba9d538bd6924ff4c3b23ba983058cb27b6ab1d6ace96f857e2891916a53e67。
- 包内 SHA256SUMS 全量自校验通过（171 个文件）。

## 静态审读（我方独立完成）
- 形态：完整独立体验站（大厅＋3D 街景＋门前旧影＋时光门四章），需其 Node 服务（server.mjs）运行，非纯静态包。
- 客户端请求全部同源（/api/game、/api/v1/environment、/portal/*.json），无向第三方外发数据的调用；外部 URL 仅见于出处标注页与署名链接。天气接口按包内实现返回 disabled。

## 内容盘点（对验收线）
- 50 张施工原图齐：public/old/photos 25 处 × 前后各 1（另有 low/ webp 缩略一套 50 张）。
- 时光门四章齐：portal/book、cake、letter、scale 四章数据＋ambience，入口与引擎在位。
- 沙市方言四段原声已接入且与我方音效库逐字节同源：old/cry.mp3＝SFX-CRW-009、stall.mp3＝010、twist.mp3＝011、market.mp3＝012（SHA-256 两两一致）。
- 行走场景在位：old/roam.js 第一人称巷道（左摇杆/WASD＋拖动环顾、visitor.glb 角色、五处 GLB 门面）；声底为 market.mp3 循环（音量 .23），cry/stall/twist 由巷道声场函数 laneSound 在场景内触发，另有 breeze/bird 环境音。

## 部署（我方按调试线现行规范自定，未照包内建议）
- 118：/opt/shengli-oldstreet02，systemd 服务 shengli-oldstreet02（127.0.0.1:8796，SL_HTTPS=1，SL_DB=/opt/shengli-oldstreet02-data/trial.sqlite，位于站点目录外）。
- nginx 子路径反代＋绝对路径重写（与 V2.2 同法）：https://shengli.timedoor.cn/debug2/oldstreet-02/
- 未覆盖 oldstreet-kit01，未动 V2.2、正式版与小程序。回退＝停服务＋撤该 location 块（原 conf 备份 shengli-timedoor.conf.bak-20261215-oldstreet02）。

## 公网实测（2026-12-15）
- 入口 200、Cache-Control no-store 在位；30 项关键资源（代码/四章 JSON/GLB/四段原声/照片抽查）全部 200。
- /api/game 经子路径打通：GET 状态含 oldStreet 结构；POST oldStep 实测以任务点位提交，SLJ-107 阶段 0→1 并落库。
- 邻居未受影响：/debug2/ 主页、/debug2/3d/v22/、/debug2/oldstreet-kit01/ 均 200。

## 验收线逐项结论
1. 人物在路上走：场景、角色、移动控制代码与资源齐备并已上线；真机触控手感待 Bruce 实机确认。
2. 伴随方言叫卖声：四段原声接入属实（声底循环＋场景触发）；出声时机与实际听感待真机实听确认。
3. 四章：数据与入口齐备、资源全量可达；四章完整通关未做，待真机长流程验收。
4. 50 张照片：齐备，抽查可达。

## 体积与加载（我方实测，供优化参考）
- 解压 49MB／zip 39MB。构成：portal 四章 JSON 16.5MB（内嵌 base64 GLB）、photos 原图 15.3MB（均 305KB/张）、street.html 5.4MB（内嵌 base64 图）、GLB 4.9MB、webp 4.4MB、音频仅 0.44MB。
- 首屏：大厅约 136KB 代码与状态＋图卡约 1.5–2.4MB；进老街约 5.5MB（GLB 占大头）；进单章约 3.3–7.5MB（故事 JSON＋engine.js）。
- 建议：①四章 JSON 的 base64 GLB 外置为二进制并对 JSON/JS/CSS 开 gzip（单章入场可降约 60%）；②照片查看先走已随包的 low/ webp（均 66KB），原图留给放大时按需取（整轮可省约 11MB）；③street.html 内嵌图外置（省约 1.3MB）；④GLB 做网格压缩、字体子集化（现 207KB）。

费用：$0。请回传真机验收结果（微信 iOS/安卓触控、媒体打断恢复、四章通关）。
