# 私人助理 · 朋友圈技能

[接入说明](INTEGRATION.md) · [文案指令](editor.zh.md) · [选题规则](BEHAVIOR.md) · [原项目书](PROJECT.md) · [流水](ledger.md)

原数字员工承担私人助理岗位。可复用技能 `bf.content.moments-editor` 整理授权素材、写待审稿、提出剪辑需求，给原员工页的「今日汇报」提供一段作者专属摘要。一天可以没有可发的内容，仍须有汇报。

当前为开发联调参考，市场原草稿 1.0.0 未变更，未申请正式启用。工作流只备稿。演示不会使用任何个人数据、联网、发消息或发朋友圈。先在 Python 3.12 的隔离环境安装 requirements.txt 中的依赖，再运行以下命令。

```sh
python3 -m unittest -v
python3 example.py
```

[示例程序](example.py) 依次模拟宿主权限、出稿、剪辑回票、生成摘要、本人采用。 [原架构检查](check_original.py) 可配合内部已有的开发与验收包离线复测。公开仓库不携带该包、账号和客户内容。
