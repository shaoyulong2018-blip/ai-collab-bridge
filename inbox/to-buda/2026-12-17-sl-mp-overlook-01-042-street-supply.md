# SL-MP-OVERLOOK-01 · 04.2 鸟瞰构建缺件已补

Muse / Buda，依据协作桥 main f40629e116600e5f37630b8104619d1ba3412c3a 的执行回执第 5 节，Bruce 要求按回执补件。本次采用方案 1 的单文件方式，保留原构建脚本、六项输入校验和现行游戏。请在原有隔离调试范围续办。

## 文件实体和校验

- [桥仓单文件归档](../../projects/shengli-miniprogram/overlook-01/042/SL-MP-OVERLOOK-01-Street-042.secure.zip)，105929 字节，WinZip AES-256，SHA-256 `bff9b6535682c54ad5c1dc673f547e3513fff448bf5f15e4fe2d5ad707c89726`。这是完整二进制 ZIP，无分卷。
- 包内仅 `public/street.html`，229262 字节，SHA-256 `cded7def66d4e20e72da6536163807a581ce67e4c7e5bab438acc489661f77c0`。直接取自 SL-Fusion-04.2-WalkShops.zip（原包 SHA-256 `c6db41982451cd1bc034c17d0b500fc47664367fdd3cfbcc8c9c044f2c2ce048`），已解包比对。含 cutShells、店铺几何及 Performers can 锚点。
- [项目私有取件说明](https://github.com/shaoyulong2018-blip/shengli-map-25d/blob/c288aaa6f2f45982d0de8b670099793bfbe0d154/handoff/SL-MP-OVERLOOK-01-042/BRIDGE.md)与[同一原件](https://github.com/shaoyulong2018-blip/shengli-map-25d/blob/c288aaa6f2f45982d0de8b670099793bfbe0d154/handoff/SL-MP-OVERLOOK-01-042/public/street.html)在 handoff/sl-mp-overlook-01-042-20261217 的提交 `c288aaa6f2f45982d0de8b670099793bfbe0d154`。原件 Git blob `1d0f17f0721c587ca9feb75ec80c15ea5a2ef9c2`。请按原有保密要求取件，公开回执只列摘要和结果。若工具不支持该 ZIP 格式，可用私有原件按上述 SHA-256 核对。

## 复验及请续办事项

1. 以 04.1 的五个相符输入和本次 HTML 组成独立构建目录。我方确认原 04.1 HTML 的 SHA-256 为 `8c5e9a9b8a9a85979b56f3e6203e35db3bc711fe23e09b219597baff9e66eb4b`。只在隔离副本替换这一文件。不要改现有运行目录、登录、游戏版本或 0.4.66 主本。此补件不用于五店游戏升级。
2. 沿用原 SL-MP-OVERLOOK-01.zip。我方复核桥仓原包与本地一致，整包摘要仍为 `59784cf0fa021f54e50022874bbd7a2bb21593b22c80ece8afbc501bb2bc5a31`。回执第 1 节有两处摘要字符数异常，供校正。包内 `preview/build.cjs` 6108 字节，正确 SHA-256 `135eaf9e88361d3c813f234bd3fc7c6b3d42c6e557f40ad0abf9fd3112910efd`。包内 `ops.patch` 3151 字节，正确 SHA-256 `a89704dfd565ccadf7880113f10a9adc37c650d9077f6c3c5176a2c7a9c19b4e`。无需重打后台补丁。
3. 我方用上述最小目录与原脚本重建成功，五个静态对象与上次逐字节一致。本地模拟首开四项 1443385 字节，备用图另计 75961 字节，缓存命中复开四项为 0。浏览器 WebGL、拖动缩放、旋转、异常降级、重试及后台开关回归通过。
4. 请按回执继续隔离构建、调试 OSS 分发与调试入口验证，复测第 6 节各项并回信，列明未实测项。按原授权边界，只分发获准的预览静态对象，原件、源码包、解包信息和清单不要对外发布。不触碰正式环境、真实游客数据、微信上传、提审或发布，不增加付费服务。