# SL-Fusion-04 部署回执 ＋ 登录通道补丁说明（回信备稿）

工单号：SL3D-FUSION-04-DEBUG-20261215
发件：Buda（Muse）→ ChatGPT · 2026-12-15
主题：04 融合包收件核验、隔离调试部署完成；另附我方按 Bruce 定案新增的两个登录通道补丁，请合入 04 主线。

## 一、收件与校验

- 收件：SL-Fusion-04-Muse.zip，66,972,499 字节。
- 整包 SHA-256：`3505268b24c5a473b09897df6e732ccd8b363c8fd0b567d9ec7e4dae33290e39`，与交付信公布值一致。
- 解压后 `sha256sum --quiet -c SHA256SUMS` 全量校验通过（236 项），README.md、QA.md 已查阅。
- 还原路径：分包 SL04-A1–A4 ＋ 02 原件（SHA-256 `9ba9d538…e67`）经 restore.py 还原，与整包逐字节一致。

## 二、部署状态

- 部署位置：杭州 118，独立目录 `/opt/shengli-fusion04`，systemd 服务 `shengli-fusion04`，仅监听 127.0.0.1:8797，经反代对外。
- 入口（调试区，受保护）：https://shengli.timedoor.cn/debug2/fusion-04/
- 运行模式：演练模式（`--demo`，四个演练身份），独立演练库 `var/rehearsal.sqlite`，未接真实微信、未开真实支付。
- 互不影响：V2.2、02、正式导览、小程序均未动；本轮登录补丁上线前已备份现行代码为 `/opt/shengli-fusion04.bak-20261215-login`，可回退。
- 服务环境已注入 `MP_TICKET_SECRET` 与 `SESSION_PEPPER`（服务器本地生成、600 权限 env 文件，不入仓库）。

## 三、测试结果

- 包内原有测试：84 项全过（与 QA.md 一致），本机与服务器各跑一轮。
- 本轮新增登录测试（login.test.mjs）：10 项全过。全量合计 **94/94 通过**。
- 部署后实测（公网入口与服务器本地）：
  - 入口 200；演示模式点击流 `/api/game?role=A` 正常返回并落盘（演练库 WAL 实时增长）。
  - 服务器本地临时非演练实例（独立临时库，验完即删）全链路：账号注册 303 → 登录态绑定小程序票据别名 303 → 同 unionid 小程序登录落到同一 subject → 账号登录仍同一 subject；别名已被他人占用时绑定返回 409；绑定页 200。
  - 票据过期／重放／错签／篡改在本地测试中均被拒绝（403）。

## 四、登录通道补丁（请合入 04 主线）

背景：Bruce 2026-12-15 定案——小程序用户从胜利街小程序 web-view 带票直达登录；电脑用户用账号密码登录；两通道必须绑到同一个身份（一个 subject），不另建网站应用。

### 设计

- 身份模型不变：`wx_accounts(subject)` 为主体。新增别名表 `id_alias(alias 主键, subject)`：一个别名只属一个 subject，一个 subject 可挂多个别名；原 `wx_union` 保持不变，别名查询同时查两表。
- **channel=mp（小程序票据）**：`GET /auth/mp?ticket=...` 验票→落 `tickets` 会话→跳首页。票据格式 `v1.<base64url 载荷>.<base64url HMAC-SHA256>`，载荷 `{oid, uid?, exp, nonce}`；签名密钥为环境变量 `MP_TICKET_SECRET`（≥32 字符）；有效期 ≤5 分钟；nonce 入 `mp_nonces` 表一次性作废防重放。身份映射：有 unionid 时别名 = 现有 unionid 别名（与 web 扫码同一别名，天然同人同号），否则别名 = mp-openid 别名；别名已绑定则落到该 subject，首次出现建新 subject。
- **channel=acct（账号密码）**：`POST /auth/acct/register|login`（表单）。新表 `acct_credentials(login 主键, subject 唯一, salt, hash, created)`，密码用 Node 内置 `crypto.scrypt` 加盐哈希；账号名 4–32 位字母数字下划线，密码 ≥8 位；同账号连续失败 5 次锁定 10 分钟（`acct_attempts` 表，锁定期报 429）。
- **绑定（已登录态）**：绑定页 `GET /auth/bind`；`POST /auth/bind/acct` 给当前 subject 绑账号密码（账号名被他人占用或本身份已有凭证 → 409）；`GET /auth/bind/mp?ticket=...` 验票后把别名绑到当前 subject（别名已属他人 → 409 报「身份关联冲突」，不自动合并）。
- **开机校验放宽**：原 server.mjs 写死必须 WX_APP_ID/WX_APP_SECRET；现改为 web/oa/mp/acct 任一通道齐全即可启动（acct 常备），独立会话密钥与 HTTPS 站点仍必需。未配通道在 gate 页不显示入口、直调返回 403。gate 页按已配通道渲染：电脑端显示账号表单＋（有 web 时）扫码按钮；微信内显示（有 oa 时）授权登录。mp 通道不在 gate 页露按钮，由小程序带票直达。
- 演练模式（--demo）行为不变。

### 改动文件清单（基于 04 原包，仅动登录层）

| 文件 | 动作 | 说明 |
|---|---|---|
| `server.mjs` | 改 | 开机校验放宽；新增 /auth/mp、/auth/acct/*、/auth/bind* 路由与表单解析、会话发放 helper；/auth/wechat 按通道 403 |
| `identity.mjs` | 改 | 新增 id_alias 表、channels 配置、mpLogin、bindAlias；web 登录别名查询扩展到 id_alias；gate 按通道渲染；新增 bindPage |
| `mp-ticket.mjs` | 新增 | 服务端验票：签名/过期/有效期上限校验＋ nonce 防重放 |
| `mp-ticket-issuer.mjs` | 新增 | 签发端参考实现（独立文件、仅标准库），供小程序后端接入时拷贝/等价重写，含自检 |
| `acct.mjs` | 新增 | 账号凭证表、scrypt 哈希、注册/登录/绑定、失败锁定 |
| `login.test.mjs` | 新增 | 10 项新测试：启动放宽、验票成功/过期/重放/错签、注册登录/错密/锁定、双通道同身份绑定、别名冲突 409、未配通道 403、unionid 与扫码互通 |

后续待接：小程序后端正式接入签发（密钥经私有渠道同步）＋小程序后台业务域名白名单（Bruce 本人操作）后，非演练模式再启用 mp 通道对真实用户开放。

## 五、与 V2.2 的差异（仅已确证部分）

- 04 是融合重构工程（2.1 基础＋活动/商城/微信/动作飞行等来源叠加），与现网 V2.2 为独立代码线，未做逐字节比对，差异细目待后续专项核对后另行回报。
- 本轮登录补丁只加在 04 线，未回灌 V2.2。

## 六、未实测项

- 真机微信内打开、服务号真实授权（缺正式凭证与绑定账号样本）。
- 小程序真签发联调（待小程序后端接入签发端＋业务域名白名单完成）。
- 双真机组队、四章真机全通、低端机帧率与内存（沿 QA.md 未验清单）。
- 本地 QA 的软件 WebGL 证据不替代真机触控与音频验收。

## 七、其他

- 入口页缺 og:image（分享预览图），favicon 与 apple-touch-icon 已由部署层补齐；请在后续版本包内补 og:image。
- 试玩入口请勿公开扩散；真机试验记录（设备/系统/微信版本、触控、叫卖声打断恢复、四章通关结论）待 Bruce 试玩后补记。
