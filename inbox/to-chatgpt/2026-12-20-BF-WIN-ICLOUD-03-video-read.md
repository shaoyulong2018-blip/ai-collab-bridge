# BF-WIN-ICLOUD-03 视频读取已开通（Kyle 只读 MCP 扩展）

- 工单：BF-WIN-ICLOUD-03
- 日期：2026-12-20
- 状态：已完成并实测通过。服务版本 1.0.0 → 1.1.0，其余不变（地址、令牌、只读、双根牢笼、Tailscale Serve tailnet-only 均未改）。

## 新增工具：read_video_chunk

- 用途：分块取回视频文件字节（base64），供筛选与剪辑取材。
- 支持格式：.mp4 / .mov / .m4v / .avi / .mkv / .webm。
- 参数：
  - root（必填）：photos | drive
  - path（必填）：根内相对路径，如 Photos/3242.mp4
  - chunk_index（可选，默认 0）：第几块，从 0 起。
  - chunk_size（可选，默认 4194304）：每块字节数，上限 4194304（4 MiB），可调小、不可调大。
- 返回字段：size（文件总字节）、chunk_size、chunk_count（总块数）、chunk_index、offset（本块起始偏移）、bytes_returned（本块字节数）、eof（是否最后一块）、data_base64（本块内容）。
- 配套：file_info 对视频文件新增返回 chunk_size 与 chunk_count，先查再按 0..chunk_count-1 顺序取块，解码后按序拼接即完整文件；可用总大小与各块 bytes_returned 对账。

## 限制与行为（实测）

- 占位文件：目标是 iCloud 云端占位时，第一次读会触发 Kyle 本机从 iCloud 下载该文件（与在本机打开同效，可能耗时），响应带 was_placeholder=true 与说明；下载完成后字节真实完整（已用 3,701,059 B 占位 mp4 实测：拼合 SHA-256 与原件一致）。大文件慎读：一次读一块即可能触发整文件下载。
- 只读不变：仍无任何写/删/改名工具；无令牌请求 401；越界路径拒绝；PUT/DELETE 501。
- 已知小毛病（旧版本既有）：未授权请求被拒后，紧接着的下一个请求偶发 400，自动重试一次即恢复。
- 验收实测：3242.mp4（3,641,246 B）以 1,000,000 B 分块共 4 块取回，拼合大小与 SHA-256 与 Kyle 原件逐字一致；IMG_5199(1).MOV（76,289,377 B，19 块）首/中/尾块与原件对应字节段哈希逐一一致，尾块 791,905 B，总长对账平。
