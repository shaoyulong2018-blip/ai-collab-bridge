# 技能包要点 · booking.direct_phone v1.0.0

## 基本信息

- skill_id：`booking.direct_phone`；名称：电话直接订位 / Direct Phone Booking；版本 1.0.0；package_status=certified；lifecycle_state=active；capability_ref=`cap.booking_direct`。
- 计费口径：付费加购（cost_model=paid_add_on），价格未定（price=null），对外只标「价格待定」，任何材料里不许出现编造价格。
- 做什么：装上并开启后，数字员工在电话里直接帮客人订位——选服务、查实时空档、当场建单确认，不再只引导客人去网站订。所有预订数据只存押金引擎（平台统一台账），技能自身不存预订数据。

## 通话侧两个动作（工具）

- `booking.check_availability`：按服务/日期查押金引擎实时空档（扣除已订与日历忙碌块）。
- `booking.book_on_call`：客人口头确认后建单。入参必填：service_id、date、start_min（当日分钟数，店本地时间）、customer_name、customer_phone。
- 出参关键字段：ok、outcome（confirmed / awaiting_deposit）、code（押金单号）、pay_url、sms_body（待发短信正文）、spoken_summary（一句口头小结）。
- 通话脚本增补原文见 `skill-package/prompt.md`；状态流转见 `skill-package/booking-flow.md`。

## 配置（config.schema.json，按实例配置、默认值如下）

- `enabled`：默认 false。关着时员工照旧引导官网订位；装好、配好、确认后才开。
- `deposit_mode`：none（免押金，订完当场确认）/ prepaid（预付押金，先占位、短信发付款链接、付清才确认、超时自动释放）。默认 none。
- `deposit_amount_mode`：per_service（每服务各自押金额，优先）/ flat（统一金额兜底）。默认 per_service。
- `flat_deposit_cents`：默认 2000（$20），最小 100。
- `hold_minutes`：占位时限（演示线现用 30 分钟）。
- `stripe_link_mode`：engine（引擎按单生成托管付款页）/ custom（店家自备 Stripe Payment Link，安装时校验必须为 https://buy.stripe.com/ 开头，格式不对装不上）。默认 engine。
- 短信模板四件：确认短信与押金链接短信，各中英两版；押金短信必须带 `{link}` 变量，可用变量另有 `{deposit}`、`{hold_minutes}` 等。
- 同一份配置在安装时写入押金引擎租户的 `booking` 段——一个定义、两处读取，不存在两个版本。

## 权限（permissions.json）

- `booking.availability.read`（本店空档读取）、`booking.create.execute`（本店建单）、`booking.confirm_waived.execute`（免押金当场确认，引擎侧校验本店确为 none 模式才放行）、`deposit.order.read`（本店订单读取）。全部 scope=own_tenant。
- 永不许：跨租户读写；技能内碰钱（钱只在 Stripe 托管页流动）；绕过通话风控、红线处理与转人工规则（那些规则优先级高于订位流程）。

## 依赖与兜底

- 依赖：押金引擎（deposit-engine）、通话 LLM 工具宿主（retell-bridge）、短信通道（sms.send_followup）；技能关闭或建单失败时的兜底技能为 booking.guided_online（引导官网订位）。
- 幂等：同一（服务，日期，时段）已被占时引擎返回 409 slot_unavailable，重试建单不会双占；员工转而报最近的空档。
- 引擎调用超时：2 秒后重试一次；再失败走 guided_online 兜底（引导网站/记回电请求），不许静默失败、不许把系统错误讲给客人听。
- 每笔订位引擎调用上限 4 次，单次超时 20 秒。
- 安装审批口径：商家在技能市场申请、平台按实例安装配置；把技能在正式线打开是单独一步，须店主（或平台经店主同意）明确执行。通话内订位不需逐单人工审批——客人在电话里复述确认即为确认（复述纪律写在 prompt.md）。

## 我方模拟测试（如实口径）

- `tests/run_simulation.py`：18 项检查，API/文本层模拟，无真实电话。2026-12-14 运行结果 18/18 通过（结果原文 `skill-package/simulation-results.json`）。覆盖：免押金当场确认、预付 engine 链接＋webhook 确认、预付自备链接＋订单号对账确认、坏 webhook 签名被拒、占位超时释放、免押金模式护栏、配置校验、技能未启用时拒绝。
- 另有市场链路验收（market-chain-results.json 在源包内，未随本包附）：技能市场申请→平台批准→安装→配置→启用全程在测试实例走通。
- 注意：以上均为模拟层结论。真实电话全链路体验的结论以真打实测为准——当日真打发现的问题见 `call-flow-standard.md`，模拟全过不代表真实体验没问题。
