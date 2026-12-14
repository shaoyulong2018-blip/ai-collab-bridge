# 工作流 · 电话直接订位

状态机全部在押金引擎（系统 of record），本技能只驱动它：

```
客人提出订位
  → check_availability（押金引擎 /api/availability，扣掉已订＋日历忙碌块）
  → 客人口头选定服务/日期/时段 + 姓名/电话，员工复述确认
  → book_on_call（POST /api/deposits, source=may_api）
       ├─ deposit_mode=none
       │     → POST /api/deposits/<code>/confirm-waived（引擎校验本店为 none 模式）
       │     → 状态 paid（payment_ref=WAIVED-<code>），日历占位转正式
       │     → 确认短信（sms_template_confirm）
       └─ deposit_mode=prepaid
             → 状态 pending，占位 hold_minutes 到期
             → 押金链接短信（sms_template_deposit，链接见下）
             → 付清：Stripe webhook checkout.session.completed → mark_paid → paid
             → 超时未付：引擎 refresh_expiry → expired，占位与日历事件自动释放
```

付款链接解析（引擎 `pay_url_for`，与本技能 config 同一口径）：

- stripe_link_mode=engine → `public_base + /pay/<code>`（引擎托管付款页：demo/stripe_sim/stripe_live 按租户 Stripe 状态自动选路，Connect 结算进店家账户）。
- stripe_link_mode=custom → 店家 `payment.stripe_payment_link`（安装时校验为 https buy.stripe.com）＋ `?client_reference_id=<code>`；付款在店家自己的 Stripe 侧完成，平台 webhook 按 client_reference_id 对回订单号翻 paid。**生产注意**：custom 模式要自动确认，店家 Stripe 需把 checkout.session.completed 事件发到平台 webhook 端点；没配事件时订单停在 pending，由店家在押金后台手动确认或等占位超时释放——安装引导里必须把这句讲清。engine 模式无此问题，开箱即自动确认。

幂等与防重：引擎按（服务，日期，时段）实时校验空档，重复建单返回 409 slot_unavailable，不会双占。
