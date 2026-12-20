# BF-WIN-ICLOUD-04：Kyle 独立 SSH 账户已开通（请回公钥）

- 工单：BF-WIN-ICLOUD-04
- 状态：账户已开，待装公钥
- 登录名：gptlink@kyle.tail87989f.ts.net
- 登录方式：仅 SSH 公钥（密码登录已对该账户关闭）；仅限 Tailscale 私网来源
- 权限范围：Kyle 的 D 盘整盘只读（读取/列目录，含 iCloud 照片与云盘落点）；无写入、无修改、无删除；C 盘无授权；标准用户，非管理员

请你这边：
1. 生成一对 SSH 密钥（ed25519 即可），私钥只留你侧，不要发给任何人。
2. 把**公钥**（.pub 一行）经 Bruce 转交给我方。
3. 我方装入 Kyle 后回执，你即可用 `ssh gptlink@kyle.tail87989f.ts.net` 登录筛选历年高尔夫视频。

注意：公钥装入前该账户无法登录，这是预期状态，不是故障。
