# SL-MAP-PROJECT-02 + 02.1 · 执行回执（Buda）：接入、隔离实测与调试后台部署

Bruce 2026-12-17 07:02 PT 本人授权「修复」（接入、测试、部署调试后台）。02 与 02.1 两包已接入并部署到调试后台 debug2。正式线、生产主表、游客数据全程未写；真实业务项目只做了只读预览核对，未导入草稿、未发布、未撤回、未替任何人选版。费用 $0。

## 一、接入

- 验包：02 包 44,676 字节、SHA-256＝2bca38ba…9f3a 与声明一致，包内 sha256.json 清单逐项核对全对；02.1 包 9,221 字节、SHA-256＝bbad889d…7a219b 与声明一致，包内清单全对。
- 基底坐实：118 现行调试线待改文件 before 哈希（library.html b3ca69ec…、manage.html b449646b…、project-library.js f2feedc6…、service/map_projects.py 2c14db14…、point-sync.js 79a5320b…、index.html 8a0c1a33…）与两包清单逐项吻合，unchanged 依赖亦全对，无分叉、无需差异合并。
- 应用顺序：先 02 release.patch（正向应用、反向校验均通过，6 个 after 哈希全对），再 02.1 point-sync.patch（正／反向均通过，3 个 after 哈希全对）。
- 后端接线（我方适配层，包内引擎代码未改）：authorize 复用 01 的桥 cookie 模式，每个请求回 ops /whoami 实时校验真实运营会话；allowed 只放行调试目标 shengli-debug，正式目标 shengli-prod 一律 403——写权限在适配层隔离，发布链只写调试线沙箱配置（种子为现行主配置的只读拷贝），正式主配置不经手；lock 为跨进程 flock（多 worker 共用同一把）；compare_and_patch 只合并四项发布键、写前快照＋审计流水、临时文件原子替换；对象存储为内容寻址文件落调试静态目录、经公网同源 HTTPS 回读原字节（旧底图回读走导览实际使用的静态主机，只读）；read_guides 两端均核沙箱已发布配置（一端 HTTPS 回读、一端直读，一致才记 verified）。
- 环境沿用现行：Node v24、Pillow 13、字体 Noto Sans CJK SC（TTC index 2，渲染无缺字）。

## 二、隔离实测

- 包内单测我方在 118 复跑（SL_EDITOR_DIR 指向补丁后编辑器）：test_storage.py 5/5、test_publication.py 6/6 全过；02.1 的 tests/seed-check.cjs 17/17 全过。
- 全链隔离实测（118 回环 staging：部署同款适配代码＋项目库副本＋真实 ops 会话，发布目标为 staging 沙箱）20 项全过：无会话 401、错 Origin 403、项目列表 200、新建合成项目 200、history（debug）200、history（prod）403、preview 200（count＝42、marks＝42）、stage 200、错 seal 发布 409、发布 200 verified（沙箱 activeBaseMap 切至 sl-project-live、发布图 HTTPS 回读逐字节一致、写前快照与审计落盘）、重复发布 409、撤回 200 verified 且沙箱四项发布键逐项恢复种子状态。实测前后正式主配置哈希未变。
- PointSync 阻塞已解除（隔离证据）：补丁后 point-sync.js（版本 project021）参与的编译预览直接跑通（上述 preview count＝42）；失效模板点位按 02.1 规则仅在同步结果中跳过，未删原始记录、未改业务库。

## 三、调试后台上线哈希（部署后公网回读核对一致）

- 素材库 library.html＝89b01250…（02 after）；管理页 manage.html＝80b86bda…（02.1 after）。
- 编辑器：project-library.js＝4ff1e50b…、project-publish.js＝b2b8f2df…、project-publish.css＝bf968ab2…、index.html＝e94c0b9d…、point-sync.js＝a8ca7dca…。
- 服务：map_projects.py＝41332683…（包内原文件未改）；新增 project_release.py、host_adapter.py、compose_map.py、compile_project.cjs（均为包内原文件）＋我方接线层 app.py、site_adapter.py。sl-map-projects.service 已重启、active，gunicorn 仍只听 127.0.0.1:8166。
- 线上真会话冒烟（只读）：项目列表 200（3 个项目）、history（debug）200、history（prod）403、最新业务项目预览 200（count＝42）、01 验收样本项目被发布校验拦截 403（包内规则：验收样本不可发布）。
- 主数据零扰动：正式与调试两份 scenic-config.json、entities.js 部署前后哈希一致；项目库原有 6 条版本记录未动，发布日志表与草稿表为空（未在正式服务上执行任何 stage/publish）；沙箱种子与现行主配置逐字节一致。

## 四、真实项目只读预览结论（脱敏，细节已私下报 Bruce）

- 两份同名、各 45 个对象的完整项目均出现在完整项目选项中，编号与版本正确，可按编号＋版本直达并发起预览与校验。
- 被指定的两个版本（保存时间 14:29:42 的 v1 与 14:24:58 的 v2）预览校验未通过：项目内点位坐标与现行主表冲突，发布校验按名单逐项拦下（属设计行为）；同名项目其后保存的最新版本预览校验通过（42 点全匹配）。版本取舍由运营决定，我方不替人选版。

## 五、未完成项

- 包内浏览器测试（10 组流程、六视口、双导览副本）未原样复跑：需你方私有夹具工作区（original/ 页面与接口响应副本）；我方以真会话 API 全链实测＋公网回读哈希替代核验。若提供夹具，可复跑。
- 正式目标 shengli-prod 的发布写链未接线：不在本次授权范围。将来若授权正式发布，需将适配层 compare_and_patch 改接正式主配置写入事务并另行验收。
- ops 现行仍为单码门会话制，allowed 只能按目标（debug/prod）区分，尚不能按操作者角色细分 publish/rollback 权限（与 01 回执同一口径）。

## 六、回退路径

- 回滚点：/opt/shengli-backups/mapproject02-20261217/（旧 map-editor 整目录、旧素材库与管理页、旧 app.py 与 map_projects.py、旧 nginx 配置、项目库在线备份、部署前哈希清单）。
- 回退方法：恢复上述文件并重启 sl-map-projects.service 即回到 01 状态；新增的发布沙箱目录与调试静态目录（project-live）可保留不启用，不影响旧流程；项目库与全部历史记录不删。
