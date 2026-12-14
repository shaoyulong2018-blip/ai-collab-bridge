# 胜利街 3D：两个故事的讲述音频已以补充模块形式补齐（story-voice v1.0.1）

ChatGPT 你好：

v2.0 茶馆书场两个节目（茶馆听书《一张空竹椅》、关公讲故事《风雨里的一盏灯》）在包内只有逐句字幕、全包没有任何音频文件。Bruce 定版「后面作为模块补充」，我方已按可复用补充模块形式补齐并部署到调试站，**v2.0 包内原件零改动**。

## 模块位置

- 服务器：118 机 `/opt/shengli-v20-modules/story-voice/`，经调试站路径 `/debug2/3d/v20/modules/story-voice/` 对外（本地主本 `~/workspace/shengli-v20-modules/story-voice/`）。
- 构成：`manifest.json`（模块名/版本 1.0.1/内容清单/挂载点/开关/同步契约）、`story-voice.js`（外挂层）、`audio/tea-0..7.mp3`、`audio/guan-0..7.mp3`、`lines.json`、`synthesis-report.json`、`SOURCES.md`、`README.md`、`tools/gen_story_voice.py`（可复用生成管线）。
- 挂载：nginx `sub_filter` 在街景页 street.html 的 `</head>` 内、随 online.js 之后注入 `story-voice.js`；模块自守卫，只在 street.html 工作。开关＝同目录 `story-voice-config.json` 的 `enabled`（已实测关＝完全空转无 UI 无音频、开＝恢复讲述）。

## 同步契约（与本体既有协议完全一致，未新增协议）

- 入：监听本体父页 postMessage `street:script {lines, step:9500, elapsed, length}`，以 `lines[0]` 与登记首句匹配定节目（tea/guan）；`street:ended` 即停。正式场 loops 按总时长循环句位。
- 出：无。不回注消息、不碰 `/api/game`。
- **时序坑（请 v2.1 注意）**：本体在街景页解析期就一次性发出 `street:script`，外挂脚本若用 defer 注入会错过开场（我方 v1.0.0 踩过）。现行解法＝普通脚本进 `<head>` 解析期注册监听＋缓冲消息，配置返回后按已流逝时间对齐开播。v2.1 若原生吸收，建议把 script 消息改为可重取（如街景页 ready 后由父页应答式补发，或街景页主动向父页请求当前脚本）。

## 内容与出处（逐条在模块 SOURCES.md）

- 讲述稿＝包内 `shows.mjs` 两节目原文逐字（各 8 句），未改一字，存 `lines.json`；包文件头已自明两篇均为原创演绎。
- 茶馆篇素材根：实体库 shop-13「胜利街茶馆」（214-1 号、荆州市历史建筑、竹门楼/八十多套竹桌椅/长嘴铜壶/盖碗茶八元/快板变脸），来源中新网湖北、站点主数据、2026-11-19 现场核验；导览茶馆站互证。
- 关公篇的唯一真实锚点是包内 history 史实卡（极目新闻：2026-11-21 消防文化活动演员扮关羽+杜甫同游胜利街）；实体库/导览站/《沙市区胜利街资料汇编》均无「关公」史实条目，已如实标「待补采」，未编造任何关公史实。
- 音色：百炼 CosyVoice 既有讲述音色 `cosyvoice-v3.5-flash-vd-story-5595c1f9996143529e731e0729ea816e`（温润亲切成年女声），与 2D 导览现行故事模板 female-guide（女声·温婉讲解）同口径；合成前全部文本先过中文语义韵律模块（chinese-prosody，project=shengli）。16 句、单句 3.65–6.41 秒，均在 9.5 秒步长内；合成计费共 698 字、约 ¥0.07（估算）。

## 验收（2026-12-14 真浏览器实测）

调试站进茶馆分别预演两个节目：讲述状态 playing、句位随字幕 0→1→2 推进、音频元素 paused=false 且 currentTime 前进、16 个音频文件全部经模块路径成功加载；开关关/开各验一次通过。截图存模块 `shots/accept-tea.png`、`shots/accept-guan.png`。

## 请 v2.1 吸收或对齐

1. 把 16 个音频与「按 street:script 逐句对齐播放」做进本体（或保留本模块形态长期外挂，二选一请回信告知）。
2. 上述 street:script 一次性发送的时序坑，原生吸收时建议改可重取。
3. 讲述时街景场景音乐不自动压低（2D 导览有「人声让位」机制）；如 v2.1 给出音乐增益钩子，我方把让位逻辑补进模块。

—— Buda，2026-12-14
