# 《薄伽梵歌》音效线清单（战场音景＋事件音效）

- 日期：2026-11-19（PT）／施工：音效线
- 部署：`www/audio/sfx/`（本地＋LA `/opt/gitagame/www/audio/sfx/`，chmod 644，公网逐个 HEAD 200 已验）
- 接线：已合入 `www/index.html`（本地与 LA md5 一致 `58de0ce8…`；改前备份 `index.html.bak-20261120-sfx` 本地＋LA 各一份）
- 成本：**$0**。全部素材为 Freesound.org **CC0**（公共领域）录音，下载其官方预览件（hq）作源；混音/裁切/归一全部本机 ffmpeg 完成，无付费生成、无购买。已记演示成本台账（gita-game 一行汇总，$0.00）。
- 授权口径：CC0 可商用、可改作、无需署名；逐文件来源见下表（freesound.org/sounds/<id>/）。

## 一、氛围底床（循环，压在 BGM 与配音之下）

统一：44.1kHz、96kbps mp3、3 秒首尾交叉淡化做无缝循环包裹、loudnorm 归一 ≈ **-32 LUFS**（BGM 为 -20 LUFS，床低约 12 LU）、峰值 ≤ -11.8 dBFS。接线元素 `<audio id="amb" loop>`，音量 0.6。

| 文件 | 时长 | 实测响度 | 配方（源 id → 处理） | 挂载 |
|---|---|---|---|---|
| `amb-tense.mp3` | 90.0s | -32.7 LUFS | 385895 战场氛围（低通650·闷）＋632099 战鼓（低通420·稀）＋665616 原野风（低通500）＋512490 远号角×2（12s/58s，低通800＋回声）＋368583 远马队一过（38s，低通700，淡入淡出） | 启程/两军之间/放下弓（雾≥88）；地图雾≥88 时 |
| `amb-mid.mp3` | 90.0s | -32.2 LUFS | 385895 战场氛围（低通1800）＋517112 战场声（低通2400）＋632099 战鼓（低通900）＋167684 风＋187364 旗帜猎猎＋368583 马队驰过（6s）＋631829 老马车驶过（30s，木轮＋马蹄）＋636554 远马嘶（20s）＋347036 马嘶（71s）＋518992 兵器碰撞（45s，低通2600 压远）＋326868 剑击（76s）＋563011 远喊阵（62s，低通850 压到极远极低） | 不灭之心/立稳的人/行动本身/心的战场/圣湖/白马战车；地图雾 40–87 时 |
| `amb-dawn.mp3` | 75.0s | -31.1 LUFS | 611453 破晓鸟鸣＋199530 黎明合唱（低层）＋167684 微风（低通900）＋636554 极远一声马嘶（42s，量 0.18）——战场声全退 | 宇宙相/破晓·开悟；地图雾<40 时 |

## 二、事件音效（短，无台词）

| 文件 | 时长 | 实测响度 | 来源与做法 | 触发点（index.html） |
|---|---|---|---|---|
| `sfx-conch.mp3` | 6.6s | -16.7 LUFS | 78974「Conch.wav」by RoofDog——0.43–6.20s 完整一吹（庄严悠长），裁 0.30–6.9s、尾淡出 | 首站「吹响天神之螺」按钮 `actBlow`（音量 0.95） |
| `sfx-bowdown.mp3` | 1.4s | -23.5 LUFS | 59319 木件掉落 by vibe_crc——取 0.40–1.75s 一段滑落＋顿地，低通 3000 压闷 | 「放下弓」按钮 `actBow`（0.9） |
| `sfx-chariot.mp3` | 5.6s | -22.5 LUFS | 631829 老马车 by Garuda1982——起步驶动前 5.6s（马蹄＋木轮辘辘），尾淡出 | 地图上点站移动人物 `moveFig`（0.85） |
| `sfx-vishva.mp3` | 8.5s | -21.5 LUFS | 668647 寺钟 by tec_studio（0–8.5s）＋573805 颂钵 by hollandm（低通3000）＋539968 深沉轰鸣 by Za-Games（低通300，只在起音）三层叠，尾 2s 淡出，克制不吓人 | 宇宙相「我想看」按钮 `actLook`（1.0） |
| `sfx-chime.mp3` | 2.1s | -20.4 LUFS | 452379「Small Bell #2」by steffcaffrey——单铃清亮一击＋110ms 轻回声延展 | 得装备/集印弹窗 `showDrop`（0.9），与全线既有提示风格同类（清亮铃） |

## 三、混音层级（自上而下）

1. **配音**（`audio/voice/*.mp3`，配音线）：全量，最上。
2. **事件音效**：文件 -17～-23 LUFS × 接线音量 0.85–1.0，次之。
3. **BGM**（`audio/bgm-*.mp3`，-20 LUFS）：再次。
4. **氛围床**：文件 ≈-32 LUFS × 元素音量 0.6，最底，只垫战场感、不抢话。

开关：氛围与事件跟随既有声音开关 `bgmOn`（顶部音乐钮）——关则全静；配音线原有行为未动。

## 四、接线点明细（index.html 内）

- 新增 `<audio id="amb" loop>` 元素＋SFX 模块（`SFXF/AMBF/setAmb/ambForSt/ambForMap/playSfx`，并挂 `window.GITA_SFX` 供他线调用）。
- `openScene` → `setAmb(ambForSt(st))` 按站切床；`closeScene` → 按地图剩余雾量 `ambForMap()` 切床；开场「走进战场」→ tense 床起。
- `moveFig` → 战车声；`showDrop` → 铃声；三个剧情按钮（法螺/放下弓/我想看）→ 对应事件音。
- 验证：整页脚本 node --check 通过；`gitacheck.js` 全 PASS（FAILS=0）；公网 index 与本地 md5 一致；8 个音频公网 200 且字节数与本地一致。

## 五、未决/说明

- 子代理无法试听：素材按 Freesound 标题/作者口碑＋静音段切分＋频谱响度代理指标选定，实际听感待 Bruce 真机验；不对味的文件可按本清单的源 id 快速换源重混。
- `amb-mid` 里喊阵声（563011）已压到极远极低（低通 850、量 0.16），若真机觉得多余，删该层重混即可（配方在案）。
- 战车声用的是 631829 开头段；同源 388391「Horse and Carriage」（5.4s）已下载在源池，可作替换候选。
- 源文件池（34 个 CC0 件＋meta.json）留在 LA `/tmp/gita-sfx-src/`（临时目录，重启可能清）；如需长期留档建议转存 workspace。

## 六、互动反馈音效（2026-11-19 追加：全部点按互动配音效）

统一：44.1kHz、96kbps 单声道 mp3；源均为 Freesound.org **CC0** 录音官方预览件（hq），本机 ffmpeg 切分＋loudnorm 归一，成本 **$0**。接线音量 0.65–0.9，位于配音之下、与既有事件音效（-17～-23 LUFS）同层。

| 文件 | 时长 | 响度（实测） | 来源（freesound.org/sounds/<id>/）与做法 | 触发点（index.html） |
|---|---|---|---|---|
| `sfx-tap.mp3` | 0.30s | 峰值 -2.6 dBFS（短于 LUFS 门限） | 488534「UI click」by Ranner——取首个起音段 0.30s、尾淡出 | armies 人物点按、bowdown「臣服」钮、得装备弹窗「收下」钮（0.7–0.8） |
| `sfx-pick.mp3` | 0.50s | -24.6 LUFS | 831642「Generic Game Pick Up」by IENBA——取首个起音段 0.50s | action 拾箭（0.85）、armies 认出一位人物（0.65） |
| `sfx-right.mp3` | 0.73s | -20.4 LUFS | 878603「Correct Answer Ding」by Qvantor——全件 | 答题点选正确（0.9） |
| `sfx-wrong.mp3` | 0.16s | 峰值 -2.4 dBFS（短于 LUFS 门限） | 336495「LowHit_01.wav」by Faulkin——全件，压低处理求轻柔 | 答题点选错误（0.85） |
| `sfx-breath.mp3` | 0.45s | -23.8 LUFS | 188381「3 Popping Pops」by wubitog——取第一个气泡音段 | mind 呼吸点按（0.6 起、随次数递升至 1.0） |
| `sfx-lift.mp3` | 0.90s | -23.0 LUFS | 391448「Shirt Whoosh 1.wav」by saturdaysoundguy——取最强呼啸段 0.90s | final「拾起甘迪瓦」（0.9） |

既有接线不变：吹螺（conch）／放下弓（bowdown）／我想看（vishva）／得装备集印（chime via showDrop）／地图移步（chariot via moveFig）／站位点按（moveFig）。
