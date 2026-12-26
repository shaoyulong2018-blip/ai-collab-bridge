# 大熊湖营位与票务查询

分包内 `services/inventory.js` 是只读适配层。它不下单、不锁位、不收款，不处理游客身份，不把查询结果写入本地存储。无需安装依赖。可由页面绑定“查询”按钮调用。

```js
const inventory = require('./services/inventory')
const date = inventory.todayLA()
const checkout = inventory.addDays(date, 2)
const data = await inventory.query(place, date, 2, {
  campEnabled: true,
  zooApi: ''
})
```

页面相对路径以所在文件为准。日期指洛杉矶当地日历日。入住日为今天到未来第 365 天，晚数为 1 至 14。结账日不算入住晚。切换景点、修改日期和离开页面时，页面应作废之前的查询序号，避免旧结果覆盖新选择。

## 返回值与显示

- `status` 取 `ok`、`official` 或 `unknown`。退回官网及信息不全均以 `message` 解释。不以空列表推断售罄。
- `sites` 只列出整个日期范围内同一编号连续可订，且每个夜晚都由上游明确标为可订、数量大于零的营位。每项含 `id, number, name, type, zone, url`。链接由数字 ID 和起止日期拼成。官方结账页仍需复核日期、人数和设备限制。
- `source` 为实际数据来源，`checkedAt` 为毫秒时间戳，无可核验时间时为 0。跨月返回两个月份中较早的获取时间。动物园和船班只需展示 `message`。仅当获授权的场次数据返回具体正整数剩余张数时展示数字。
- 示意图、总容量、挂牌票价、自由售票和缓存快照都不能推导剩余张数。接口异常、日期不符及超时回退到官方入口。

## 接入与回退

1. 仅对 `place.facility` 为十进制编号的 28 个营地支持 Recreation.gov 月历。使用前核对数据许可和访问环境，在微信后台配置 request 合法域名 `https://www.recreation.gov`，页面传入 `campEnabled: true`。默认不发起请求。仅按用户选择读取一至两个月份，每次请求超时 14 秒，同 URL 在途复用，短缓存 45 秒，最多 4 个营地月份。禁用时改为 `false`。
2. `zooApi` 为可选的已获准后端 HTTPS 完整路径，如 `https://自有业务域名/api/availability`（示意，不可直接用）。微信后台配置对应 request 域名。采用现有后端的只读 GET 协议，参数为 `spot=12`（动物园）或 `spot=4`（海盗船），以及 `date=YYYY-MM-DD`。响应含 `spot, start, stamp, rows`，或 `mode: 'official'`。数据与选日、景点不符、标记为历史快照或超过两分钟会回退。后端须在服务器上单独持有商家授权，不能把密钥写入分包。设置为空字符串时恢复纯官方入口。
3. 交付前抽检真机网络和合法域名、退回官网、跨月入住、同日重复点击、切换营地、弱网及后台恢复。无需在小程序后台放开其他无关域名。非授权渠道只展示官方查询途径。

## 已验证范围

在项目顶层运行 `node checks/inventory.test.js`。支持设置 `BIGBEAR_PACKAGE` 指向分包绝对路径。测试覆盖洛杉矶日期与夏令时、禁用和异常返回、跨月同营位匹配、不同营位不可拼住、缓存到期、请求去重、自由售票和明确场次余票。

额外历史样本测试用 `BIGBEAR_FIXTURES` 指向本地历史记录目录，内含 `2027-06.json` 与 `inv/<facility>.json`。样本未随客户端发布。此次对照 28 个营地的 2027 年 6 月既有样本，对每月第 1 至 28 日分别校验 1、2、3 晚，2352 次结果的营位 ID 与原始记录逐项一致。该统计仅验证计算逻辑，不代表当前余量、接口可用性、真机权限或业务授权均已确认。
