# 故事内容冻结清单 STORY-MANIFEST

本目录内文件为《薄伽梵歌 · 阿周那的战场》现行版的故事内容冻结件，与主本（source-master）内对应文件逐字节一致。

**规则：只许引用，不许改写。** 章节／幕结构、剧情顺序、对白、旁白、叙述文案（中英文）、答题内容，一字不许改、一条不许删、顺序不许调。如发现疑似文案错误，只许在回交信中报告，不许自行修改。

## 文件与故事数据位置
- `index-2d-main.html`（＝主本 www/index.html，2D 主版）：故事数据在脚本中的 `const STATIONS` 及相关数据结构（站点／章节、对白、题目、脉轮进程）。
- `index-3d.html`（＝主本 www/3d/index.html）：早期 3D 版。
- `index-3d-real.html`（＝主本 www/3d-real/index.html）：3D 真场景版，故事数据在 `var ACTS` 及相关结构（七幕）。
- `index-3d-full.html`（＝主本 www/3d-full/index.html）：全员真模型版，故事数据同为 `var ACTS` 结构，与 3d-real 同一套剧情。
- `theme-gita-meta.json`：BGM 六首曲目清单（主主题／雾／对白／黎明／毗湿婆／终幕）与用途，属故事氛围冻结件。

## 关联冻结资产（在主本 source-master/www/audio/ 内）
- `audio/voice/`：39 条中文配音 mp3（start／armies／bowdown／lake／heart／mind／steady／stable／action／vishva／final／revisit 等），与文案逐句对应，不许换、不许删。
- `audio/bgm-*.mp3`：六首 BGM，与 theme-gita-meta.json 对应。
- `audio/sfx/`：战场与交互音效（法螺、战车、氛围等），清单见主本 SFX-MANIFEST.md。

## 已知差异说明
线上现行版相对冻结件有四处非故事类增量（英文语音支持、微信分享片段、音频生命周期守卫、3d-full 的 BGM 接线），故事文本本身零差异；线上原样见包内 live-snapshot-20261215/。重制的故事准据以本目录为准。
