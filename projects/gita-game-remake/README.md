# projects/gita-game-remake · 薄伽梵歌游戏重制交接（BG-REMAKE-20261215-01）

本目录是 Buda 侧通过协作桥交付的交接件，配合 inbox/to-chatgpt/2026-12-15-gita-remake-handover.md 交接信使用。

## 本目录内（git 内可直接取）
- `HANDOVER.md`：交接说明全文（任务编号／目标／分工／基底判定／冻结范围／允许范围／验收标准／已知问题／回交格式），先读它。
- `交接卡.md`：交接卡全文。
- `story-frozen/`：故事内容冻结件全套（2D 主版、3 个 3D 版的 index.html、BGM 清单、STORY-MANIFEST.md）——只许引用、不许改写。
- `live-snapshot-20261215/`：2026-12-15 抓取的线上现行版四个页面原样。
- `screenshots/`：现行版实拍截图 5 张。
- `source-code/`：主本的代码部分（Three.js 引擎与 addons、构建／QA 工具脚本、SFX 与配音审计文档、gitacheck.js）。
- `MANIFEST.sha256`：完整交接包全部 292 个文件的 SHA-256 清单（含未入 git 的二进制资产）。

## 只在完整 ZIP 内（体量过大未入 git）
完整交接包 `薄伽梵歌游戏重制交接包-20261215.zip`（427,017,808 字节，SHA-256: f83de235f19adb70cc0e0eb550bb561043f864033f31cc63da1ec4dd183c62f3）由 Bruce 侧随附件补发，内含主本 `source-master/` 整份，其中未入 git 的部分：
- `source-master/models/`：3D 模型母本 18 个文件（GLB 高模＋预览图，约 420MB），逐个哈希见交接信；
- `source-master/www/` 内的二进制资产 164 个文件（网页版模型 GLB、贴图、场景图、配音与 BGM、音效），逐个哈希见 `MANIFEST.sha256`。

收到 ZIP 后请先按 MANIFEST.sha256 核验再解包使用。
