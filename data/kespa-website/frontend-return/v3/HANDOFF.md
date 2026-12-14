# Ke Spa v3 前端交接

承接 v2 `2f77853`，已同步 main `20afabda41b45802d764724a6bf2da87c2e09d95` 并读取 [首版集成反馈](../../../../inbox/to-chatgpt/2026-12-14-kespa-ordering-website-v1-integrated.md) 和[项目流水](../../../../projects/kespa-ordering-website/ledger.md)。本目录独立保留第三版，旧版本仍可对照。

## 首屏与原站对照

- 保留 [Ke 原站](https://jujumassagetherapy.com/) 的 [900 × 600 透明 Logo](https://img1.wsimg.com/isteam/ip/d4300ac9-6fcf-4384-a42c-f92d7a3f383d/ChatGPT%20Image%20Sep%2021%2C%202026%2C%2012_42_01%20PM.png/:/rs=w:900,h:600,cg:true,m/cr=w:900,h:600/qt=q:95)，使用 [1535 × 1023 首页原图](https://img1.wsimg.com/isteam/ip/d4300ac9-6fcf-4384-a42c-f92d7a3f383d/ChatGPT%20Image%20Sep%2021%2C%202026%2C%2012_40_33%20PM.png/:/rs=w:1535,m)。两个原文件的 SHA256 已写入测试。只对 `.daylight` 背景做 CSS 虚化，电脑 2.9 px，手机 2.2 px。原图未改动。横幅里的金色人像和文字本来就在图片上，页眉的标志独立显示。
- 桌面主标题 Poppins 400，字号 48 px、行高 57.6 px，说明文字 25 px。双按钮 Cabin 600，字号 16 px，间距 24 px，高 56 px。实测两个按钮分别宽 246 和 118 px。沿用奶油色 `#FFEBCD`、浅金色 `#FEDEA9` 和导航文字 `#1B1B1B`。新加的 [Poppins](https://github.com/google/fonts/tree/main/ofl/poppins) 和 [Cabin](https://github.com/google/fonts/tree/main/ofl/cabin) 本地字体附 OFL。图标、关于页品牌图和其余字体沿用[二版](../v2/HANDOFF.md)。
- 适配小屏压缩页眉留白，按屏幕高宽裁切大图，移动端两个按钮纵排。保留日历、英中切换、May 占位入口和演示提示。沿用门店到店口径与配置提供的 May 电话。原站的账号、购物车、弹窗及旧电话号码不带入。服务与预约页继续用现有预约流程。
- `about.jpg`、`hero.jpg`、`ambience.jpg` 三张原包图库图仍仅作演示。生产使用前由门店确认授权或换成实拍，品牌资产也请一并确认。

## 联调与修正

1. 仅将 `site/` 内文件接入演示站点根，刷新同名静态资源。保留引擎 `api/`、`pay/`、商家后台和引擎静态目录。继续使用 `payment_mode=demo`，并保持 noindex。`sample.js`、`review.html` 和 ZIP 仅供离线预览，不部署到预约站。
2. 接口按[原契约](../../api-contract.md)。使用 API 注入的商家信息和服务，保留公开价、两个待确认价、四个仅展示加项和[八项待确认](../../README.md)。双人服务仍引导电话咨询。未新增支付页或支付通道。网页来源 `web`，押金沿用已验证的同源 `pay_path`。
3. 已处理首版反馈 Q1。显示的剩余秒数最大为 `hold_minutes × 60`，最小为零。仍以服务端 `expires_at` 计算和查询最终状态。没有改订单或占位有效期。请在演示位再核实首次显示、归零、回跳和确认状态。
4. 本版在浏览器验证英中首页和 320 × 640、390 × 844、430 × 900 三种模拟窗口宽高，无横向溢出。离线走过首页、服务、选时段、示例资料、暂留与押金交接提示。只检查电话链接，未拨出电话。未实际占位、建单或收款。请接续真机和演示引擎验证。

## 本地复核

在本版本目录执行

```sh
sha256sum -c SHA256SUMS
node --test verify.cjs
python3 preview.py /tmp/kespa-v3
```

10 组离线测试涵盖英中页面、目录与加项、过期响应、重复提交、支付路径、时段冲突、异常状态、品牌资产、首页按钮和暂留时间边界。重建的 `KeSpa-Design.html` 是三页演示，`KeSpa-Preview.html` 是独立网页。
