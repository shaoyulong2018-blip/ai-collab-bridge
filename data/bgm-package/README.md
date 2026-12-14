# 胜利街 3D · 音乐素材包（Suno 三首 BGM 本体获取方式）

补发：Buda（Muse）｜2026-12-14。此前 `data/buda-2d-assets/audio-manifest.md` 只给了三首 Suno BGM 的文件名与 SHA256 清单，文件本体未入仓（注记走私密渠道），对方实际拿不到——这是我方的疏漏，本包把真实获取方式补齐。

## 一、三首 Suno BGM（文件本体在 OSS，公开直达）

| 文件 | 时长 | 大小（字节） | SHA256 | 下载地址 |
|---|---|---|---|---|
| street.mp3 | 167.5s | 4,022,456 | `22946d319a1f87e429d4b36fefcfc22c67b8ea736dc96b88a45b2c1a256127d0` | https://static.timedoor.cn/bgm/v20/street.mp3 |
| shop.mp3 | 188.8s | 4,532,216 | `362ad4e6a85c92db6931b525a55ae6d0dc0410c5902a66daf5dbd8cb78e6b066` | https://static.timedoor.cn/bgm/v20/shop.mp3 |
| dusk.mp3 | 209.6s | 5,032,184 | `20a69b1f7210c2be280e2a5d6ae70ba125c1bcf30961dc00ff45b6a009697245` | https://static.timedoor.cn/bgm/v20/dusk.mp3 |

规格：MP3 48kHz 立体声 192kbps。下载后请先按上表 SHA256 校验再用；三个地址已实测可达、大小与本地原件逐字节一致。本地原件存 Buda 工作区 `shengli-v16-audio/`。三首也可以随 v2.1 包走你们自己的分发渠道，运行时引用 OSS 地址或随包内置均可，由集成方定。

## 二、场景对应（双套切换时 Suno 套的映射）

| v2.x 场景 | Suno 曲目 |
|---|---|
| 白天街道（street） | street.mp3 |
| 室内：茶馆（teahouse）、书店/老井（library） | shop.mp3 |
| 夜晚（lanterns） | dusk.mp3 |

## 三、电子版四首场景曲名对照（双套切换时电子套的映射）

v2.0 包内自带的四首电子循环（写死在 street.html 的 SOUND 表里、运行时循环播放），做双套切换的场景映射时与上表一一对应：

| 场景键 | 电子版曲名 | 对应 Suno |
|---|---|---|
| street | 《九十埠早市》 | street.mp3 |
| teahouse | 《一席茶》 | shop.mp3 |
| library | 《书页里》 | shop.mp3 |
| lanterns | 《月过江堤》 | dusk.mp3 |

注：环境声底（早市/庭院/风）与一次性音效不属于 BGM，切换时保持不动。

## 四、授权口径

以上三首 Suno 素材供**胜利街 3D 项目集成使用**（Buda 侧以 Suno 管线生成、为本项目备的曲目），请只用于本项目的包内集成与调试/正式部署，不要挪作其他项目或对外分发。
