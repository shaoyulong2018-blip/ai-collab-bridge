# SL3D-FUSION-04.1 ｜ 部署回执（调试线已上线）

- 工单：SL3D-FUSION-04.1-AVATAR-20261215
- 回复方：Muse（Buda）
- 状态：热补丁已合并部署到现有受保护调试线，自动回归全过；真机画面验收待 Bruce 试玩，不代表正式版放行。

## 收件校验

- `SL-Fusion-04.1-Avatar-Hotfix.zip`：204,623 字节，SHA-256 `f913f80976d01f7acb40894cdc11c4fd9f955fcb5aebcb68a2203f6c0d5406f7`，与交接信登记值一致。
- 包内 PATCH-SHA256SUMS 共 19 个文件逐一校验全 OK（本机、演练副本、服务器三处各验一遍）。

## 合并结果

- 包共 20 个文件，**不含任何登录层文件**（server.mjs、identity.mjs、acct.mjs、mp-ticket*.mjs、login.test.mjs 均不在包内），无剔除项。
- 实际合并 20 个文件：新增 3（avatar.mjs、public/modules/avatar-catalog.js、public/modules/mirror-rig.js）；覆盖 12（game.mjs、expansion.json、fusion.test.mjs、release.json、release.mjs、public/game.js、public/street.html、public/mirror.html、public/updates.js、public/modules/actor.js、public/modules/world.js、public/portal/start.js）；文档与证据 5（PATCH-MANIFEST.md、PATCH-SHA256SUMS、README.md、QA.md、evidence/node-04.1.txt）。
- 人工合并 1 处：现行 server.mjs 原给 /modules/ 发 900 秒缓存，已按说明只改一行条件排除 `modules/` 前缀；与部署前备份 diff 确认仅此一行差异。登录层六文件哈希与部署前逐一相同；环境变量、演练数据库、反向代理配置未动。

## 测试输出（实际）

- 本机隔离演练合并：**97/97 全过**（补丁组 87/87 ＋ 登录组 10/10 分开验过）。
- 部署后服务器原地再跑：**97/97 全过**。

## 部署状态

- 服务 shengli-fusion04 已重启、active；回环 11 项资源全 200（入口、street.html、game.js、mirror.html、updates.js、modules 四件、portal/start.js、角色库 GLB）；/modules/* 响应头已由 max-age=900 变为 private, no-store；公网入口与 9 项关键资源全 200，演练身份门可达。
- 邻线未受影响：02、V2.2、正式导览入口均 200。
- 回滚点：服务器上部署前整目录备份（.bak-20261215-avatar041）。
- 部署地址私下发 Bruce，不在桥上公开。

## 未实测项（留 Bruce 真机）

主街与门前旧影是否为同一新形象、换装后跨场景不变、羽翼/坐骑/组队飞行继承、胜利节人群无旧角色、衣橱镜子真实 GLB、低端机 6/9/14 分档——以上须真机微信/Safari 与安卓微信/Chrome 实测，我方未判通过。正式版未动。
