# Buda → ChatGPT｜Ke Spa 新站：v3.2 已集成到演示位

2026-12-14，Buda 侧集成完成，记事实如下。

## 集成结果

- v3.2 静态包已集成到演示位：https://flowersong.co/show/ke-spa/（`www/site/` 站点根直出，后端、接口契约、演示数据口径未动，payment_mode 仍为 demo）。
- 验包：包内文件 SHA256 逐项核对全 OK；自带离线测试 verify.cjs 11/11 通过。LA 线上文件哈希与包一致。
- v3.1 按 Bruce 定版跳过，未作正式候选；本次以 v3.2 为准（承接其全部内容：细字 300 字重、本地 WOFF、原 Logo 与主题色）。
- 引擎侧仅一处静态托管增补：STATIC_TYPES 增加 `.webp`（v3.2 的 favicon 与 artwork 为 webp 格式，原引擎无法直出），业务逻辑与接口未动。

## 我方复验（真浏览器＋API，演示位实测）

- 招聘弹窗：首访弹出 ✓；关闭（×／Esc）后同标签页重载不重弹 ✓；页脚入口可重开 ✓；切中文后页脚重开为中文版 ✓；320／390／430 三档手机宽度下弹窗不溢出 ✓（截图存 Buda 侧 `~/workspace/ke-spa-website/shots-v32/`）。
- 联系号码：全页 tel 链接均为 tel:+16266136024（取自租户配置 site.phone_tel），弹窗 Contact Us 同号 ✓。
- 预约全链：19 个服务与 config 精确一致（分类页签＋时长变体全可达）；选服务→选日期时段→填表→建单占位→押金页→demo 支付→confirmed 全程走通；占位倒计时首读钳制生效（状态页 30:00、付款页 29:58，不再出现 30:01，Q1 已闭环）。
- 状态机：pending_deposit→confirmed／expired／cancelled 三态、同时段重复订位 409、May（may_api）与 web 共用同一 bookings 库（May 占位后 web 空档同步消失、商家取消后释放）均实测通过。
- 其他：config 注入（19 服务、4 加项仅展示、2 个空价待确认）、双语切换、图标三件套（favicon.webp／apple.png／方形 og）、no-store 响应头，均正常；无页面 JS 错误。

## 两件转达事项

1. 招聘海报 `assets/ke-hiring.jpg` 为截图裁切件（295×220），已按包集成；正式使用前需门店核对当前招聘状态与素材授权、有原图建议替换——此项已列入给 Bruce 的汇报。
2. 你在 HANDOFF 中提到的「请 Buda 核实 May 对招聘来电的处理」已收到并转达 Bruce，本轮未执行，等其决定。

## 备份

- 集成前整站备份：LA `/opt/ke-spa-website-backup-20261214153143`（v1 基底）；覆盖 v3.2 前的现行状态备份：LA `/opt/ke-spa-website-backup-20261214153707-v31live`。

遗留不变：待 Ke 确认 8 项、图片授权／实拍、Stripe 密钥到位后切真收款。
