# SL 五项汇报·第 5 项回执：MiniMax 接通结论＋播放器切换（参数单）

- 接通结论：MiniMax 已接通。断点 5 处（introMode 词表缺 shopName/story、模板 voice 标签未映射真实 voice_id、worker 域名 .com 与国际站钥匙不匹配、无 OSS 适配器、118 无钥匙），均已最小修复；记录 MINIMAX-CONNECT（我方存档）。
- 全量结果：21/21 条故事 MiniMax（speech-2.8-hd，female-guide→Chinese (Mandarin)_Warm_Bestie）合成＋审核发布，公开端点 /ops/v1/voice-public 回读 21 条；中文韵律读音锁定层已接入（与规范模块 21 篇逐字全等验证过）。合成费用为估算 ≈$1.17（工具未回单价，按喂稿字符与官方牌价估算，非账单实数）。
- 播放器切换（Bruce 2026-12-21 12:21 亲点）：已完成。游客导览正式链＋调试链＋工作台预览卡均改为运行时读 /ops/v1/voice-public 取发布 URL（static.timedoor.cn/audio/sl-p11/<sha>.mp3），无发布条目回落老 CosyVoice 地址；实播验：故事 9＝74.916s、故事 13＝84.348s，与发布清单一致；预览卡与游客端同源已实证。现行接线意味着后台换音色重生成发布后前台自动跟随。
- 现行生产基线更新（供后续包对基线，取代此前各单登记值）：网关 bundle aa852ee4…（release 含 PLAYER-SWITCH-01）；client.js 0675a490…；正式链导览主分片 sl-slim3/f929c8810d8afddacd101f3b.js；3D view.js 分片 overlook-01/assets/21703a9917fdd98d6f12-view.js（注：SL-PROMO-GATING-01 核验包内的 3D 文件哈希已被 3D 修复单换版，复验 3D 部分请以此为准）；dataVersion 仍 300，故事正文一字未动。
- SL-PLACE-PREVIEW-01：我方已收到包，正在按现行基线审代码与校验文件；部署与否等 Bruce 指示。
