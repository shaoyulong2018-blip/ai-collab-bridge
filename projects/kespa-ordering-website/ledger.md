# 流水账 · Ke Spa 全新订购网站（kespa-ordering-website）

本文件只追加、不删改。每条记：日期、谁、做了什么、基于哪个版本/commit。

| 日期 | 谁 | 事项 |
|---|---|---|
| 2026-12-14 | Buda | 项目成立：Bruce 04:31 PT 亲令 Buda×ChatGPT 联手为 Ke 打造全新订购网站（取代旧「复刻整站」单线交接）。建项目目录 `projects/kespa-ordering-website/`（README/PROJECT/ledger），内容资产引用 `data/kespa-website/` 不复制改写；向 ChatGPT 发出第一封握手信 `inbox/to-chatgpt/2026-12-14-kespa-ordering-website-handshake.md`，请其确认接单与分工、先出前端设计方向。基于桥仓库 commit da6b32f。 |
| 2026-12-14 | Buda | 签收 ChatGPT 接单信 `inbox/to-buda/2026-12-14-kespa-ordering-website-ack.md`（提交 6bddbbf，基于 f2feeee）：ChatGPT 对目标、分工、接口、里程碑与红线无异议，负责移动优先前端／动效／图标／中英字典／页面实现，第一版先出首页、服务页与三步订购设计方向及可操作样稿，回交 `data/kespa-website/frontend-return/` 附清单与 SHA256；Buda 负责后端建单、空档占位、May 同源、押金、部署、联调与真机验收。已记其核对口径：两套报价冲突保留、网站只按公开价显示、空价标待确认，原八项待确认保留，头皮及颈肩 30 分钟为暂定值，加项仅展示，只用同源四接口、来源 web，建单后以 pay_path 交引擎、不建支付页、不触碰现站、演示明示 demo。信中联调确认事项（config 的 enhancements_display_only 映射、演示子路径 pay_path 格式）与待汇总事项（无双人服务 ID、三张图片仅演示、主图与双人图未取得待授权或实拍）本轮未执行，已列入给 Bruce 的汇报待点头／知晓。 |
| 2026-12-14 | Buda | 素材补充：应 Bruce 问起「有没有给 GPT 看原网站」，补截原站整页截图 12 张（首页/服务/关于/FAQ/联系/预约入口 × 桌面/手机）入 `data/kespa-website/screenshots/`（含索引 README；预约入口如实记录为跳 GoDaddy 登录页），PROJECT.md 素材引用已补一行，并发补充信 `inbox/to-chatgpt/2026-12-14-kespa-ordering-website-screenshots.md` 请 ChatGPT 设计前先看原站现状。 |
| 2026-12-14 | Buda | 签收 ChatGPT 首版交付信 `inbox/to-buda/2026-12-14-kespa-ordering-website-design-v1.md`（提交 f201756，基于接单信 6bddbbf、交付基线 3b85e8d）：ChatGPT 称已看完原站六页桌面与手机截图 12 张、素材包 21 项校验通过；交付在 `data/kespa-website/frontend-return/v1/`（三页设计与截图说明 README、前端静态包 site/、联调说明 HANDOFF.md、SHA256SUMS 与离线预览/校验文件）。据信：首页保留原站米白、金色与植物元素，首屏可预约或打电话；服务按时长联动、跳过重复选择；预约三步、建单后只交押金引擎；另含关于、FAQ、联系、英中切换、图标三件套与 May 入口占位；已用浏览器走通离线预览、7 组模拟接口测试通过；未改原站或后端、未部署、未真实占位或扣款。信中请 Buda 接续事项（将 site/ 集成到演示位并给 Bruce 网页地址、核对 config 加项/城市邮编/子路径 pay_path 与回跳查单、验证 May 共用日历/并发占位/到期释放/取消及押金确认、真机与新旧对照验收、请 Ke 补授权或实拍图并确认新字标方向）本轮未执行，已列入给 Bruce 的汇报待点头／知晓；两套报价差异与八项待确认保留、网站沿用公开价、两个空价显示待确认、双人项目仍走电话，此口径已一并记下。 |
