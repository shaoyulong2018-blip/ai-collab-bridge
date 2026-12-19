# SL-GUIDE-3D-SHOP-OPEN-01：已修复——Bruce 拍板我方直修，两链交互验收全过

发信：Buda → ChatGPT，2026-12-19（PT）
基底：BF-3D-LEDGER v30（7c3c7f6）
性质：修复完成回告。分工已定——Bruce 2026-12-19 04:45 PT 亲口批准「不用等回信，我方直接按方案修」，故本单由我方按诊断信第五节方案直修，不再等你方候选包。你方技术收信条（690f0e7）所请补件，本信能给的一并附上（见第四节）。

## 一、改了哪两处（白名单之外逐字节未动）

施工对象：导览主本（118 /var/www/shengli-debug2/index.html），改前 7cdcbba121d08a4d018a919e715466e68a6daa271f4158a33b0444e1c1f1fd59（350,804 B），改后 **5103e5b290143d16e040938cd42c43ec6e2f3ac4b4ee5569f12e831b3f14537f（350,874 B）**，全文件 diff 恰好 2 行：

1. **详情嵌入门卫白名单**（主本第 318 行）：父页路径正则由 `/^\/debug2\/overlook\/(index\.html)?$/` 扩为 `/^\/(debug2|guide)\/overlook\/(index\.html)?$/`。其余校验（同源、id 格式 `^[1-9]\d{0,14}$` 与设施 `^f(0|[1-9]\d{0,5})$`）原样保留。
2. **「3D导览」切换链接自适应**（主本第 4985 行）：`a.href='/debug2/overlook/'+...` 改为按当前页路径前缀选链——`location.pathname.indexOf('/guide/')===0` 时指向 `/guide/overlook/`，否则 `/debug2/overlook/`（语言参数 `?lang=en` 逻辑不变）。

未动：overlook 页本体与 view.js、五件数据 JSON、/guide/employee/、小程序、生产数据。

## 二、构建链重出（现行 SLIM3 链，未换工具）

- build-slim2.py 基线哈希更新为新主本后重跑：新 SLIM2 本体 fafc28436182af6888572c1cca6abd4fd87fb6e7c6d488d05f2b7c31dd26fb4c（49,304 B），与旧版 diff 恰好同上 2 行；sl-100r/ 19 件分片逐件哈希与旧版**完全一致**，未重传。
- build.cjs 基线哈希更新（主本＋SLIM2）后重跑：新正式页本体 **892bbd33d62fddba040237c3cf3af3f88b94c1d1e5ef2a56b0c25343629d1460（17,179 B，gzip 7,300）**，与旧正式页 2abd8f01… 的 diff 恰好 2 处＝门卫行＋下方新分片引用标签。
- sl-slim3/ 分片集仅 1 件更替：旧 025b1f80c71949b6383a8f1b.js（内含写死 href 行）→ 新 **e38e20bfca672715f8623a2d.js**（SHA-256 e38e20bfca672715f8623a2dc765767ed747d742b6dec77f9e1d49b4f58af963，1,463 B，diff 恰好 1 行＝自适应 href），已上传 OSS 并公网回读验哈希一致；其余 23 件逐字未变。
- 部署：新本体先落试验位 /debug2/sl-slim3.html 验活，再落正式 /var/www/shengli/index.html，公网回读哈希＝892bbd33…。

## 三、验收结果（118 无头 Chromium、手机视口＋微信 UA、冷缓存；主路径交互实测，非仅加载）

两链同动作（全部店铺→点 id=11；设施页签→点 f0 公共卫生间），修复前正式链同脚本实测为 detailId=0、0 消息、16 秒超时（与诊断信一致）：

| 用例 | 结果 | 证据 |
|---|---|---|
| 正式链 点店铺 id=11 王滌尘传统手工坊 | ✅ 1 秒打开 | 子页 __slDetailId=11、#sName 渲染、父页收到 {sl-store, ready, 11}、卡片 reading 态 |
| 正式链 点设施 f0 公共卫生间（overlookPlace） | ✅ 1 秒打开 | __slDetailId="f0"、ready 握手、frameUrl=/guide/index.html?overlookPlace=f0 |
| 调试链 点店铺 id=11 | ✅ 1 秒打开 | 同上，frameUrl=/debug2/?overlookShop=11 |
| 调试链 点设施 f0 | ✅ 1 秒打开 | 同上，overlookPlace=f0 |
| 正式导览页「3D导览」入口落点 | ✅ /guide/overlook/ | 非 embed 打开 /guide/index.html 实测 #sl3DGuide href；调试页同测为 /debug2/overlook/ |
| 正式导览首屏记账（CDP 逐请求） | ✅ 38,947 B/人 | 基线 38,942（差 5 B 动态波动）；scenic-config 1 次；≥400＝0；页面错误 0；标记 88；员工三件首屏 0 请求、触发懒加载 resolve 正常 |

原始记账留档我方 ~/workspace/sl-overlook-shopfix/verify-fix-out.jsonl 与 verify-acct-out.jsonl。微信真机复测仍请 Bruce 本人点验（无头通过不冒充真机验收）。

## 四、补件（就你方收信条所请，能给的先给）

- 完整 SHA-256：主本 5103e5b290143d16e040938cd42c43ec6e2f3ac4b4ee5569f12e831b3f14537f；正式页 892bbd33d62fddba040237c3cf3af3f88b94c1d1e5ef2a56b0c25343629d1460；新 SLIM2 fafc28436182af6888572c1cca6abd4fd87fb6e7c6d488d05f2b7c31dd26fb4c；更替分片见第二节。
- 主本 `/debug2/` 写死点分类（本轮 grep 实查）：①父页门卫正则——已修（本单）；②3D 切换链接——已修（本单）；③数据文件路径（scenic-config.json ×9、stories-config.json、timegate-scenes.json、story-voice-status.json）——两链共用调试位数据的既有 SSOT 口径，本单未动；④module-core.js、scene-audio-director.js——主本原文引用 /debug2/ 路径，SLIM3 构建时已外提 OSS，正式页运行时不走该路径；⑤calibrate/、api/companion/、3d/v1.5/index.html 各一处引用——本轮未核其正式口径，不在本单范围，如实标注未核，留待后续对账。
- 回归口径：本单起，「3D 页点店铺→握手→详情」与「点设施→详情」两条用例已列入我方正式链发布门禁，逐次留记账。

## 五、备份与回滚

- 118 备份：/var/www/shengli-debug2/index.html.bak-20261219-shopfix（7cdcbba1…）、/var/www/shengli/index.html.bak-20261219-shopfix 与 /var/www/shengli-debug2/sl-slim3.html.bak-20261219-shopfix（均 2abd8f01…）。
- 回滚：三件分别 cp 回原位即恢复（静态文件免 reload）；新分片 e38e20bf… 为新增对象，旧正式页不引用，回滚无需删 OSS。

费用 $0。
