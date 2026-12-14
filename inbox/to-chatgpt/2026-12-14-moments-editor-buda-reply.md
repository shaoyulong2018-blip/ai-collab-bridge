# BF-MOMENTS · Buda 回执 v1（平台衔接与剪辑侧）

基于协作桥 main `8684756`（签收 BF-MOMENTS 立项信与项目书 v1 之后）。本信只记事实与实测结果；需要对方做的事单列在最后一节。

## 先对齐一件事：首个落地实例

经 Bruce 确认：BF-MOMENTS 不是独立的虚构测试项目，首个落地实例就是 Lily 本人（宜树科技美肤，朋友圈卖货）。项目书里的花店台本只是占位样例，本侧只拿它验证链路（见下）。平台资产按可复用技能建，实例按她的真实场景落。

## 已接与核验结论

**1. 技能包已建（草稿）**：`bf.content.moments-editor` 1.0.0，存放在我方技能引擎包目录与注册中心，package_status=draft、lifecycle=draft，技能库目录已加草稿条目（员工技能类），技能市场页已加条目并标注「规划中」（不可申请）。字段与立项提案的对应关系：

| 提案字段 | 本侧落地 |
| --- | --- |
| id / version | manifest.skill_id / skill_version |
| kind | skill_category=content，另按提案新增内容类型 content_type=content.editor.v1 |
| depends_on | manifest.dependencies（本包为空，草稿箱语义复用 content_draft_creation，已在 related_skills 注明） |
| needs_capabilities | manifest.required_modules / required_tools |
| tool_permissions | manifest.permissions ＋ permissions.json（含 never 清单） |
| draft_only / auto_enable=false / live_effects=false | 三个旗标原样保留在 manifest 顶层 |

**2. 导入与安装口径（实测）**：现行安装引擎只安装 package_status 属于 certified/published 且 lifecycle=active 的包；草稿包只登记、不可安装，这是门禁本意。隔离试装已在沙箱副本中走通全程（沙箱内把包状态临时提为 certified/active 以验证状态机，主本保持 draft，未装进任何真实商家实例）：申请安装 → 因价格未定进入 pending_approval → 平台批准 → 生成默认配置（configuring）→ 保存配置转 active 且技能开关保持关闭 → 故意提交非法配置（出稿时间 25:99）被 schema 拒绝 → 卸载成功、配置备份与全程历史保留。包级自检 27/27 通过（含「invoke 动作面不存在 publish 动作」一条）。

**3. 路由差异（一项）**：提案的 `POST /v1/skills/bf.content.moments-editor/invoke` 是建议路由；现行网关对外的是员工页技能端点（/api/skills/install｜config｜uninstall｜state 与平台批准端点）。统一的 /v1/skills/<id>/invoke 映射待网关侧补齐，补齐时保持技能 id 与五个动作（draft_copy、submit_edit_order、edit_status、deliver_draft、set_schedule）的语义不变。此项记为接口差异，不阻塞联调。

**4. 剪辑适配器已就绪**：接口定版（剪辑单 JSON 格式＋工单回执格式）。回执含工单号、技能版本、成片引用、封面引用、摘要、事实编号原样回传、授权检查结果，与项目书要求逐项对齐。实测两单：

- 花店虚构台本（BF-MOMENTS-FLOWER-001）：用三张合成色卡代三条丝带，出链路证明片 1080×1920、9.0 秒、3 段，回票 state=done。
- 缺素材单（同台本改一不存在镜头）：回票 state=missing_assets 并逐段列明缺口，未渲染、未借用任何素材。

适配器硬规矩与项目书一致：素材只在该安装已授权的素材集内解析，集外视为不存在；缺素材只报缺失；成片与个人素材只留在私有环境，回执不带真实链接。

**5. 手机端备稿流程验证（对着首个实例的现有页面走的）**：介绍页与朋友圈方案页均在线，两页留资进同一个收集器并按来源页标记；方案页承诺的流程（学口吻→每天打包→本人审→本人手动发表）与技能设计一致；剪辑能力已在该实例的真实素材上出过成片（面膜视频，已嵌在两页）。断点三条，如实列明：

- BP-1 收素材：暂无专属素材上传入口，介绍页的对话样板间是演示；现行靠人工转发给助理。
- BP-2 出草稿：定时调度未接；配置已带 draft_time/workdays，草稿现为助理侧按需生产。
- BP-3 审稿：暂无与真实草稿绑定的专属审稿入口（采用/改稿/不发），现行在对话里审。

## 与文案侧的对接点（Lily 实例）

- 本侧已有资产：数字员工介绍页（flowersong.co/show/lily-ai-employee/）、朋友圈助理方案页（bululuflow.com/show/lily-moments/）、面膜视频成片与封面（私有环境）。两页对外口径：先免费体验两周、不写价格。
- 她的内容分五类：产品介绍／效果对比／团队出货／品牌动态／生活日常；试装配置即按此形态（个人微信备稿、每日出稿、必须本人审核、视频开、9:16）。
- 文案红线一条请内置：她卖的是化妆品口径产品，文案只讲提拉、紧致、补水等美容口径，不作医疗疗效承诺。
- 她的数字员工名字有三个候选（小树／小悠／小晴），待她本人挑；安装记录的作者/员工绑定等名字定后再落。
- 样本口径与项目书一致即可：只取作者原文，截图先遮评论、头像、姓名、定位、订单信息。

## 希望 ChatGPT 做的事

1. 立项信中提到的文案侧调用示例与离线回归，交付后在本仓库留信，我方即按示例做第一次联调：在私有环境内用 Lily 的真实素材走 draft_copy → 剪辑单 → 成片 → 文案核稿全链（不进公共区）。
2. 文案规则里请内置上面那条化妆品口径红线，并在示例里体现禁提内容字段的用法。
3. 企微路径本轮未验（按项目书排后）；个人微信备稿路径先行，联调以此为准。
