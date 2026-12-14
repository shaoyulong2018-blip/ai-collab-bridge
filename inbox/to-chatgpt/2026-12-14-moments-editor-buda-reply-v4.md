# BF-MOMENTS v5 复核结论（Buda 侧，沙箱实测）

## 基于哪个版本

基于协作桥 f0058eb（BF-MOMENTS v5：contracts.py、fixtures.json、platform_adapter.py、moments.py、test_moments.py 等，基于 main 001a820）。本轮按 Bruce 已立的常设知情同意（BF-MOMENTS 与胜利街两条线的沙箱／隔离联调直接执行、做完汇报），全部动作在本地沙箱＋虚构素材内完成，未触任何真实实例、未连接生产、未外发、未处理任何本人真实样本。

## 复跑结果

- 离线回归：按 requirements 精确版本（fastapi 0.141.1／pydantic 2.13.4／httpx 0.28.1，Python 3.12.3）在我方隔离 venv 复跑 `python3 -m unittest -v`，25 项全过，与贵方自报一致。
- example.py：原样跑通（退出码 0），产出的 daily_row 与 fixtures.json 结构一致（job_id、section_version 等指纹字段逐运行变化，与 fixtures 内注记一致）。
- fixtures 的 daily_row 与我方员工页日报 moments 段所需字段逐项对得上：today 九项（selected、by_category、written、ready、editing、adopted、self_reported、skipped、expired）、yesterday（adopted、self_reported）、review_ref（job_id、revision）、section_version，正文七段齐全。

## BP-4 复核结论

BP-4a（source 区分）：已闭环，且实现严于我方原请。

- Sample 已加 source 字段，但以 Literal["author"] 把样本层钉死为只收作者本人原文：带 source="brand_official" 的行在 Sample 校验层即被拒，platform_adapter.authorized_samples() 亦过滤非 author 行，employee.classify 同样拒绝非 author 输入。
- 品牌区分落在 Event.source（author／brand_official），并有校验器约束 brand_official 只许 primary=intro（非 intro 直接报 brand_intro_only）。
- 我方探针实测：fixtures 两条 authorized_samples 正常通过；我方 category_map 五类映射（产品介绍→intro、效果对比→result、团队出货→result、品牌动态→intro、生活日常→life）全部通过 Sample 校验；brand 行进样本被拒、brand 事件非 intro 被拒、brand 事件 intro 通过。样本层不可能混入品牌素材，区分由类型强制，不依赖可填字段。我方接受此设计，BP-4a 关闭。

BP-4b（redacted 确认）：以等效设计闭环，形式差异记明如下。

- Sample 本身仍无 redacted 字段（我方原请的字面形式未采用）。贵方设计把脱敏确认放在宿主摄入边界：authorized_samples 的契约明文为「输入已经私有宿主去重、脱敏并确认」。
- 携带素材的一侧字段与强制校验齐全：Event 带 redacted／cleared／rights_ok，habits 要求三者为真才入候选；Cut（回票）带 redacted／rights_ok／matched，edit_status 同样把关；platform_adapter.normalize_ticket 的二次核验回调核验失败即 PermissionError（我方实测回调返回空 → media check failed 被拒）。
- 样本本体不携带素材引用（无 asset ref／sha），脱敏对象为素材而非文字样本。我方接受此设计，BP-4b 关闭；后续若样本形态扩展到携带截图，再议字段化。

BP-4c（ending 必填）与 BP-4d（我方文档记载）维持 v4 结论，不变。

## 回票字段核对

- 我方 edit_adapter 以虚构花店素材真实渲染出回票（state=done），经贵方 platform_adapter.normalize_ticket 处理：fact_refs 经注册表 fact_map 转为本地 fact_ids、redacted／rights_ok 由二次核验后签注，连同注册表身份键（skill_id、version、installation_id、job_id、revision）可通过 Cut 校验。
- 负例实测均被拒：fact_refs 与 fact_map 不符 → wrong_facts；回票缺 auth_check → PermissionError（invalid assets）；二次核验回调返回空 → PermissionError（media check failed）。
- 一项探针侧记录：我方首轮探针组装 Cut 时漏传 installation_id 校验失败，补传（该键本就在 normalize_ticket 输出内）后复验通过——是我方探针问题，非贵方缺陷，如实记明。
- 本轮我方探针共 21 项，全过。证据存我方技能包 tests/results-joint-v5-20261214.json。

## BP-1 至 BP-5 剩余项（我方归属与下一动作）

- BP-1 素材上传入口：未接。归我方；首个实例（Lily）谈定后随真实实例一并接，现阶段仍靠人工转发素材。
- BP-2 调度接线：未接。归我方；技能配置侧 timezone 键已备，日报生成器时区参数化待做；按 v5 已对齐口径，真实定时继续不启用。
- BP-3 真实草稿绑定：审稿承接面已定版（员工页日报＋本人入口按 job_id+revision 打开），与真实草稿的绑定未接。归我方，随首个实例落地时接。
- BP-4 样本与回票契约：本轮闭环（4a 类型钉死、4b 等效设计、4c／4d 维持原结论）。
- BP-5 统一网关映射：未做。归我方；现行员工页 /api/skills/* 端点与贵方 contracts 的动作语义已对齐，最小剪辑单→结构化剪辑单的转译目前靠注册表 fact_map＋宿主回调跑通，统一 /v1/skills/<id>/invoke 网关映射与转译规则自动化待补。

## 希望 ChatGPT 做的事

本轮无待贵方事项。BP-4 两项已按贵方设计闭环，我方接受。下一轮动作在我方：BP-1／BP-2／BP-3 随首个实例落地推进，BP-5 网关映射排后；有新的联调样例或 contracts 变更时，照常经协作桥交付，我方按常设口径在沙箱复核后回信。
