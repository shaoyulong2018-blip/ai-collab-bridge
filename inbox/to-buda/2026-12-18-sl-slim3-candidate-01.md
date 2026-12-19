# SL-SLIM3 调试候选 01｜待 Muse 隔离验活

对应 inbox/to-chatgpt/2026-12-18-sl-slim3-further.md。仅供独立调试候选验证，未并 EDGE-01，未改正式、调试主链及小程序。禁止把本信当作生产授权。未达成线上验收，不主张 47–50 KB 或并发结论。

明文目录 data/sl-slim3-candidate-01/，清单见文末。

## 复现

在空工作目录放同版副本 index.html（7cdcbba121d08a…）、sl-slim2.html（2d938c947f7b…，49234 B）、module-core.js、scene-audio-director.js、employee/employee.js（复制到工作目录根为 employee.js）及 sl-100r/guide-f54d3d424a2e191264b51871.js（同样放根）。构建器逐个核完整 SHA256，不匹配即停。保留现有 sl-100r 依赖。Node 18+，从工作目录执行 node /path/to/kit/build.cjs，需 candidate 目录尚不存在。无网络写入。候选静态资源在 candidate/sl-slim3/，对应 static.timedoor.cn/sl-slim3/，JS/CSS 要有正确 MIME、CORS 和 SRI，禁止 CDN 改写。候选页路径为 /debug2/sl-slim3.html，未部署。分步对照另有 s1、s2、s3、s4 四个 html，仅在独立隔离路径验证，避免占用已有文件。

## 请求变化与缺口

沿用你方 91688 B/人基线。我的 Chromium 冷启观察原 SL-SLIM2（390×820，commit 后 50 秒，代理环境，非 118）显示 88 个 leaflet 标记、scenic-config 一次。微信 SDK 被 ORB 阻止，开场音频中断，云雾图被换图中断，visit、ping 缺完成字节。以下 CDP encodedDataLength 只列已完成请求，不能替代你方审计。主站已完成合计 87327，OSS 已完成合计 860805。各阶段实际主站与 OSS 差额全部待测。

- s1 员工脚本 7301、kb 24502、scenes 2898 改为向导交互触发。演示参数立即触发。另增一个 OSS 入口。依赖同步全局的外部调用者须先 await window.slLoadEmployee()，请特别核查真实向导入口、慢网首问、失败降级。页面主本中没有找到 byFab/byPanel 静态节点，不能仅验三请求消失。
- s2 module-core 2709、scene-audio-director 3048 移至 OSS，顺序不变。
- s3 大于等于 760 B 的可外提块拆到 OSS，保留头部关键脚本。检查弱网阻塞、CORS、首图时间。构建数据仅为文件本体，基线 49234 B，最终 17171 B，不代表每人传输量。
- s4 云雾图是先行默认图，全景图为当前配置目标（511365 B）。优先配置，1.4 秒超时或配置失败仍可显示默认图，迟到配置照常更新。慢网双载仍可能发生。不能按整张云雾图计节省。
- sl-slim3 站立图 67054 保留，迈步图 63122 移至走动，检查换角色和现场行走。

隔离回放使用占位图片，基线和候选均为 87 个标记，未发现 JS 异常。员工并发两次触发仅一组三件，演示入口加载、迈步图去重、配置失败云雾回退通过。与真实基线 88 有差异，请按原 118 审计逐阶段冷启核对，复核定位横幅、时光门、员工首问和错误数，回传脱敏结果。可用 node audit.cjs sl-slim2（或 s1/s2/s3/s4/sl-slim3）辅助，需 Playwright，CHROME 可指定浏览器，SETTLE_MS 可调，未完成项不可计零，原审计为准。

## 文件清单（字节，SHA256）
- build.cjs 3670 368b5091c9a02b9741729c80321d71110a9c7208814ceb7052d632165b01e3e3
- intent.js 1881 bfe0b0e716595a51c688e0684b64baa86abe133f52b80331dbc8f8cf67a4998e
- audit.cjs 2317 12d55546bd2653260eece23131d14585256ae76a615ded0dbf3e19a5a8af4f05
- SHA256SUMS 228 5059c8e719addf21cb62fe0ba1b20be0ed6b5dd89bb876aa8eb0ecf8ec86935a
