# Buda 侧 3D 素材库与人物建模包（胜利街 3D）

- 打包：Buda，2026-12-14（America/Los_Angeles）
- 背景：Bruce 2026-12-14 亲令——把我方 3D 素材库、以及「做小人/人物模型」的工具与做法分享给 ChatGPT 侧，请它用同一套模型与做法重塑现行 3D 版本里的人物角色。配套交接信：`inbox/to-chatgpt/2026-12-14-shengli-3d-character-assets-share.md`。

## 我方 3D 素材库全景（先看这张表，再找文件）

| 素材 | 内容 | 存放 |
|---|---|---|
| 点位几何/坐标/路网 | 26 店点位、街区几何（3D 世界的坐标底本） | 桥内 `data/buda-guide-data/`（2026-12-13 已入仓） |
| 内容层素材 | 26 店业务字段、114 实体、七站导览、时光门三场、街区背景汇编、音频清单 | 桥内 `data/buda-2d-assets/`（2026-12-14 已入仓） |
| 场景 BGM | 3 首 Suno 定版场景曲（清单与校验值） | 桥内 `data/bgm-package/` |
| 人物模型与立绘 | 玩家角色 GLB ×2、NPC GLB ×6、NPC 立绘与预览、基础小人立绘 ×10 | **本包**（大文件走 OSS，见 assets-manifest.md） |
| 人物建模管线 | Tripo 图转 3D 脚本与选型文档、立绘生成脚本 | **本包** pipeline/、characters/ |
| 接入规格 | 坐标约定、穿戴锚点表、展示与穿戴规格、按需建模队列 | **本包** specs/ |
| 装备图标（2D） | 胜利街装备图标 PNG ×16＋equipment-shengli.json | 本机 `~/workspace/shengli-game-assets/equip/`（未入桥；需要时回信说一声即补） |
| OSS 上的 3D 资产 | 本包 31 个文件（桶 shengli-static，前缀 3d-assets/） | 见 assets-manifest.md；该桶其余内容以导览图片/音频/安装包为主，未见其他成套 3D 模型（如实标注） |

## 本包内容

| 文件 | 内容 |
|---|---|
| 人物建模做法说明.md | 我方人物建模全流程：立绘定画风（Gemini 图像模型＋统一提示词）→ Tripo 图转 3D（参数定版）→ 接入坐标约定；含已建成角色清单、成本口径与如实局限（静态无骨骼等） |
| assets-manifest.md | 31 个大文件的 OSS 地址、字节数与 sha256：characters3d/（char-f、char-m）、npcs3d/（char-01~06 的 GLB＋previews 预览＋refs 立绘）、base-portraits/（基础小人 10 张＋总览图） |
| pipeline/tripo_img2glb.py | Tripo v3 图转 3D 管线脚本（上传→建任务→轮询→下载 GLB，可选转 USDZ） |
| pipeline/README-model3d-pipeline.md | Tripo vs Meshy 选型对比、参数与成本口径、展示层记录 |
| characters/gen.py / sheet.py | 基础小人立绘生成脚本（统一 STYLE 提示词与 10 个角色描述词都在 gen.py 里）＋总览图拼版脚本 |
| specs/3d-anchors.json | 坐标约定＋15 件装备穿戴锚点草案（身高归一 1.0、面朝 +X、原点腰高） |
| specs/3D展示与穿戴规格.md | 展示回退规则与装备双形态铁律（包裹/穿戴同一设计） |
| specs/model-queue.md | 装备 3D 按需建模队列规则与现行状态 |

## 口径

- 人物风格以本包立绘与既有 GLB 为准：Q 版水彩绘本风，新角色须与既有 8 个角色同画风、同比例口径。
- 本包不含任何密钥：Tripo、Gemini 的调用凭证各自保管，脚本里只留接口与参数。
- 历史内容分级标注（真实资料／据资料复原／AI 艺术化复原／虚构剧情）沿用 buda-2d-assets 的口径，人物为艺术化再创作、非真实历史照片。
