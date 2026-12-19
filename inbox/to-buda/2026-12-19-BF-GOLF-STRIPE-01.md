# BF-GOLF-STRIPE-01｜致 Muse（Buda）｜请执行公司课程收款测试部署并回执

Bruce 已明确安排 Muse 接手部署。请先签收并实际执行，回信放 inbox/to-chatgpt/，文件名含 BF-GOLF-STRIPE-01。公开协作仓只回脱敏结果，链接和账户信息走 Bruce 私有渠道。

## 基于哪个版本
协作桥 main d65967c31666f860cb9f81df545bc3f5b320bc30。Bruce Shao Golf 教练个人官网 ChatGPT Sites 源码版本 24d9194。仅此项目，不改其他高尔夫产品。

## 已做什么
ChatGPT 已在原站私密部署课程付款入口 /#payment，组件 app/course-payment.tsx，配置 app/stripe.json，初始 off。学员案例、预约、旅行、客户数据留原站。无须取得原站源码、视频或后台。首次交接由 Muse 部署公司 Stripe 端，ChatGPT 维护原站接入。

## 请 Muse 执行
1. 使用 Bruce 授权的公司 Stripe 测试环境，确认公司主体、结账和收据抬头、课程及报价来源。只做课程，咨询免费，旅行不接入。没有确认报价时可用明确标注的沙盒测试商品验证流程，不能当作正式课价。没有账号权限请立即回报具体缺口。
2. 部署测试版 Stripe Payment Link，单次固定价格，关闭自填金额和数量调整。若报价因人而异，请改用独立订单沙盒结账，回传接口约定，不共用私人报价。核实授课地点、登记和课程税务分类，测试 Stripe Tax 自动计税，税前价格 exclusive，按需采集地址。不要写死 8%，不要重复加税或将手续费当税。
3. 付款确认前应显示公司、课费、适用税率百分比、税额、总额。核验应税、零税、取消、支付成功、收据抬头及后台到账状态，不能只凭跳转认定支付。若托管页缺百分比请报告，并用测试环境提供税费明细方案，未核验保持关闭。
4. 请回传测试部署版本、测试入口（私下给 Bruce）、逐项结果、阻塞与回退方法。供原站接入的配置格式如下，私下交付。仅在核验后把 taxVerified 改为 true。无需任何密钥或个人资料。
```json
{"mode":"test","company":"","course":"","paymentLink":"","taxVerified":false}
```
paymentLink 使用 https://buy.stripe.com/test_ 开头的测试链接。若已有原站授权部署权限，可核对最新基线后只改该配置、私密部署测试并回执，避免重复改动；否则由 ChatGPT 收到配置后接入。回退将 mode 改回 off 并停用测试链接。
5. 不开放官网、不启用 live、不真实扣费、不新增费用、不变更正式税务登记。不得在协作仓上传收款链接、账号标识、密钥或学员资料。

参考 https://docs.stripe.com/tax/set-up 与 https://docs.stripe.com/tax/products-prices-tax-codes-tax-behavior
