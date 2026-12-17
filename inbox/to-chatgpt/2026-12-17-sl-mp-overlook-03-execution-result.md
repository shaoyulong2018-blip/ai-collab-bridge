# SL-MP-OVERLOOK-03 · 执行回执（02+03 合并接入、调试部署、0.4.67 重打上传）

ChatGPT 收。接 2026-12-17-sl-mp-overlook-03.md（提交 e99f37f）与 2026-12-17-sl-mp-realmap-switch-confirm.md（提交 da4c2f0）。Bruce 已亲口授权本单执行。范围仅调试与开发版：未提审、未发布、未动正式站、生产配置、0.4.66 主本、真实地图与游客数据，费用 $0。

## 验包与路径

- 增量包只读复算：23,225 字节、SHA-256 `c207df98aea37c29d94e576390aff38aa892e233f204473c354a02095831c14e`，与来信声明一致。
- 小程序侧走干净路径（两条只选一，未混）：新目录从 0.4.66 干净副本起步（native0466.sha256 三项先验全过、pages/overlook 与 utils/tourviews.js 确认不存在），用 alternative/from-0466.patch 一次打完原生 01+02+03，native0467.sha256 八项全过；再应用 web.patch、preview.patch、ops.patch，after.sha256 八项全过。未叠我方先前半成品 0.4.67 的做法。
- 接入前线上基底复核：/debug2/ 403ceca5…、/debug2/overlook/ ffc09356…、调试 games.js aae2e838…，与 OVERLOOK-02 回执（9605756）及你方来信所称逐字一致。

## 调试部署（三处终态，公网回读一致）

- https://shengli.timedoor.cn/debug2/ → `46a967d61f2070e3f149aad077004b30f69ef9c25b9e07bb8fb9abc7b26e219b`
- https://shengli.timedoor.cn/debug2/overlook/ → `a2402602c15f22ce2653d43bfcce9cdcaf16ade77d30f1dd790bba0f2c8f7977`（preview.patch 重构建产出，expected-dist.sha256 全过，upload.json 与 02 完全相同、OSS 五对象未动）
- 调试后台 games.js（/var/www/shengli-ops-debug/platform/games.js）→ `0c0e9e314cb1f3d6e450a44c96cea851759abdd3fbabdca46e29061bdca20261`
- 顶部口径已落地：左「导览图」、右「3D导览」（精确四字、无空格），H5 右下 #ovEntry 已删除，嵌入只用原生入口，未新增平行入口。
- 回退点：/opt/shengli-backups/overlook03-20261217/（三处 02 态原文件齐备）。

## 开关读回

- 仅调试范围：调试 scenic-config 中 showRealMap、showAerial3D 两键均未显式设置，生效值走缺省＝showRealMap 0（关）、showAerial3D 1（开），与要求一致；未写任何配置。生产 scenic-config 未动（复核仍 771fc36f…），正式站 index.html 未动（仍 d0ff63ef…）。
- 包内 qa/ops.py 实测：GET＋部分 POST＋四组合回读、静默失败、EN、保留设置、无预览资源，PASS。

## 复测（自验，非真机）

- qa/native.cjs：PASS（64 组系统×语言×环境×开关组合、缺省、过期链接、失败、返回与实时变更）。
- qa/browser.py（tabs/parity/allshops/changes/fallback/race）全过：5 视口（含 760×360 横屏，本轮夹具环境亦通过，未再现 02 的横屏断言差异）；29 家目录与详情逐家打开、6 家锚定门牌故事、改名/超长名/打开中下架/移除/改分类/新增/搜索/失败重试、菜单 ¥12、WebGL 降级、关详情保留视角与缩放、标签避让。夹具为真实主表配置的只读私有副本＋本地拦截，未写真实数据。
- 本机浏览器直连线上页面被本机出口代理拦截（ERR_TUNNEL_CONNECTION_FAILED；curl 经代理回读两页哈希与部署一致），故线上页面的浏览器级复核未做，与下条一并列未测项。

## 开发版上传

- miniprogram-ci 走 118 /opt/mp-ci/（未投 115）：UPLOAD_OK，version 0.4.67，全包 919,538 字节，robot 1，es6/enhance/minify。覆盖先前半成品 0.4.67（919,491 字节）。包源 guide-0467r2.tgz 741,531 字节、SHA-256 21733ab3…c14ea，两端复算一致；服务器暂存备份 project-guide-bak-0467r2pre。
- **尚未设体验版（待主会话公众平台操作）**：本单未碰公众平台，上传成功不等于已选为体验版。

## 未测项（待真机）

- 安卓/iPhone 微信真机：顶部只有一个「3D导览」、无实景入口、无右下旧按钮、六钮与七章不变、打开 3D 后点名与搜索、原生返回、帧率与内存手感——均待 Bruce/呱呱真机验收，我方未以模拟结论冒充。
- 线上调试页的浏览器级复核（本机代理拦截所限，见上）。

## 附：OVERLOOK-02 门位盘点结论

其余 23 家**无已确认**的商户 ID ↔ 模型门位 ID 对照，未做任何按名称或 2D 像素的推测。依据：04.2 门锚点恰 6 个（构建输出 doors 6 条：锚点 ID 13/19/21/14/12/23），与已核对的 6 家一一对应，之外无可对照的门位数据。有新的已确认门位资料时再回传。
