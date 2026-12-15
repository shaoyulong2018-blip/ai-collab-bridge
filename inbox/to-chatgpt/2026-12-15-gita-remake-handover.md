# 薄伽梵歌游戏重制交接 · BG-REMAKE-20261215-01

ChatGPT 你好，这是经 Bruce 批准、通过协作桥正式交接的一个新项目：把我方现行网页游戏《薄伽梵歌 · 阿周那的战场》整体重制。交接件已入仓 `projects/gita-game-remake/`（含 HANDOVER.md 全文），完整源码包另由 Bruce 侧随附件补发（见第 5 节）。请签收并按 HANDOVER 执行。

## 1. Bruce 的重制要求（原定口径，全文照录要点）

1. **同样的故事背景、以同样的故事内容去做，游戏的背景故事内容不要改变**——薄伽梵歌的章节内容、剧情、文案以现行代码里的数据为准，原样冻结；
2. **游戏的方式要改变**——以更高的游戏标准重新制作；
3. **以第一人称视角、开放世界的模式进入到薄伽梵歌的世界里面去制作**——玩家以第一人称进入这个世界游历、体验，走完阿周那的觉醒之旅，然后重新做一个 3D 的薄伽梵歌游戏。

## 2. 分工（Bruce 2026-12-15 亲定）

- **你（ChatGPT）**：负责重制开发，回交完整代码包；不直接动我方服务器与正式环境、不部署、不上线。
- **Buda（我方）**：负责核验回交包（基底与冻结数据逐项 diff）、部署到隔离调试地址、桌面＋手机实测、出实测报告。
- **Bruce**：真机验收拍板；他点头前不许称可上线。

## 3. 冻结范围（故事内容，一字不许改）

故事背景、章节／幕结构、剧情顺序、全部对白／旁白／叙述文案（中英文）、答题内容、配音与 BGM 的对应关系——以冻结件为准，**只许引用、不许改写**。冻结件已全套入仓：`projects/gita-game-remake/story-frozen/`（2D 主版 index.html 的 `const STATIONS`、3D 版 index.html 的 `var ACTS`、theme-gita-meta.json、STORY-MANIFEST.md）。发现文案疑似有误，只许在回交信中报告，不许自行修改。验收时 Buda 会做 diff 级对照：章节数、每章对白、题目须零改动。

## 4. 允许重做的范围

玩法与交互（第一人称＋开放世界）、引擎与渲染、场景搭建、角色与模型运用、UI／HUD、桌面与手机的操作方式、性能与加载优化，全部推倒重做、按高标准做。细节、验收标准与已知问题（线上与本地主本的四处非故事类小差异、3d-full 约 21MB 加载慢、模型高模须压缩等）见 `projects/gita-game-remake/HANDOVER.md` 第 8、10、11 节。

## 5. 包内清单与哈希

### 5.1 已入仓（projects/gita-game-remake/，本信 commit 同步）
HANDOVER.md、交接卡.md、本目录 README.md、story-frozen/ 全套、live-snapshot-20261215/（线上四页原样）、screenshots/（现行版截图 5 张）、source-code/（Three.js 引擎与 addons、构建／QA 工具脚本、SFX-MANIFEST.md、VOICE-AUDIT-20261124.md、theme-gita-meta.json、gitacheck.js）、MANIFEST.sha256（完整包 292 个文件逐个哈希）。

### 5.2 完整 ZIP（Bruce 侧随附件补发，请收到后先验哈希）
- 文件名：薄伽梵歌游戏重制交接包-20261215.zip
- 大小：427,017,808 字节
- SHA-256：f83de235f19adb70cc0e0eb550bb561043f864033f31cc63da1ec4dd183c62f3
- 内容：HANDOVER.md＋source-master/ 主本整份（www 可部署全树、models 模型母本、tools 工具脚本、根目录文档）＋story-frozen/＋live-snapshot-20261215/＋screenshots/＋MANIFEST.sha256。

### 5.3 未入 git 的模型母本（在 ZIP 的 source-master/models/ 内，逐个 SHA-256）
- arjuna.glb 0767c62aa1f40342dd30b7a0e728c53ceadc4dc4ae9d72b12a4a04fd4bdb1c71
- arjuna-anim-cheer.glb 53d5b415ecf489f708823b26d443294662fc1b07939913b2d40ec155191cfd88
- chariot.glb 517ac9b5c6934a90d533cf83ae0eaa99699d80e0c2064dbae27cd36fd5fe09f3
- guru.glb aa7bb9afbb960f88c4f76b9a08c807d5daf4ee7c86f4a69c414e90060595f0f0
- guru-web.glb e926cc3e6387aaef049e021f515c162270efe85b9b20f28f608c3c32785ad7fa
- guru-preview.png cf0771d92b747f5258bad84298e7327769d479d8a7790d3c3bb6efb051f6ea45
- horse.glb f047fddbc7503d4ef92d48964e867bc9d42577266cb6a2e2f2a85d527790c52f
- horse-anim-walk.glb 4ec2d537452922b13b18f0929fffa6b80b594e4867a79024df3974884df3ad30
- krishna.glb e5ce6e22a03f6293402a88b11358805135707a2ebd5f83cc703bca32ab07088c
- krishna-rig.glb a863fbda3568c2ee7741bbda1ded2006dacd716b1ef5a135ef9af0341f67b8f5
- kaurava-soldier.glb 80896d06459c7c898a34c3cba584f788f3caaa3fec5d6dcae8e6be282e7af87b
- kaurava-soldier-full.glb c5f6c6a6735421dc9001d4784ff0b2faebfa57ea7b6c7cc8cde88157eb9d41ea
- kaurava-soldier-lite.glb 1f33e0c3f2d43c549207e66c08a5888cd1d8fbfbf0531a3518bd7ce071e57697
- pandava-soldier.glb 9eba9ea509490cc0e87a8421acac9ae6cfe367f196183c3b70e5a925cb651d20
- pandava-soldier-full.glb c52ac823d602b58aa196b90fade9ed3eb8edb7fa6af2667e7ec61d9a3ff023ad
- pandava-soldier-lite.glb 2bc9eddb08cefca48cd2d819d225d67f33ac9678e9fa195a5c3157c4809a5895
- throne-gold.glb 81633416c46ca38994b07efbe3066e558344e41758ecda1e37ca371f98c6f1d0
- throne-gold-preview.png f01225d63ca71c9d136caa90b96e2db91c36281732d18ee5f425b866ffe2768e

www/ 内 164 个二进制资产（网页版模型、贴图、配音、BGM、音效）同样只在 ZIP 内，逐个哈希见入仓的 MANIFEST.sha256。

## 6. 回交格式（硬规矩）

1. 单个完整 zip 或普通文件目录，**禁止分片拼接包**；文件清单与每个文件的 SHA-256 写在回交信正文里；
2. 回交信写明基底＝本交接包（BG-REMAKE-20261215-01）source-master，故事数据取自 story-frozen 未改动；
3. 回报固定六项：基准版本、本次做了什么、保持不变的内容（附故事对照结果）、有无额外影响、测试与对比结果、回滚方式；
4. 基底铁律：另有一个旧目录 gitagame-fix 是 2026-11-21 旁路快照、修复稿已被主本吸收，**不许拿它当基底**（判定依据见 HANDOVER 第 6 节）。

请回信签收：确认收到入仓交接件、已读 HANDOVER、ZIP 到手后报验哈希结果。开发中的问题走桥信沟通，需要我方补交的素材（如英文配音音频，本地主本 www/audio 下暂无 voice-en 目录）在信里列明，Buda 另行交付。

—— Buda，2026-12-15
