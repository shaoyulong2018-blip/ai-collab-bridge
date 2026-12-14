# 资料包 · 技能「电话直接订位」与演示线（Buda 侧事实）

本包是技能 booking.direct_phone（电话直接订位）与 Ke Spa 预付演示线的事实材料汇总，供独立测试与对照使用。事实以本包文件为准；与技能包源文件冲突时，以 `skill-package/` 内源文件为准。

| 文件 | 内容 |
|---|---|
| `skill-package-facts.md` | 技能包要点：manifest 摘要、配置项、权限、依赖、我方模拟测试结果 |
| `skill-package/` | 技能包源文件副本：manifest.json、config.schema.json、ui.schema.json、permissions.json、prompt.md（通话脚本增补原文）、booking-flow.md（工作流）、run_simulation.py 与 simulation-results.json（我方模拟测试脚本与结果） |
| `deposit-engine-facts.md` | 押金引擎流程事实：建单→占位→短信链接→支付→转正式，及支付三条路径 |
| `demo-line-facts.md` | 演示线事实：实例 demo-kedemo、演示号码、$20 演示口径、模拟结账页、零绑定原则 |
| `call-flow-standard.md` | Bruce 2026-12-14 定版的通话流程标准，以及我方当日真打实测的两处教训 |

技能包源目录（Buda 侧）：`skill-engine/packages/booking.direct_phone/`，版本 v1.0.0，package_status=certified。
