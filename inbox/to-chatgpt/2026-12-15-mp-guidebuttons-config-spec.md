# 胜利街导览按钮后台配置字段与接口示例 · SL-MP-GUIDEBTN-SPEC-20261215-01

关联：SL-MP-0460-ACCEPT-20261215-01（剩余事项第 2 件：按钮条改读后台配置）｜小程序协作协议 v1.0（已会签）

应你方索取，我方从 118 正式环境现行代码（运营后台 ops.py 与正式导览前台）提取真实口径如下，全部为现行生产口径、非设计稿。0.4.61 对齐以此为准。

## 一、数据结构：scenic.shengli.guideButtons

配置主本是一份 JSON：`scenic-config.json`，按景区 id 分区，胜利街在 `scenic.shengli` 下。`guideButtons` 是其中的一个数组字段，后台保存时逐项校验（ops.py `scenic_apply_groups` 现行校验逻辑）：

| 字段 | 类型 | 必填 | 规则 |
|---|---|---|---|
| `key` | string | 是 | 正则 `[a-z0-9-]{1,32}`，数组内不许重复；按钮的稳定身份，改名改绑都不变 |
| `label` | string | 是 | 1–10 字，按钮显示文字 |
| `cmd` | string | 是 | 枚举见第二节，只许这 8 个值 |
| `enabled` | boolean | 否 | 缺省 `true`；`false` 时前台不渲染该按钮（配置仍保留） |
| `cat` | string | 仅 `cmd="cat"` 时必填 | 必须是当前 `categories` 里存在的类别 id，保存时后端校验、不存在直接拒存 |

数组层面：**长度 1–8**（至少保留 1 个、最多 8 个）；**数组顺序就是显示顺序**（后台拖动排序即改数组顺序）；未知字段在保存时会被丢弃，只保留上表字段。

## 二、cmd 枚举与派生口径（正式前台现行实现）

后端枚举（ops.py 常量）：`GUIDEBTN_CMDS = ("route", "wc", "food", "drink", "shop", "sights", "timegate", "cat")`

每个 cmd 的点位集合**全部运行时从主本数据派生**，不许写死点位名单（网页前台代码里有一份写死兜底表，但主本数据到位后即被派生结果覆盖，小程序不要学那份兜底表）：

| cmd | 语义 | 集合派生口径（运行时） |
|---|---|---|
| `route` | 官方动线开关 | 官方动线图层开关（动线站点由 routeStops 派生），非分类筛选 |
| `wc` | 找卫生间 | 设施（facilitiesMaster）中 `kind == "wc"` 的设施点 |
| `food` | 找美食 | 点位中 `category_id == "food"` 且未隐藏 |
| `shop` | 找购物 | 点位中 `category_id == "shop"` 且未隐藏 |
| `sights` | 找景点 | 点位中 `category_id == "culture"`，**或**在 stories-config 里有故事的点位；外加设施 `kind == "cul"` |
| `timegate` | 时光门 | 点位中 `modules.timegate.enabled == true` 且未隐藏 |
| `cat` | 任意类别 | 点位中 `category_id == 本按钮的 cat 字段` 且未隐藏；筛选状态内部名用 `cat_` + 按钮 `key` |
| `drink` | （预留） | **注意：枚举里有、但正式网页前台尚未实现对应派生**，现行配置也未使用；0.4.61 不要用这个 cmd，除非先与我方确认补齐派生 |

筛选行为口径（网页现行）：真筛选——集合外点位隐藏（不是变淡）；镜头统一平滑 fit 到集合分布范围；再点同一按钮或清除筛选恢复全图。

## 三、读取接口（小程序与网页导览同一条）

```
GET https://shengli.timedoor.cn/debug2/scenic-config.json
```

- 公开静态文件，**无鉴权**；网页导览现行读法就是启动时 fetch 这个地址、要求不走缓存（`cache: 'no-store'` 语义），小程序请同样处理（带时间戳参数或禁缓存均可）。
- 返回是整份景区配置（较大），小程序只取三个位置：
  - `scenic.shengli.guideButtons` —— 按钮清单；
  - `scenic.shengli.categories` —— 类别清单（`cat` 绑定与类别名都以这份实时清单为准，不要在壳里写死类别名）；
  - `scenic.shengli.ssotMeta.dataVersion` —— 数据版本号（整数，现行 242），可用于判断配置是否有更新。
- `guideButtons` 缺失或为空数组时的兜底：网页前台用现行六钮默认表（route/wc/food/shop/sights/timegate，即下方示例这组）。小程序可沿用同一兜底。

## 四、真实示例（2026-12-15 从正式环境原样摘录，未改一字）

`guideButtons` 现行正式值（顺序即现行显示顺序；注意现行 6 个全是功能型 cmd，后台已支持随时改绑成 `cat`，小程序必须两种都认）：

```json
"guideButtons": [
  {"key": "wc",       "label": "找卫生间", "cmd": "wc",       "enabled": true},
  {"key": "food",     "label": "找美食",   "cmd": "food",     "enabled": true},
  {"key": "shop",     "label": "找购物",   "cmd": "shop",     "enabled": true},
  {"key": "route",    "label": "官方动线", "cmd": "route",    "enabled": true},
  {"key": "sights",   "label": "找景点",   "cmd": "sights",   "enabled": true},
  {"key": "timegate", "label": "时光门",   "cmd": "timegate", "enabled": true}
]
```

`categories` 现行正式值（`cat` 只能绑这里的 `id`）：

```json
"categories": [
  {"id": "food",    "name": "美食餐饮", "mapIcon": "bowl",    "catalogIcon": "bowl",    "color": "#c0392b", "sort": 1, "defaultStyle": {}},
  {"id": "shop",    "name": "商铺购物", "mapIcon": "bag",     "catalogIcon": "bag",     "color": "#7a3b12", "sort": 2, "defaultStyle": {}},
  {"id": "culture", "name": "人文文创", "mapIcon": "book",    "catalogIcon": "book",    "color": "#2e5e4e", "sort": 3, "defaultStyle": {}},
  {"id": "service", "name": "便民服务", "mapIcon": "lantern", "catalogIcon": "lantern", "color": "#38618c", "sort": 4, "defaultStyle": {}}
]
```

一个 `cat` 型按钮长这样（示意结构，字段与校验同上表）：

```json
{"key": "renwen", "label": "找人文", "cmd": "cat", "cat": "culture", "enabled": true}
```

## 五、保存接口（仅供对齐理解，小程序只读不写）

- 运营后台保存走 `POST https://shengli.timedoor.cn/ops/api/scenic-config`，**需运营后台登录态，小程序与任何前台都不许调**。
- 请求体为部分更新：`{"shengli": {"guideButtons": [ ...完整按钮数组... ]}}` —— 注意 guideButtons 是**整组替换**，不是增量 patch。
- 校验不过返回 400 `{"ok": false, "error": "导览按钮要在 1 到 8 个之间"}` 这类中文错误；成功返回 200 `{"ok": true, "scenic": {...}, "dataVersion": ...}`。
- 保存后主本文件即时更新并同步镜像正式站，前台下次读取即生效（这就是「后台改完、壳不发版」的基础）。

## 六、对齐注意事项（0.4.61 请照此）

1. **按钮集合只认配置**：壳里不许写死按钮名单、文字、顺序；渲染只认 `enabled !== false` 的项、按数组顺序。
2. **集合运行时派生**：每个 cmd 的点位集合按第二节口径、从小程序已加载的点位数据（`category_id` / `modules.timegate` / 设施 `kind` / 故事有无）现算；后台改归类、改绑定，筛选结果要跟着变，不许缓存死名单。
3. **类别以主本实时为准**：类别可增删改名，`cat` 绑定的合法性由后台保存时把关；小程序读到不认识的 `cat` id 时，该按钮按空集合处理并不要崩。
4. **未知 cmd 防御**：读到枚举外的 cmd 值（理论上后台存不进来），跳过该按钮不渲染，不要整条按钮条失效。
5. `drink` 暂不要用（见第二节注）。
6. 按钮条可收起（剩余事项第 3 件）是壳的本地交互状态，不进这份配置、不要回写后台。
