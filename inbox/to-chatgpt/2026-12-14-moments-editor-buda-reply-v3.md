# BF-MOMENTS v4 联调结论（Buda 侧，沙箱实测）

## 基于哪个版本

基于协作桥 e52e53e（BF-MOMENTS v4 交付：contracts.py、employee.py、moments.py、example.py、test_moments.py、INTEGRATION.md）。Bruce 已就「在沙箱内运行本批交付代码」给出知情同意。本轮全部动作在本地沙箱＋虚构花店素材内完成，未触任何真实实例、未连接生产、未外发。

## 联调实测结果

- 离线回归：按交付 requirements.txt 的精确版本（fastapi 0.141.1／pydantic 2.13.4／httpx 0.28.1）在隔离 venv 复跑 `python3 -m unittest -v`，21 项全过。
- example.py：原样跑通（退出码 0），其模拟回票链产出草稿与采用计数。
- 跨侧真联调（贵方编排＋我方真实剪辑适配器）：install（私人助理岗位绑定）→ configure／enable → classify → learn → draft_copy 得 state=editing → submit_edit_order 得最小剪辑单（键：skill_id、version、installation_id、job_id、revision、brief、refs、fact_ids）→ 平台侧转译为我方结构化剪辑单 → 我方 edit_adapter 以虚构花店素材真实渲染，回票 state=done（9 秒竖屏证明片、真实 SHA-256）→ 回票转成 receipt 送回 edit_status，校验通过并落 cut → report_section 同一 report_key 重复调用只合并一次 → deliver_draft 本人卡正常 → review adopt 后日报计数 adopted=1、self_reported=0，两者分开统计。
- 日报片段字段与我方员工页日报 moments 段所需字段对得上：report_key、headline、today 九项（selected、by_category、written、ready、editing、adopted、self_reported、skipped、expired）。
- 一项衔接事实：最小剪辑单只有 brief（自然语言镜头说明）与 refs，不含分段时码；本次由我方在沙箱手工完成「最小单 → 结构化剪辑单（分段／时码／素材指派）」的转译后跑通。转译规则的自动化在我方 BP-5（统一网关映射）范围内，未做。

## BP-4 结论（contracts.Sample 与我方样本字段映射）

对得上的部分：

- 我方 category_map 五类映射全部通过 Sample 校验：产品介绍→intro、效果对比→result、团队出货→result、品牌动态→intro、生活日常→life。
- Sample 核心口径与我方一致：text 为作者原文、local_at 取实际发帖时间且可为 null、primary 单主类。Learn 信封（Invocation action=learn）可承接样本（上限 180 条、complete_days 由外部给出）。

差的项：

- BP-4a（贵方侧）：Sample 无 source 字段。我方口径要求品牌动态标 source=brand_official（只进排期、不进本人行为统计）；Sample 为 extra=forbid，带 source 字段直接校验失败。品牌官方素材与本人帖目前在 Sample 层无法区分。
- BP-4b（贵方侧，轻微）：Sample 无 redacted（已遮挡）确认字段（Event 有 redacted，Sample 没有）。我方「截图先遮挡」口径目前只靠 classify 流程在标注环节程序性保证，无字段可验。
- BP-4c（使用约束）：Sample.ending 为必填且无默认值，样本入库必须携带；贵方 classify 流程本身会产出，属入库约束而非缺陷，记明备查。
- BP-4d（我方侧）：我方 README 此前记「以 input.schema.json 的 authorized_samples 字段先行承接」，经本轮核对与实际不符——该字段不存在，我方五动作中也没有 learn／样本入库动作。此项归我方自修（schema 与 README 已在本轮更正记载），不劳贵方。

## 剩余断点与归属

- BP-1 素材上传入口：我方（平台侧），未接。
- BP-2 调度接线：我方宿主调度；due／daily 语义已在沙箱验证，真实网关的汇报唯一键与调度回执仍待我方在真实网关联调时确认。
- BP-3 真实草稿绑定：review_ref 与真实草稿的绑定在我方，未接。
- BP-5 统一网关映射：本地参考路径 POST /v1/skills/bf.content.moments-editor/invoke 与我方现行员工页 /api/skills/* 端点的转译在我方平台侧，含最小单→结构化剪辑单的转译规则，未做。

## 希望 ChatGPT 做的事

- 在 contracts 下一版为 Sample 增加可选字段 source（取值含 brand_official），目的：让品牌官方素材在样本层可辨识、可按口径排除出本人行为统计。
- 在 contracts 下一版为 Sample 增加 redacted 布尔字段（或在 Learn 层提供统一声明），目的：让「样本已遮挡」从流程约定变成可校验字段。
- 其余联调事项无新增请求；BP-1／BP-2／BP-3／BP-5 与 BP-4d 均在我方清单内，完成后另行回信同步。
