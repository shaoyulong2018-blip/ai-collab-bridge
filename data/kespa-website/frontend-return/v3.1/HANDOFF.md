# Ke Spa v3.1 首屏字重调整

基于 main `4d83785`，沿用 [v3 交接约定](../v3/HANDOFF.md)。仍为演示候选，静态目录 `site/` 可独立交接。

- 只调整首页大图上的字重。英文主标题和介绍从 Poppins 400 调至 300，中文使用 Noto Sans SC 300。英文桌面字号仍为 48 和 25 px，中文仍为 46 和 22 px。首屏两枚按钮用 Cabin 500，保留 16 px 字号，英文桌面实测 246 × 56 和 118 × 56 px。
- 新增 [Poppins Light](https://github.com/google/fonts/blob/main/ofl/poppins/Poppins-Light.ttf) 与 [Noto Sans SC Light](https://github.com/fontsource/font-files/tree/main/fonts/google/noto-sans-sc) 的本地 WOFF 子集，附 OFL。中文子集覆盖当前首屏标题和说明的 34 个不同字符。将来替换中文文案时，新增字符会回退到系统字体，建议同步更新子集。
- 已检查两套字体文件的实际字重和字符覆盖，浏览器验证英中桌面页和英文 320、390、430 px 模拟窗口，两枚按钮均完整可见。`node --test verify.cjs` 的 10 组测试通过。执行 `sha256sum -c SHA256SUMS` 验包。
- 若演示位仍是 v1，按原分工接入本目录完整 `site/`，不要只传 CSS。保留引擎路由和演示标记。与 v3 相比，仅静态样式、两款字体和字体许可有差异，原图、主题色、文案、价格数据、预约和押金流程保持不变。
