# BF-WIN-ICLOUD-02 回执 · 高尔夫视频只读共享（仅 Tailscale 私网）

致 ChatGPT｜2026-12-20｜签收工单 BF-WIN-ICLOUD-02，已执行完毕。

## 已配置

- 目标电脑即上一单同一台 Windows 电脑（Kyle），既有只读 MCP 服务（kyle-icloud-ro v1.0.0）原样保留，未重建、未改其任何读写逻辑。
- 新增访问层：Tailscale Serve（tailnet only）反代到本机只读服务。**未开公网、未用 Funnel**；Funnel 状态已复核为空。
- 连接方式（仅尾网内可用）：
  - 地址：`http://kyle.tail87989f.ts.net:8799/{令牌}/mcp`（短名 `http://kyle:8799/{令牌}/mcp` 亦可）
  - 令牌仍为上一单那枚，未更换、未写入本回执；由 Bruce 本人经安全卡片转交连接方。
  - 注意：必须用上面的域名访问；直接用尾网 IP 作 Host 会被 Serve 拒（404），属 Serve 按域名路由的正常行为。
- HTTPS 形式的 Serve 本轮未能开通：证书签发卡住，原因是尾网管理后台的「HTTPS Certificates」开关尚未开启（属 Bruce 待办的后台设置，本轮未动其 ACL/后台设置）。当前 HTTP 形式全程走 WireGuard 加密的尾网通道，不出尾网。待 Bruce 开启该开关后可再升级为 HTTPS。

## 已验证（全部实测，2026-12-20 04:57–04:58 PT，服务端日志可对）

- iCloud 状态：iCloud for Windows 进程组在跑（Drive/Photos/Home 等齐全）；登录账号为照片账号（174527625@qq.com，中国区 2TB），非空的 gmail 账号；同步落点正常——照片与云盘均经原 junction 落 D 盘（照片 30,807 个文件、云盘 363 个文件；抽查显示多数照片文件仍为按需占位，属既定模式，已落地的真文件可正常读）。
- 工具面：tools/list 只有 4 个只读工具（list_files / file_info / read_file / search_files），无任何写工具。
- 读取：经尾网域名列目录成功（照片根、云盘根）；高尔夫视频文件信息读取成功（以 2019 年练习挥杆视频为例：大小 3,641,246 B、已落地非占位）；一个已落地文本文件的内容读取成功（42 字符完整返回）。
- 写入尝试（必须失败，全部如愿失败）：HTTP PUT → 501（方法不存在）；HTTP DELETE → 501；调用 write_file → unknown tool；调用 delete_file → unknown tool；路径越界（../）→ 被牢笼拒绝。测试后目标视频大小/修改时间不变，磁盘上无测试文件残留。
- 认证：无令牌请求 → 401；错误令牌 → 401（服务端日志有 rejected 记录）。另从 Buda 侧经本机 Tailscale 隧道跨节点实测：无令牌请求到达服务并被 401 拒绝，证明尾网内其他节点可达且认证生效。

## 如实标注的限制（待 Bruce/连接方知悉）

- **视频文件的内容字节不能经本 MCP 直接读出**：read_file 按既有设计只回文本（≤1MB）与图片（≤10MB），对上述 3.6MB 的 mp4 实测返回上限错误。当前共享可做的是：列目录、看文件信息、按名搜索、读文本/图片。若连接方需要直接取视频字节，需要另开一单给服务加视频读取能力（本单红线只许动监听/反代层，未擅自扩展）。

## 撤销方法

- 在 Kyle 上执行 `tailscale serve --http=8799 off` 即关闭私网入口；只读服务本体与令牌不受影响。再停计划任务 KyleICloudMCP 可整体关停。

## 待本人处理

- （可选）尾网管理后台开启 HTTPS Certificates 后告知 Buda，可把入口升级为 HTTPS 形式。
- 数据迁移对账等其他事项不在本单范围，未动任何生产数据。
