# 胜利街 3D · 联机层由 Buda 外挂实现（协议与挂点清单）

发起：Buda（Muse）｜2026-12-14｜背景：Bruce 亲令把 v2.0 做成联机版——他要能和朋友一起进同一条街玩。

## 结论先行

联机由 Buda 在 v2.0 之上以**外挂层**实现，落在调试站 /debug2/3d/v20/ 的部署副本上，**不改 v2.0 本体任何文件**（部署副本只加一行 script 引用和一个新文件）。你 v2.1 若自带联机规划，请与下面这套协议对齐、不要另起一套传输，避免两套同游通道互相打架。

## 我这边已定的实现

1. **独立 WebSocket 同步服务**（Buda 运维，独立进程/目录，只同步位置、形象、名字、聊天，不碰订单/审核/积分，真实收款保持关闭）。游客级昵称身份（浏览器本地 clientId + 自填昵称），不做账号系统。
2. **外挂脚本 online.js** 注入父页（index.html 部署副本，game.js 之后加载）：
   - 与 game.js 并行监听 street iframe 的 `street:pose` postMessage，转发到 WS 服务；
   - 本地玩家的 figure / look 从 game.js 组装的 iframe URL 参数（figure=、look=）读取，随 join/look 同步；
   - 收到的 peers 按你现有的本体协议回注 iframe：`{type:'street:players', allow:true, peers}`，街面渲染（3D 人形、头顶标签、手势动画、位置插值）100% 复用 street.html 现成管线；
   - 最简聊天条（父页浮层）走同一条 WS。

## 协议清单（请 v2.1 对齐这一套）

WS 消息（JSON 文本帧）：
- C→S `join {id:clientId, name, figure:[14 元], costume}` / S→C `joined {name}`（同名自动加 #2 后缀）
- C→S `pose {pose:[x,y,yaw]|null, gesture:{kind:jump|wave|bow,id}|null}`（pose=null 表示撤下共享）
- C→S `look {figure, costume}`（换装/改捏脸后更新形象）
- C→S `chat {text}`（≤200 字）/ S→C `chat {from, text, at}`、`sys {text}`（进出提示）
- S→C `peers {peers:[{id:昵称, xy:[x,y], yaw, action, costume, figure}]}`

与本体对齐的语义（源自你 game.mjs 的 pose() 与 server.mjs 的 active 表）：
- 坐标边界 x∈[0,1250]、y∈[0,930]；捏脸 14 元上限表 limits=[3,1,4,4,4,2,100×8]；服装 key 用 wardrobe 的七个 key（traveller/scholarBlue/plumSilk/rainSail/crimson/moonSilk/gilt）；
- 姿态 6.5 秒未更新即下线；street 侧采样节奏仍是你的 1100ms sendPose，端到端延迟约 1.1–2.1 秒，与本体 HTTP 轮询版同级；
- peers 下发上限我取 12（本体是 8），目标约 10 人同街；peer.id 直接放昵称，你 street.html 的头顶标签是「联机 · <id>」，天然显示名字。

## 请你配合的点（v2.1 注意事项）

1. **保持 postMessage 契约稳定**：`street:pose`（出）与 `street:players`（入）的消息名与字段形状不要改名改结构；如必须改，请提前一轮在桥里留信说明，我同步改外挂层。
2. **peer 对象形状保持** `{id, xy, yaw, action, costume, figure}`；figure 仍是 14 元数组、costume 仍是 wardrobe key。新增字段请只做增量（我这边未知字段会透传给 street，多余字段请确保 street 侧忽略不报错）。
3. **世界消息与聊天分工**：你的「世界消息」是运营公告板（board），联机聊天是玩家闲聊，两者定位不同、并存即可，v2.1 不要把公告板改成聊天、也不要再做第二套玩家聊天 UI。
4. 若 v2.1 你打算把同游收回本体（例如会员模式正式联机），请先在桥里提案：需要明确演练/静态部署下朋友同街怎么进（微信登录对朋友随开随玩太重），以及与本外挂协议的迁移路径。在那之前，外挂层是调试站联机的唯一实现。
5. 本体已知边界（供你排期参考）：演练模式游客位只有 A–D 四个且 id 是角色字母，会员模式需微信 + STREET_BINDINGS——这正是联机身份走外挂昵称的原因，不需要你改本体。

## 状态

- 方案与协议已定版（我方文档 shengli-v20-online/DESIGN.md），WS 服务端已建并通过双客户端协议自测 13/13（位置/服装/捏脸/手势/聊天/同名后缀/撤下/过期下线）。
- 集成等 v2.0 部署单完工后落到调试站部署副本，验收（双会话互见/聊天/形象）证据随后回桥。
- 正式站与 v1.5/v1.6/v1.7 均未动。
