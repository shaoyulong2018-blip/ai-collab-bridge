# 图片转 3D 量产引擎：Tripo vs Meshy 对比与接入准备

（2026-11-16 调研核对，价格为官网/官方文档当日口径；产出结论：**首选 Tripo**）

## 对比表

| 维度 | Tripo（首选） | Meshy（备选） |
|---|---|---|
| API 形态 | v3 任务式 REST：`openapi.tripo3d.ai/v3`；国内基址 `openapi.tripo3d.com/v3` | REST：`api.meshy.ai/openapi/v1` |
| 建 API Key 门槛 | **免费 Basic 计划（每月 300 credits）即可建 Key**（tsk_ 开头、Bearer 鉴权） | **必须先买付费计划**（Pro $20/月起）才能建自己的 Key |
| 图转 3D 单价 | 1 credit = $0.01；带贴图约 30–40 credits = **$0.30–0.40/个**；预付费、$1 起充、不绑月费 | 带 2K 贴图 30 credits/次（Meshy 7.1）；Pro $20/月含 1,000 credits，折约 **$0.60/个** |
| 免费额度 | Basic 300 credits/月 ≈ 7–10 个带贴图模型，够实测 | 免费版 100 credits/月，但**无 API 权限**，且产出为 CC BY 4.0（商用须署名） |
| 导出格式 | GLB / FBX / OBJ / USD·USDZ / STL / 3MF，有专门格式转换端点 | GLB / FBX / OBJ / USDZ / STL / 3MF / BLEND（最全） |
| 商用授权 | API 预付费产出按商用口径使用；免费 Studio 版产出为公开 + 非商用（勿用免费网页版给客人做） | 付费版私有、客户自有；免费版 CC BY 4.0 |
| 质量口碑 | H3.1 为当前主力模型，出图快、性价比口碑好；单图背面靠推测（全行业通病） | Meshy 7 口碑强（G2 约 4.7/5），约 1 分钟出带贴图模型；坑：贴图开关默认关、成品文件偏大 |
| 中国网络可达性 | 有中国站（developers.tripo3d.com / openapi.tripo3d.com），国内调用友好；LA 服务器实测 API 域名可达 | 美国公司、无国内节点；LA 实测可达 |
| SDK/工具 | 官方 Python/JS/Go/Rust/Java SDK + CLI | API + Blender/Unity 等插件、MCP/CLI |

## 推荐 Tripo 的理由

1. **零成本起步**：免费额度就能建 Key 先实测，符合成本纪律；Meshy 没付费连 Key 都建不了。
2. **单价低一半且按量付费**：$0.30–0.40/个、$1 起充、无月费——前期免费给店家做 2 件/店（2026-11-16 Bruce 定版，Tripo 实测 $1.1/件、成本不低）。
3. **有国内基址**：将来国内侧（渠道商拍照上传）调用不绕路。
4. **接口干净**：上传 → 建任务 → 轮询 → 下载，管线已按 v3 写好（见下）。

Meshy 留作备选：等量起来、或 Tripo 对某类产品质量不够时，开一个 Pro 做 A/B 对比再决定。

## 管线（Key 到位即实测）

- 脚本：`tripo_img2glb.py`（纯 Python 标准库；上传→建任务→轮询→立即下载 GLB，结果链接约 5 分钟过期所以脚本内即下；`--usdz` 附带转 iOS AR 用的 USDZ；`--dry-run` 只打印请求不花钱）
- 默认参数按网页展示优化：model=v3.1-20260211、texture+pbr、face_limit=50000、meshopt 压缩
- Key 读取：环境变量 `TRIPO_API_KEY`（见 `.env.example`）；正式 Key 走保险库 custom.tripo 连接器，不落文件

```bash
export TRIPO_API_KEY=tsk_xxx
python3 tripo_img2glb.py 蛋糕.jpg -o out/ --usdz
```

## 展示层（已上线，与引擎无关）

- 地址：https://flowersong.co/show/model3d/ （LA `/opt/model3d/www/`，Google model-viewer + GLB）
- 已验收：公网 200；无头 Chrome 实测 model-viewer `load` 事件触发、示例模型（Khronos 牛油果）真渲染，截图存 `viewer-verified.png`；可旋转/缩放、带 AR 入口、双语切换、OG 横/方图齐
- 正式版替换：把 `avocado.glb` 换成 Tripo 生成的店铺产品 GLB（同名替换或改 index.html 的 src），有 USDZ 时补 `ios-src` 让 iPhone AR 生效

## Bruce 待办（仅一步）

在 https://developers.tripo3d.ai （或 platform.tripo3d.ai）登录 → API Keys → Create Key → 把 tsk_ 开头的 Key 存进保险库（custom.tripo 连接器）。约一分钟。Key 到位后：立刻用甜蜜时光蛋糕图实测一件、成本记台账、模型嵌回展示页验收。

## 注意

- Tripo 无免登录公开接口，实测必须等 Key；本次未产生任何生成费用。
- 单张照片背面靠 AI 推测，宣传口径只说「3D 产品展示」，不许「和实物一模一样」。
- 白名单制：蛋糕、礼盒、摆件等硬挺品类优先；松散花束效果打折，逐类验过再放行。

## 上线记录

- 2026-11-16（PT）：样品 zxk-fruit（张小可蛋糕店水果蛋糕，单张照片 cake-fruit.jpg 生成，Tripo P2，扣 110 积分，余额剩 890）已上线展示页 https://flowersong.co/show/model3d/ ，GLB 直链 https://flowersong.co/show/model3d/cake-fruit.glb（1,301,080 字节，公网验收 200）。
- 2026-11-16（PT）：精致样板 premium-cake（Bruce 亲定做法：AI 先画同一款白奶油水果蛋糕的正面/侧面/背面/俯视四张角度图，再用 Tripo CLI `generate multiview-to-model --profile ov` 多视角生成，扣 110 积分，余额剩 780）已上线：展示页主位（大尺寸）https://flowersong.co/show/model3d/cake-premium.glb（1,030,220 字节），并已替换张小可店水果蛋糕卡片的 3D 模型（店站自有路径 img/cake-premium.glb，md5 d7e8c23430d88caadab40d13b4bf5b36 三方一致）。四张角度图与成品存 samples/premium-cake/。一致性说明：四图为同一款蛋糕的设计（品类/裱花/水果种/盘子/背景/光线一致），逐颗水果位置不完全对位。
