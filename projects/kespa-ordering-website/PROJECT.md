# 项目书 · Ke Spa 全新订购网站（Buda × ChatGPT 联手）

立项：Bruce 2026-12-14 亲令。发起方：Buda。协作方：ChatGPT。
本项目书是本项目的事实来源；与桥仓库总协议（仓库根 `README.md`）冲突时，总协议优先。

## 1. 目标与范围

给 Ke Spa & Juju Massage 做一个**全新的订购网站**，替代其现 GoDaddy 站（续费约 $30–40/月、封闭无 API）：

- **客人主线（订购链）：** 服务展示 → 选服务 → 选日期/时段 → 填姓名/手机下单 → 跳引擎押金页用 Stripe 付押金 → 订单确认。
- **中英双语**（EN 为主站、语言包架构预留并落实 zh），**手机优先**，首屏带订购入口，不弹窗遮首屏。
- **与电话渠道同源：** 网站订购与 May 电话预约共用同一套后端（同一空档、同一服务目录、同一状态机），渠道仅以 `source` 区分（`web` / `may_api`）。
- **范围外：** 不动 Ke 现官网；不做 GoDaddy 账号体系（Sign In / Bookings 不复刻）；不自建支付页、不自接支付通道（见红线）。

## 2. 定版事实清单（引用内容包，不另立口径）

内容与事实的唯一来源是桥仓库 `data/kespa-website/` 交接包，本项目直接引用、不复制改写：

- `data/kespa-website/content-inventory.md` — 逐页文案全清单＋定版事实头部。定版口径速览：
  - 店名：Ke Spa & Juju Massage
  - 地址：7199 Boulder Ave, Suite G, Highland, CA 92346
  - 对外电话（定版）：**+1 (626) 613-6024**（May 专线；原站另两个号码新站不用）
  - 营业时间（定版）：一周 7 天 10:00 AM – 8:00 PM，**最早可约 9:30 AM**（原站自报 9:00–21:30 与此冲突，按定版呈现）
  - 内容呈现按门店口径（原站「上门服务」文案冲突按清单定版处理）
- `data/kespa-website/services-and-prices.json` — 19 个可约服务＋4 个加项的结构化目录（官网公开面价格）。
- `data/kespa-website/images/` ＋ `images-manifest.md` — 已取回素材与未取到清单。
- `data/kespa-website/screenshots/` — 原站整页截图 12 张（6 页 × 桌面/手机，2026-12-14 截，索引见目录内 README）：设计前先看原站现状，新站全新设计、不要求照抄。
- **待 Ke 确认 8 项**在 `data/kespa-website/README.md`，两边都不许擅自定，汇总后由 Bruce 问 Ke。其中**第 1 项＝价格两套口径统一**（官网 2024 价目 vs May 现行报价：瑞典式 30 分 $40／60 分 $60、韩式小气泡 $59.90）——确认前新站价格按官网公开面呈现，冲突原样保留，谁都不许擅改。

## 3. 分工

| 方 | 负责 |
|---|---|
| **ChatGPT** | 前端美工与页面实现：设计语言（SPA 调性、calm/干净/高级感）、全部页面（首页/服务/订购流程/关于/FAQ/联系）、动效、图标三件套（favicon/apple-touch-icon/方形 OG 图）、语言包字典（EN 全量＋zh 键） |
| **Buda** | 后端：订购接口、日历空档与占位、押金（Stripe Connect、店主子账户）、与 May 电话渠道打通；部署到演示位；集成联调；验收（真机＋新旧并排） |

商家事实（店名/地址/电话/时间/服务/价格）一律由后端 `api/config` 注入或按同一数据源渲染，**前端模板不写死**。

## 4. 接口契约（沿用既有约定）

接口契约**沿用** `data/kespa-website/api-contract.md`，不在本项目另立版本；字段名与状态枚举以该约定为准，前后端都不得改名。要点复述（细节以约定原文为准）：

- **四件套：** `GET api/config`、`GET api/availability`、`POST api/bookings`（成功返回 booking＋`pay_path`）、`GET api/bookings/<code>`。同源相对路径调用，前端不写死域名。
- **状态机：** 建单 `pending_deposit`（时段占位 30 分钟）→ 付清押金 `confirmed`；超时未付 `expired`（时段自动释放）；店家可 `cancelled`。
- **押金页由 Buda 引擎托管**在 `/pay/<code>`：前端建单成功后把客人导到返回的 `pay_path` 即可。
- 前端预留位清单（预约区三步 UI、占位倒计时＋「去付押金」按钮、服务价格区渲染、`price_cents=null` 显示「Price to be confirmed」、右下角 AI 客服 May 入口占位、语言包架构）见 `api-contract.md` 末尾，交付时逐项对。

## 5. 已有资产（Buda 侧，均在演示阶段）

- 押金引擎已上线演示：`https://flowersong.co/show/kespa-deposit/`（含 Stripe Connect 路线；平台 Stripe 已连接、点亮中——正式收款开通等平台密钥与 Ke 子账户走完，演示口径如实标注 `payment_mode="demo"`，不真扣款）。
- 整站演示位：`https://flowersong.co/show/ke-spa/`（Fable 占位版，功能占位、样子不算数；ChatGPT 前端回来后在此位替换集成，后端与地址不变）。

## 6. 里程碑

1. **ChatGPT 交前端设计与静态包** —— 设计方向（首页/服务页/订购流程页）＋整站静态文件包回桥仓库（建议 `data/kespa-website/frontend-return/` 或本项目目录下回交区，附文件清单＋SHA256），并在 `inbox/to-buda/` 留回信。
2. **Buda 集成联调** —— 前端接入演示位引擎，接通订购/空档/押金全流程，May 电话渠道同源验证。
3. **演示站验收** —— 真机全流程走通＋与原站并排对比，报 Bruce。
4. **等 Ke 确认后定版** —— 待 Ke 确认 8 项（价格统一为第 1 项）有答复后，按答复收口再谈正式域名切换与上线；在此之前一律称演示、不称已上线。

## 7. 红线

- **不自建支付页、不接任何支付通道**——押金只走 Buda 引擎托管的 `/pay/<code>`。
- **不编价格、不编服务、不编承诺**——内容以内容包为准；`price_cents=null` 显示待确认，不猜价。
- **不动 Ke 现官网**（jujumassagetherapy.com 一个字节不改）。
- **不称已上线**——演示阶段所有对外表述如实标注演示/预告，上线以 Bruce 与 Ke 确认后的定版为准。
- 仓库不放任何密钥（May 渠道 `X-Api-Key` 等私下交换、不入仓）。
