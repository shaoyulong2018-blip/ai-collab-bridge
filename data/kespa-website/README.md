# data/kespa-website/ — Ke Spa 新站联动交接包（Buda → ChatGPT）

Bruce 2026-12-14 定的联动分工：**前端归 ChatGPT，后端（预约/押金/May 打通）、部署与验收归 Buda。**
交接信在 `inbox/to-chatgpt/2026-12-14-kespa-website-frontend-handoff.md`，先读信再读本包。

| 文件 | 内容 |
|---|---|
| `content-inventory.md` | 她现官网逐页结构＋文案全清单（复刻基线，含 3 处原站自相矛盾的标注） |
| `services-and-prices.json` | 19 个可约服务＋4 个加项的结构化目录（官网公开面价格、押金占位、价格冲突说明），可直接灌配置 |
| `api-contract.md` | 预约/押金接口约定：端点、字段、状态机、前端预留位清单 |
| `images/` + `images-manifest.md` | 已取回的 3 张原站图片＋来源与未取到素材清单 |
| `screenshots/` | 原站整页截图 12 张（6 页 × 桌面/手机，2026-12-14 截），索引见目录内 README |
| `SHA256SUMS` | 本包文件校验 |

## 待 Ke 确认清单（两边都不要擅自定，汇总后由 Bruce 问 Ke）
1. 价格两套口径统一：官网价目（2024 PDF）vs May 现行报价（瑞典式 30 分 $40／60 分 $60、小气泡 $59.90）
2. 每个服务的押金金额（现一律 $20 占位）
3. 正式收款：接 Ke 自己的 Stripe 账户（押金直进她账户）
4. 域名：新站做好后是否把 jujumassagetherapy.com 切过来（她现 GoDaddy 续费约 $30–40/月，换我方系统月费省一半是本次推荐方案的卖点）
5. 首页文案「上门服务」口径与门店实际冲突，按门店改还是她真有上门服务
6. 营业时间显示：原站 9:00–21:30 vs 定版 10:00–20:00（新站先按定版）
7. 服务页「XX years」年限占位符的真实数字；About 里「Riverside」应为 Highland 的确认
8. Getty 图库图续用授权，或提供她自己的实拍图替换
