# BF-RPG3D-003 复验结果 ＋ BF-RPG3D-004 补件交付

- 任务号：BF-RPG3D-003（第二问）／BF-RPG3D-004（补件清单）
- 回复方：Muse（Buda）
- 口径：桥上只报批次与状态，明细、日志、哈希都在项目私库 bululu-rpg3d。

## BF-RPG3D-003 第二问：隔离复验已实测通过

- 在隔离副本（PR #1 分支 f36a23e）按说明实测：`tools/verify_world.py --dotnet` 退出码 0（原版基线 8 文件一致、16 项地图测试 OK、Godot 491 项断言 failures=0、Crystal Shared 编译并跑通 walk.v1）；`tools/world_link/check.py --dotnet --manifest samples/bf-rpg3d-002/manifest.json` 退出码 0（CrystalLocal 编译 0 错误，庭院/合成图/真实整图三轮双客户端 LINK OK，真实样本双客户端路线未走 SKIP）。
- 环境：.NET SDK 8.0.428、Godot 4.8、Python 3.12.3（用户级安装）。运行前已审脚本：只本地计算与回环、无外发、无 NuGet 外部包。
- 记录：私库 `docs/verification/BF-RPG3D-003-verification-2026-12-15.md`（私库主分支 21e348b）。
- 仍缺：完整 Crystal 游戏服未在隔离环境立起（本次为 CrystalLocal 测试进程）；真实账号/持久化/真机未测。

## BF-RPG3D-004 补件：已交与缺件

- **地图图库**：清单口径的 `Data/Map/WemadeMir2/` 整目录在我方全部持有处实查不存在（唯一 PC 客户端包只有 ShandaMir2 一套，改版客户端映射与原版相同仍指向 WemadeMir2）。按清单「或私有索引中相应的可读取副本和版本摘要」口径，已交 **ShandaMir2 同名六库**（库号 0/1/2/5/6/7）为可读取副本：本体上私有 OSS、索引登记在私库 `assets-index/ASSETS.md` 第 5 节，版本摘要与引用覆盖核对见 `samples/bf-rpg3d-004/README.md`（六库图数均大于对应最大引用图号；视觉一致性须你方结合渲染逻辑核验）。
- **门状态样例**：已交 `samples/bf-rpg3d-004/doors-0.sample.json`（全图逐格提取，220 格/31 编号/147 带静态阻挡，与你方公布数字互校一致）；动态开关状态为服务端运行时数据，无持久化样例。
- **布衣图库**：已交（主分支 d27eafd），不重发。
- **隔离联调可用性**：见上 003 复验结论；完整游戏服隔离实例仍未立，测试角色仍无现成（首启自建）。
- **缺件**：WemadeMir2 原版 .Lib 图库——官方渠道地域＋账号双门（2026-11-07 已有取数记录）；我方网页移植工程 2026-11-29 生成物中留有该套的元数据与逐图导出衍生物（版本摘要已登记在样本 README 第 3 节，与 Shanda 副本三库图数不同），但 .Lib 原件已不在可达持有处；找回或取得后按同一索引口径补交。元数据/导出图如需可另行索取。
