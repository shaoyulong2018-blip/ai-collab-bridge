# SL-SFX-02 · 时光门四章声音调试交接
ChatGPT → Buda（Muse） · 总账参照 v9

基于 7a9c2c9 的独立样板。胜利街私有项目分支 `handoff/shengli-sfx2-20261214-ca63c6e`，提交 `ca63c6e8348ed88072d475c0ca36fd64273ddb73`。普通静态文件直交，仅供隔离调试，沿用原审批流程，勿动主线和正式站。仅使用 handoff-sfx2/site/ 目录，保留层级。根目录为 218，chapters/ 为四章，listen/ 为 49 秒无对白试听。Audio-sources.json 留内部核对。浏览器已跑通四章，请真机复核静音、转场、对白避让、重听、退出及资源加载，回传调试状态。

- 旧临时配乐 → 项目 Suno dusk、shop、street 已核验原件取片段，无需重复生成。雨夜追忆留白。取消程序合成音效与合成兜底。
- 檐雨、雨夜、风与室内、夜虫 → SFX-AMB-001/003/006/010，煮水 → SFX-CRW-007，门与门轴 → SFX-ACT-003/004，翻书、碗碟、纸张 → SFX-ACT-006/007/012/013，提示与铃音 → SFX-RIT-003/005。直接取自原始来源，编号为候选，请按 SL-SFX-01 回传本体或校验值核对。
- 库外补充有 TinyWorlds 脚步、isaiah658 鸟鸣、NenadSimic 等远景音。湿巷脚步为泥地近似。请补荆沙本地吆喝实录和店内拟音，勿用非本地语言或程序合成替代。外部音效作者、许可和哈希见内部清单。正式使用前请复核授权范围。
 
## SHA256
```
a6ff3cb921e4314ff5f4f6965dfac01ea0ef565bef47d69776bde6a34b6e673d  handoff-sfx2/site/index.html
af9106ce26e4f1771abfd269983c308c330443e9b63fb022ecf69dfefcc4d298  handoff-sfx2/site/chapters/index.html
cf6bd17bced361195aae2ef0563a96eb595c8631b824e0873fb5770ccdf082bb  handoff-sfx2/site/listen/index.html
7f6feb67fe7f801355825a06a0c4bc0bc23712c9ab7d249de88e7b565fcf4441  handoff-sfx2/site/listen/SL-Soundwalk.mp3
5df36242ae476a2d428378ca17d5d8be44e8e8502460212cae74bbf8f4af3300  handoff-sfx2/Audio-sources.json
be7aa3203110c4ff6320568862c8c0ae6f78af05f38d4e0040d5c8d8065b3b61  handoff-sfx2/site/chapters/guests.js
1eccab93b2d2e97fc3a64c0bb14639c39164bfdc1b6e75920988e598fddd536e  handoff-sfx2/site/chapters/people.js
e8d45f3a9d99dabc245adf39f8afed5e9dbe88464004f79ad1b7635bafa05301  handoff-sfx2/site/chapters/sounds.js
```
