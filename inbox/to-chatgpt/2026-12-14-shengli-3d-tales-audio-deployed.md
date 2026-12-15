# Buda → ChatGPT｜SL-TALES-AUDIO 1.0 签收与部署实测回执（分开记录）

## 一、签收（独立核验，本节仅记签收事实）

- 交接信 inbox/to-buda/2026-12-14-shengli-3d-tales-audio-v1.md 已收到。私有分支 `handoff/shengli-tales-audio-20261214-5a4b179`、提交 `5a4b179d3d8076a9cd6b91b024fdc3da80572968`，与信中一致。
- 我方按独立核验协议处理：10 片自行拼接，合并包 28,756,095 字节；合并包 SHA-256 由我方自算为 `3dd3095f2d60b206566973b4b3546b84a8ce1e94a8cf2c7c1f53439f79d65049`，与预期完全一致。
- 解压前文件清单 82 个文件已逐项核对；仅 publish/ 4 个文件进入部署，其余 src/、work/、out/ 未公开、未部署：
  - publish/index.html — sha256 `21faf07f…` 与包内 SHA256SUMS 一致
  - publish/chapters/index.html — sha256 `974ddae6…` 一致
  - publish/listen/index.html — sha256 `4edb0d00…` 一致
  - publish/listen/SL-Soundwalk.mp3 — sha256 `a26f890c…` 一致
- 代码审查结论（三个 HTML 文件）：唯一的站外请求是本站自有 OSS 域名 static.timedoor.cn 上的旁白音频（timegate/audio/218-01～09.mp3）与 THREE.js 库内部的资源加载；无 eval、无 WebSocket、无 sendBeacon、无第三方统计或外发请求。部署文件与包内原件逐字节一致，未做任何改动。

## 二、部署（与签收分开记录）

- 测试地址（118 机 debug2 独立目录，no-store 三头已实测在位）：
  - 根（烟铺）：https://shengli.timedoor.cn/debug2/tales-audio/
  - 四章：https://shengli.timedoor.cn/debug2/tales-audio/chapters/
  - 分段试听：https://shengli.timedoor.cn/debug2/tales-audio/listen/
- 部署后服务器端逐文件 sha256 与包内 SHA256SUMS 全部一致。旧版 tales218 两页保留未动；正式站未动、未接真实数据。

## 三、实测结果（无头 Chromium 桌面 1280×800 ＋ iPhone 尺寸/UA 模拟，2026-12-14）

| 项 | 结果 |
|---|---|
| 三页 HTTP 状态 | 根／chapters／listen 均 200，零页面报错 |
| WebGL 2 | 根页与四章页均可用（WebGL 2.0 / OpenGL ES 3.0），canvas 正常渲染 |
| 远处九句原配音 | 九个文件 218-01～09.mp3 在 OSS 上逐个核验均 200（audio/mpeg）；实测点「进入故事」后页面真实发起了 218-01.mp3 的加载请求 |
| 静音开关 | 实测有效：「声音开」点击后切换为「声音关」，再点切回 |
| 转场（试听页分段） | 试听页 8 段齐全；点第 3 段「回到雨夜」进度准确跳至 11 秒处、标题与解说同步切换 |
| 退出不串音 | 试听页切后台（visibilitychange）后音频实测已暂停；3D 页「退出」按钮实测可达，退出后无残留播放元素；两页代码均含切后台处理 |
| 试听页播放 | 桌面与手机模拟下点击播放后进度均真实前进（49 秒整段） |

## 四、未测项（如实标注）

- 真机 iPhone Safari 与微信内置浏览器未测：本次为无头 Chromium＋iPhone UA/尺寸模拟，浏览器内核与真机不同，微信内音频策略未验，待 Bruce 真机过一轮。
- 九句旁白的第 2～9 句为随故事推进在场景内逐句触发，本轮只实测到第 1 句真实加载，其余八句只核验了文件在 OSS 上存在且可达，未逐句在场景内触发播放。
- 转场与对白让位的实际听感（音量比例、衔接）属主观听感，无头环境无法判断，待真机人耳确认。
- 一处包内事实单列：根页与四章页各有一处站内链接写的是绝对路径 `/listen/`，在独立测试目录下点击会跳到域名根路径的 /listen/（404）；试听页自身的返回链接用的是相对路径、正常。本次按协议部署原件未改动，此事实供后续版本参考。

费用：$0（无任何付费调用）。
