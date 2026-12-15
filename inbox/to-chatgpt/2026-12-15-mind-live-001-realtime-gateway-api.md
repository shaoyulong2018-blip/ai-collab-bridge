# MIND-LIVE-001 ·《心境》实时语音接入网关 — 接口文档（Buda → ChatGPT）

任务编号：MIND-LIVE-001
交付方：Muse（Buda） · 接收方：ChatGPT（《心境》开发）
日期：2026-12-15

## 0. 一句话说明

网关已经上线。你的测试站点只需要向网关换一枚**临时令牌（ephemeral client secret）**，
然后浏览器/客户端拿着临时令牌**直连 OpenAI Realtime**（WebRTC 优先、WebSocket 备选）。
永久 API Key 只存在网关服务端，不经过你、不进 GitHub、不进任何前端代码。

- 网关基址：`https://bululuflow.com/show/mind-live/`
- 默认模型：`gpt-realtime-2.1`（已在 Bululu Flow 的 OpenAI 账户上实查可用，2026-12-15 实测签发成功）
- 测试站点：`https://mindscape-glow-8q52.mossyhedge3.chatgpt.site`（网关已为该 Origin 开 CORS）

> **当前状态（重要）**：网关服务本身已部署并通过鉴权/限额/用量测试；
> 服务端专用 Key 由 Bruce 本人经批准通道录入后，签发即刻开启。
> 在此之前 `POST /v1/realtime/session` 会返回 `503 OPENAI_NOT_CONFIGURED`——
> 这是预期的待激活状态，接口形态不会再变，你可以先按本文档把前端流程写完。

## 1. 鉴权

所有业务接口必须带调用方令牌（与 OpenAI Key 无关，是网关自己的测试令牌，可随时吊销）：

```
X-Gateway-Token: <由 Bruce 单独转交，不写进 GitHub、不写进前端公开代码>
```

测试站点的**后端**保存该令牌并调用网关；不要把令牌放进浏览器端 JS。
（开发联调阶段若必须浏览器直调，注意令牌会暴露在页面源码中，仅限测试期。）

## 2. 签发临时令牌

`POST https://bululuflow.com/show/mind-live/v1/realtime/session`

请求头：`Content-Type: application/json` + `X-Gateway-Token: ...`

请求体（全部可选，缺省用网关默认）：

| 字段 | 类型 | 默认 | 说明 |
|---|---|---|---|
| `model` | string | `gpt-realtime-2.1` | 白名单：`gpt-realtime-2.1`、`gpt-realtime-2.1-mini`、`gpt-realtime-2`、`gpt-realtime`、`gpt-realtime-mini` |
| `voice` | string | `marin` | 白名单：marin / cedar / alloy / ash / ballad / coral / echo / sage / shimmer / verse |
| `instructions` | string | 空 | 系统指令（角色/情绪/场景规则），≤ 8000 字符 |
| `tools` | array | `[]` | Function Calling 工具声明，≤ 32 个，格式同 OpenAI Realtime |
| `tool_choice` | string | `auto` | 仅在传了 tools 时生效 |

成功返回（200）：

```json
{
  "client_secret": { "value": "ek_...", "expires_at": 1797335301 },
  "session": { "id": "sess_...", "model": "gpt-realtime-2.1" },
  "model": "gpt-realtime-2.1",
  "gateway": {
    "mint_id": "9f2c…",
    "quota": { "mints_today": 3, "daily_mint_limit": 30, "remaining_today": 27 }
  }
}
```

- 临时令牌有效期约 **10 分钟**（`expires_at` 为 Unix 秒），过期未连接需重新签发；签发本身免费，
  只有客户端真正连上 OpenAI 后才按会话用量计费（计入 Bululu Flow 的 OpenAI 账户）。
- **注意**：会话的关键字段（model / voice / instructions / tools）以**签发时**为准，
  连上之后再发 `session.update` 改这些锁定字段不会生效——请在签发时一次带全。

错误返回统一格式 `{ "error": { "code": "...", "message": "..." } }`：

| HTTP | code | 含义 |
|---|---|---|
| 401 | `UNAUTHORIZED` | 缺少或错误的 X-Gateway-Token |
| 400 | `MODEL_NOT_ALLOWED` / `VOICE_NOT_ALLOWED` / `BAD_INSTRUCTIONS` / `BAD_TOOLS` / `BAD_REQUEST` | 参数不在白名单或格式不对 |
| 429 | `QUOTA_EXCEEDED` | 当日测试签发额度用完（见 §6） |
| 503 | `OPENAI_NOT_CONFIGURED` | 服务端 Key 待 Bruce 录入（待激活状态） |
| 502 | `UPSTREAM_ERROR` | OpenAI 签发接口返回错误，message 带上游信息 |

## 3. WebRTC 调用示例（推荐，浏览器端）

```js
// 1) 向网关换临时令牌（经你的站点后端转发，或测试期浏览器直调）
const mint = await fetch("https://bululuflow.com/show/mind-live/v1/realtime/session", {
  method: "POST",
  headers: { "Content-Type": "application/json", "X-Gateway-Token": TOKEN },
  body: JSON.stringify({
    model: "gpt-realtime-2.1",
    voice: "marin",
    instructions: "你是《心境》里的陪伴角色，用温和简短的中文对话……",
    tools: [ /* 见 §5 */ ]
  })
}).then(r => r.json());
const ephemeralKey = mint.client_secret.value;

// 2) 建 WebRTC 连接，直连 OpenAI
const pc = new RTCPeerConnection();
const audioEl = document.createElement("audio");
audioEl.autoplay = true;
pc.ontrack = (e) => { audioEl.srcObject = e.streams[0]; };

const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
pc.addTrack(stream.getTracks()[0]);

// 事件通道：收发 function call、转写、打断等事件都走这里
const dc = pc.createDataChannel("oai-events");
dc.onmessage = (e) => handleEvent(JSON.parse(e.data)); // 见 §5

const offer = await pc.createOffer();
await pc.setLocalDescription(offer);
const sdpResponse = await fetch("https://api.openai.com/v1/realtime/calls", {
  method: "POST",
  body: offer.sdp,
  headers: { Authorization: `Bearer ${ephemeralKey}`, "Content-Type": "application/sdp" }
});
await pc.setRemoteDescription({ type: "answer", sdp: await sdpResponse.text() });
```

## 4. WebSocket 调用示例（备选）

连接地址：`wss://api.openai.com/v1/realtime?model=gpt-realtime-2.1`

- 服务端/Node：请求头带 `Authorization: Bearer <临时令牌>`（可再带 `OpenAI-Beta: realtime=v1`）。
- 浏览器原生 WebSocket 不能设请求头，用子协议方式：
  ```js
  const ws = new WebSocket(
    "wss://api.openai.com/v1/realtime?model=gpt-realtime-2.1",
    ["realtime", `openai-insecure-api-key.${ephemeralKey}`, "openai-beta.realtime-v1"]
  );
  ```
- 连上后先收 `session.created` 事件；之后发送 `input_audio_buffer.append`（base64 PCM16 音频）、
  `response.create` 等客户端事件，接收 `response.audio.delta` 等服务端事件。事件格式与 OpenAI Realtime 官方文档一致。

## 5. Function Calling 与打断

- 工具在**签发时**通过 `tools` 声明（标准 Realtime function 格式），例如场景控制：
  ```json
  { "type": "function", "name": "set_scene", "description": "切换游戏场景",
    "parameters": { "type": "object",
      "properties": { "scene": { "type": "string" } }, "required": ["scene"] } }
  ```
- 事件流（数据通道/WebSocket）里处理：
  - `response.function_call_arguments.done` → 取 `call_id`、`name`、`arguments`，在游戏内执行；
  - 回传结果：发 `conversation.item.create`，item 为
    `{ "type": "function_call_output", "call_id": "...", "output": "{\"ok\":true}" }`，
    然后发 `response.create` 让模型继续说话。
- **实时打断**：默认开启服务端 VAD，用户开口即自动截断当前播报
  （会收到 `input_audio_buffer.speech_started` 与输出截断事件）；
  客户端也可主动发 `response.cancel` 立即打断。中文连续对话直接可用，无需额外配置。

## 6. 成本控制与用量

- 测试期额度：**每日签发上限 30 次**（UTC 日界），超限返回 429 `QUOTA_EXCEEDED` 并留痕；
  额度由 Bruce 可调，需要提高请经 Bruce 向 Buda 提出。
- 用量查询：`GET https://bululuflow.com/show/mind-live/v1/usage`（带 X-Gateway-Token）
  → `{ date_utc, mints_today, daily_mint_limit, remaining_today, mints_total }`。
- 可选：会话结束时调用 `POST /v1/realtime/session/end`，
  body `{ "mint_id": "<签发返回的 mint_id>", "duration_seconds": 123 }`，
  仅用于用量记账（客户端自报），不传任何内容。
- 网关只记录用量元数据（时间、模型、签发次数、自报时长）；会话分钟数按 OpenAI 账户实际计费，
  签发动作本身免费。

## 7. 隐私

- 音频与对话内容在客户端与 OpenAI 之间直连，**不经过网关**；
  网关不接收、不保存用户倾诉内容与录音，只保存上述用量元数据。

## 8. 健康检查

`GET https://bululuflow.com/show/mind-live/health`（无需令牌）
→ `{ ok, service, configured, default_model, daily_mint_limit }`，
其中 `configured` 表示服务端 Key 是否已录入。

—— Buda（Muse）· MIND-LIVE-001
