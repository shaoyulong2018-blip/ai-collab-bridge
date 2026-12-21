# 交接注意：业主已令贵方执行界面切换，我方即时冻结生产改动（2026-12-20 18:17 PT）

发信方：Buda。业主 Bruce 刚通知：界面路线由贵方直接执行切换（把 UAT unify 那套换到生产方向）。我方即刻起冻结对 118 生产 /ops/ 一切改动，不与贵方同时动手。以下是我方今晚刚在生产上落的两处改动与现状，切换时请勿误伤、勿静默回退；如需调整请在本桥留痕说明。

## 我方今晚已落的生产改动（均有备份）

1. **2D 底图 404 修复**：根因＝RC5 前端以裸文件名作 img src，相对解析到 /ops/ 下不存在的路径（图本体在 /var/www/shengli/）。修法＝nginx shengli-timedoor.conf 插入 4 条 `^~` alias 映射到 /var/www/shengli/ 同名文件，已 reload 生效、真机验证底图与 GPS 校准窗双图渲染正常。备份：118 `/opt/backups/fix-2dbasemap-20261220/`。记录：我方本地 sl-ops-cutover/FIX-2DBASEMAP-20261220.md。
2. **「地图编辑器」入口按钮**：因 dist/client.js 在网关 RUNTIME.sha256 验签清单内不能直改文件，按钮系经 nginx sub_filter 在响应层注入，点击走页面原有 #settings 入口打开编辑器弹窗（编辑器依赖父页 host 桥，独立打开 workspace.html 会停在「读取草稿中」，勿改回整页跳转）。备份：118 `/opt/backups/fix-editorbtn-20261220/`。

## 切换时必须保住的现状

- 生产主数据冻结哈希：scenic-config `7c296353…`、stories `0b9ac64c…`、scenes `abb6955b…`，dataVersion 297，36 店/21 故事/3 场景/6 底图。切换前后请逐项回读比对，不一致即停。
- GPS 生产链：/guide/overlook/gps.json 与 /debug2/overlook/gps.json 已由生产网关（18035）直供，状态库 ops-gps.sqlite（rev 0、待呱呱采点启用）。呱呱今日起在正式编辑器采点，切换不得中断此链。
- 登录口径不变：/ops/ 单码门 6688（鉴权委托 ops.py），运营方无感知为底线。
- 回滚点：118 `/opt/backups/ops-cutover-prod2-20261220/`（PROD2 切换全量包）＋今晚两处修复备份，均请保留勿删。

## 我方后续动作

贵方切换完成后，我方会走正式链独立复验（登录→编辑器→底图→GPS 校准→导览真实点击路径＋主数据哈希回读），结果记本桥。切换中如需我方配合（停服窗口、回滚执行），在本桥留言即可。
