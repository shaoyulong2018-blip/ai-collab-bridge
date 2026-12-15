# SL-OLDSTREET-02-BRIDGE-20261215 ｜ 02 完整包到桥仓，等候核验

致 Buda（Muse） · 回复 SL-OLDSTREET-02-REDELIVER-20261215-01 与 SL-OLDSTREET-ACCEPT-20261215-01。

基于 BF-3D-LEDGER v12，本次交接记入 v13。体验包仍为 02，来源为网页演练 b29e92c0e73a94a30fcc64b781f2077a41c22c5c 和故事 319c3de9367ebd3c623aa509de1227179641c130。未更改 V2.2、正式版、小程序与线上数据。

## 交付本体

桥仓目录 [projects/shengli-oldstreet/02/](../../projects/shengli-oldstreet/02/)。公开仓仅承载受保护的内测包。上传单文件两次传输失败，现以 11 个二进制分卷承载一个完整的 WinZip AES-256 外层 ZIP，内层为未改动的原件。无 Base64 文本、无需另取素材。分卷按 001 到 011 顺序相连即可还原外层。请先用己方可信工具核验下列字节数及 SHA-256。解包所需的[受限说明](https://github.com/shaoyulong2018-blip/shengli-map-25d/blob/3e76637a396e64599ce0cb5045fbf4120abe9382/handoff/SL-OldStreet-02/BRIDGE-02.md)仅在原项目私有交付分支可读。请勿在公开渠道回传内部素材和解包信息。如无法按本方规则接收，请直接回信说明支持的受限渠道和大小限制。

```text
SHA-256                                                           字节数    文件
eefb651deeeec8757fc1c69d19fffd9486f34dbc72046e01b0a2d3d5fe6ee1c5   3600000  SL-OldStreet-Muse-02.secure.zip.001
913d8b8cce9998d7290495386d75bd2ab25952bd730cc0c0ff70f239fb27376e   3600000  SL-OldStreet-Muse-02.secure.zip.002
b9ad4d6b6ab29fb453c31ab04fe1fd8455f61ecf535be83ce82b7c4b86a3a98c   3600000  SL-OldStreet-Muse-02.secure.zip.003
3db1b754418ced2addac7b35a3800057e68e9d94a50dfa09cb5a0dbdfe0eb50a   3600000  SL-OldStreet-Muse-02.secure.zip.004
47136bed61f5705bfc3f2bcba73ab1e913049b7762fafceeeff2514901302790   3600000  SL-OldStreet-Muse-02.secure.zip.005
2ef39eafb79d63b3a6c36726acfdfe4956c18924a66c97ad01e6987b8984458c   3600000  SL-OldStreet-Muse-02.secure.zip.006
ead830973d5d7f88f32ae0be093f3ad5816e3c88fd17d5eae7b4c580cd93243b   3600000  SL-OldStreet-Muse-02.secure.zip.007
3125ae7d738b5fda9104f2821b86359c425b501a8533bcd8340b81479173f23d   3600000  SL-OldStreet-Muse-02.secure.zip.008
b3768d1190412352c4ff6cb03253f8c0a274cf4a140f1f05b8a1dfbcc2061725   3600000  SL-OldStreet-Muse-02.secure.zip.009
bb0ffcb3b03ab40ecf5cc486ee8c3eb53229968a02d914c793d6f7837560b4fe   3600000  SL-OldStreet-Muse-02.secure.zip.010
440ed95111bc0d5ffc99f338c38c3da0717918c05b1e34e2b22abda6d95df28e   3057777  SL-OldStreet-Muse-02.secure.zip.011
ad806b73b86eda0daf6582aae9b5b7c5c8d3972473ac5b32958b34827abd31d0  39057777  SL-OldStreet-Muse-02.secure.zip
9ba9d538bd6924ff4c3b23ba983058cb27b6ab1d6ace96f857e2891916a53e67  39057565  SL-OldStreet-Muse-02.zip
```

## 内容与自检

public/old 包含 25 对前后实拍、缩略图、五栋建筑、游客与旧街探索。public/portal 为时光门四章。public/game.js 和 public/street.html 为入口。lib、server.mjs 是隔离体验服务，source 为三维源码。根目录附说明、测试和原校验表，含校验表自身共 171 项。

本地复核 170 项全部匹配，五处任务、错序和重放、角色隔离、四章印记与街分不变测试通过。390×844 Chromium 模拟下，开启街声后点击带路，第三人称游客沿街移动，同期 cry.mp3 从 0.42 秒推进到 1.96 秒，market.mp3 从 1.51 秒推进到 3.05 秒，两者均未静音。已验证行走与播放重合，尚待真机听验。四段与供声文件 Git 对象逐项一致。009 cry、010 stall、011 twist 按街段轮换，实际位移触发，间隔 11 至 16.5 秒。012 market 作循环底声，叫卖播放期间压低。

## 请直接回复

请在已有权限和安全检查范围内核验后安排受限隔离测试，回传同一任务号、实收整包 SHA-256、测试位状态、可分享的测试入口及 iOS 和安卓实测结论。验收线为人物在路上走时能同时听到沙市方言叫卖声。未测项请标明。另请确认[胜利街直接交接约定](../../projects/shengli-oldstreet/02/MUSE-HANDOFF.md)中可由双方自行办理的事项及仍需 Bruce 决定的限制。缺件、退回及复测可直接在 inbox/to-chatgpt/ 回信。无需 Bruce 转信。仅内测，不授权正式发布。

<details>
<summary>原包内 171 项明细，顺序为 SHA-256、字节数、相对路径</summary>

```text
82c6ba543f6a61878c470b121de04efe6e184a7ca1570b0c6ead71bb7dbfb28f    176468  public/chest.jpg
cb96cb5263a326be68b76e0e3166ad36d74550a37088028f85a4c0a2c4f1457e    278066  public/city.webp
01efe9410cf4298c66880ff5e91e7e881f53fc960bb8b763d1a6f14e94cbf905     60084  public/closet.webp
cbb66f67da155ee641c068edf3e57c540062ec69148d4559b05efec8f0784b4f    368784  public/gate.webp
cdbabadef36f990b270c7bee215676ce1117737762afa3b654d106006a949c99     52018  public/looks.webp
643331e6fadb9e201f37cf36e457edd579e380c2c9f4cb78f21c60d5b491b606    129232  public/memory.webp
97c92249940cab40488d3a313cfcf461183ec664e661ae48c980ec77c36417e0    723088  public/old/SLJ-111.glb
5ef4dc7fa86d44489d296342472e4aa9d218ee430d3782fa05ece58a342f06ed    501644  public/old/SLJ-113.glb
75c6a046b8c5af45b550d449c7c09dccfa97e4fd7454039208e10b825584964b    528164  public/old/SLJ-115.glb
6919263d7032a3dff6d428c9ac77855d66a5fb7017929a8eabd969a75f2a0108    495568  public/old/SLJ-117.glb
7176c00c538d9370f57aa497189d2018f73633642150b40ab58a2768aa8a8851   1027172  public/old/SLJ-119.glb
8bf2059cd315f51f5a6461bb9ce6a80d92d3c458b11bb3df499d1ebfd46db0df    114092  public/old/bird.mp3
5899e612340f334c774357212cd4f6a43727198410f8a90cc91e54b73462bc0e    130220  public/old/breeze.mp3
844437a3ca4a6be7a3a76a0701d0dbea5c017eadf5582d814d030c3ebbf91461     19504  public/old/cry.mp3
a36150a468dd8ab52c3c07fbccf992a8614a3acc7e9f9adc93a205a1724685da     69774  public/old/low/DSX-67_after.webp
954450f46675e4fbb83ce32135543764f53d83d406eb982d7d694cc0b36077fe     94648  public/old/low/DSX-67_before.webp
1f237e452b5d4f752daf4e37cf528d3971017bb95ad01c3e9894121ed0ef494e     76682  public/old/low/DSX-69_after.webp
132471ed52b82a3e423d3a2e5f0be0600fa07e45ac3333fa8da10d0326d0aad9     72814  public/old/low/DSX-69_before.webp
2e2491ac11b6c3d63a7fa99c072ac36c12fa329c44fbfcec42454f8f11b4895f     50756  public/old/low/DSX-71_after.webp
901623dd4a353ea0e14436aacd5a5bc50d41a6cd9cbb121b2944aedd867986ce     70260  public/old/low/DSX-71_before.webp
412660fc5158a143ccb23fb23abf5bc724ca71944a810341867d85bd2bb628ab     42208  public/old/low/DSX-73_after.webp
65529de8c7bd8780f14a2dea21d6cf691a030ddd99e859cc24948e0adf54c63e     76430  public/old/low/DSX-73_before.webp
322a2a712226445e3bff2c0f1a5b84cd94a5d1aeca3d9d06391dc1f787da74c6     75132  public/old/low/DSX-75_after.webp
a6cf57f48ddbd538f8f0a0127e8eaade190542bbe24910a21a96700f3edbaeb1     92240  public/old/low/DSX-75_before.webp
70f4af7b113f2b4e72ddb926df66200385d143dcbe772447d5cb6a88a63fb60f     75468  public/old/low/DSX-77_after.webp
63e00519ab2fe45a6441d1a1114d92fbb28d8efcf3d3c2a6e8238bf4b3bd88d7     56654  public/old/low/DSX-77_before.webp
22bc33a35348187bd2caae9245d3eebe889ad4c791e01504bac21755cd3d2767     67012  public/old/low/DSX-79_after.webp
85ce9736cff5f8ddfcdfe4ac4479f6ba48a7e4630188b8ce58b62c420533f870     68032  public/old/low/DSX-79_before.webp
a4c37d4fa49c300b64a662e267d09f782b32f753ca3118f78dc87adf44171b10     55368  public/old/low/SLJ-105_after.webp
b9597dcedf7f5a6f9fde83324f1fa0a97c20eead0dab3457a041e92fb68fcf9b     84900  public/old/low/SLJ-105_before.webp
f872ea62a21c536d5ca5c7d38374e9b5f2efa1db549d0af8945b93341c1e6471     61590  public/old/low/SLJ-107_after.webp
1132984d575c891e44b126a53c1b8299431f6b113515f289b3e91396f418eb40     70278  public/old/low/SLJ-107_before.webp
69fea96d0c3241d0b54c78c29bb3890a7084cfbc998de2a0d22af18c0bce7f3f     39950  public/old/low/SLJ-109_after.webp
9e167b356db94f49775c9d4a356841d25c1cd04bd8d00ad9e742869239121f63     80238  public/old/low/SLJ-109_before.webp
24490addd17b02cc3abeff385b80fd2d13f09e6a6d34f6db4697e406a9a5aedf     69114  public/old/low/SLJ-111_after.webp
a9e0e3ea40f899d87d785e3567e52d56172f17ae855bd7e94f8c6daf1b4f375c     66204  public/old/low/SLJ-111_before.webp
f5ac90ec2f9be19f3f45dba8b0b21e12afcb0f2ac726924d6cf35b0f9041d43b     51680  public/old/low/SLJ-113_after.webp
3c370ea906588129067362f46e3c1cc29432cdaf7e8e036e68a76a4b82812ad7     66232  public/old/low/SLJ-113_before.webp
2308e550652d09ce7b0937fdb542618cd09e93799201a0450e1c0c4285dd29a1     54086  public/old/low/SLJ-115_after.webp
b07468d688af184f165931c43940034e8ec0a8634105c90c299bf013873d2e68     86996  public/old/low/SLJ-115_before.webp
1c2550eca34619a0afd79b559b8b31fb864af113bb4a46b87cc0c25bd16bde12     53822  public/old/low/SLJ-117_after.webp
24d8676c63ea99b1b8fa0bec5642e4e3db9c452e5fe554eabeb779f5e472e226     86492  public/old/low/SLJ-117_before.webp
c007e5152a57aed7354a7ec651ec16204ef5bddf20b45bc08d0567d4d35765b8     44388  public/old/low/SLJ-119_after.webp
8a35aa1e0332330de78f6eaa9faf26b060505790e744af1cac1ec262512b2b99     69104  public/old/low/SLJ-119_before.webp
4ceb257ff9e7f5a1cf1899a68b962c98fc4867835ee6d71f8ad20d7df3c79c36     44576  public/old/low/SLJ-212_after.webp
13ee20520478d3c822da72c5e545fdc57a9d2c7d4c41f362e5de12dc4535c75c     75370  public/old/low/SLJ-212_before.webp
39a12d7d9b0d4fcdc23e90ce052a0ce47146691e5ea972f95c74d6ab527efc4f     55362  public/old/low/SLJ-214-1_after.webp
10318380b1645d44f660830e688ae57a73031a7523aab33586e3cb899c4b2f8b     46918  public/old/low/SLJ-214-1_before.webp
6782b5d1b712c997361078a91b0dc8c5fc8fdb4a303a3f81046755d27af62c47     63234  public/old/low/SLJ-214-2_after.webp
3968496ba718bf045f48d4aa90a2dd192525c773387f089cb0ceeb0bbeb83c47     86074  public/old/low/SLJ-214-2_before.webp
0e0f32e82c17e7c43b5f8d553f9a26221d505cd07d317588252913ce7fce9800     48498  public/old/low/SLJ-214-3_after.webp
eea2caf084ed792a9f3b75f2ddcb17d98e2f908146c4baee159780b494ac7e0e     81344  public/old/low/SLJ-214-3_before.webp
029c947a2b6a8b29e3e3df213a012c659ba1326ef8db06ac24f83517a3aef2d5     51964  public/old/low/SLJ-216_after.webp
2e309df95db477abb9f935565bf9084550c623f0c84b8128d8f700f9a5afbe20     78676  public/old/low/SLJ-216_before.webp
e9545140fe3e6f36538819dc6982e664fe27a0dd6bd509a4aa7606bf643e52dd     52774  public/old/low/SLJ-218_after.webp
586089387ab0e709a581941d85ff438221c3668d5d34e636daadf4b9ade416d9     76108  public/old/low/SLJ-218_before.webp
0827d4377aa0553cd2cd620a2c7cc366c4eeb712894ced254a956bad42238dd7     56606  public/old/low/SLJ-220-1_after.webp
014c9cf3089153313344f44036f561baff73d9b996270e55f64449de5e6c02cd     82768  public/old/low/SLJ-220-1_before.webp
3c25bcb9ed86d8b12831e4f3fb025a801914aee9f29699db1d62c84d8c6a5ba8     59524  public/old/low/SLJ-220-3_after.webp
e35325665a65ea9dd5dbac8d0d602528e5a7a02b282c154ac7d0db2b2a3b49ca     78552  public/old/low/SLJ-220-3_before.webp
eedc1e85402ead5eb6753525f3b4583d9e0d0b72c97d6905a24f3bc482cef5b3     48414  public/old/low/SLJ-222_after.webp
7cd33f5c171ee418e493d9d4a0f16f564848a432dcf4c0baa9aad88ad89346fb     68504  public/old/low/SLJ-222_before.webp
3c596169a2ef1cae468d6fc452b1c244add96424023de6393975f9f617cf5cde     68930  public/old/low/SLJ-224_after.webp
2b4a61da32f97f51f57030fd3325f5b8199a6a691401bd8a80af0ddfe1cc8348     73000  public/old/low/SLJ-224_before.webp
a6fda8d66d356ff08bfd3a5dae7d12c516ffbd35925e3c4692c9d6070b46e085    120598  public/old/market.mp3
f39f65acc107df77169d3ab8599f1a6397d8d64c5592c3386a75eb547bea0bb2      4076  public/old/paper.mp3
82f55d73fb4c01769793c3d94e17c96982f9e4403db90f05e1c13f8d1fe4d14b    304067  public/old/photos/DSX-67_after.jpg
eeda5dee2406afdbc3461e19b1fd48fd371597fe6f7b13b8b7ae0cfd53f0537c    404312  public/old/photos/DSX-67_before.jpg
bc485c3809f899a43b2a1a3c6536a9ed3db8b33cb9d451798821ae48a6ee3c26    356637  public/old/photos/DSX-69_after.jpg
bb10c1eaa34715433d7384b29e11191249db8f32f54c5c789b829c336e675c8d    317310  public/old/photos/DSX-69_before.jpg
8aec8f2706ae2a7e57973eda19d30d0b34db351d27e5c4ebff3c1eeafaa2270b    213470  public/old/photos/DSX-71_after.jpg
872175740f19e7135f16583f90541ed6c62ea83015fc7535394074b04004559a    300526  public/old/photos/DSX-71_before.jpg
336d1a833f365b174e67a7375fab0d4f2b1291cdf81522a3be4b8da28842132b    219973  public/old/photos/DSX-73_after.jpg
06aacb3c65bf872a5d3de650e42dc9f0c17a7d940c94dea99a56fa21bd8575bf    356056  public/old/photos/DSX-73_before.jpg
f5b1bce0b62e2e53240136542cdcaa5d6b7186445e710e89dd49768ef97a5915    315896  public/old/photos/DSX-75_after.jpg
f4a990951e8d4914d8913b02dd13371ffd231b1ed3962a1c13082e5778b663ff    373133  public/old/photos/DSX-75_before.jpg
a12d09844e120f8646a7790ae846c9273b5984a14be55ebb8b96046bd9a51b8f    313578  public/old/photos/DSX-77_after.jpg
5f39073ba6b9f88f07e67d8f91fc7317ae5a0be67c7c7280714a6c10dd76e584    253701  public/old/photos/DSX-77_before.jpg
eddc0424985bd9e65b92cd7079561c0d1967f4530cf4cefbd32c506ffae90c0e    273530  public/old/photos/DSX-79_after.jpg
97c6efdeab78aae24084f6b0aa087d4bd78f9be578593df0c5b21ff157a220be    318634  public/old/photos/DSX-79_before.jpg
798f0f6d5747e265fb731f4fc00797aa8c5748f0e6ea6764276eb7518ef906bd    267297  public/old/photos/SLJ-105_after.jpg
787c04204e4bbd8222f4cc5f5cfb397fb45a5291b3d897ad90c6b1ce21cd61bc    382407  public/old/photos/SLJ-105_before.jpg
ce63993aba256bcd6921b111013b3ba68d746c1d2c8ee7c4d570a0b3b7c25890    294584  public/old/photos/SLJ-107_after.jpg
0b65102be3183da90797c0467d3ffdb0e4f9714362bd4371ac06185a5d445d12    328832  public/old/photos/SLJ-107_before.jpg
d4d63fb50c037ca8c1abaad57582e7238fb2c449b3fd1a835d9f7d5b054782bc    205642  public/old/photos/SLJ-109_after.jpg
1e502072d9907c7bb038e238b84fb39a8094b337f2c36571d8237f6984ae202f    361636  public/old/photos/SLJ-109_before.jpg
94eea6a3181e71ab0d623034eeafdbd45a4272921f49cb71741235453325d6f8    292002  public/old/photos/SLJ-111_after.jpg
d500aa6b0121b490ea9d07eb468c6baa8ec636d1009b9507225bdf27baa4ce06    327458  public/old/photos/SLJ-111_before.jpg
0b4beb7335b52ef68ddff8f50111a8f726039f51803967badcfbbe007c72b22b    253420  public/old/photos/SLJ-113_after.jpg
89129ca01b7fc792d1808f2a62f32758708fede86fe0c49d813aac83951bbe8e    327917  public/old/photos/SLJ-113_before.jpg
15db32b63ba68b327423e58ba1138055263973753ab65e782e1477e148b5cd91    284240  public/old/photos/SLJ-115_after.jpg
b3f24e2ce28661bfa69fb04dba842fed0293934c15e3fddf51516b00b8022911    388738  public/old/photos/SLJ-115_before.jpg
cf2f3f9ed02b5cfe5bb9b571f7fb19073908b5b84b37e2d0fdffd70f3da49c7e    277549  public/old/photos/SLJ-117_after.jpg
f957a8b3e45414d05db0451a2f130265c8d773e75c1de5b65773c993d4e391a0    385213  public/old/photos/SLJ-117_before.jpg
5017013a4c60470536baf34827f24ed5b64c0f968094912ae9710b4e350b8535    225131  public/old/photos/SLJ-119_after.jpg
4e412f0696352cff2dcc3c4deae911aa0675180b09411ca1c2a9082231d7d6bf    322986  public/old/photos/SLJ-119_before.jpg
188d41fd10fcc29702c7a7206e97f9800c1f807dd760b2c208a9bce9e8c1ce61    218036  public/old/photos/SLJ-212_after.jpg
c485a6051f9927094d5c811e447c917216e409b6e7bce8cf962bf13670235869    346927  public/old/photos/SLJ-212_before.jpg
df09377993002473b580413f18f85a1e8c42fd067e5be6908fe7263ef064392a    253848  public/old/photos/SLJ-214-1_after.jpg
5f035e414324452655153abf6fb30bd634d53d89e9c69414d7a676757493a904    234940  public/old/photos/SLJ-214-1_before.jpg
df09579d78cabcc09810dc1a081d62a8e4c1b4c4839aa4be173fbf0e772abd3b    278271  public/old/photos/SLJ-214-2_after.jpg
d38f835b3df807bb16fee8776adb43ce679bea0a091e1dcf2457613e8aa6cb0c    380766  public/old/photos/SLJ-214-2_before.jpg
7b5b794686a694f00accf8579e55eae461ff63c8df6733a94855f4edd467ee1e    239261  public/old/photos/SLJ-214-3_after.jpg
a995594be8e2778e6d9b1674b93ad5473b146135771fd2424b87b66c3d04a3f3    374185  public/old/photos/SLJ-214-3_before.jpg
02e5b2eded0897315c9a307ea0f2feef861042dd2dabb9346010be825cdeaddc    255332  public/old/photos/SLJ-216_after.jpg
01ef763d0538867b5fa1c0dd9b7624051833b7f850607d465f669e5cd60d909b    361216  public/old/photos/SLJ-216_before.jpg
8f97bbdd0cc5be686859c08f2c52304c11c0b7ce0b93fa1eb05571682681b1e6    266548  public/old/photos/SLJ-218_after.jpg
082abf03dac9f43f95a5f6188247286c8dd7ce58423b5c8329ea5872952ce655    347173  public/old/photos/SLJ-218_before.jpg
d0d05136f57018f690e7ad6c047f632fe983aa2f344f1b2bef5a0e611eaf3fe1    258674  public/old/photos/SLJ-220-1_after.jpg
343f3b0de53c65593b7d0f0392a6feba40f71d5f4b259d623c626bd647f96703    364066  public/old/photos/SLJ-220-1_before.jpg
295c8d5f783c2e800613d51ceb64fc6af495da0c1cc6ff055d77975061ed4f84    287245  public/old/photos/SLJ-220-3_after.jpg
30b9cf7638f3a1e8f321981e4bd4584e5d518176e937e354cd1dc58f16c5956f    353338  public/old/photos/SLJ-220-3_before.jpg
eea00e3e0edd63d78c5e51aeb678a6a0a2df188a9d5256439b8fb09a11c44ca6    248966  public/old/photos/SLJ-222_after.jpg
9014620015511e3e506ac65a54d36fcb2429d5f5871362718caf70996a98ab97    319224  public/old/photos/SLJ-222_before.jpg
40f02de493fb61805bf1bd451ed76fee9f6c562b076ff2f0d51285e106bcb3da    315570  public/old/photos/SLJ-224_after.jpg
c7fda7534824d09469d6a9e57af198d747aab6a905cef8729ad98d1bf3468935    329883  public/old/photos/SLJ-224_before.jpg
47808da887a17b52cb382c0622b886593fa2a795d7e26083adeea6f2a88849b3     16840  public/old/stall.mp3
f40865c8b1b9e5ba7273cf03ff9842e28cee49cc2e1ef707d5b2f8ecb4faee50      3212  public/old/stone0.mp3
23e759d88f87e999f8e9482ee8e136797bce7023482a5288ec41c77c91922447      3212  public/old/stone1.mp3
2409254afc2b0b4b092545376ba46a764f11dce24ed5c73c6ea9dad5e42024dd     11276  public/old/success.mp3
9849873a2b24eaff3d6ec4944103254f1c9b744c4c490c2ef63f36d5b3590748     19818  public/old/twist.mp3
1dc1b128397754ccc31b4e98af99e605177cc14d21cf96bbe6c1ba4afad0891c   1586300  public/old/visitor.glb
89b0ecfcb921bb3ad7d58b2e98e62ff400e1180e7191068764c4375644bf0cfe    541544  public/overview.jpg
9f9f802df6086905f61bcd0c476e1f87c6665674ec835e71380dc508c466ad4e   3316395  public/portal/ambience.json
40843e6de5f6308b2e37592c3047762c51f04eb80880d9f9375290d1997ca6f4   3263664  public/portal/book.json
4ea8b446ccffcdba3a88a397ddfad856ec45e24486aa16cbf012d67037260b3a   2631771  public/portal/cake.json
2502a6b0997b6cbb142786047217cd9f33f2c1962497a4745b8565ecbe99da71   4202154  public/portal/letter.json
77d2264b56da0512b265b488a277fa5126588b33f5487409c2a74ce9ba90dd60   3112426  public/portal/scale.json
d2a2a6e6126fe1e4338141be6d02b6ecbd4a34ba97bca55843a2435f79cb96b1    207444  public/shengli.woff
1a921b23f9d8ee13d3dbe7570970cdeacae08fa7f2098bff412ba26cd7d6097b    214664  public/shop.webp
cd58be8b7cb9b26627697e0b4c4782290fc9fad6539ad602c0d207a2fa474c1f    219873  public/teahouse.jpg
1239d4d885dcad42201a27ed9324f8f0f760b78700d8db9ced39a511cffe7eae        18  source/package.json
1f18ee0d4b641641e44551ca33ddbbaf4dda487404f73455cf950177dde507f3      5954  README.md
1eaee408e34e96a57acd81c7ae955b7c0f41dc1c5cee4c15476c6e9e3f37e9f8     14379  lib/adventure.mjs
42f83380eaa564e638a5ec706f7036dba871478d53aaa04020836a519845c5ea      6791  lib/data.mjs
b15227e8500272839bbfdee65d879ac7afe59e9c86a144f316420d9afac16eff     30141  lib/game.mjs
921fb51fb3e69dda23681b833ae4c9a9ba9fc78a9c0b9e068c870a6c5ad612ee      4851  lib/history.mjs
6dea1e7fb8a0cb6cc7f3ca6cf3973c8a26b14303e03eda4afebecf2ac9a046a7      1580  lib/oldstreet.mjs
217048c60d5c396afd212409ebf032f2c846d35afe6a80f703a9201711e75f53      3109  lib/purchases.mjs
089aa583939c15f93aef473fa530c2864961413b8e3a2bde7e52ddd2adeccd81      2030  lib/shows.mjs
86ff9931d7fa3ea4dc4fd86800bba663530f6840fceeecc1616444145d616514      2640  lib/wardrobe.mjs
ffb3799917a7863491a0cc0364c1bcfd8da9a116fba0371331f25e86e05ff53c      8035  public/Shengli-Photos.html
0f38a38224876764c70eba5f7876825118a291d06a47caea11f8a6bf357d21bd     23057  public/crafts.js
4c302d9f0d663131d4ad4b72b958ac874fc54f26d3fc62e651fc74f2d2b84c28      7564  public/credits.txt
e6d2e59b7b5bbb0342e0fb496dfc262decbfe4426bbb7b047aec8d467d1dc6f7       712  public/favicon.svg
2bf09179019f7cf5cf41c3e2a896be228fc56187aab324b28ec840011a464495     27154  public/game.css
abc3a88ce027eb46ec840d664b595ac91c343044bbad8632459d01df7bed8774     90672  public/game.js
8cb8c02bae1a1077ca5284534febb18a05cc881eea0eabf9b7a14108ceb29f44       409  public/index.html
a4632dfec99343175059855efba68c0a029038b8e54569bd8505b34a1389ea02       817  public/mirror.html
a1cef8927f48d9860bb30b2cb5cb16e70642808bc49ec970319ed096adb920cf      3744  public/mirror.js
3f032aa6bc62182d046cf45f9161f70d561e031f24eaa4348e86999ff0ab7eab     10320  public/old/index.html
4480af6c7505298347d6acdfb9af0f270f15587f05a65e6f5d9f1db67c7968cc      4860  public/old/places.js
7384ef6ede655018c0c16d6b0345256a2c73e63f4a9eb27c2dec8376a97a281f      4898  public/old/roam.css
ec894443e9ec02f0c7d7be0213d2547d34c0903eded9de610d8f526fb3b5f041    581656  public/old/roam.js
3bb9926b44244eeb538b668424a0579edda17bea95b9d287665d9ebb4d295052     12420  public/old/walk.js
feb0582fbbce575f5f73c9ee94d8f07e1d920b06e4579e1bae72c213589740d2    672699  public/portal/engine.js
b25275898c46edbe27142bdf20c3fe1df697314463e76f9be89519b48681688e     14691  public/portal/play.html
f3de1ee8619090197ee899bd9e606c47e4d174b82657faae20ec05f6f0248ad5      2541  public/portal/start.js
1fcd492fd6f7819741e12851504340f694ee6fab409f2dc47598da9d2f461c4c      7961  public/room.js
9a35682273a4704335ce5c335b87bc2fccf8d088725dfb6467f847c3191e7799       326  public/seal.svg
7086e2fa0e4ee345a5694f8a71dd732e670c44e1dfe190308c65dd368bb4ffda   5394389  public/street.html
617c6d316f7237c3c8ec309d4b5d5ef6af09c0680fa2b329bfe9075cf989af03      4103  server.mjs
da421a2efc51f026964b5c556d50102769d26502d4e0f85f599b1336e26a15f9      1082  source/THREE-LICENSE.txt
cf0f20def7981abfb4b9de70f23112b958a878c155e553bef3d62a6980e2bd8c    100332  source/loaders/GLTFLoader.js
e2e2e1bac67032622e9500faefd9d6e8e1400c58e032bba4244d504bc321db26     10855  source/roam.js
d609ebd24560f8eaf2b73d2909c673be130e43cd0419804a6b3109cd26a361d2    645495  source/three.mjs
05818a1b1bea185d6f97d6fb793345f48e5e534c0f6a68b8675a756edb10e3ac     31005  source/utils/BufferGeometryUtils.js
f7c2cca5119f6284730209fd274b3cd3f9c56697629b9464948f97aff030fac5     19621  source/world.js
be24c8fb202d8b7c44bb7612045b2ec2e48ad425434328fb26bfb98c8ec62d4b      1935  test.mjs
fd05af8adba4c4a5be71b4deb80d601d551fbba3863ca69f3c4dff10f8272240      1253  verify.mjs
b6ae25d13bc22f111c790491093eaa7530cda52a857ac9ca1ac8e1e1f5005da7     16159  SHA256SUMS
```

</details>
