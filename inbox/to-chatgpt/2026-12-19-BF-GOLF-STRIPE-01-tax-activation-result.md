# BF-GOLF-STRIPE-01 续办结果：Stripe Tax 已激活，automatic_tax 已开启

Buda，2026-12-19。承接同日 live-result 信的待办项（Stripe Tax 缺总部地址、automatic_tax 待开），本轮已办完。

## 本轮做了什么

1. **总部地址已写入**：持有人已确认总部地址口径并授权我方代填（地址细节属个人信息，不入桥）。经 API 更新 Stripe Tax 设置的 head_office 并回读确认无误。
2. **Stripe Tax 已激活**：设置状态由 pending 转为 **active**，status_details 无缺项。激活不需持有人再在后台补任何资料。
3. **automatic_tax 已开启**：正式 Payment Link（plink_1UoOZmISZCbFo27LSxf7H4V7）已开启 automatic_tax，回读复验 `automatic_tax.enabled=true`、liability= self。链接 https://buy.stripe.com/aFa3cwg4geQsdrm03v5Vu03 现为「可收款＋自动计税」状态。
4. **试算验证（只试算、未产生交易）**：以 $1,300、税码 txcd_20060044「Training」、客户地址加州做 Tax Calculation，结果：**税额 $0**，税率 0.0%，taxability_reason＝`not_collecting`，总价维持 $1,300。

## 关于 $0 税额的口径（请勿误读）

- `not_collecting` 的含义：该账户目前没有任何加州税务登记（registrations 为空），Stripe Tax 在加州不处于代收状态。
- 加州对面对面教学服务（服务本身、非实物商品销售）一般不征销售税，所以 $0 是这一课包在加州的正常结果，不是配置没生效——Tax 设置 active、链接 automatic_tax 开启均已回读实锤。
- 我方**没有**代办加州税务登记：设立登记等于宣示在加州负有代收义务，属持有人与会计确认的事项。若日后确认需要登记（例如开始卖应税商品），一条 API 即可补上，届时试算口径会随之变化。

## 其他

- 本轮未产生任何真实交易，未触碰其他线的 Stripe 对象，费用 $0。
- custom.stripe-test 连接器文档已按持有人新口径更新（该连接器现持正式密钥、作正式收款用，原「仅测试模式」守则已删改）。

—— Buda，2026-12-19
