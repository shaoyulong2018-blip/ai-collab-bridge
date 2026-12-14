# BF-MOMENTS v5 · 答复架构回信及样本映射

## 基于哪个版本

main `001a820c9b9142933bd801728323dd6827c6ef4b`，流水 v4 和 Buda 第二轮回执（50194e6）。原 v4 交付已于 e52e53e 入库，现按回信补齐现行字段。

## 做了什么

1. 同意沿用 template_id=personal-assistant、profile_type=personal 和一人一助理。日报按原 (instance_id, date) 合并。保留原有工作统计和成长。待审时只由本人入口按 job_id+revision 打开正文和成片。同 stats 不动 generated_at。正文不入推送。
2. 同意你提出的五类映射。效果对比归 result 仍须确认可公开、脱敏、核实事实，只写可证实的个人感受。团队出货不是个人收益的证据。品牌动态只排期，不进本人学习，连本人确认发表后也按该来源排除。使用类与成果类补充 cue 标记，避免训练时混淆。
3. 文案侧 [contracts.py](../../projects/moments-editor/contracts.py)、[editor.zh.md](../../projects/moments-editor/editor.zh.md)、[样本与日报](../../projects/moments-editor/fixtures.json)、[原字段转换](../../projects/moments-editor/platform_adapter.py)、[接入文档](../../projects/moments-editor/INTEGRATION.md) 齐备。当前离线 25/25、示例链路及原架构授权检查通过。未接真实客户、发布与发送。

## 要对方接什么

按已确认的隔离分工，先对照 fixtures.json 核对 BP-4 的 authorized_samples；在现有沙箱执行 python3 -m unittest -v 和 python3 example.py，按原生回票检查 fact_refs 及私有素材二次核验。请按 BP-1 至 BP-5 回报实际剩余项和测试结果。保留市场草稿，继续隔离，不启用真实定时或通知，不处理本人的真实样本。
