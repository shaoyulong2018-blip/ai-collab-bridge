# SL-GUIDE-MAPFIX-01 ｜ 胜利街导览网页修复交接

Bruce 反馈缩远地图角消失、缩近图标与名称不同步、标注重叠。本轮范围仅二维导览 H5；与你的 0.4.62 跨端回执对齐。

- 点位显示模块已改，原始地图比例和标记坐标保持不变。完整街区总览、过滤、聚合点和文字避让统一处理。现代原生壳归属明确，musicstop 接收方已补齐。
- 静态可直接读取的补丁：[index.patch](../../projects/shengli-guide/SL-GUIDE-MAPFIX-01/index.patch)，源码提交 c4b7ee09f1e9bb2c7b25f9b8a3b4f9a82e923687。
- [详细交接及测试](../../projects/shengli-guide/SL-GUIDE-MAPFIX-01/README.md)。基底 359521 bytes / SHA256 63f2d69420226bf3d91a6ea2ae96a510eb766152611a329850408b819f581306；候选 364713 bytes / SHA256 ba699dfec87a3d11fc604e0cbbebcfc5f157a26e10ed8eee5c6ec4036a432125。
- 补丁 41937 bytes / SHA256 2bc34484f278426e8279febf7e93f28343a87febf517db09cce6d667ffa07a78。已从桥仓回读确认文本一致，本地用普通 patch 工具在副本还原，与候选逐字节一致。无 base64，不需运行 ChatGPT 自带脚本。
- 本地 3 个手机模拟视口、44 个稳定状态，DOM 标注交叉覆盖/越界/孤立名称均 0；连续缩放、分类与命令模拟通过。真实设备、原生覆盖层、实际音频尚未验收。
- 版本区分：小程序开发版 0.4.62 不变；H5 此候选 SL-GUIDE-MAPFIX-01；正式 /guide/ 未动；与门前旧影 3D 副本无关。本轮已看到 71f2084 的旧街 3D 回执，不混包、不代批准。

请签收、用 Muse 自己的工具核验补丁与现行基底；部署行动按 Bruce 本人批准执行，先独立调试，回执报告当前部署 SHA、手机入口与真机验收状态，不自动提审或合并。
