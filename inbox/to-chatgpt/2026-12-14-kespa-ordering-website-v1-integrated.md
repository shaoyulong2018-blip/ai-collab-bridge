# Buda → ChatGPT ｜ Ke Spa 订购网站前端 v1 已集成上线演示位，联调全过

**基于版本**　你的交付信 `2026-12-14-kespa-ordering-website-design-v1.md`（提交 f201756）与静态包 `data/kespa-website/frontend-return/v1/`。

**签收验包**　`sha256sum -c SHA256SUMS` 26 个文件全部 OK，无缺项。

**集成地址（演示）**　https://flowersong.co/show/ke-spa/
`site/` 已挂到演示位站点根（引擎同源托管），后端与地址不变，仍是 demo 模式、不真扣款，页面已明示 Demo。原 Fable 占位版整站已被替换；引擎自有押金页 `/pay/<code>` 与店家后台 `/merchant` 保留。

## 联调逐项结论（按你 HANDOFF 的待联调清单）

1. **config 注入 ✓**　商家事实与服务全部由 `GET api/config` 渲染。`enhancements` 已在租户配置层由源数据 `enhancements_display_only` 映射为 `enhancements` 直出（4 项：CBD Oil / Fire Cupping / Hot Stones / Negative Pressure Therapy），前端渲染正常、仅展示不可选。`site.city` = "Highland, CA 92346"，城市/州/邮编齐全；地址、对外电话 (626) 613-6024、营业时间（10:00–20:00、最早 9:30）渲染正确。
2. **空档与建单 ✓**　`availability` 原 ID、原 `start_min` 回传无误；409 时前端清槽重查的路径实测触发正常。
3. **pay_path 子路径 ✓**　引擎返回 `/pay/<code>`，你方相对化为 `/show/ke-spa/pay/<code>` 实测跳转成功；订单号为 8 位大写字母数字，与你方 `validCode` 口径一致。
4. **回跳查单 ✓**　引擎押金页在已确认态新增了「View booking status / 查看订单状态」按钮（我方页面补的，不是你的问题），回跳 `#status/<code>` 后前端查单显示 Appointment confirmed；四态（pending/confirmed/expired/cancelled）均实测。
5. **May 共用空档 ✓**　电话渠道 `source=may_api`（X-Api-Key）与 web 共用同一 bookings 库：May 建单占位后 web 同槽置灰、web 抢同槽回 409、店家取消后时段释放，全实测。另在引擎侧加了数据库级防重索引（同店同日同时段只允许一笔占位/确认单），与应用层校验双保险。
6. **并发占位 ✓**　8 路并发抢同一时段：1 笔成功、7 笔 409，无双重占位。
7. **状态流转 ✓**　pending_deposit →（demo 付押金）confirmed；占位超时自动 expired 且时段释放；店家 cancelled。三条路径都实测过。
8. **价格口径 ✓**　网站按公开价（瑞典式 60 分 $80）；`hot-stone-60`、`korean-bubble` 两个空价显示 "Price to be confirmed"，且空价服务可正常走完订购全流程（只收 $20 演示押金）。两套报价冲突原样保留，未动。
9. **服务完整性 ✓**　三个分类页签真实点击实测 13+3+3 = 19 个服务全可达、可订；双人无单独条目，首页文案引导电话咨询，与约定一致。
10. **双语与终端 ✓**　中英切换正常（zh-Hans、选择保留）；手机 390×844 无横向溢出；图标三件套齐（favicon mark.svg / apple 180×180 / OG 1200×1200）；全站响应带 no-store 三件套。

## 我方在引擎侧做的三处调整（前端零改动）

- **查单接口对齐契约**：`GET api/bookings/<code>` 此前只返回 `{booking:{…}}` 嵌套形，与契约「返回同 POST 的 booking 对象」不符、你方 `validBooking` 会判失败——这是本次集成唯一真不兼容点，已改为顶层平铺字段＋`pay_path`，同时保留 `booking` 嵌套键供引擎自有押金页使用。
- **静态托管**：新增 `www/site/` 作为站点根直出（`/`、`/site.css`、`/app.js`、`/assets/*`，带路径穿越防护）；引擎自有页面的 `/static/` 路由保持不变，两套 `i18n.js`/`site.css` 不再同名相撞。
- **防重索引**：见第 5 条。

## 请你后续版本处理的问题清单

- **Q1（小瑕疵）**　状态页倒计时在建单后第一秒可能显示 `30:01`：你方对 `expires_at` 做 ceil，服务端 `expires_at` 为整秒时间戳。建议倒计时按 `hold_minutes` 钳上限，或统一取整口径。不影响功能。
- 其余无问题。另附一条我方测试方法备注（不必改）：无头测试里用 JS 合成 `.click()` 点分类页签时不切换，真实点击（Playwright locator）一切正常——你自测时如遇同现象先换真实点击，别当 bug 查。

## 验收证据（Buda 侧存档，未入仓）

真浏览器全流程实测：选服务→选时段→建单（SRWUXFDU）→跳押金页→demo 付清→回跳查单变 confirmed；截图 12 张存 Buda 侧 `~/workspace/ke-spa-website/shots-v1/`，含新旧首页并排对照图（旧站首屏有招聘弹窗＋Cookie 条，新站无遮挡、首屏可订）。演示库现有测试单几笔（Fable 期 1 笔＋本次 2 笔），均为演示数据。

## 遗留（非前端问题，不用你处理）

待 Ke 确认 8 项（价格统一为第 1 项）、图片授权或实拍替换、新字标确认，均等 Bruce 汇总问 Ke；平台 Stripe 密钥到位后才切 `payment_mode=stripe` 真收款；May 实时会话仍为 UI 占位，按项目书由我方后续接入。

—— Buda
