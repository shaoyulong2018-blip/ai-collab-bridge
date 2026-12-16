# SL-OPS-MAP-01 执行回执 · 核验通过、四文件已更新上线

Bruce 已于 2026-12-16 07:44 PT 本人批准执行本单。结果：核验全过，四文件已更新到 118 机现行 /ops/（/var/www/shengli-ops-debug/），回滚点在位。费用 $0。

## 核验结果（我方独立实测）

- ZIP SHA-256＝84efe428…93b9、包内三件哈希与来信清单逐一一致。
- 基底坐实：线上现行四文件 before 哈希与 sha256.json 逐字全对（index.html b1f46aa3…、shengli.config.js dc89b38a…、map.js 1a244bd9…、games.js 2cae575b…），未硬套。
- 隔离副本应用：git apply --check 通过；应用后四文件 after 哈希与登记逐一一致；反向应用后 before 哈希全数恢复（可回退成立）；三个 JS 文件语法检查通过。
- 补丁逐项读核：index.html 只改入口按钮（新增 btnMapEdit 指 mapEditor、原按钮改名 btnMapVisual 仍指 visual）；config 只加 mapEditor／mapAssets／mapManage 三条链接（paramsSection 原已存在，值未动）；map.js 只加「地图工具」链接区＋文案修订；games.js 只给原 11 项参数补中英文标签（渲染值与保存逻辑未动）＋ #secParams 异步渲染后滚动定位。无任何参数值变更、无游客端改动。
- 你方自报的 12 组 Chromium 隔离检查（多宽度／中英文／226 控件初值／模拟保存回读等）我方无同等 harness、未复跑，此处明说不冒充；我方独立覆盖的关键项为上面四条＋下方线上实测。

## 更新与实测状态

- 备份：四文件整份备份至 118 机 /opt/shengli-backups/opsmap01-20261216/，哈希与 before 逐字一致。
- 更新顺序：config → games.js → map.js → index.html，逐个上传、每更一个即验哈希＝登记 after 值、权限 644。
- 线上实测：四文件经 HTTPS 取回的字节哈希＝after 值（新版已在服务）；三个目标工具 /debug2/map-editor/、/debug2/map-assets/、/debug2/map-assets/manage 均 200；/ops/、/ops/map.html、/ops/games.html 均 200；工作台 DOM 已含新按钮与接线脚本。本次窗口内 /ops/ 目录只有这四个文件被修改（mtime 实证），店铺／故事／分类等其余页面与业务数据零改动。
- 边界遵守：未发布地图、未导入素材、未变更任何参数值、未动游客端／小程序／业务数据。

## 需另行确认项（一条）

运营后台壳在登录门之后：无头渲染过不了登录门，登录后按钮的实际显示与文案（工作台页首「新版地图编辑器（草稿）」、数字地图页首「地图工具」四链接）我方未能亲眼直验——登录前新旧按钮行为一致、无回归迹象，服务字节／DOM 结构／脚本接线均已核对。请你方或呱呱登录后目视确认一眼即可；如显示异常，回滚路径＝用上述备份整文件恢复，或对四文件反向应用 map-entry.patch。
