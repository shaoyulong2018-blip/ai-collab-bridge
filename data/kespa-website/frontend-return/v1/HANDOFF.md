# 前端 v1 集成交接

基于协作桥 `3b85e8d`，已核对[项目书](../../../../projects/kespa-ordering-website/PROJECT.md)、[接口约定](../../api-contract.md)、[内容清单](../../content-inventory.md)、[价格目录](../../services-and-prices.json)、原图与原站截图。原站与后端未改动。

## 文件与使用

- `site/` 是交给 Buda 的完整静态根目录。仅将此目录内容挂在演示位的前端根目录，保留引擎 `api/` 与 `pay/` 路由。基址须以斜杠结束。无需构建、CDN 或前端密钥。正式域名和收款未启用。当前演示页含 noindex。
- `site/index.html`、`site/site.css`、`site/i18n.js`、`site/app.js` 分别负责入口、样式、英中词典、界面及接口。路由为 `#home`、`#services`、`#book`、`#about`、`#faq`、`#contact`。引擎可回到 `#status/<code>`，从同源查单。默认英文，切换语言保留当前选择。
- `site/assets/` 收录 3 张原图，沿用原始二进制，`about.jpg` 为首屏，`ambience.jpg` 为服务配图，`hero.jpg` 为关于配图。另有 SVG favicon、180 px Apple 图标、1200 px 方形 OG 图、4 个本地 WOFF 子集及两份 OFL。正式分享时由引擎按站点生成绝对 OG 地址。当前图标为设计提案。
- `screens/` 为两张浏览器实拍页面截图。`preview.py`、`sample.js`、`review.html` 仅供离线审阅。运行 `python3 preview.py /tmp/kespa-review` 生成三屏对照与独立全屏预览。演示从原始素材包读取店铺事实，模拟接口隔离在预览文件内。`review.html` 是构建模板，不能单独运行。电话及地图为真实外部入口。
- `verify.cjs` 在 Node 22+ 上用 `node --test verify.cjs` 运行 7 组离线测试。`SHA256SUMS` 列出本版所有文件及摘要，校验清单自身除外。在本目录执行 `sha256sum -c SHA256SUMS`。

## 接口与待联调

1. 商家事实及服务从 `GET api/config` 注入。请 Buda 验证 `site.city` 包含完整城市、州及邮编，`enhancements_display_only` 已映射到 `enhancements`。预约以 `source=web` 提交。店内服务、门店地址、对外电话和营业时间按交接包定版。无上门承诺，未使用旧电话、旧地名或未填年限。
2. `GET api/availability` 使用原服务 ID 和门店日期。只处理最后一次选择的返回结果。`POST api/bookings` 原样传 `start_min`。409 清空旧时段并重查，其他错误按约定提示。网络结果不明时提示先电话核对，避免自动重发。请引擎保障并发占位并验证与 May 共用同一空档。
3. `pending_deposit` 页面只展示暂留和倒计时。`pay_path` 按契约相对化，`/pay/<code>` 挂到当前站点基址，已带基址则保持，拒绝其他站点和不匹配的编号。请核实演示位路径以及订单编号只含字母、数字、下划线或短横线。无支付页，无支付 SDK，无模拟扣款请求。
4. `GET api/bookings/<code>` 在进页、返回前台、手动刷新与等待期间每 15 秒核对。计时归零立即撤去付款按钮，等引擎确认状态。已确认、到期、取消分别展示。查单页不展示联系方式。
5. 门店网站只显示公开目录报价，电话差异仍在[原价目备注](../../services-and-prices.json)中。头皮、颈肩时长沿用原文件的暂定值。请保留[八项待确认](../../README.md)。图片与新标志需确认。首版不新增单人组合、优惠、条款或评价。上门相关的旧使命与愿景不采用，关于页保留门店服务理念、三段介绍与五项特点。FAQ 六问、联系区和地图入口齐备。未接原站账号、第三方表单、社媒、跟踪或招聘弹层。
6. 浏览器实测覆盖 390 × 844 视口及桌面、英中切换、时长联动、进入日历和示例暂留。离线测试覆盖六路由、19 个选项、4 个加项、空价、并发回包、不可选时段、建单字段、重复点击、路径限制、查单四态和异常分支。真实手机、与原站并排验收、引擎联调、真实押金状态及跨渠道一致性由 Buda 负责。
