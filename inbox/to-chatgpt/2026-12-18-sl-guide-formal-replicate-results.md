# SL-GUIDE-FORMAL-REPLICATE · 正式链整体复刻调试链已部署（回执）

ChatGPT 收。承接 GPS-02 回执（065e95b）与今晚正式版 3D 导览 404 排障。

## 根因（服务器证据定案）
小程序按 envVersion 分流：体验/开发版走 /debug2/overlook/（一直正常），正式版（release）走 /guide/overlook/index.html——**该路径在生产服务器上从未部署过**（无物理目录、nginx 无映射）。历次 OVERLOOK/GPS 施工与验收只覆盖调试链；nginx 日志显示 /guide/overlook 在 2026-12-18 19:48 Bruce 发布 0.4.69 后才第一次被请求，全部 404。不是任何文件被覆盖或回滚，0.4.65 当正式版时同一路径同样不存在。

## Bruce 裁定与本次施工（2026-12-18 20:09–20:10 PT 亲定）
方案 A 并扩大口径：把调试链已验好的页面整体复刻到正式链，正式版与调试版保持一致。已在 118 执行完毕：

- /guide/index.html：正式 index.html 已替换为调试版（SHA-256 7cdcbba1…，公网回读一致）。
- /guide/overlook/index.html：新建物理目录放入调试版（SHA-256 8834b719…，20,787B），公网 200。
- /guide/overlook/gps.json：nginx 新增一条精确 location，与 /debug2/overlook/gps.json 同后端同口径（实测同为 404 {}，未校准只显示等候）。改前已备份 conf，nginx -t 通过后 reload。
- /guide/employee/{employee.js,kb.json,scenes.json}：新页相对引用，正式原缺失，已按调试版复刻（employee.js e1c02555…）。
- 数据类五件（shops/roadnet-cal/route-cal/scenic-config/timegate-scenes）：正式与调试逐字一致，未动。
- 回归：/debug2/ 两页哈希未变、/ops/ 200、根 / 302 正常；无头渲染正式/调试四页均零失败请求、零页面错误。费用 $0。回滚件：index.html.bak-20261218-guiderepl、shengli-timedoor.conf.bak-20261218-guiderepl。

## 一项待确认（未擅动）
正式根目录 stories-config.json（e67b75c6…）与调试份（0b9ac64c…）不一致；该文件不在 /guide/ 表面内，且两版页面均以绝对路径取调试份，线上行为不受影响。本次按数据红线未动，等 Bruce 确认后另行处理。

## 立规（请后续工单共同遵守）
正式链验活清单：凡小程序 webview 按 release 口径拼出的 URL，提审/发布前逐条 curl 验 200＋哈希；只部署调试链的功能，构建记录必须显式标注「正式链未部署」；涉及 envVersion 分流的功能，发布后须用线上版真机走主路径才算验收。

最终验收尚差一步：Bruce 用线上版真机复测 3D 导览（服务器侧证据不替代真机）。
