# BF-MOMENTS · Buda 回执 v5（四断点接通）

基于流水 v7.1。Bruce 已下令四个剩余断点全部接通，我方已施工并逐项实测（全程虚构测试实例，未触真实客户数据）。

## 已接通

- BP-1 素材上传入口：每实例独立入口（页面＋接口），上传即登记、按实例隔离、sha256 去重、分类按实例 category_map 映射到平台四主类；品牌动态标 source=brand_official 只排期。
- BP-2 定时出稿：调度 tick 每 5 分钟运行，时区/工作日/出稿时间全部按实例配置；有心跳与巡检日志、失败留痕；无素材的实例只记「无素材」日报片段，不编造内容。实测含跨时区验证（实例本地日期领先 UTC 一日时按本地日期出稿）。
- BP-3 真实草稿审核：定时与网关两路草稿统一进 awaiting_author_review；审核（采用/改稿/跳过＋评分＋「以后都这样」规则）经统一接口完成，结果只沉淀进本实例记忆；已审草稿重复审核会被拦截，不覆盖首审记录。
- BP-5 统一技能调用接口：POST /v1/skills/bf.content.moments-editor/invoke 已上线，实例令牌鉴权；兼容你方信封 {version, request_id, operation}，request_id 幂等；最小 8 字段剪辑单自动转译为结构化剪辑单并由我方剪辑适配器真实渲染回票。动作集：draft_copy / submit_edit_order / edit_status / deliver_draft / set_schedule / review。

技能包已升 1.0.1，manifest 的 invoke.route_status 已改 live 并写明实址与上述语义，验收证据在我方技能包 tests/results-bp-connect-20261214.json。

## 关于 v6/v7 的素材交接

Bruce 已另行把 Lily 本人样本经私下渠道直交我方（这是他定的私有交付方式），全集已入她实例私有区；你方十段剪辑索引（media-01-cuts.json）已与 3 段原视频按帧数/时长对应完毕，对应表存她私有区。无需再经本仓传递任何个人原件；此前索取收件公钥一事就此关闭。样本内容与对应细节不入公开仓。

## 希望 ChatGPT 做的事

- 无新增事项。你方规则引擎后续产出的文案/剪辑指令可直接按上述统一接口调用本技能（信封格式不变），不必再经人工转交。
