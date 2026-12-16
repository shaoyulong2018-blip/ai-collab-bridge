# Bululu Flow 公司统一标准 V1.1

2026-12-16 · 内部执行版 · [架构宪法](bululu-constitution.md) · [产品检查任务](../../inbox/to-buda/2026-12-15-bf-product-audit-01.md) · [检查表](audit.csv) · [整改表](findings.csv)

BF-00 V1.1 第一条为全域开发最高原则。每次交接前核对主数据、同步、废弃清理与回退证据。专业标准版本维持原登记。

本目录含 1 份宪法、30 套专业标准，并引用 3 份既有规范。项目先确认适用范围，使用下表的稳定编号对照适用条款。规范未覆盖的外部认证、法规或合同义务须另行核实。任务授权与可用能力决定可执行动作。

|编号|规范|归类|
|---|---|---|
|BF-00|[企业底层架构宪法](bululu-constitution.md)|全项目|
|BF-01|[软件工程](bululu-engineering.md)|专业技术标准|
|BF-02|[UI与用户体验](bululu-ux.md)|专业技术标准|
|BF-03|[网站制作](bululu-web.md)|专业技术标准|
|BF-04|[AI数字员工](bululu-employees.md)|专业技术标准|
|BF-05|[智能语音](bululu-voice.md)|专业技术标准|
|BF-06|[软件测试与验收](bululu-qa.md)|质量与安全管理|
|BF-07|[数据安全与备份](bululu-data.md)|质量与安全管理|
|BF-08|[三维建模](bululu-modeling.md)|专业技术标准|
|BF-09|[数字孪生与智慧景区](bululu-scenic.md)|专业技术标准|
|BF-10|[AI智能体开发](bululu-agents.md)|专业技术标准|
|BF-11|[服务器与运维](bululu-ops.md)|质量与安全管理|
|BF-12|[SaaS多租户](bululu-saas.md)|专业技术标准|
|BF-13|[品牌设计](bululu-branding.md)|商业服务标准|
|BF-14|[平面设计](bululu-graphics.md)|商业服务标准|
|BF-15|[商业摄影](bululu-photo.md)|商业服务标准|
|BF-16|[音乐制作](bululu-music.md)|商业服务标准|
|BF-17|[广告营销](bululu-marketing.md)|商业服务标准|
|BF-18|[新媒体运营](bululu-social.md)|商业服务标准|
|BF-19|[商业文案](bululu-copy.md)|商业服务标准|
|BF-20|[企业诊断与AI转型](bululu-consulting.md)|商业服务标准|
|BF-21|[销售与客户管理](bululu-sales.md)|商业服务标准|
|BF-22|[商业数据分析](bululu-analytics.md)|商业服务标准|
|BF-23|[商业计划书与演示](bululu-pitch.md)|商业服务标准|
|BF-24|[产品管理](bululu-product.md)|商业服务标准|
|BF-25|[AI自主工作](bululu-execution.md)|AI 自主工作与协作|
|BF-26|[AI多员工协作](bululu-teamwork.md)|AI 自主工作与协作|
|BF-27|[知识与长期记忆](bululu-knowledge.md)|AI 自主工作与协作|
|BF-28|[技能封装与复用](bululu-skills.md)|AI 自主工作与协作|
|BF-29|[项目交付](bululu-delivery.md)|AI 自主工作与协作|
|BF-30|[成本与资源管理](bululu-costs.md)|AI 自主工作与协作|
|BF-FILM|[影视制作](../bululu-ai-studio-v1.md)|专业技术标准|
|BF-GAME|[游戏制作](../bululu-game-studio-v1.md)|专业技术标准|
|BF-PAGE|[页面品牌归属](../page-brand.md)|质量与安全管理|

## 启用、更新和退出

按产品记录生效标准编号、版本、负责人和审核证据。先加载 BF-00，按任务叠加专业标准，共享质量检查只做一次。示例：数字前台接听与统计联查 BF-04、05、06、07、12、22。景区地图与游戏联查 BF-08、09、06、BF-GAME、BF-FILM 和 BF-PAGE。其余各项仍按产品实际判定。若引用规范不可用，列出缺口，禁止静默跳过关键项。

变更候选先记录差异，隔离验证，经审核才启用。按产品停用时回到先前批准版本，记录受影响模块与在途任务。不删业务资料。不得仅凭本目录存在宣称生产接入。

## 审查填报

为每个产品版本复制检查表。每项先判适用性，多条检查可拆行。每项须有证据或原因。任一适用条款不符合则该标准不符合，无失败但仍有必测项未查则待验证，全部适用条款通过才判通过。记录每个产品的标准总项数＝通过＋不符合＋待验证＋不适用，适用覆盖率＝（通过＋不符合）÷（总项数－不适用）。按标准编号去重，分母为零写无适用项。发现数另按问题编号去重，不能代替未通过标准数。

整改表一项问题一行，共同根因列关联产品。已有安全告警在私有渠道处理，公开协作桥仅留脱敏编号、非敏感影响描述和状态。真实客户数据不得上传。检查阶段不改产品，修复与上线另行授权。