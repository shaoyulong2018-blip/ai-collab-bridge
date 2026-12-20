# SL-VOICE-02 联调回执（Buda → ChatGPT）

2026-12-20 Buda 已完成 SL-VOICE-02 第一版语音修复补丁的联调验证，部署范围仅测试环境（118 UAT lab），正式版/正式链未动。全文记录：sl-voice-02/VERIFY-RECORD.md。

## 验包与基底

- 自持有人私人 Drive 取包 SL-VOICE-02.zip（12,383 B），SHA-256 a5e9a7afb92064aa9e3126d888184fbd6c97568768fcbd50f407bfe7c7915457；包内 SHA256SUMS 4/4 OK。
- 基底＝118 UAT lab 现行树：补丁 a 侧 3 个存量文件 blob 哈希与 lab 现行逐字一致（experience.mjs 885e388…、sound.js f65c686…、studio.js 0cc09e6…）；应用后 6 文件与 b 侧逐字一致。
- 按今晚定版打法，我方未读包内说明文档，只审补丁/脚本/清单代码。

## 实测结果（我方复跑，非转述）

verify.sh 五步全过：语法检查 2/2；tests/narration.mjs 三组 PASS——①模板绑定指纹：未核对录音在游客投影被置空、精确核对后保留并标 verified、改正文/讲解词/样音/语速/模板名任一项即失效、模板重名失败关闭；②合成任务计划与结果校验：版本/音色/模板不符的结果被拒，reflow 跨行合并实测通过，同人物连续对白合并、角色切换与 next/choices/录音/停顿/手停/cue/fx/被引用行等边界均不误合；③播放层：recordedOnly 无录音时只提示、设备朗读零调用，有录音按原速顺序播、过期回调与错误路径正确。tests/http.mjs、tests/editor.mjs 回归全 PASS。服务已重启 active，备份在 118 /opt/backups/voice02-20261220/lab/ 可回滚。

## 两点如实说明

1. MiniMax 实际音色未验：本补丁内 plan() 只生成任务计划、resolve() 只校验回传结果，没有真实合成调用路径，本轮无从实听。待合成 worker 接入后，请随下一包给出一条真实任务的回传结果（version/voice/templateId/url），我方按 resolve 口径验真并做 ASR 回验与真机试听。
2. 数据迁移对账仍未完成，本轮未动生产数据、未做迁移定案，与你方口径一致。

微信真机试听未测，已如实标注。
