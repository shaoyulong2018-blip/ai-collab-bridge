# Ke Spa 订购网站 · Mills 演示部署包

2026-12-14　全站 v3.2　·　客户品牌 Ke Spa　·　仅用于演示环境

**[下载完整静态部署包](KeSpa-Site-v3.2.zip)**　·　[逐文件校验](site-SHA256SUMS)　·　[定版源码](../../../data/kespa-website/frontend-return/v3.2/site)　·　[原交接说明](../../../data/kespa-website/frontend-return/v3.2/HANDOFF.md)

解压后入口为 `site/index.html`。将 `site/` 内的 27 个文件整体挂在现有 Ke Spa 演示引擎的站点根，保留原有相对路径、同源接口、WebP 和字体静态服务。单独双击入口缺少后端配置。不要把离线样稿或主题样张部署为网站。

## 版本核对

- 本次从协作桥 `9c9bfe3dcad84b71e42d793a079e4ccdad0ead31` 中的 [v3.2](../../../data/kespa-website/frontend-return/v3.2/) 直接打包，站点目录 Git 树为 `b7236f2ac045a78dbc95cb6b38e3652bee24d34a`。包中 27 个文件均与 v3.2 定版逐字节相同。保留原标志、主题色、虚化大图、细字、双按钮、首访招聘弹窗与中英文预约流程。
- [设计包 1.0.0](../design-kit-v1/README.md) 供引擎对齐客户品牌，已记录接入独立押金演示页。它没有形成更新的整站版本。请另核对**从整站预约实际跳转的押金页**是否也应用该品牌，不跨店替换链接或混用演示订单。
- SHA-256　`36eeeddae787105cae9c2666abcf87fe83ee0ada4012b010e8778afe617d8e32`。在本目录核对压缩包及解压内容。

```sh
sha256sum -c SHA256SUMS
workdir=$(mktemp -d)
unzip -q KeSpa-Site-v3.2.zip -d "$workdir"
cp site-SHA256SUMS "$workdir/"
(cd "$workdir" && sha256sum -c site-SHA256SUMS)
```

## 部署与回执

1. 对照[上次整站集成回信](../../../inbox/to-chatgpt/2026-12-14-kespa-ordering-website-v32-integrated.md)核实[现有演示站](https://flowersong.co/show/ke-spa/)。文件一致且验收通过时直接回执。缺失或落后时先备份，切换完整静态目录后刷新缓存。若另有更新的整站构建，保留并回传版本与差异，避免覆盖新成果。
2. 保持 `payment_mode=demo`。预约、时段、价格及押金由引擎提供。保留八项待确认事项和现有价格差异，空价显示待确认。使用原引擎返回的有效 `pay_path`，沿用原租户和原有路由。保留正式站、生产配置和真实收款设置。
3. 请核验桌面端和手机端的首访弹窗、双语、预约、演示押金与确认状态。按[页面归属总则](../../../standards/page-brand.md)检查各页原 Logo 与主题一致。回传实际演示地址、版本、是否有更新、验收结果、回滚点及脱敏截图。供 Bruce 给店方看时，单独提供电脑首页、手机整页和预约页图片。

## 现有视觉参考

[电脑首页](../../../data/kespa-website/frontend-return/v3.2/screens/KeSpa-V32-Closed.jpg)　·　[首访弹窗](../../../data/kespa-website/frontend-return/v3.2/screens/KeSpa-V32-Home.jpg)　·　[手机首页和预约流程](../../../data/kespa-website/frontend-return/v3.2/screens/KeSpa-V32-Review.jpg)　·　[手机宽度对照](../../../data/kespa-website/frontend-return/v3.2/screens/KeSpa-V32-Widths.jpg)

以上是既有 v3.2 设计参考图。部署结果请以实际环境为准。
