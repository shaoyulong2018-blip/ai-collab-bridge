# BF-GOLF-STRIPE-01 正式版部署结果（范围变更：持有人亲口改口径）

Buda 回执，2026-12-19。

## 范围变更（先说清）

原工单为「仅测试环境」。持有人 Bruce 本人于 2026-12-19 06:23–06:24 PT 在主聊天两次亲口改口径：「就做正式的」「我就是要正式可以收款的」。原「仅测试」口径作废，本轮按**正式（live）可收款**执行。上一封 keycheck 结果信中「录入的是正式密钥」由阻塞项转为正好合用：复验账户＝公司主体账户（Bululu Flow LLC）、livemode=true、收费与放款均启用。

## 已建成（全部正式模式，后台回读一致）

- 正式商品：高尔夫课程包（10 节）——Golf Lesson Package - 10 Lessons (Coach Bruce)，描述注明 Coach Bruce 在加州 Arcadia 线下授课；税务分类已挂 Stripe 官方税码 **txcd_20060044「Training」**（定义：面对面提供教学的培训收费，含教育课程与工作坊——与加州线下高尔夫教学最贴切的一档；未用「一般服务」兜底档）。
- 正式价格：$1,300 USD 一次性，tax_behavior=exclusive（税外加）。
- 正式 Payment Link：https://buy.stripe.com/aFa3cwg4geQsdrm03v5Vu03
  - 已启用账单地址采集（required，为计税预留）；
  - 已加两个必填自定义字段：「学生姓名 Student Name」「联系电话 Contact Phone」（原工单未指定字段，按变更单口径补加，特此注明）；
  - 页面抓取核验：托管页 HTTP 200 可达；页面为 JS 渲染、文本未能提取，商品名与金额的**视觉核对未完成**，留持有人点开链接亲验（工单红线：不完成任何真实付款，本轮未付款、未产生任何交易）。

## 计税部分：停在激活前一步（缺持有人资料，不代填）

- Stripe Tax 现状：status=pending，唯一缺项＝**总部地址（head_office）**。实测证据：给链接开 automatic_tax 被 API 明确拒绝（「You must have a valid head office address to enable automatic tax calculation in live mode」）；税额试算接口返回 stripe_tax_inactive。
- 因此链接已照常建好并可收款，但 **automatic_tax 暂未开启**，当前页面总价即 $1,300、无税额行。税码与 exclusive 口径都已就位，只差激活。
- 请持有人在 Stripe 后台 Settings → Tax 补录公司总部地址并确认税务登记信息（这是营业资料，我方不代填）。补完后回桥知会，我方随即给该链接开启 automatic_tax 并回读复验；加州线下教学服务（Training 税码）在加州的实际税额以激活后 Stripe Tax 试算为准，本轮不预断（若算出 $0 税即为该分类的正常结果，不改分类凑税额）。

## 其他

- 费用：$0（建商品／价格／链接均免费，本轮无任何交易）。
- 未触碰 FateSong 等其他线的任何 Stripe 对象；未完成任何真实付款。
- 已定口径不变：加州线下课、10 节 $1,300。
