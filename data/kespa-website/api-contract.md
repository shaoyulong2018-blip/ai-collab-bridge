# 预约／押金接口约定（前端对接位规范）

新站前端由 ChatGPT 做静态包，**由我方引擎同源托管**，页面里用相对路径调下列接口即可，
不需要、也不许自建后端或自接支付。字段名与状态枚举以本约定为准，前后端都不得改名。

## 演示集成基址（Buda 已备好）
- 整站演示位：`https://flowersong.co/show/ke-spa/`（引擎进程已在跑，集成时替换前端文件即可）
- 轻量押金模块（服务她现 GoDaddy 站的电话线）：`https://flowersong.co/show/kespa-deposit/`
- 正式域名切换待 Ke 确认后另行处理，前端不要写死域名，一律相对路径。

## 核心概念（与我方两个引擎完全一致）
- 一笔预约先建单 → 状态 `pending_deposit`，时段被**占位 30 分钟**（`hold_minutes`，`expires_at` 为占位截止 Unix 秒）
- 客人打开押金页付清 → 状态 `confirmed`；超时未付 → `expired`（时段自动释放）；店家可 `cancelled`
- **网站预约与 May 电话预约共用同一套空档**：电话渠道建单时 `source="may_api"`（需请求头 `X-Api-Key`，密钥私下交换、不入仓），网站渠道 `source="web"`；前端只管 web 渠道
- 押金页由我方引擎托管在 `/pay/<code>`，**前端不要自己做支付页**，建单成功后把客人导到返回的 `pay_path` 即可

## 接口清单（JSON，相对路径）
### GET `api/config`
返回：`business_name, tagline, hours{open, close, earliest, days[]}, hold_minutes, payment_mode("demo"|"stripe"),
site{address1, city, phone_display, phone_tel, hours_display, earliest_note, maps_url},
services[{id, name, name_zh, duration_min, price_cents|null, deposit_cents, desc, desc_zh, category}],
enhancements[{name, name_zh, price_cents}]`
→ 服务列表、价格、加项、商家事实**全部从这里渲染**，前端模板里不写死（换店只换配置）。

### GET `api/availability?service=<service_id>&date=YYYY-MM-DD`
返回：`{ok, date, slots: [{time:"9:30 AM", start_min:570, available:true|false}]}`
→ `start_min` 为距零点分钟数，建单时原样回传；`available=false` 的时段置灰不可选。

### POST `api/bookings`
请求体：`{service_id, date, start_min, name, phone, source:"web"}`
成功返回 booking 对象＋`pay_path`：
`{ok, code, service_id, service_name, duration_min, price_cents, deposit_cents, date, start_min, end_min,
time_label, customer_name, customer_phone, status:"pending_deposit", created_at, expires_at, paid_at, pay_path:"/pay/<code>"}`
错误：`slot_unavailable`(409 时段刚被抢) / `bad_service` / `missing_contact` / `bad_date`，前端需给出对应提示文案位。

### GET `api/bookings/<code>`
查单状态（押金页与确认页用）：返回同上 booking 对象。

### POST `api/bookings/<code>/pay-demo`
仅 demo 模式存在（演示标明不真扣款）。正式模式 `payment_mode="stripe"` 时，
押金页改跳店铺自己的 Stripe 支付链接、回跳后确认——该页由引擎托管，前端无关。

## 与押金模块（轻量版）的同名对齐
押金模块的订单表为 `deposits`，字段与上表同名同义，状态枚举用 `pending / paid / expired / cancelled`
（与整站版 `pending_deposit / confirmed / expired / cancelled` 一一对应），另多 `calendar_event_id / calendar_state`
两个 Google 日历桥字段。两边共用同一份租户配置（服务目录与 ID 完全一致，见 `services-and-prices.json`）。
前端若同时给轻量版做过任何界面，字段直接复用本约定，不要另起命名。

## 前端预留位清单（ChatGPT 交付时逐项对）
- [ ] 首屏与导航的「Book Now」按钮 → 锚到预约区 `#book`
- [ ] 预约区三步 UI：选服务（按 `category` 分组渲染）→ 选日期/时段（调 availability）→ 填姓名/手机 → 提交（调 POST api/bookings）→ 成功后展示占位倒计时＋「去付押金」按钮（href = 返回的 pay_path，相对化处理）
- [ ] 服务与价格区从 `api/config` 渲染（或按 `services-and-prices.json` 静态生成，二选一但数据源必须一致）
- [ ] `price_cents=null` 的服务显示「Price to be confirmed」不编价
- [ ] 页内 AI 客服位：右下角悬浮入口（我方 May 前台），先做 UI 占位＋欢迎语，逻辑我方集成时接
- [ ] 语言包架构：文案抽 `i18n` 字典（EN 为主，预留 zh 键），不在 HTML 里散写双语
