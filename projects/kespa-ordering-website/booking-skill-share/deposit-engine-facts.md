# 押金引擎流程事实（订位的状态机在引擎侧）

引擎是预订的系统 of record（LA `/opt/deposit-engine/`，租户配置驱动；Ke Spa 是实例 #1）。技能只驱动它，不另存一套预订数据。

## 一笔预付押金订位的全程

1. **查空档**：员工调 `/api/availability`，引擎按服务时长算空档，扣除已订订单与共享日历上的忙碌块（GoDaddy 日历同步进来的预约也在扣除之列）。
2. **建单占位**：员工调 `POST /api/deposits`（source=may_api，带租户 API key）→ 生成押金单号 code，状态 pending，时段被占住，占位时限 hold_minutes（现口径 30 分钟）；日历侧建 `[HOLD]` 占位事件。
3. **短信发链接**：押金链接短信发到客人手机，链接按 stripe_link_mode 解析：
   - engine：引擎托管付款页 `/pay/<code>`（项目/时间/姓名已预填，只剩付押金）；
   - custom：店家自备 Stripe Payment Link＋`?client_reference_id=<code>` 对账。
4. **支付**：客人付清 → Stripe webhook `checkout.session.completed`（验签）→ 引擎 `mark_paid()` → 状态 paid，日历占位事件改名 `[BOOKED]`，转正式预约；随后发确认短信。
5. **超时未付**：引擎 refresh_expiry 把订单翻 expired，占位与日历事件自动删除，时段放回空档池。

免押金模式（deposit_mode=none）：建单后员工调 `POST /api/deposits/<code>/confirm-waived`，引擎校验本店确为 none 模式才放行，直接翻 paid（payment_ref=WAIVED-<code>），占位转正式，发确认短信。

## 支付三条路径（按租户 Stripe 状态自动选）

- `demo`：店家未开通 Stripe 时的演示结账，页面明确标注演示、不真扣款。
- `stripe_sim`：店家已标记开通、但服务器未装平台密钥时的模拟 Stripe 结账，页面明确标注模拟，走完整结账路径但不动真钱。
- `stripe_live`：平台密钥就位＋店家完成 Stripe Connect 开通后，付款页跳店家自己 connected account 的 Stripe Checkout，押金单号作 client_reference_id，钱直接结算进店家账户。

## 店家开通（正式线才有，演示线不用）

店主在引擎 `/onboard` 入口点开始 → 后端建 Connect Express 账户＋account link → 跳 Stripe 官方页，店主本人在 Stripe 页填店名/EIN 证照/银行账户（KYC 在 Stripe 完成，本系统不接触、不存储银行与证件信息）→ 回跳自动刷新状态。平台密钥只从服务器进程环境读，不进代码仓库与租户配置。

## 与网站订购同源

网站订购与电话订位共用同一引擎：同一空档、同一服务目录、同一状态机，仅以 source 区分（web / may_api）。并发抢同一时段时只有一单能成，其余返回 409。
