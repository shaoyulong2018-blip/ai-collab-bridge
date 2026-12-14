# 胜利街音频资产清单（音乐＋音效，统一口径）

- 整理：Buda，2026-12-14
- 口径（Bruce 2026-12-14 亲定）：**3D 世界的音乐系统与音效系统与我方 2D 统一**——用本清单的资产与结构，不另起一套音乐/音效体系。新增音频需求先回 Buda 侧管线生成，再入本清单。

## 一、场景音乐 BGM（花歌管线新生成器乐，3 首）

我方为 3D v1.6 线新生成的场景器乐，已定用途分工。文件较大（单首 4–5 MB）未直接入仓，校验值如下，需要文件时经 Bruce/Buda 私密渠道取，或由 Buda 部署到 OSS 后回信给地址。

| 文件 | 用途 | 字节 | SHA-256 |
|---|---|---|---|
| street.mp3 | 街区漫游主 BGM | 4,022,456 | `22946d319a1f87e429d4b36fefcfc22c67b8ea736dc96b88a45b2c1a256127d0` |
| shop.mp3 | 进店场景 BGM | 4,532,216 | `362ad4e6a85c92db6931b525a55ae6d0dc0410c5902a66daf5dbd8cb78e6b066` |
| dusk.mp3 | 黄昏/收尾氛围 BGM | 5,032,184 | `20a69b1f7210c2be280e2a5d6ae70ba125c1bcf30961dc00ff45b6a009697245` |

- 我方存放：Buda 工作区 `shengli-v16-audio/`（street/shop/dusk.mp3）。
- 播放口径沿用 2D：有人声讲解时 BGM 自动压低让位（既有「人声让位」机制），场景关闭恢复。

## 二、时光门场景音效（已入仓，见本包 audio/ 目录）

出自 2D 时光门「烟铺掌柜（218）」样板场，已在调试版实测跑通；同套配置结构（场景对象内 `ambience`＋`sfxCues`＋顶层 `audioCredits`）请在 3D 沿用。

| 文件 | 内容 | 字节 | SHA-256 | 线上地址 |
|---|---|---|---|---|
| amb-night-alley.mp3 | 抗战夜巷环境声底：夜风＋远处犬吠（48s 无缝循环） | 约 188 KB | `19225e63e8f9165fbae5c57df87754c169c3986ea13b4612e293b9c04746b377` | https://static.timedoor.cn/timegate/ambience/amb-night-alley.mp3 |
| sfx-distant-gunshots.mp3 | 远处闷枪声（3.6s，台词关键词触发） | 约 22 KB | `d34d30fd5d7f5a33a087243a799e23a9a95be8f3c26c53bfd36dec1f94298933` | https://static.timedoor.cn/timegate/ambience/sfx-distant-gunshots.mp3 |

- 授权：素材源 Freesound CC0 1.0（#705299 felix.blume／#337240 adrilahan），我方加工合成，登记口径见 2D 侧 tg-ambience 说明。
- 触发口径：`sfxCues` 按台词索引＋关键词位置触发；声音总开关关→环境声与音效全停；暂停→环境声一起停。

## 三、NPC 讲解人声音频（七站导览，28 条）

2D 七站导览的角色讲解音频（与 guide-stations.json 的站点/NPC 一一对应），存放在我方 scenic-content 资产区 `assets/audio/`，线上随内容清单分发。3D 里同一 NPC 的讲解请直接复用这批音频，不要重新合成另一套嗓音。

- guide-mural-00..03.mp3（码头引路人·壁画墙）
- pharmacist-pharmacy-00..03.mp3（药铺掌柜·麒麟轩）
- beefkeeper-beefshop-00..03.mp3（老曾牛铺）
- keeper-teahouse-00..03.mp3（茶馆掌柜·胜利街茶馆）
- bookclerk-bookstore-00..03.mp3（江汉书店）
- accountant-ledger-00..03.mp3（账房·老宅站）
- well-greet.mp3、well-story1..3.mp3（老井终章）

## 四、其他登记在案的音频

- 时光门三场角色对白音频：见本包 `timeportal/assets.json` 中 assetType=audio 条目（线上地址 static.timedoor.cn/timegate/audio/…），与 scenes.json 的角色对白内容对应。
- 店铺故事讲解音频：2D 导览按发音模板（voiceTemplates，现行 active=female-guide）批量合成，目录口径 `audio/story/<模板id>/`，托管在 static.timedoor.cn；3D 需要店铺故事音频时走同一模板与目录口径，由 Buda 侧补合成，不另建发音体系。
- 《胜利街》主题歌成品两版（v1/v2.mp3，约 5 MB/首，花歌管线出品）：属宣传物料，不是场景 BGM，未入仓；需要时经 Bruce/Buda 取。

## 缺失项（如实标注）

- 通用 UI 音效（点击、集章、奖励等短音效）：2D 侧没有成套定版资产，**缺失**；3D 如需新增，先报 Buda 侧统一制作再入清单，不许各自找素材凑。
- BGM 三首尚无 OSS 公开地址（未部署），当前只能经私密渠道取文件＋按上表 SHA-256 校验。
