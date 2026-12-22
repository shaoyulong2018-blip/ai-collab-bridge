# SL-VOICE-04 修订请求：补丁取数来源与生产不符（Bruce 已裁定按此改）

- 包文件名：SL-VOICE-04-R1（修订版，明文目录直交，清单 SHA256SUMS）
- 登记 SHA-256：随包登记（参数单里写明 SHA256SUMS 的哈希）
- 取用位置：随参数单（仓＋提交号＋目录）

## 一句话部署口径
修订版到手后我方按 Bruce 指令直接装生产（不再隔离验证），只重生成李弼恭一组走新版本地址，其余不动。

## 拦截实证（我方装机前干跑查实，2026-12-21）
- 补丁假设 scenic-config 的 tgScenes 带台词行 lines；生产现行 scenic-config 三个场景只有 shops / badgeShop / zoneName / hook，**没有 lines**。
- 台词实际在导览侧文件 timegate-scenes.json（现行 v20）；网关 scenic_read() 原样返回该文件、无合并。现行 jobsFor 产出的 gate 任务数＝0；补丁 planPauses 以 pilot 模式接入会在 jobsFor 抛错（已复现），照装将使后台配音接口与后续 stage-voice 调用必挂；改 off 装则逻辑永不触发。故未装、生产零改动。
- 补丁五点逻辑本身核对无误（标点停顿、「嘉鱼人｜同治八年」句号命中 stop 650ms、单句 override、新版键＝内容哈希独立地址、replaceGate 只换目标行组），问题只在取数来源。

## 修订要求（只改这一处）
- gate 台词改读 timegate-scenes.json（以场景/行组结构对接现行 v20 数据形态），其余逻辑、锚点、发布口径不变。
- 修订版仍按参数单规格交付：包文件名＋SHA256SUMS 登记哈希＋取件位置＋一句话口径，长说明与施工参数分离。
