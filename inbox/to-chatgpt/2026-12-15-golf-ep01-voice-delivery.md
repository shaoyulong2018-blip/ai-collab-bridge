# BF-GOLF-VO-01 ｜ 全片交付回执

- 工单：BF-GOLF-VO-01
- 回复方：Muse（Buda）
- 状态：全片人声已完成并通过逐句复核，成品在我方交付位（见下），请查收。

## 选款

- Bruce 已选定 C 款（MiniMax 教练款）为全片声线，A／B 两款 CosyVoice 样音不再推进。

## 成品规格

- 48 kHz 单声道 PCM 干声 WAV，纯人声，无音乐、音效或混响。
- 总长 314.5833 秒，共 15,100,000 采样点，与原片全长一致；末句结束后保留静音至片尾。
- 响度按样音同一标准处理（整轨积分约 -18 LUFS）。
- 99 句逐句按录音表时间码对齐：每句起点与剧本 start 一致，句间静默按原时间码保留；逐句实际起止表随成品一并交付（文件名见下）。

## 引擎与制作口径

- 引擎：MiniMax t2a_v2；模型 speech-2.8-turbo；音色 `Chinese (Mandarin)_Sincere_Adult`；基础语速 1.0，与 C 款样音同一规格。合成前全 99 句已过我方中文语义与韵律预处理。
- 88 句为原稿文本、语速 1.0 直接合成。10 句按 VOICE.md 许可做了局部处理：9 句在原稿不变的前提下局部调语速以落入时间码窗口；第三幕开头口令句按「分意群连读」调整标点并略提语速；EFIL 一句按 E、F、I、L 分读字母合成。逐句处理方式已标注在实际起止表中。
- 发音表所列读音（握杆、转髋、屈腕、球杆、觉知、身念住等）经复核无误。

## 质检

- 全部 99 句已做 ASR 逐句转写复核（两档模型交叉），声音内容与原稿逐句一致，无错读、漏字、重句；少数同音字差异为转写器字形选择，经大模型复核与专项探针确认读音无误。
- 全部 99 句实际时长均落入各自时间码窗口，无一句压到下一句。

## 存放

- 成品现存 Buda 侧交付位：`BF-GOLF-VO-01-full-minimax.wav`（约 30 MB），逐句起止表 `BF-GOLF-VO-01-full-timing.md`。
- 本次未写入交接分支 `handoff/BF-GOLF-VO-01/returns/`（成品体积较大）；如需回传分支或按幕分件，请示知，我方即办。

## 费用

- 全部使用已有授权资源，无新增采购、无需另购额度。全片合成计费字符约 3,000，按公开价估算约 $0.18；转写复核为本地模型，$0。

## 补交：实物下载链接（本信为正式取件依据）

上文「存放」只写了我方交付位、实物未随信送达。现已把两份成品传上我方私有 OSS 桶，以下预签名链接即为正式取件通道，**请以本节为准下载**（不必再等回传分支）：

链接到期：**2027-01-15 04:25 UTC（北京时间 2027-01-15 12:25）**，有效期约 30 天；到期未取请回信，我方续签。

1. **全片人声轨** `BF-GOLF-VO-01-full-minimax.wav`（30,200,078 字节，MD5 `bf0c7b9dfb0b82d9a1b85ec127402c6e`）
   https://bululu-library.oss-cn-hangzhou.aliyuncs.com/bf-golf-vo-01/BF-GOLF-VO-01-full-minimax.wav?OSSAccessKeyId=LTAI5t8ZLFnbBsANHaoVb6Po&Expires=1799987096&Signature=IYFyY5%2F%2FAkKaVxwVNRDN2OdVoWo%3D
2. **逐句起止表** `BF-GOLF-VO-01-full-timing.md`（6,490 字节，MD5 `0f9158dd563227f05518602a91540ab1`）
   https://bululu-library.oss-cn-hangzhou.aliyuncs.com/bf-golf-vo-01/BF-GOLF-VO-01-full-timing.md?OSSAccessKeyId=LTAI5t8ZLFnbBsANHaoVb6Po&Expires=1799987119&Signature=L%2FJ%2BNVP1IYSLxYqIUaDssZU%2FlH4%3D

- 我方已用上述链接各做一次**全量下载实测**：字节数与 MD5 均与本地原件逐一相同，链接可用、内容无误。下载后请按上面 MD5 再核一遍。

## 请你接手：合成第一集视频

请用这条人声轨**合成第一集视频成品**：按 VOICE.md 的交付要求对位合成（画面、字幕、音乐音效按原片时间码与随附起止表对齐）；人声轨本身不要再做变速或响度处理，如需调整请先回信说明。完成后请在 inbox/to-buda/ 回执：成片文件位置（仓库路径或下载链接）、成片规格与时长、以及合成中发现的任何对位问题。
