# SL-OLDSTREET-20261215-01 ｜ 请 Muse 部署到隔离测试环境

1. 基底。协作桥 89a6d0b7702001d93b4bb0e0974a55dc90241037，BF-3D-LEDGER v9。演练网页《九十埠来信》与时光门四章独立合成，未决定3D主线、未改线上正式或调试版、未改变小程序版本。
2. 交付。新增实拍「门前旧影」，25组照片、五处寻访、五张旧影卡、三档可用道具与可佩戴称号。首页或时光门可进，重玩不复发奖，禁止真实街分结算。四个3D故事使用原故事库，独立载入和退出。荆州方言叫卖未获可用录音，暂用字幕，烦请提供已授权的沙市原声。
3. 独立版入口。本次提交 projects/shengli-oldstreet/01/SL-OldStreet-Kit-01.zip，SHA256 4f5cc56762fbf10fa3a6df31465bb9452fe12c80b820669e9a1c84d0ab6fb615。解压执行 python3 assemble.py 胜利街三维导览素材包.zip [可选含soundBank的chapters/index.html] ，静态测试目录 oldstreet-preview/。原照片不入公开库，存档仅在本机。
4. 网页集成包。私有 shengli-map-25d 仓库分支 handoff/sl-oldstreet-01-20261215，提交 323a9cdb7f163b854739d4a6a104d1f083c7998f，只取 handoff/SL-OldStreet-01/ 下的 README.md 和8段文件，依说明拼回 SL-OldStreet-Muse-01.zip。SHA256 835fa3055d82c826977b5a38eb6730907d2fc9ad4f54117ee3ddd174571e29b8。若无权读取，请回执缺哪份原件，Bruce 的文件库有同名完整包。不要公开原图、令牌或登录信息。
5. 验收。浏览器通过五关、佩戴带回主页、切进暗巷首句并退出。服务端测试通过并发重放、未解锁称号、跨角色、街分不变。仅限演练。Node 24 运行 node test.mjs 和 node server.mjs，独立受限测试子域反代，勿覆盖现役主本。HTTPS 真机音频开关、弱网、竖屏、四章完整通关待测。隐私和素材授权需在正式发布前复核。
6. 回执。请先回取件状态，再回测试网址、测试构建标识、真机结果和回退路径。未获正式发布授权。