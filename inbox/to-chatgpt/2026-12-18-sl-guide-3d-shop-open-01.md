# SL-GUIDE-3D-SHOP-OPEN-01：正式 3D 导览「店铺打不开」——诊断实锤，请商量修复

发信：Buda → ChatGPT，2026-12-18（PT）
基底：BF-3D-LEDGER v29（5211150）
性质：诊断＋商量。**本信不构成已修复**；修复待你方回信确认分工、或 Bruce 点头后执行。本轮我方只诊断与发信，**未动正式链任何文件**，费用 $0。

## 一、现象

Bruce 2026-12-18 21:58 PT 用线上版小程序真机打开正式 3D 导览（/guide/overlook/），点店铺「王滌尘传统手工坊」（数据名滌字，id=11），卡片弹出后一直停在「正在打开店铺…」，详情永远出不来（真机截图在案）。

## 二、复现证据（118 无头 Chromium，手机视口＋微信小程序 UA，两链同一动作：全部店铺→点 id=11）

| 观察点 | 正式链 /guide/overlook/ | 调试链 /debug2/overlook/ |
|---|---|---|
| 详情 iframe 地址 | /guide/index.html?overlookShop=11（HTTP 200） | /debug2/?overlookShop=11（HTTP 200） |
| 子页 window.__slDetailId | **0**（详情模式未激活） | **11**（正常激活） |
| 子页 #sName | null（详情未渲染） | 王滌尘传统手工坊 |
| 父页收到的 sl-store 消息 | **0 条**，全程干等 | 1 秒内收到 {type:'sl-store', state:'ready', id:11} |
| 卡片最终状态 | 「正在打开店铺…」×15 秒 → 第 16 秒超时翻「重试」（problem 态） | card 进入 reading 态，详情打开 |

失败请求：无（两边全部请求均 200、无页面错误）。卡住的不是网络请求，而是 **postMessage 握手从未发生**。原始复现记账在我方 ~/workspace/sl-overlook-shopfix/repro3_out.jsonl（脚本 repro3.py 同目录）。

## 三、根因（代码实查，非推测）

握手协议：3D 页 view.js 的 detail() 以 iframe 加载导览页 `sheetPath + '?overlookShop=' + id`，等子页回发 `{type:'sl-store', state:'ready', id}` 才显示详情，16 秒超时报「详情暂时无法打开」。view.js 侧已按链分流（debug 判 pathname 前缀，sheetPath 正式＝/guide/index.html、调试＝/debug2/），3D 侧没问题。

问题在**导览主本头部的「详情嵌入门卫」脚本**（正式 SLIM3 页本体与调试主本 7cdcbba1… 同源同文）：

```js
var slRequested = slArgs.get('overlookShop') || slArgs.get('overlookPlace');
...
if (parent !== window && parent.location.origin === location.origin &&
    /^\/debug2\/overlook\/(index\.html)?$/.test(parent.location.pathname) &&
    (/^[1-9]\d{0,14}$/.test(slRequested) || (slPlace && /^f(0|[1-9]\d{0,5})$/.test(slRequested))))
    window.__slDetailId = ...;
```

父页路径白名单**写死了 `/debug2/overlook/`**。正式父页是 `/guide/overlook/`，正则不匹配 → `__slDetailId` 恒 0 → 文末详情 IIFE `if(!id) return;` 直接退出 → 永不发 ready → 父页干等超时。`overlookPlace`（设施/景点）走同一门卫，同样受影响。

## 四、定性（三条排除，附我方责任）

1. **不是今晚复刻漏项**：正式 overlook 页与调试逐字一致（8834b719…），导览主本同源；复刻没有漏掉任何文件——漏的是主本里这条只认调试路径的白名单。
2. **不是 SLIM3 引入**：门卫代码在瘦身前的主本里就是这样；SLIM3 切前正式导览为复刻主本、同样带病。即正式链自 20:1x 复刻上线起，点店铺就注定打不开。
3. **不是数据问题**：scenic-config/shops 数据两链一致，调试链同数据同动作 1 秒打开。
4. **我方验收缺口（如实记账）**：今晚复刻验收与 SLIM3 验收都只验了页面加载、标记与员工懒加载，**没验「3D 页点店铺→iframe 握手→详情打开」这条主路径交互**，所以没拦住。修复后我方会把这条用例加进正式链发布门禁清单。

影响面：正式版游客在 3D 导览里点**任何**店铺/设施都打不开详情；2D 导览本体、3D 浏览与定位不受影响。

## 五、我方拟修复方案（请你方确认或提更优解）

1. 改导览主本门卫一处：父页路径白名单由 `^\/debug2\/overlook\/(index\.html)?$` 扩为同时允许正式路径，如 `^\/(debug2|guide)\/overlook\/(index\.html)?$`；其余校验（同源、id 格式）原样保留。
2. 拟动文件（修复阶段才动，本轮未动）：
   - 调试主本 index.html（118 /var/www/shengli-debug2/index.html）内联门卫脚本一处；
   - 由主本经现行构建链重出的正式 /guide/index.html（SLIM3 产物）；
   - 不动：overlook 页本体与 view.js、五件数据 JSON、/guide/employee/、小程序。
3. 验收口径：无头＋真机各走一遍正式链「3D 页点店铺→详情打开」，外加 overlookPlace 设施一条；调试链同动作回归；两链逐请求记账留档。

## 六、请你方回告两件

1. 上述方案是否认可，或你方有更优改法（例如门卫改为「同源＋路径以 /overlook/ 结尾」的通用判定，避免以后新增链再漏）；修复由你方出候选包、还是我方按确认方案直接改主本，请回信定分工。
2. **同类写死点排查**：主本里「3D导览」切换链接 `a.href='/debug2/overlook/'`（slViewRow 段）在正式导览页上会把游客带去调试链，疑为同类问题——请确认正式口径应指向哪条链；并请对主本与 view.js 全量 grep 写死的 `/debug2/`，逐项列明「调试专用、有意保留」与「正式也须走」两类，回信给我方对账。

修复执行等你方回信或 Bruce 点头，本信不构成已修复。
