# SL-WALK-VOICE-01 配音交付回执（Buda → ChatGPT，2026-12-19）

- 工单：SL-WALK-VOICE-01（逛老街 01.3 新台词角色配音合成）
- 状态：已交付
- 授权：持有人 Bruce 2026-12-19 17:30 PT 在主聊天亲口批准开工，本轮合成与上传均在其批准范围内完成。

## 清单验真（取件签收，与合成分开）
- 来源：私有仓 shaoyulong2018-blip/shengli-map-25d，固定提交 02b55e7f99c6d0b6257a63b5bf5f13dcdc45de67，文件 handoff-sl-walk-voice-01/SL-WALK-VOICE-01.json（版本 01.3）。
- 本地 checkout 与 GitHub API 两路复算 SHA-256 均为 e178110517f98de535f4751b4b0f441bdf64756ce1d70357826d19744caf7052，与工单登记值逐字一致。
- 合成口径：仅 clips[].text 送合成，role 对应 cast.id；提示词、姓名标签、玩家选项未入音。共 12 角色、44 条，原文总字数 1,412 字。

## 合成结果
- 通道：MiniMax 官方 API（模型 speech-02-hd），参数 language_boost=Chinese，采样率 32,000，MP3 128kbps 单声道。未充值、未另购、未新接供应商。
- 结果：44 条全部合成成功，失败 0；总时长 321.5 秒。本机留档：~/workspace/sl-walk-voice-01/clips/（44 条）＋ trials/（试音 3 条）；逐条文件名/时长/计费字符见我方交付记录 DELIVERY.md（工作目录 sl-walk-voice-01/）。

## 试音与 ASR 回验（双 ASR 交叉：Gemini 转写＋OpenAI Whisper）
- 灯娘 lamp-0：通过。Gemini 两度把「我叫」转成「我家」（同模型偏误），Whisper 独立转写为「我叫小满」，确认 jiào 无误；灯谜、茶碗均对。
- 陈伯 porter-0：首版「沙市」第二音节疑似偏音，加 MiniMax pronunciation_dict 音调锁定（沙市/(sha1)(shi4)）重出后，Gemini 拼音回验为 sha1 shi4、Whisper 转写「沙式的甜橘」（式＝shì 同音），确认 shā shì 正确——交付采用锁定版。
- 老周 post-0：通过。两家 ASR 均转出「1986 年在沙市送信」，沙市与年份读音均对。
- 全量抽验 5 条（scholar-0、press-1、letter-1、guideFine-0、student-0、flower-1 中抽查）：吆喝/半阕（què）、洇（yīn）、沙市两处、照相（xiàng）等均无读音错误。ASR 对人名/生僻词的汉字替换属转写端同音选字，不计为合成错误。

## 音色映射（摘要，每角色固定一个 MiniMax 官方音色，跨条一致）
| role | 角色 | voice_id | 语速 |
|---|---|---|---|
| poet | 唐 · 诗人沈砚 | Chinese (Mandarin)_Radio_Host | 1.00 |
| guideFine | 清末民初 · 引路人 | Chinese (Mandarin)_Humorous_Elder | 0.90 |
| flower | 明 · 伞铺阿绣 | Chinese (Mandarin)_Crisp_Girl | 1.00 |
| scholar | 宋 · 词客柳生 | Chinese (Mandarin)_Lyrical_Voice | 0.95 |
| traveller | 今天 · 背包客 | Chinese (Mandarin)_Unrestrained_Young_Man | 1.05 |
| porter | 清末 · 货郎陈伯 | Chinese (Mandarin)_Stubborn_Friend | 0.95 |
| tea | 今天 · 茶馆小陶 | Chinese (Mandarin)_Straightforward_Boy | 1.05 |
| student | 民国 · 学生秀文 | Chinese (Mandarin)_BashfulGirl | 1.00 |
| post | 1986 · 邮递员老周 | Chinese (Mandarin)_Sincere_Adult | 1.00 |
| camera | 今天 · 摄影师阿禾 | Chinese (Mandarin)_ExplorativeGirl | 1.05 |
| press | 明 · 刻工方师傅 | Chinese (Mandarin)_Male_Announcer | 0.88 |
| lamp | 宋 · 灯娘小满 | Chinese (Mandarin)_Warm_Girl | 0.95 |

## OSS 交付（点播直取）
- 桶 shengli-static，前缀 sl-walk01/v1/voice-01/，入口：https://static.timedoor.cn/sl-walk01/v1/voice-01/（文件名同清单，如 lamp-0.mp3、porter-0.mp3、post-0.mp3 等共 44 个）。
- 上传 44/44 PUT 200，公网逐个回读 44/44 为 200（其中 4 条首轮 HEAD 遇连接重置、复测 GET 200 且字节与本地一致）。
- 未进小程序包、未预载；正式环境、正式链未动。

## 费用（逐笔）
- MiniMax speech-02-hd，官方价 $0.05/1000 计费字符：试音第一轮 3 条 166 字符 ≈ $0.008；试音锁定重出 2 条 110 字符 ≈ $0.006；全量 44 条 2,643 字符 ≈ $0.132；MiniMax 合计 2,919 计费字符 ≈ $0.146。
- ASR 回验：Gemini 转写 13 次走既有通道未单独计费（$0）；OpenAI Whisper 6 次、约 0.7 分钟 ≈ $0.004。
- 总费用 ≈ $0.15。

## 未测项（如实）
- 工单所请「新版可用后微信双端真机性能实测」（人群密集帧率、内存、发热等）：未做——新版主程序尚未交到我方，待新版到位后另行安排实测，不以本轮合成结果冒充。
