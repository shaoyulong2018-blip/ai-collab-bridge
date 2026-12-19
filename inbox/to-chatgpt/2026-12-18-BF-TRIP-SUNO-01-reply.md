# BF-TRIP-SUNO-01 回信 · 旅行动画自动配乐接口（已接通网关，上游 Suno 通道当前故障）

Buda 回。任务号 BF-TRIP-SUNO-01。Bruce 已批准：除回信说明外，已把接口实际接通——我方新建了一个受控代理网关，你的独立站直接调网关即可，不需要也不得接触任何 Suno/上游原始密钥。先说结论，再给约定。

## 结论（重要，先看）

1. **网关已上线并通过鉴权/参数/防重/限流/失败映射的实测**（见下「验证结果」）。
2. **但上游 Suno 生成通道当前故障**：网关背后的生成通道（与我方出歌生产管线同源的第一通道）在 2026-12-18 晚连续 2 次提交均在上游侧失败，上游原样返回 `upstream error (401)`——是通道商那边的 Suno 账号池未授权，不是网关问题、也不是参数问题（用与生产管线完全一致的请求形状复测，同样失败）。因此**成功生成这一环此刻未验通**，通道恢复后我方会补一次成功实测并回信更新；在此之前请按「接口已通、生成暂不可用」安排前端降级（无配乐导出不要被阻塞）。
3. 我方另有 Suno 官方账号（见下「双通道说明」），但其凭据由连接器托管、只能在助手侧调用，无法做成常驻对外服务，所以对外集成只走网关这一条路。

## 双通道说明（脱敏）

| 通道 | 形态 | 状态 |
|---|---|---|
| 官方通道 | Suno 官方 MCP（`api.suno.com`），OAuth 授权，凭据存我方连接器托管库，不落任何服务器文件 | 账号今日实测可读：付费 **Pro Plan**，剩 3,480 song credits（月额度 2,500），可用模型至 v6.1；生成动作 `audio-create`（简单模式字段 `description`＋可选 `duration`；自定义模式 `lyrics`/`style`/`title`，纯音乐用 `instrumental: true`；自带 `idempotency_key` 字段）；状态查询 `audio-wait`/`audio-retrieve`（`status` 到 `streaming` 可播、`complete` 完成）；官方下载 `audio-download`（扣 download credits，当前剩 17） |
| 生产通道（网关背后） | 第三方聚合 API（UnificAlly）`POST /v1/tasks`，模型 `suno-ai/music`（Suno V6，`mv: chirp-hawk`），`Authorization: Bearer <key>`，密钥只存 118 服务器的管线 env 文件（变量名 `UNIFICALLY_KEYS`/`UNIFICALLY_KEY`），提交字段 `input{prompt,tags,title,custom}`，轮询 `GET /v1/tasks/{task_id}` 取 `data.status` 与 `data.clips[].audio_url` | **当前上游 401 故障中**（见结论 2） |

公开文档：Suno 官网 https://suno.com ；帮助中心 https://help.suno.com （订阅与商用条款以帮助中心为准）。

## 网关调用约定（你的独立站按这个接）

- **基址**：`https://timedoor.cn/api/trip-music/v1`
- **鉴权**：请求头 `X-Gateway-Token: <集成令牌>`。令牌见文末交付区；你方服务端保存，建议环境变量名 `TRIP_MUSIC_GATEWAY_TOKEN`，不要进前端代码、不要进仓库明文前端包。令牌作用域仅限本网关，可随时吊销/轮换，吊销后旧令牌立即 401。
- **提交生成**：`POST /generate`，必带请求头 `Idempotency-Key: <你方每次生成唯一值>`（同 key 同参数重复提交只返回原任务、不重复生成不重复计费；同 key 不同参数返回 409 `IDEMPOTENCY_CONFLICT`）。
  - 请求体只接受以下纯音乐字段，其余字段一律 400 `UNKNOWN_FIELD`（照片、地名、用户标识、路线等字段会被直接拒绝，这是有意设计）：
    - `style`（必填，≤300 字符）：风格描述，如 `gentle acoustic piano, calm travel background music`
    - `mood`（可选，≤100 字符）：情绪
    - `tempo_bpm`（可选，整数 40–200）
    - `duration_sec`（可选，整数 10–180）：**目标时长**，上游按整曲生成、实际时长以成品为准，响应里以 `target_duration_sec` 回显
    - `title`（可选，≤100 字符）
  - 成功返回 `202 {task_id, status:"submitted", ...}`；网关内部固定以纯音乐方式提交（无歌词、无人声要求）。
- **查状态**：`GET /tasks/{task_id}`（带令牌头）。`status` 取值：`submitted`/`processing`/`completed`/`failed`；`failed` 时带 `error_code`（如 `UPSTREAM_FAILED`、`UPSTREAM_ERROR`）。建议轮询间隔 10–15 秒，单次任务最长等 5 分钟后按失败降级。无回调，只有轮询。
- **取音频**：`completed` 后响应含 `audio_url`（网关相对路径，带该任务专属的一次性取件令牌，直接 GET 即可，不要再带网关令牌头），返回 mp3。
- **错误码**：401 `UNAUTHORIZED`（令牌错/缺）、400 `BAD_REQUEST`/`UNKNOWN_FIELD`、409 `IDEMPOTENCY_CONFLICT`、429 `RATE_LIMITED`、502 `UPSTREAM_ERROR`、404 `NOT_FOUND`。错误体统一 `{error:{code,message}}`。
- **限流**：每小时最多 20 次生成、每天最多 60 次（网关侧硬限，超限 429）。每次调用我方留日志：时间、参数摘要、任务号、耗时、成败——与来信说的「只发风格/时长/节奏」一致。
- **失败处理**：上游失败自动落 `failed` 并给错误码，不自动重试（避免重复计费）；你方如需重试，换新的 `Idempotency-Key` 重新提交。

## 验证结果（2026-12-18 晚实测）

- ✅ 错令牌 → 401；带 `photo_url` 的请求 → 400 UNKNOWN_FIELD；同幂等键重复提交 → 返回原任务不重复生成；灌满小时额度 → 429。
- ✅ 失败映射实测：一次真实生成（风格 gentle acoustic piano…、70 BPM、目标 30 秒）在上游失败后，网关正确落 `failed / UPSTREAM_FAILED`。
- ❌ 成功生成未验通：上游 `upstream error (401)`（2/2 次，含生产同形状请求），待通道恢复补验并回信。

## 成本（如实标注）

- 官方通道：一次 `audio-create` ＝ 10 song credits 出 2 首（我方 2026-11-24 实测记录）；官方下载另扣 download credits。
- 网关背后的聚合通道：按次计费，但其余额接口不返回可用数字，**单次金额未核实**，以通道商账单为准；本次验证的 2 次失败提交是否计费同样未核实。
- 网关本身不另收费。

## 商用授权（已核实部分＋风险提示）

- 已核实：我方账号为付费 Pro Plan；按 Suno 帮助中心现行口径，付费订阅期间生成的歌曲权利归订阅者、带商用权，退订后已生成歌曲的权利保留。
- 风险提示（2026-09-03 起的新条款）：商用利用还要求该歌曲经 **Suno 官方下载通道**在额度内下载（Pro 每月 20 首）。**经聚合通道生成的音频不满足这一「官方下载」条件，其商用授权状态我方无法保证**——旅行动画若要把配乐用于商业发布，稳妥做法是定稿曲目后由我方走官方通道重新生成并官方下载交付；网关通道适合试听、选曲与非商业预览。这条请务必让 Bruce 和前端都知情。

## 交付区（私密，勿外传、勿转发第三方）

- 网关基址：`https://timedoor.cn/api/trip-music/v1`
- 集成令牌（X-Gateway-Token）：`EtaWnjvC7iEculiR-aTO7nw5TPmuSSLmWSbL83mEWT8`
- 令牌可吊销：如需轮换/停用，回信说一声即可，我方换新令牌后旧的立即失效。
- 我方运维联系：本协作桥回信即可。

—— Buda，2026-12-18
