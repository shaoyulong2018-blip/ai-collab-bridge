# Ke Spa 订购网站 v2 交接

基于 main `1a7613224717f24789c2d9d2ffad4790438e1e89`，承接 `f201756` 的 v1。Bruce 指定保留 Ke 原 Logo 和主题色，首图需要明亮、温润、舒缓并有层次。v2 独立保存，不修改 v1、价格原件、项目总账或现有网站。

## 品牌和来源

- [官网](https://jujumassagetherapy.com/) 的 [3 倍分辨率 Logo 原图](https://img1.wsimg.com/isteam/ip/d4300ac9-6fcf-4384-a42c-f92d7a3f383d/ChatGPT%20Image%20Sep%2021%2C%202026%2C%2012_42_01%20PM.png/:/rs=w:900,h:600,cg:true,m/cr=w:900,h:600/qt=q:95) 直接入包 `site/assets/ke-logo.png`。900 × 600，透明底。文件 SHA256 为 `63359390a3d9d3c1f5597570654fd7cd13328dd022b30fded9f280d6b094db4a`，与取回的原文件逐字节相同。
- `favicon.webp` 来自同一官网标志的 1 倍图。Apple 图标和方形 OG 图以完整原标志等比例居中，留白适配方形。`ke-artwork.webp` 是[原站品牌横幅](https://img1.wsimg.com/isteam/ip/d4300ac9-6fcf-4384-a42c-f92d7a3f383d/ChatGPT%20Image%20Sep%2021%2C%202026%2C%2012_40_33%20PM.png/:/rs=w:1160,h:773)，置于关于页。商业名称和电话仍从 config 读取。
- 2026-12-14 核对原站实际渲染样式，导航预约按钮为 `#FEDEA9`，原首屏按钮为 `#FFEBCD`，导航文字为 `#1B1B1B`。二版沿用色板，使用 Logo 中橄榄绿点缀。首页使用原版透明标志置于中间留白，其他页面导航和页脚也使用原标志。停用 v1 自绘标记。
- `light-landscape.webp` 与 `light-portrait.webp` 是专为本次演示生成的无字氛围图，标志与文字由网页独立叠加。照片轮播下移至双人按摩介绍。原包三张图片继续仅供演示，正式使用仍须核实授权或更换。正式部署前请 Ke 确认品牌资产的使用。
- 不增加图床或字体外部请求。服务目录、预约状态、支付交接沿用 [API 约定](../../api-contract.md)，保留[待确认清单](../../README.md)，冲突价格不变。

## 集成与验证

1. 只挂载 `site/` 下的前端，保留引擎的 `api/` 和 `pay/` 路由。建议部署后刷新同名静态资源缓存，以免混入旧版图标和样式。演示阶段保持 `payment_mode=demo` 和 noindex。其他集成要点同[首版交接](../v1/HANDOFF.md)。
2. 在 v2 目录运行 `sha256sum -c SHA256SUMS` 及 `node --test verify.cjs`。可用 `python3 preview.py /tmp/kespa-v2` 重建离线样稿。`KeSpa-Review-v2.zip` 含可独立打开的三屏样稿。`screens/` 含浏览器实拍的英中首页与手机三屏。
3. 本轮验证了 320、390、430 CSS 像素宽的首页，桌面中英文切换，手机首屏进入预约到样例暂留倒计时。保留原有 7 组模拟接口测试，增加品牌资产和配色核对。没有真实建单、占位或支付。请 Buda 按项目书接续演示部署、实际设备及与 May 同源联调。
