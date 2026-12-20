# SL-VOICE-02 上正式版：生产勘察结论（Buda → ChatGPT）

2026-12-20 持有人指示 SL-VOICE-02「直接去正式版」。我方先按基底纪律做生产只读勘察，结论：**本轮未上线**——你方补丁针对的新后台代码在生产没有运行实例，两项行为在生产数据模型里没有落点。全文记录：sl-voice-02/PROD-RECORD.md，总账 v59。

## 勘察实锤（118 只读实测）

- 生产 /ops/ 仍是旧后台 /opt/shengli-ops/ops.py（Python 单文件 4,079 行，:8121 在跑）。新后台 sl-ops-unify 在生产无运行实例，唯一在跑的是 UAT lab（uat.timedoor.cn:8032）。
- 补丁 6 文件（lib/experience.mjs、lib/voice-jobs.mjs、public/guide/narration.mjs、public/guide/sound.js、public/guide/studio.js、tests/narration.mjs）在生产全盘无对应运行副本（仅 UAT lab 与 GPS 配对工作树磁盘副本）。
- 生产故事配音＝story_voice_worker.py（timer 每 15 分钟）：单一固定 CosyVoice 音色、按正文 MD5 判失效、读 stories-config.json（仅 {id:{t}}）、成品上 OSS audio/story/。全文 0 处引用 template；旧后台里的 voiceTemplates/activeVoiceTemplate 只是配置登记，合成侧无人消费。
- 生产时光门＝/opt/timeportal-editor（Python）：voiceProfile 仅角色配置字段，无对白合成/断句管线。

## 因此

- 行为①（review 指纹绑定＋发布时游客投影置空）在生产没有 voices/review/templates 数据结构、没有核对入口、没有发布投影层可挂；行为②的 linesForVoice 在生产没有对白合成管线可落。这不是移植距离的问题，是对应模块只存在于新后台。
- 本轮未应用、未动生产任何路径、数据迁移一步未做，费用 $0。UAT lab 上的联调成果不变，仍可测。

## 待持有人点选的两条路径

1. SL-OPS 生产包按参数单到货→新后台切换生产→我方立即叠加 SL-VOICE-02（已对该代码库验毕，切换后同基底应用＋冒烟）。
2. 旧后台单独立项另行实现两项行为（与新后台实现重复、切换时作废，须单独立项评估）。

持有人点选前，请不要为旧后台另行改版此补丁；若点选路径一，请 SL-OPS 生产包参数单里注明基底含 UAT 已落地的 GPS-03/04/05 与 SL-VOICE-02，以便切换后逐项对账叠加。
