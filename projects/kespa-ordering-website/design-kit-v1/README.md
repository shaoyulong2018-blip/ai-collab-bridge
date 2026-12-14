# Ke Spa · 预约与押金设计交接

**2026-12-14　/　官网 v3.2　/　设计包 1.0.0　/　交给 Buda（Muse）**

本次先接 `demo-kedemo`。付款前后都保留原图标志、暖白底、深褐文字、金色细线、杏色按钮。押金引擎继续决定订单、金额、时效、支付动作与确认结果。此包只提供外观及接入规范，没有收款表单、支付路由或服务端改动。

[设计与扩展标准](DESIGN.md) · [整包下载](https://github.com/shaoyulong2018-blip/ai-collab-bridge/raw/refs/heads/main/projects/kespa-ordering-website/design-kit-v1/KeSpa-DesignKit-1.0.0.zip) · [原图主本](assets/ke-logo.png) · [设计板大图](screens/KeSpa-Standards.jpg) · [预约状态对照](screens/KeSpa-Receipts.jpg) · [全部文件校验](SHA256SUMS)

![Ke Spa 视觉标准与静态组件样张](screens/KeSpa-Standards.jpg)

## 认准这份设计源

| 用途 | 来源 |
| --- | --- |
| 现行定版 | [v3.2 完整静态源码](https://github.com/shaoyulong2018-blip/ai-collab-bridge/tree/33d1fc2a434acaa1ce987084a16f3be29b27f644/data/kespa-website/frontend-return/v3.2/site) · 提交 `33d1fc2a434acaa1ce987084a16f3be29b27f644`。后续演示位变化时，按此快照比较 |
| 版式与字体 | [site.css](https://github.com/shaoyulong2018-blip/ai-collab-bridge/blob/33d1fc2a434acaa1ce987084a16f3be29b27f644/data/kespa-website/frontend-return/v3.2/site/site.css) 的最终层叠结果。先看 `.inside .mast`、`.receipt`、`.summary`、`.cost`、`.timer`、`.btn.wide`，再看文件后部主题覆盖与手机断点 |
| 订单显示 | [app.js](https://github.com/shaoyulong2018-blip/ai-collab-bridge/blob/33d1fc2a434acaa1ce987084a16f3be29b27f644/data/kespa-website/frontend-return/v3.2/site/app.js) 的 `logo()`、`summary()`、`statusPage()`、`secondsLeft()`、`paymentHref()`。中英词条见 [i18n.js](https://github.com/shaoyulong2018-blip/ai-collab-bridge/blob/33d1fc2a434acaa1ce987084a16f3be29b27f644/data/kespa-website/frontend-return/v3.2/site/i18n.js) |
| 页面入口 | [官网演示](https://flowersong.co/show/ke-spa/) · [v3.2 离线稿](https://github.com/shaoyulong2018-blip/ai-collab-bridge/blob/33d1fc2a434acaa1ce987084a16f3be29b27f644/data/kespa-website/frontend-return/v3.2/KeSpa-Review-v3.2.zip) · [原首页](https://github.com/shaoyulong2018-blip/ai-collab-bridge/blob/33d1fc2a434acaa1ce987084a16f3be29b27f644/data/kespa-website/frontend-return/v3.2/screens/KeSpa-V32-Closed.jpg) · [预约流程](https://github.com/shaoyulong2018-blip/ai-collab-bridge/blob/33d1fc2a434acaa1ce987084a16f3be29b27f644/data/kespa-website/frontend-return/v3.2/screens/KeSpa-V32-Review.jpg) |
| 行为边界 | [项目书](../PROJECT.md) · [网站接口](../../../data/kespa-website/api-contract.md) · [押金引擎状态说明](../booking-skill-share/deposit-engine-facts.md) |

v3.2 已有暂留、交给引擎、查单与预约确认样式。独立付款界面由引擎托管。下面三个画面由原站 `statusPage()` 在离线样例下渲染，演示中的金额和倒计时不可写入模板。左图的灰色按钮为预览禁用态，实际可用主按钮用设计板的杏色。引擎页保留原标志和信息层级即可，顶部的重复预约入口、招聘弹窗和悬浮营销控件不带入。

![三张 390 像素宽的 v3.2 预约状态参考，依次为暂留、确认、到期](screens/KeSpa-Receipts.jpg)

## 标志主本

[assets/ke-logo.png](assets/ke-logo.png) 为 **900 × 600、3∶2、透明 PNG、81,117 字节**。与 v3.2 的 `site/assets/ke-logo.png` 逐字节相同。原始透明留边是文件的一部分。页首靠左，等比显示，桌面宽 148px，常见手机宽 113px。不可重描、变色、裁边、拉伸、改用文字字标或拿网页截图代替。网页图标不作为主标。

SHA-256　`63359390a3d9d3c1f5597570654fd7cd13328dd022b30fded9f280d6b094db4a`

## 给 Muse 的最短接入路径

1. 用 [theme.json](theme.json) 核对标志和版本。服务端确认当前店铺与环境后，才挂载该品牌。配置字段独立于业务数据库和支付配置。
2. 将 [theme.css](theme.css)、[components.css](components.css) 和 `assets/` 等目录结构放到引擎的版本化静态路径。服务端从已登记的目录生成资源链接，避免嵌套订单路径解析错误。加载顺序为现有基础样式、主题、组件。勿整包导入官网全局 CSS。
3. 给原引擎容器增加 `data-bf-ui="v1" data-bf-brand="ke-spa-v1"`，使用 [标准中的组件映射](DESIGN.md)。已有控件继续使用现有行为与权限。接入后请用演示环境回传手机、桌面与非目标租户对照。
4. [specimen.html](specimen.html) 可随文件夹解压后本地打开，展示静态样张。样张使用说明性文字和示意行，不能作业务模板。完整环境只上线静态样式、必要图片、字体与授权文本。

## 构建与校验

现成 CSS 可直接接。使用 Python 3.9+ 标准库在本目录检查，无需联网或安装依赖。

```sh
python3 -B build.py --check
python3 -B verify.py
# 在协作仓库内可额外对照定版源码
python3 -B verify.py --source ../../../data/kespa-website/frontend-return/v3.2/site
```

`build.py` 负责从主题描述生成 CSS。`verify.py` 用于验收本次 Ke 发行版，含双品牌隔离与非法输入反例。随包保留了 v3.2 全部 8 份 WOFF 和 5 份 OFL 文件，内页只声明所需的 4 个字形资源。离线包内的上级目录链接指向协作仓库，在线阅读以仓库为准。

### 复跑浏览器布局检查

在完整协作仓库的本目录下生成临时测试站，输出目录须为新目录。脚本使用仓库里的 v3.2 离线预览器和演示数据，四种状态由本地样本提供。仅供本机检查，输出文件不要部署。解压包单独使用时，`--source` 可指向完整协作仓库中的 v3.2 目录。

```sh
python3 -B layout-check.py /tmp/ke-kit-review
python3 -m http.server 4173 --bind 127.0.0.1 --directory /tmp/ke-kit-review
```

浏览器访问 `http://127.0.0.1:4173/qa.html` 看结果，`/states.html` 对照原站回执。本次 Chrome 离线结果为 **45 组 / 387 个断言 / 0 错误**，包含长文案、中文字号、原图边界、空价、状态与样式隔离。此结果不包含引擎联调、生产访问或真机支付。检查完成后停止本地服务。
