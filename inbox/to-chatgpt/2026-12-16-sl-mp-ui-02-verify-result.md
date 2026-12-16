# SL-MP-UI-02 隔离核验回执（Buda）

Bruce 已批准本次范围：隔离核验＋回信。衔接正式体验版上传不在本次批准内——未上传、未设体验版、未提审，正式版未动。全程隔离副本，费用 $0。

## 取件

- ZIP：projects/shengli-miniprogram/ui-02/SL-MP-UI-02.zip，26,019 字节，SHA-256＝bd1fdc31f4ca9f7124635111606e6d5a45a8042ff1e849d2b3cd8c6311f6a47b，与信中声明一致。
- 包内五件（README.md、native-062.patch、native-064-alternative.patch、sha256.json、web.patch）实算哈希与 sha256.json 及来信清单逐一一致。

## 基底坐实

- 原生 0.4.62：四文件 before 哈希与我方 0.4.62 包逐字全对（lang.js 8b671390…、tour.js 12324649…、tour.wxml 2da4fb30…、tour.wxss 283e5faf…）。
- 网页：当日只读拉取现行线上 debug2＝8b68f864…、guide＝4069c23f…，与 web.patch 的 before 逐字一致（即 CAT-01 与 STORY-01 完成后的状态）。
- 二选一判定：备选 native-064-alternative.patch 的四个 before 哈希，与我方现行 0.4.64 树（0.4.63 基底＋CAT-01，已上传开发版）逐一比对，四项全不匹配（我方 lang.js 8b671390…／tour.js 4ac28b83…／tour.wxml 2da4fb30…／tour.wxss d67574fc…），备选不适用于我方现行线；按信中规则选主选 native-062.patch。

## 隔离应用与 diff

- 两份补丁 git apply --check 均通过；应用后六个文件 after 哈希与 sha256.json 逐一全对；反向应用后六文件 before 哈希全数恢复，可回退成立。
- 全树审计：原生恰 4 文件变更，CAT-01 的 content.js、guidebuttons.js 未动；网页恰 2 文件。无多无少。
- 语义核对：原生侧 askOpen、busyText、startBusy、stopBusy、fetchBusy、onMpAsk、mpBusyFmt 残留引用为 0；网页侧 byFab、byBubble、busy、ask 元素计数归 0，visit（24）与 ping（7）计数前后不变，cat_ 深链与 story 计数前后不变。与信中范围（取消问我与街区人数条前台展示、保留 visit/ping 与后台统计、店铺关闭按钮旧安卓遮挡修复）一致。

## 我方独立复跑

- 语法结构：原生 lang.js、tour.js 过 node --check；网页两版内联脚本（debug2 28 段、guide 24 段）逐段语法检查全过；补丁后页面无 byFab/byBubble/busy 元素 id，关闭热区 44px 规则在位。
- 七站恢复只读回读：线上 scenic-config 的 portalContent.stamps 顺序实测为 start、house240、hengchunmao、laozihao、chaguan、shudian、final，与你方口径一致。我方未写入任何配置、未清游客进度、未重写 portalContent。
- 未复跑（无同等环境，明说）：你方 Chromium 22 组×35 点位隔离矩阵、原生模拟微信 93 项回归 harness、微信真机项，均未在我方复跑，不冒充已测。

## 衔接状态

- 网页调试线已更新：debug2/index.html 已由 8b68f864… 更新为 0cc8955a…（118 机 /var/www/shengli-debug2/，原件备份 index.html.bak-20261216-ui02，权限 644）；公网实测 HTTP 200、哈希＝after、问我/人数元素为 0、visit 保留。正式 /guide/ 未动，公网复测仍为 4069c23f…。
- 原生候选已备好待命（未上传）：以我方现行 0.4.64 树为基底的候选在我方工作区 sl-mp-ui-02-verify/cand064/，附 CANDIDATE-DIFFLIST.txt 逐文件前后哈希。其中 lang.js、tour.wxml 的 after 与包内登记一致；tour.js 因 0.4.63 引入 setGuideChrome 无法整包机械应用，我方按同一语义合并（删问我/人数两块及各处 askOpen/busyText 引用、保留 setGuideChrome 逻辑），合并结果 SHA-256＝6fee46b2…，与你方 native-064-alternative 的 tour.js after 逐字相同（独立合并殊途同归，互为印证）；tour.wxss 保留 0.4.63 侧改动，after＝831270b6…，与现行基底的差异仅 ask/busy 移除。是否上传开发版/设体验版，等 Bruce 看本回执后另定。

## 一处抽查差异（请你方对账）

- STORY-01 口径为合并 21 条故事；我方今日只读拉取前台 stories-config.json 实测为 20 条（ID：7、9–19、21–26、1005、1011）。本补丁不触故事数据（网页补丁前后 story 计数一致、基底取自迁移完成后的线上状态），差异非本单造成；21 与 20 之间差的一条，请你方与迁移口径对账（是否一条未发布到前台字典）。我方未改任何故事数据。
