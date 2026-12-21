
/* ===== 景区引擎配置（scenic-config，Bruce 2026-12-09 定：导览引擎化）=====
   前端启动读 /debug2/scenic-config.json（按景区 id 分区，shengli 为第一租户），
   读不到/字段缺失一律用下方默认口径。开关在 /ops/ 运营面板改、即时生效。
   默认口径：兴趣选路线关、官方线路开、店铺详情只开故事＋前后对比。 */
var CFG={interestRoute:false,officialRoute:true,shopStory:true,shopCompare:true,compareBubbles:false,shopCoupon:false,shopActivity:false,shopStamp:false,shopVoice:false,shopFamiliarity:false,shopMenu:false,shopPhotos:false,shopBooking:false,charSystem:true,charAvatar:true,walkAnim:true,timeGate:true,labelDedup:true,labelAvoid:true,markerSlim:true,markerCluster:true,roadnetSnapMax:30,bgm:true,bgmVolume:0.25,companionMode:false,basemapLabels:false,discovery:false,openingVoice:true,openingBgmVol:0.15,openingVoiceVol:1};
function cfgOn(k){return CFG[k]!==false;}
window.__slCfgJson=(function(){
  var shared=null;
  function load(){
    return fetch('/debug2/scenic-config.json',{cache:'no-store'})
      .then(function(r){if(!r.ok)throw Error('config '+r.status);return r.text();})
      .then(function(body){
        var doc=JSON.parse(body);
        if(!doc||!doc.scenic||!doc.scenic.shengli)throw Error('config schema');
        return body;
      });
  }
  return function(){
    if(!shared){shared=load().catch(function(e){shared=null;throw e;});}
    return shared.then(function(text){return JSON.parse(text);});
  };
})();

var slDetailConfig=window.__slCfgJson().then(function(j){
var s=j&&j.scenic&&j.scenic.shengli;
if(s){for(var k in CFG){if(typeof s[k]==='boolean'){CFG[k]=s[k];}}}
if(s&&typeof s.roadnetSnapMax==='number'&&s.roadnetSnapMax>0){CFG.roadnetSnapMax=s.roadnetSnapMax;}
if(s&&typeof s.bgmVolume==='number'&&s.bgmVolume>=0&&s.bgmVolume<=1){CFG.bgmVolume=s.bgmVolume;}
if(s&&typeof s.openingBgmVol==='number'&&s.openingBgmVol>=0&&s.openingBgmVol<=1){CFG.openingBgmVol=s.openingBgmVol;}
if(s&&typeof s.openingVoiceVol==='number'&&s.openingVoiceVol>=0&&s.openingVoiceVol<=1){CFG.openingVoiceVol=s.openingVoiceVol;}
if(typeof applyStructuredCfg==='function'){applyStructuredCfg(s);}else if(s){window.__earlyStructuredCfg=s;}
applyCfg();
return s;
}).catch(function(){window.__facMaster={ok:false,reason:'config-load-failed'};applyCfg();});
function applyCfg(){
var db=document.getElementById('drawBtn');if(db){db.style.display=cfgOn('interestRoute')?'':'none';}
var rt=document.getElementById('routeToggle');
if(rt){rt.style.display=cfgOn('officialRoute')?'':'none';
if(!cfgOn('officialRoute')&&typeof officialLayer!=='undefined'&&map.hasLayer(officialLayer)){map.removeLayer(officialLayer);rt.classList.add('off');}}
if(!cfgOn('charSystem')&&locCharUrl){locCharUrl=null;locStrideUrl=null;refreshLocIcon();}
if(typeof syncRouteBadges==='function'){syncRouteBadges();}
if(typeof refreshClusters==='function'){refreshClusters();}
if(typeof LV!=='undefined'&&LV&&typeof map!=='undefined'&&map){map.getContainer().classList.toggle('slim',LV.cur===2&&cfgOn('markerSlim'));}
if(typeof bgmApplyCfg==='function'){bgmApplyCfg();}
if(typeof labelsOverlay!=='undefined'&&labelsOverlay&&typeof map!=='undefined'&&map){if(map.hasLayer(labelsOverlay)){map.removeLayer(labelsOverlay);}}
if(typeof cmpApplyCfg==='function'){cmpApplyCfg();}
if(typeof renderDiscovery==='function'){renderDiscovery();}
if(typeof openingApplyCfg==='function'){openingApplyCfg();}
}
var ICON_MARKERS=[],FAC_MARKERS=[];
var COMPARE={"24": [{"before": "https://static.timedoor.cn/compare/胜利街107号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街107号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街107号-thumb.jpg", "addr": "胜利街107号"}], "23": [{"before": "https://static.timedoor.cn/compare/胜利街109号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街109号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街109号-thumb.jpg", "addr": "胜利街109号"}], "22": [{"before": "https://static.timedoor.cn/compare/胜利街111号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街111号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街111号-thumb.jpg", "addr": "胜利街111号"}], "21": [{"before": "https://static.timedoor.cn/compare/胜利街115号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街115号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街115号-thumb.jpg", "addr": "胜利街115号"}], "20": [{"before": "https://static.timedoor.cn/compare/胜利街117号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街117号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街117号-thumb.jpg", "addr": "胜利街117号"}], "119": [{"before": "https://static.timedoor.cn/compare/胜利街119号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街119号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街119号-thumb.jpg", "addr": "胜利街119号"}], "10": [{"before": "https://static.timedoor.cn/compare/胜利街212号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街212号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街212号-thumb.jpg", "addr": "胜利街212号"}], "11": [{"before": "https://static.timedoor.cn/compare/胜利街212号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街212号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街212号-thumb.jpg", "addr": "胜利街212号"}], "12": [{"before": "https://static.timedoor.cn/compare/胜利街214-1号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街214-1号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街214-1号-thumb.jpg", "addr": "胜利街214-1号"}], "13": [{"before": "https://static.timedoor.cn/compare/胜利街214-1号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街214-1号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街214-1号-thumb.jpg", "addr": "胜利街214-1号"}, {"before": "https://static.timedoor.cn/compare/胜利街220-3号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街220-3号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街220-3号-thumb.jpg", "addr": "胜利街220-3号"}], "26": [{"before": "https://static.timedoor.cn/compare/胜利街216号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街216号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街216号-thumb.jpg", "addr": "胜利街216号"}], "14": [{"before": "https://static.timedoor.cn/compare/胜利街218号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街218号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街218号-thumb.jpg", "addr": "胜利街218号"}], "25": [{"before": "https://static.timedoor.cn/compare/胜利街218号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街218号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街218号-thumb.jpg", "addr": "胜利街218号"}], "15": [{"before": "https://static.timedoor.cn/compare/胜利街220-1号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街220-1号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街220-1号-thumb.jpg", "addr": "胜利街220-1号"}], "16": [{"before": "https://static.timedoor.cn/compare/胜利街220-1号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街220-1号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街220-1号-thumb.jpg", "addr": "胜利街220-1号"}], "17": [{"before": "https://static.timedoor.cn/compare/胜利街222号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街222号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街222号-thumb.jpg", "addr": "胜利街222号"}], "19": [{"before": "https://static.timedoor.cn/compare/胜利街222号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街222号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街222号-thumb.jpg", "addr": "胜利街222号"}], "6": [{"before": "https://static.timedoor.cn/compare/大赛巷71号-before.jpg", "after": "https://static.timedoor.cn/compare/大赛巷71号-after.jpg", "thumb": "https://static.timedoor.cn/compare/大赛巷71号-thumb.jpg", "addr": "大赛巷71号"}], "7": [{"before": "https://static.timedoor.cn/compare/胜利街220-1号-before.jpg", "after": "https://static.timedoor.cn/compare/胜利街220-1号-after.jpg", "thumb": "https://static.timedoor.cn/compare/胜利街220-1号-thumb.jpg", "addr": "胜利街220-1号"}, {"before": "https://static.timedoor.cn/compare/大赛巷77号-before.jpg", "after": "https://static.timedoor.cn/compare/大赛巷77号-after.jpg", "thumb": "https://static.timedoor.cn/compare/大赛巷77号-thumb.jpg", "addr": "大赛巷77号"}]};
var SINGLE_IMG={};
/* SSOT（2026-12-10 整改）：店铺业务字段（店名/类别/介绍/图片/营业时间/营业状态/排序/显隐）
   以 scenic-config.json 的 shopsMaster 主表为准，运行时由 applyShopsMaster() 按 id 覆盖进本数组；
   本数组只保留坐标等几何数据，并作主表未到位/断网时的离线兜底，不再是业务数据的权威来源。 */
var SHOPS=[
{id:1,name:"李若桃酸奶",x:789,y:354,deal:"第二杯半价",act:"新品桂花酸奶免费试吃",hours:"09:30–21:30"},
{id:2,name:"布叙",x:736,y:372},
{id:3,name:"李记水饺",x:710,y:333,deal:"手工水饺满30减5"},
{id:4,name:"屯一口糖水",x:693,y:326},
{id:5,name:"沙食树下",x:633,y:252,act:"树下市集小摊 15:00 开市"},
{id:6,name:"青山青",x:714,y:520},
{id:7,name:"宋氏鸡汤米线",x:652,y:627},
{id:8,name:"御膳羊府全羊馆",x:607,y:673,deal:"全羊宴预订 9 折"},
{id:9,name:"九十埠老馄饨",x:455,y:668,deal:"早餐套餐：馄饨+豆浆立减 3 元",hours:"07:00–20:00"},
{id:10,name:"一品豆花",x:438,y:644},
{id:11,name:"传统手工坊",x:430,y:619,act:"下午 3 点手工体验课，可现场报名"},
{id:12,name:"醒山拾茶",x:396,y:584},
{id:13,name:"胜利街老茶馆",x:544,y:454,act:"14:00 评书一场，茶水续杯免费"},
{id:14,name:"芸香集",x:330,y:554},
{id:15,name:"老曾牛腩",x:273,y:481,deal:"牛腩粉加量不加价"},
{id:16,name:"沙市传统米元子",x:244,y:448},
{id:17,name:"严记老南门块子",x:225,y:428},
{id:18,name:"沙市擂茶酥",x:499,y:324},
{id:19,name:"江汉书店书食集",x:553,y:195,act:"周末读书会 · 报名中",hours:"09:00–22:00"},
{id:20,name:"闲拾小筑",x:295,y:539},
{id:21,name:"麒麟轩",x:251,y:515},
{id:22,name:"时光回忆屋",x:212,y:449},
{id:23,name:"有味沙市明珠承礼",x:168,y:412},
{id:24,name:"宝韵堂",x:136,y:400},
{id:25,name:"莓烦恼",x:311,y:543,hours:"10:00–21:00"},
{id:26,name:"慕方庭",x:566,y:321,hours:"10:00–21:00"}
];
/* SSOT（2026-12-13 facs-ssot 拆写死表）：便民点业务字段（名称/类型/状态/说明/故事/显隐/图标覆盖）
   以 scenic-config.json 的 facilitiesMaster 主表为唯一数据源，运行时由 applyFacilitiesMaster()
   按 f 编号构建进本数组并为新点建标记；页面不再内嵌任何写死设施数据——主表未到位/断网时
   不显示任何设施并以 window.__facMaster 留痕，不许回退到写死表。
   坐标以 scenic-config 的底图 points.facs / markerPos.facs 为准（applyMarkerPos 套用）。 */
var FACS=[];
/* 远景预标注＝官方动线上的重点站（Bruce＋呱呱 2026-12-08 定）：有故事的站＋大店，
   远景就露名；其余店放大到近景才显示。目标共 7 个，先落地 5 个（按 SHOPS 的 id 对齐）：
   · 21 麒麟轩 —— 原义成生药铺旧址（胜利街 115 号），有故事的历史点
   · 13 胜利街茶馆 —— 大店，呱呱点名
   · 19 江汉书店书食集 —— 大店「书院」，呱呱点名（店里也卖手冲咖啡）
   · 15 老曾牛腩 —— 导览故事站（老号），动线重点站
   · 9 九十埠老馄饨 —— 主入口（南口）第一站，九十埠招牌店
   还差 2 个已列名、待落地：李义顺斋铺（胜利街 109 号，历史点）图上暂无点位、补点后加入；
   呱呱点名的「咖啡」在 24 家里没有对应店名、待指认。候选替补：沙食树下(5)、时光回忆屋(22)、沙市擂茶酥(18)。 */
var PRELABELS=[21,13,19,15,9];

/* ===== v3 数据：店铺故事（源 shop-history.json，有据/部分有据才写，暂无资料不编） ===== */
var STORIES={"7": {"c": "街区方提供", "t": "【烟火往事】早年这里是李铁匠的铺子，一个炉子、一个风箱、一个铁砧子，师徒二人。师傅瘦黑，胳膊粗得像树根；徒弟石头憨头憨脑，力气大得能拽住牛。打铁讲规矩：小锤敲到哪儿，大锤就跟到哪儿，一“叮”一“咚”错不得半拍。石头刚上砧就闹了笑话：师傅敲砧边示意等候，他抡锤便砸；师傅用小锤赶苍蝇，他又一锤砸豁了锄头。师傅教他：“打铁不光用手，还要听铁的话。”船老板订铁链，第五环打歪鼓出一块，石头把歪环烧红套作锁扣，凉后反倒咬得更紧，成了条“越拉越紧”的好链子。"},"25": {"c": "街区方提供", "t": "【老宅风貌】218号民居位于胜利西街，清代建筑。通面阔9.24米、通面深32.84米，面积274平方米。坐北朝南，单檐二层硬山式、青砖斗墙、传统青瓦，前檐上槛枋呈椭圆形、两端雕卷草花纹，后檐为高大屏风墙。前堂明间抬梁式五架梁，后堂保存二块较完整隔扇门，院内保存水井1口。【双枝古桐】老宅曾是书香人家，落成时主人在天井种下一株泡桐护佑一双小女儿；树苗遭寒霜冻枯顶芽后，根部两枚嫩芽双双复苏，长成两根紧紧相依的主干，成“一树双干”奇景。姐妹俩桐下相伴长大，后因时局动荡一留乡一远行，音讯断绝三年，凭一封辗转千里的家书重续牵挂。【青烟为号】抗战时期，这里的一家烟铺实为地下党交通联络点，挂“大鸡烟”示巷内安全、同志可进店接头，挂“前门烟”示特务蹲守、即刻绕行，曾助同志们从容躲过埋伏。方寸铺堂以烟为信、以铺为盾，留存着胜利街滚烫的红色记忆。"},"14": {"c": "街区方提供", "t": "【老宅风貌】218号民居位于胜利西街，清代建筑。通面阔9.24米、通面深32.84米，面积274平方米。坐北朝南，单檐二层硬山式、青砖斗墙、传统青瓦，前檐上槛枋呈椭圆形、两端雕卷草花纹，后檐为高大屏风墙。前堂明间抬梁式五架梁，后堂保存二块较完整隔扇门，院内保存水井1口。【双枝古桐】老宅曾是书香人家，落成时主人在天井种下一株泡桐护佑一双小女儿；树苗遭寒霜冻枯顶芽后，根部两枚嫩芽双双复苏，长成两根紧紧相依的主干，成“一树双干”奇景。姐妹俩桐下相伴长大，后因时局动荡一留乡一远行，音讯断绝三年，凭一封辗转千里的家书重续牵挂。【青烟为号】抗战时期，这里的一家烟铺实为地下党交通联络点，挂“大鸡烟”示巷内安全、同志可进店接头，挂“前门烟”示特务蹲守、即刻绕行，曾助同志们从容躲过埋伏。方寸铺堂以烟为信、以铺为盾，留存着胜利街滚烫的红色记忆。"},"26": {"c": "街区方提供", "t": "【老宅风貌】216号民居位于胜利街西街，清代建筑。通面阔12.75米、通面深50.77米，面积652平方米。坐北朝南，四进三重组成四座院落，一进前檐装修垂花柱吊挂，二进和后檐建高大屏风墙；均单檐硬山式、青砖斗墙、传统青瓦。二进抬梁式七架梁用材粗大，前檐穿枋雕刻人物、线条圆滑、工艺精湛。【烟火往事】216号是胜利街“前世今生”最鲜活的缩影。上世纪50至80年代，这里为国营/集体副食杂货综合门市，批零兼营，经营副食、调味品、香烟、土产日杂、烟花爆竹、日用百货、文化用品，是整条街的“公家百货总站”，逢年过节门市里挤得转不开身。九十年代改制后，临街铺面化作零散小店，后院改为住家，成了烟火气最旺的大杂院。"},"11": {"c": "街区方提供", "t": "【老宅风貌】212号民居为清代建筑，坐北朝南，单檐硬山式、青砖斗墙、传统青瓦，天井墁铺青条石。通面阔11.87米、通面深49.8米，面积571平方米。前堂面阔三间、双步梁架，后堂穿斗式五架梁，柱间装木板壁，隔扇门窗镶嵌海棠图案、槛枋装横披。【烟火往事】清末民初，这里是整条街响当当的卢家面馆，早堂面堪称“沙市一绝”：筒子骨加老母鸡慢火吊汤，汤色奶白、浓得挂碗；凌晨下锅煮面，浇嫩肉丝、脆鳝丝，撒一把青葱花，鲜香扑鼻。老板人称“卢大碗”，立下汤要熬够时辰、面要揉醒三次、辣子要石臼自舂的规矩，每天五点头锅面下锅，门口天不亮便排起长队；对码头伙计“先吃面、后算账”，从不催讨，街坊都说他“面做得地道，人更地道”。后来面馆淡出街巷，该址曾为上世纪国营/集体副食杂货门市。"},"10": {"c": "街区方提供", "t": "【老宅风貌】212号民居为清代建筑，坐北朝南，单檐硬山式、青砖斗墙、传统青瓦，天井墁铺青条石。通面阔11.87米、通面深49.8米，面积571平方米。前堂面阔三间、双步梁架，后堂穿斗式五架梁，柱间装木板壁，隔扇门窗镶嵌海棠图案、槛枋装横披。【烟火往事】清末民初，这里是整条街响当当的卢家面馆，早堂面堪称“沙市一绝”：筒子骨加老母鸡慢火吊汤，汤色奶白、浓得挂碗；凌晨下锅煮面，浇嫩肉丝、脆鳝丝，撒一把青葱花，鲜香扑鼻。老板人称“卢大碗”，立下汤要熬够时辰、面要揉醒三次、辣子要石臼自舂的规矩，每天五点头锅面下锅，门口天不亮便排起长队；对码头伙计“先吃面、后算账”，从不催讨，街坊都说他“面做得地道，人更地道”。后来面馆淡出街巷，该址曾为上世纪国营/集体副食杂货门市。"},"24": {"c": "街区方提供", "t": "【老宅风貌】107号民居为清代建筑，坐南朝北，前店后宅布局。面阔三间6.9米、通进深34.9米，面积约255平方米。大木穿斗式梁架，二层阁楼单檐硬山式，屋面小青瓦、青砖斗墙，院落间建高大屏风墙。【烟火往事】107号老宅历经百余年风雨，见证了胜利街的市井变迁。旧时前店后宅，门厅迎客、后院起居，天井里晒着太阳、街坊邻里穿梭往来，一进院落里上演着老沙市人家的日常烟火。如今活化利用为书画坊，翰墨书香与斗墙青瓦、雕花隔扇相映成趣；游人驻足其间，既可品读荆沙清代民居的营造智慧，也能感受老街文脉在笔墨间的延续。"},"1": {"c": "部分有据", "t": "李若桃酸奶是2026年国庆胜利街九十埠首开区开街时进驻的潮流小店之一，被官方活动发布点名为街区的『潮流小店』代表。它卖手工酸奶，走现做现卖的年轻路线，是这条百年老街改造后引入的新业态面孔。店铺本身暂无更早的历史记载，它的故事才刚刚开始。"}, "9": {"c": "部分有据", "t": "这家店的历史不在店里，在名字里。『九十埠』是胜利街的老名：这条街建在长江边的古堤上，岸边埠头林立，早年俗称九十埠，明清时商铺密集，又演变成『九十铺』，1949年后才改名胜利街。老馄饨守在南口九十埠广场边上，是进街的第一碗热乎吃食——吃的是一口馄饨，站的是整条老街的起点。"}, "12": {"c": "有据", "t": "醒山拾茶是沙市本土长出来的茶饮品牌，创始人是土生土长的沙市人，做茶饮十多年，回乡创业后先在中央大道开出首店，又陆续开了长大店和胜利街店。它家杯身上早早印上了竖排的『沙市』二字，还入选了首批『有味沙市』IP授牌商户。在胜利街这一家，喝的是一杯带着老商埠码头文化的本土茶。"}, "13": {"c": "街区方提供", "t": "【老宅风貌】220号民居位于胜利西街北侧，清代建筑，坐北朝南，前店后宅布局。面阔三间11.4米、通进深51.88米，面积578平方米。穿斗式、抬梁式混合梁架，用材粗大，二层单檐硬山式，屋面小青瓦、山墙青砖斗墙，院落间建高大屏风墙。现存第二、三院落正堂，梁架保存较好，板壁、隔扇、雀替及斜撑工艺考究。【烟火往事】老沙市的清晨常伴豆香。220号曾是沿街有名的秦家豆铺，前店后坊：临街小铺卖嫩豆花、老豆腐、干豆丝、香干千张，后院石磨、大木桶、铁锅一应俱全。天蒙蒙亮全家便挑水泡豆、推动石磨，滤渣、煮浆、点卤，步步拿捏火候；黄豆一粒粒挑拣、不掺杂豆，点卤全凭几代传下的手感，老人牙口不好总预留最嫩的豆花。秦家孩子在豆香里长大，目睹码头劳作者受心脑血管病痛折磨，立下学医之志，白日帮工、夜里挑灯苦读，后来成长为心脑血管专家，救治无数普通人。一门手艺、一份仁心，在老街代代相传。"}, "15": {"c": "街区方提供", "t": "【老宅风貌】220号民居位于胜利西街北侧，清代建筑，坐北朝南，前店后宅布局。面阔三间11.4米、通进深51.88米，面积578平方米。穿斗式、抬梁式混合梁架，用材粗大，二层单檐硬山式，屋面小青瓦、山墙青砖斗墙，院落间建高大屏风墙。现存第二、三院落正堂，梁架保存较好，板壁、隔扇、雀替及斜撑工艺考究。【烟火往事】老沙市的清晨常伴豆香。220号曾是沿街有名的秦家豆铺，前店后坊：临街小铺卖嫩豆花、老豆腐、干豆丝、香干千张，后院石磨、大木桶、铁锅一应俱全。天蒙蒙亮全家便挑水泡豆、推动石磨，滤渣、煮浆、点卤，步步拿捏火候；黄豆一粒粒挑拣、不掺杂豆，点卤全凭几代传下的手感，老人牙口不好总预留最嫩的豆花。秦家孩子在豆香里长大，目睹码头劳作者受心脑血管病痛折磨，立下学医之志，白日帮工、夜里挑灯苦读，后来成长为心脑血管专家，救治无数普通人。一门手艺、一份仁心，在老街代代相传。"}, "16": {"c": "有据", "t": "它在开街引进名单里的全名是『张记传统米元子』，是官方点名的本土老字号。米元子是沙市人从小吃到大的：碎米磨浆、用漏筛挤成小圆子，本地又叫『豆腐圆子』。民间传说杜甫晚年客居沙市时爱吃此物，故称『杜甫元子』，谐音传成了『豆腐圆子』；但荆州日报文史考据指出此说并无严谨史料，《沙市商业志》另载清末有蒋姓道人把米豆腐改作小圆子，才有了米圆子。两种说法并列放在这里：传说归传说，老味道是真的。"}, "17": {"c": "街区方提供", "t": "【老宅风貌】222号民居位于胜利西街北侧，清代建筑，坐北朝南，前店后宅布局。面阔三间10.45米、通进深56.9米，面积521平方米。大木穿斗式梁架，用材粗大，二层阁楼单檐硬山式，屋面小青瓦、山墙青砖斗墙，院落间建高大屏风墙。现存主体梁架保存较好，装修板壁、隔扇门窗、横批花式多样、工艺考究。【烟火往事】222号与220号相邻，同属胜利街清代民居建筑群的重要组成。百年间，这里门厅、厢房、正堂次第铺展，天井青条石墁铺，几代人在板壁隔扇、横批花窗下耕读传家、烟火相继，见证了老街从商埠码头的兴盛到街巷更新的岁月变迁。如今老宅修旧如旧，与相邻院落一道融入江汉书店书食集的书香业态；游人穿行于天井院落之间，可静读一卷书、细品一盏茶，感受老街人家的岁岁年年与烟火余温，也让百年建筑群在书香中延续新的故事。"}, "19": {"c": "街区方提供", "t": "【老宅风貌】222号民居位于胜利西街北侧，清代建筑，坐北朝南，前店后宅布局。面阔三间10.45米、通进深56.9米，面积521平方米。大木穿斗式梁架，用材粗大，二层阁楼单檐硬山式，屋面小青瓦、山墙青砖斗墙，院落间建高大屏风墙。现存主体梁架保存较好，装修板壁、隔扇门窗、横批花式多样、工艺考究。【烟火往事】222号与220号相邻，同属胜利街清代民居建筑群的重要组成。百年间，这里门厅、厢房、正堂次第铺展，天井青条石墁铺，几代人在板壁隔扇、横批花窗下耕读传家、烟火相继，见证了老街从商埠码头的兴盛到街巷更新的岁月变迁。如今老宅修旧如旧，与相邻院落一道融入江汉书店书食集的书香业态；游人穿行于天井院落之间，可静读一卷书、细品一盏茶，感受老街人家的岁岁年年与烟火余温，也让百年建筑群在书香中延续新的故事。"}, "21": {"c": "街区方提供", "t": "【老宅风貌】义成生药铺位于胜利南侧115号，占地205平方米，民国时期医疗卫生建筑。坐南朝北，砖木结构、中西结合风格；正面砖砌墙体、细矶石粉刷，四墩三间、通高三层、每层灰塑线条，顶层中心塑有五角星；正门条石门框，匾额为「义成生药铺」。前堂为药铺，后堂为制药场地和库房。三普时前堂保存较好，后院大部分结构损坏严重、部分垮塌；匾额文革期间改为「为人民服务」。【烟火往事】义成生药铺系同治八年（1869年）嘉鱼武昌帮商人李弼恭创办，历经天成玉、义成昌发展而来，光绪年间设店，前店后厂模式经营药材，旧时实力仅次于恒春茂，系嘉鱼人「武昌帮」李家的发端。建筑呈近代西式立面，顶部原有宝珠形装饰，大门侧壁书写店招「义成生」，乃中西合璧。其家族注重「忠义」二字，后人店铺均带「义」字，李义顺斋铺（109号）渊源在此。"}, "22": {"c": "街区方提供", "t": "【烟火往事】胜利街111号的糖果铺不足十平米，木门木窗，玻璃糖罐擦得一尘不染，守店的陈老板娘性子温软。她婚后多年未有儿女，却格外偏爱满街孩童：放学时分孩子们在门前追逐嬉闹，她总坐在门口看着，剥一颗糖塞进孩子手里，叮嘱一句“慢点跑，别摔着”——老街的孩子，几乎都是吃着她的糖长大的。有孩子跑急磕在柜台边角上，次日她就把柜台尖角都包上软防撞垫：“铺子是老的，可孩子们金贵。”"}, "23": {"c": "街区方提供", "t": "【老宅风貌】109号民居（李义顺斋铺）位于胜利街东侧，通面阔11.5米、深27.4米，面积约330.28平方米。前店后宅的两层递进式砖木结构，木构架、填斗砖墙、单檐硬山布瓦屋面，木内落水、四柱落地、柱下置磉石，主体梁架保存完整、结构稳定、形制规整，具有清代民居特色。【烟火往事】李义顺斋铺由李展诚之父于1921年创办。李家三代在沙市经营斋铺：祖父清光绪年间在青石街开设李义成斋铺，父亲在大湾口开设李义盛斋铺，1921年购得胜利街109号开设李义顺斋铺。该铺规模较大，职工约三十人，斋浦管事先后为曾立斋、李弼宣；用人之道「管事、进货、管账、作坊师傅一律为本帮人」，注重产品质量、原料早备、制作工艺严格，所产喜饼、节令糕点同行有名。抗战期间李义成、李义盛先后收歇，李义顺于1956年参加公私合营，后转为国营工厂（并入沙市食品厂）。"}};
/* 兴趣分类：全部从 24 店真实业态/内容归纳（店名、菜单、活动、历史小传），不编造业态 */
var CATS=[
{key:'food',label:'吃小吃',ids:[1,3,4,7,8,9,10,15,16,17,18]},
{key:'tea',label:'茶馆慢时光',ids:[12,13,18]},
{key:'history',label:'老建筑与历史故事',ids:[13,15,17,21,22,23]},
{key:'culture',label:'书店文创手作',ids:[2,6,11,14,19,20,23,24]},
{key:'photo',label:'拍照出片',ids:[5,13,19,20,22]}
];
/* 推荐权重表（集中可配置）：兴趣匹配最重、未到访次之、顺路再次，
   再按「已被推荐次数」扣减（每被推荐 1 次扣 perShown 分，扣减封顶 60），保证各店长期机会均等 */
var REC_WEIGHTS={interest:50,unvisited:30,enroute:20,perShown:6,shownCap:60};
/* 熟悉度模型（集中可配置）：事件权重＋分档阈值（按熟悉度分）；
   折扣文案为占位，实际折扣由商家自定，页面不编数字 */
/* ===== 故事女声朗读：音频 OSS audio/story/<id>.mp3；shopVoice 开关只管按钮显隐 ===== */
/* SL-VOICE-SWITCH 2026-12-21: story audio prefers the published MiniMax recordings from the voice-public endpoint (read at runtime, so future backend re-generations are picked up automatically); a story with no published entry falls back to the legacy CosyVoice file. */
window.__slP11Map=null;window.__slP11Promise=null;
window.__slP11Load=function(){if(window.__slP11Promise){return window.__slP11Promise;}window.__slP11Promise=fetch('https://shengli.timedoor.cn/ops/v1/voice-public',{cache:'no-store'}).then(function(r){return r.ok?r.json():[];}).then(function(list){var m={};if(Array.isArray(list)){for(var i=0;i<list.length;i++){var e=list[i];if(e&&e.kind==='story'&&e.url){var ids=e.ids||[e.id];for(var j=0;j<ids.length;j++){m[String(ids[j])]=e.url;}}}}window.__slP11Map=m;return m;}).catch(function(){window.__slP11Map={};return window.__slP11Map;});return window.__slP11Promise;};
window.__slP11Load();
function _svSrc(id){var m=window.__slP11Map;if(m&&m[String(id)]){return m[String(id)];}return 'https://static.timedoor.cn/audio/story/'+id+'.mp3';}
var _svAudio=null,_svId=null,_svBtn=null;
window.SVSTATUS={};
function _svPending(id){var s=window.SVSTATUS[String(id)];return !!(s&&s.state==='pending');} /* storyvoice 2026-12-13: narration status (pending = generating) from story-voice-status.json */
function _svSetLabel(st){if(!_svBtn){return;}_svBtn.textContent=(st==='playing')?'\u276a\u276a \u6682\u505c\u6717\u8bfb':(st==='paused')?'\u25b6 \u7ee7\u7eed\u6717\u8bfb':(st==='error')?((_svId!==null&&_svPending(_svId))?'\u6717\u8bfb\u751f\u6210\u4e2d':'\u6717\u8bfb\u6682\u4e0d\u53ef\u7528'):'\u25b6 \u542c\u5973\u58f0\u6717\u8bfb';}
function stopStoryVoice(){if(_svAudio){_svAudio.pause();try{_svAudio.currentTime=0;}catch(e){}if(window.AudioManager){AudioManager.voiceStopped(_svAudio);}}_svId=null;_svSetLabel('idle');_svBtn=null;}
function toggleStoryVoice(id,btn){
if(!_svAudio){_svAudio=new Audio();_svAudio.preload='none';
if(window.AudioManager){AudioManager.register({el:_svAudio,id:'story-voice',category:'voice',scene:'guide',component:'shop-story',onRelease:function(){_svId=null;_svSetLabel('idle');_svBtn=null;}});}
_svAudio.addEventListener('ended',function(){_svId=null;_svSetLabel('idle');});
_svAudio.addEventListener('error',function(){if(_svId!==null){_svSetLabel('error');_svId=null;}});}
if(_svId===id){_svBtn=btn; /* voicefix 2026-12-13: adopt clicked btn (async re-render may swap the button element) */if(_svAudio.paused){if(window.AudioManager){AudioManager.voicePlay(_svAudio,{scene:'guide',component:'shop-story'});}else{_svAudio.play();}_svSetLabel('playing');}else{_svAudio.pause();_svSetLabel('paused');}return;}
stopStoryVoice();_svId=id;_svBtn=btn;var _svPlayNow=function(){if(_svId!==id){return;}_svAudio.src=_svSrc(id);var pr=(window.AudioManager?AudioManager.voicePlay(_svAudio,{scene:'guide',component:'shop-story'}):_svAudio.play());if(pr&&pr.catch){pr.catch(function(e){if(e&&e.name==='AbortError'){if(_svId===id){_svId=null;_svSetLabel('idle');}}else{if(_svId===id){_svSetLabel('error');_svId=null;}} /* storyvoice 2026-12-13: error event may already have labelled+cleared; do not overwrite the pending-aware label */});} /* voicefix 2026-12-13: AbortError means playback was interrupted (re-render/owner switch), not that audio is unavailable */_svSetLabel('playing');};if(window.__slP11Map){_svPlayNow();}else{window.__slP11Load().then(_svPlayNow);}}
var FAM_CFG={weights:{checkin:3,icebreak:3,story:1},tiers:[{name:'初识',min:1},{name:'渐熟',min:5},{name:'老朋友',min:10}],topScore:10,discountNote:'折扣由商家自定'};
/* ===== v3.2 marker final (Bruce 2026-12-08) =====
   Map number-badge switch: false = route stop dots render without digits on the
   map (numbers stay in the data layer / shop ids and in the route panel list).
   Set to true here to bring the digits back in one move. */
var SHOW_NUM_BADGES=false;
/* Category icons: inline SVG hand-drawn line style (stroke #7a3b12, cream badge);
   24 shops classified one by one by their actual business type (SHOP_ICONS). */
var CAT_ICONS={cup:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M6.5 8.5h10.6l-1 10.6a2 2 0 0 1-2 1.9h-4.2a2 2 0 0 1-2-1.9z"/><path d="M5.5 8.5h12.6"/><path d="M13.8 2.8L12.4 8.5"/></svg>',bag:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5.8 8h12.4l-1 11.2a2 2 0 0 1-2 1.8H8.8a2 2 0 0 1-2-1.8z"/><path d="M9 10.5V6.8a3 3 0 0 1 6 0v3.7"/></svg>',dumpling:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M3.8 15.8c.8-4.6 4.1-7.3 8.2-7.3s7.4 2.7 8.2 7.3c-2.6 1.3-5.3 2-8.2 2s-5.6-.7-8.2-2z"/><path d="M7.2 10c.5 1 .5 1.9 0 2.9M12 8.7c.5 1 .5 1.9 0 2.9M16.8 10c.5 1 .5 1.9 0 2.9"/></svg>',dessert:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12h16c0 3.9-3.2 6.8-8 6.8S4 15.9 4 12z"/><path d="M8 21.2h8"/><path d="M15.8 9.8L19.2 4.2"/><circle cx="19.6" cy="3.6" r="1.3"/></svg>',skewer:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M8.5 21.5L16.5 3.5"/><circle cx="14.6" cy="7.6" r="2.2"/><circle cx="12.7" cy="11.9" r="2.2"/><circle cx="10.9" cy="16.1" r="2.2"/></svg>',seal:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M10 3h4M11 3v3.4c0 1 .4 1.6 1 1.6s1-.6 1-1.6V3"/><rect x="6.2" y="9.8" width="11.6" height="10.4" rx="1.6"/><path d="M9.3 13.6h5.4M9.3 16.9h5.4"/></svg>',noodle:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 12.5h16c0 3.9-3.2 6.8-8 6.8s-8-2.9-8-6.8z"/><path d="M8 21.5h8"/><path d="M8.6 9.2c0-1.1.9-1.3.9-2.4M12.4 9.2c0-1.1.9-1.3.9-2.4M16.2 9.2c0-1.1.9-1.3.9-2.4"/></svg>',bowl:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11.5h16c0 4-3.2 7-8 7s-8-3-8-7z"/><path d="M8 21.2h8"/><path d="M14.5 3.2L17.8 9M17.8 2.8l2.7 5.4"/></svg>',wonton:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13h16c0 3.7-3.2 6.5-8 6.5S4 16.7 4 13z"/><path d="M8.2 21h7.6"/><circle cx="9" cy="10.6" r="1.9"/><circle cx="14.6" cy="10.2" r="2.1"/><path d="M7.4 8.9c.8-.5 2.4-.5 3.2.2M13 8.4c.8-.5 2.4-.5 3.2.2"/></svg>',ballbowl:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 13.5h16c0 3.6-3.2 6.3-8 6.3s-8-2.7-8-6.3z"/><path d="M8.2 21.5h7.6"/><circle cx="8.6" cy="11" r="1.8"/><circle cx="12.4" cy="10.2" r="1.8"/><circle cx="16" cy="11" r="1.8"/></svg>',teacup:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M5 10.5h10.8v3.2a4.6 4.6 0 0 1-4.6 4.6H9.6A4.6 4.6 0 0 1 5 13.7z"/><path d="M15.8 11.4h.9a2.7 2.7 0 0 1 0 5.4h-1.1"/><path d="M4 21h13"/><path d="M8.4 7c0-1.1.9-1.3.9-2.4M11.8 7c0-1.1.9-1.3.9-2.4"/></svg>',teapot:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M7 10.5h9.5v3.6c0 3-2.1 5.2-4.8 5.2S7 17.1 7 14.1z"/><path d="M7 11.5L3.6 9.3c-.5 1.9.3 3.9 1.9 4.9L7 13.4"/><path d="M16.5 11c1.9-.3 3.4 1 3.4 2.7 0 1.5-1.2 2.6-2.9 2.7"/><path d="M9.8 10.5c0-1.5.9-2.4 2-2.4s2 .9 2 2.4"/><path d="M11.8 5.6v-.9"/></svg>',incense:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M4 11h16"/><path d="M5 11h14c0 3.6-2.9 6.2-7 6.2S5 14.6 5 11z"/><path d="M8.6 20.8L9.8 17.4M15.4 20.8L14.2 17.4"/><path d="M9.6 7.4c0-1.2 1-1.4 1-2.6M13.4 7.4c0-1.2 1-1.4 1-2.6"/></svg>',brush:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M16.8 3.4l3.8 3.8L12 15.8l-3.8-3.8z"/><path d="M12 15.8l-1.9 4.7c2.1-.4 3.8-1.5 5-3.1l-3.1-1.6z"/><path d="M14.6 6.2l3.8 3.8"/></svg>',book:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M12 6.2C10.2 4.8 8 4.4 5 4.4v13.2c3 0 5.2.4 7 1.8 1.8-1.4 4-1.8 7-1.8V4.4c-3 0-5.2.4-7 1.8z"/><path d="M12 6.2v13.2"/></svg>',lantern:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><path d="M9.5 3h5M12 3v2"/><path d="M6.2 12.6c0-4 2.6-6.6 5.8-6.6s5.8 2.6 5.8 6.6-2.6 6.6-5.8 6.6-5.8-2.6-5.8-6.6z"/><path d="M9 6.9c-1 3.4-1 8 0 11.4M15 6.9c1 3.4 1 8 0 11.4"/><path d="M9.5 21h5M12 19.2V21"/></svg>',gourd:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="3.1"/><path d="M9.6 10.2C7.6 11.3 6.4 13.4 6.4 15.7c0 3 2.5 5.3 5.6 5.3s5.6-2.3 5.6-5.3c0-2.3-1.2-4.4-3.2-5.5"/><path d="M11 4.9c0-1 .4-1.7 1.2-2.1"/></svg>',cake:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="8.2"/><circle cx="12" cy="12" r="4.6"/><path d="M12 3.8v3M12 17.2v3M3.8 12h3M17.2 12h3M6.2 6.2l2.1 2.1M15.7 15.7l2.1 2.1M17.8 6.2l-2.1 2.1M8.3 15.7l-2.1 2.1"/></svg>',camera:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="3.4" y="8" width="17.2" height="11.2" rx="2"/><circle cx="12" cy="13.6" r="3.3"/><path d="M8.6 8l1.1-2.3h4.6L15.4 8"/><path d="M17.8 11h.01"/></svg>',gift:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><rect x="4.2" y="10" width="15.6" height="9.8"/><path d="M12 10v9.8M4.2 14.6h15.6"/><path d="M12 10c-1.2-3.4-3.4-4.6-4.9-4.2-1.3.3-1.8 1.7-1.2 2.8.6 1.2 2.4 1.6 6.1 1.4zm0 0c1.2-3.4 3.4-4.6 4.9-4.2 1.3.3 1.8 1.7 1.2 2.8-.6 1.2-2.4 1.6-6.1 1.4z"/></svg>',gem:'<svg viewBox="0 0 24 24" fill="none" stroke="#7a3b12" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="13.8" r="6.6"/><circle cx="12" cy="13.8" r="2.5"/><path d="M12 2.8l1.8 3h-3.6z"/></svg>'};
var SHOP_ICONS={1:'cup',2:'bag',3:'dumpling',4:'dessert',5:'skewer',6:'seal',7:'noodle',8:'bowl',9:'wonton',10:'dessert',11:'brush',12:'teacup',13:'teapot',14:'incense',15:'noodle',16:'ballbowl',17:'cake',18:'cake',19:'book',20:'lantern',21:'gourd',22:'camera',23:'gift',24:'gem',25:'dessert',26:'teacup'};
/* SSOT 类别表：运行时由 scenic-config.categories 填充（id -> {name,mapIcon,catalogIcon,color,sort,defaultStyle}）；
   shopIconHtml 按店铺 category_id 从这里解析地图图标，类别一改图标自动变。SHOP_ICONS 仅作兜底保留。 */
var SSOT_CATEGORIES={};

var W=1206,H=2610;var SRC_H=800,OFF_Y=905; /* base-map-v2: canvas extended +905 top/bottom (mist), original artwork rows 905..1704 unchanged; pt() maps the 0-1000 space into the original region */
var map=L.map('map',{crs:L.CRS.Simple,minZoom:-3,maxZoom:3,zoomSnap:0.25,zoomDelta:0.5,attributionControl:false,zoomControl:false});
var bounds=[[0,0],[H,W]];
var baseOverlay=L.imageOverlay('https://static.timedoor.cn/basemap-20261211-clouds-lite-8e529c.jpg',bounds);

if(!window.__slDetailId)(function(layer){
 var set=layer.setUrl, timer=setTimeout(show,1400), shown=false;
 function show(){
  if(shown)return;
  shown=true;clearTimeout(timer);delete layer.setUrl;layer.addTo(map);
 }
 layer.setUrl=function(url){set.call(layer,url);show();return layer;};
 slDetailConfig.then(function(s){if(!s||(!s.baseMap&&!s.baseMaps))show();},show);
})(baseOverlay);
var labelsOverlay=L.imageOverlay('https://static.timedoor.cn/basemap-labels-v1.png',bounds);
/* dynamic POIs are the only label renderer */ /* 原图老图标标注层：开关 basemapLabels，默认关 */
var fitZoom=0,coverZoom=0,nearZoom=1,detailZoom=2;
/* fullmap 2026-12-11: single basemap only; viewport locked to the artwork
   region REG (per active baseMaps entry): min zoom = cover of region,
   maxBounds = region with viscosity 1, so no blank/outside area can show. */
var REG={offY:905,h:800};
function regionBounds(){return [[H-(REG.offY+REG.h),0],[H-REG.offY,W]];}
function regionCenter(){return [H-OFF_Y-SRC_H/2,W/2];}
function applyRegionConstraints(recenter,forceCover){
  var sz=map.getSize();if(!sz||!sz.x||!sz.y){return;}
  var prev=coverZoom,z=map.getZoom(),loaded=!!map._loaded&&typeof z==='number'&&isFinite(z);
  var wasOverview=loaded&&z<=prev+0.01;
  var w=Math.max(1,sz.x-24),h=Math.max(1,sz.y-24);
  fitZoom=Math.log2(Math.min(w/W,h/SRC_H));
  coverZoom=Math.floor(fitZoom/0.25)*0.25;
  nearZoom=coverZoom+0.75;detailZoom=coverZoom+1.5;
  map.options.maxBoundsViscosity=1.0;
  map.setMinZoom(coverZoom);
  map.setMaxBounds(regionBounds());
  if(recenter||forceCover||!loaded||wasOverview||z<coverZoom){
    map.setView(regionCenter(),(forceCover||!loaded||wasOverview)?coverZoom:Math.max(z,coverZoom),{animate:false});
  }
  if(window.SLMapLayout)SLMapLayout.schedule();
}
applyRegionConstraints(true);
window.addEventListener('resize',function(){clearTimeout(window.__rzT);window.__rzT=setTimeout(function(){applyRegionConstraints(false);},200);});
/* webview size may settle after first paint (native chrome layout): re-measure
   once after load / on rotation so Leaflet never keeps a stale container size */
window.addEventListener('orientationchange',function(){setTimeout(function(){try{map.invalidateSize();}catch(e){}applyRegionConstraints(false);},350);});
window.addEventListener('load',function(){setTimeout(function(){
  var sz=map.getSize(), el=map.getContainer();
  if(sz.x!==el.clientWidth || sz.y!==el.clientHeight){map.invalidateSize({pan:false});applyRegionConstraints(false);}
},450);});
function pt(o){return [H-OFF_Y-SRC_H*(o.y/1000),W*o.x/1000];}
var baseGroup=L.layerGroup().addTo(map);
var locLayer=L.layerGroup().addTo(map);
var preLayer=L.layerGroup().addTo(map);
var allLayer=L.layerGroup().addTo(map);
var labelMarkers=[];
var sheet=document.getElementById('sheet');
function fill(no,noFac,name,status,k1,v1,k2,v2,foot){
stopStoryVoice();
var sno=document.getElementById('sNo');
sno.textContent=no;
sno.className='sno'+(noFac?' facno':'');
sno.style.display=no?'':'none';
document.getElementById('sName').textContent=name;
document.getElementById('sStatus').textContent=status;
document.getElementById('k1').textContent=k1;document.getElementById('v1').textContent=v1;
document.getElementById('k2').textContent=k2;document.getElementById('v2').textContent=v2;
document.getElementById('sFoot').textContent=foot;
var _hz0=document.getElementById('sHero');if(_hz0){_hz0.style.display='none';}
document.getElementById('extra').innerHTML='';
document.getElementById('bookZone').innerHTML='';
var fz=document.getElementById('famZone');if(fz){fz.innerHTML='';}
var sf=document.getElementById('sFam');if(sf){sf.innerHTML='';}
if(!sheet.classList.contains('open')){sheet.scrollTop=0;document.getElementById('sName').parentNode.scrollTop=0;}
sheet.classList.add('open');
document.getElementById('hint').style.opacity='0';
}
function shopById(id){for(var i=0;i<SHOPS.length;i++){if(String(SHOPS[i].id)===String(id)){return SHOPS[i];}}return null;}
function nonShopCat(s){return !!s&&(s.category_id==='culture'||s.category_id==='service');}
function pointNoun(s){var c=s&&s.category_id;return c==='culture'?'这个景点':(c==='service'?'这个设施':'这家店');}
var _promoRows={};
function promoRowsRestore(){var ex=document.getElementById('extra');if(!ex||!ex.parentNode)return;var par=ex.parentNode;if(_promoRows.k2){par.insertBefore(_promoRows.k2,ex);_promoRows.k2=null;}if(_promoRows.k1){var k2=document.getElementById('k2');par.insertBefore(_promoRows.k1,(k2&&k2.parentNode===par)?k2.parentNode:ex);_promoRows.k1=null;}}
function promoRowGate(k,show){var el=document.getElementById(k);if(!el)return;var row=el.parentNode;if(show){row.style.display='';}else{_promoRows[k]=row;if(row.parentNode)row.parentNode.removeChild(row);}}
function openShop(s){
curShop=s;
var _sc=!(s.category_id==='culture'||s.category_id==='service');
var _stt;
if(typeof s.openStatus==='string'&&s.openStatus){_stt=_sc?(s.openStatus+' · '+(s.hours||'09:00–21:00')):(s.openStatus+(s.hours?(' · '+s.hours):''));}
else if(_sc){_stt='营业中 · '+(s.hours||'09:00–21:00');}
else{_stt=s.hours||((typeof SSOT_CATEGORIES!=='undefined'&&SSOT_CATEGORIES[s.category_id])?SSOT_CATEGORIES[s.category_id].name:'');}
promoRowsRestore();fill('',false,s.name,_stt,'今日优惠',s.deal||'','今日活动',s.act||'','演示样板 · 优惠与活动为示例内容，正式上线后由'+(nonShopCat(s)?'景区':'商家')+'实时更新');
var ex=document.getElementById('extra');
var h='';
if(s.desc){var _it=s.category_id==='service'?'设施介绍':(s.category_id==='culture'?'景点介绍':'店铺介绍');h+='<div class="row"><div class="k">'+_it+'</div><div class="v">'+String(s.desc).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n{3,}/g,'\n\n').replace(/\n/g,'<br>')+'</div></div>';}
if(cfgOn('shopMenu')&&s.menu&&s.menu.length){
h='<div class="row"><div class="k">本店菜单 · 商家内容</div>';
s.menu.forEach(function(m){h+='<div class="menu-item"><span>'+m.name+'</span><span class="p">'+(m.price||'')+'</span></div>';});
h+='</div>';
}
if((cfgOn('shopPhotos')||s._photosCfg)&&s.photos&&s.photos.length){s.photos.forEach(function(p){h+='<img class="ph" loading="lazy" decoding="async" src="'+disp(p,1200)+'">';});}
if(h){ex.innerHTML=h;}
if(cfgOn('shopBooking')&&s.booking&&s.booking.enabled){
var bz=document.getElementById('bookZone');
bz.innerHTML='<button class="book-btn" id="bookBtn">预订座位 · 到店不用等</button>';
document.getElementById('bookBtn').onclick=function(){showBookForm(s);};
}
promoRowGate('k1',CFG.shopCoupon===true&&!!(s.deal&&String(s.deal).trim()));
promoRowGate('k2',CFG.shopActivity===true&&!!(s.act&&String(s.act).trim()));
var _hz=document.getElementById('sHero'),_hi=document.getElementById('sHeroImg');
if(_hz&&_hi){if(s.img){_hz.style.display='';_hz.classList.add('hero-loading');swapImg(_hi,s.img,1200);}else{_hi.removeAttribute('src');_hz.style.display='none';_hz.classList.remove('hero-loading');}}
renderShopExtras(s);
}
function showBookForm(s){
var bz=document.getElementById('bookZone');
bz.innerHTML='<div class="book-form">'
+'<label>用餐人数<select id="bkPeople"><option>2 人</option><option>3 人</option><option>4 人</option><option>5 人</option><option>6 人</option><option>7 人以上</option></select></label>'
+'<label>到店时间<input id="bkTime" type="text" placeholder="如 今天 18:30"></label>'
+'<label>手机号码<input id="bkPhone" type="tel" placeholder="商家确认预订时联系你"></label>'
+'<label>备注（可选）<input id="bkNote" type="text" placeholder="如 靠窗、带小孩"></label>'
+'<button class="submit" id="bkSubmit">提交预订</button></div>';
document.getElementById('bkSubmit').onclick=function(){
var phone=document.getElementById('bkPhone').value.trim();
if(!phone){alert('请先填手机号码，商家要靠它跟你确认');return;}
var payload={shop_id:s.id,shop_name:s.name,people:document.getElementById('bkPeople').value,time:document.getElementById('bkTime').value.trim(),phone:phone,note:document.getElementById('bkNote').value.trim()};
fetch(API+'book',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(function(r){return r.json();}).then(function(d){
if(d.ok){bz.innerHTML='<div class="ok-msg">预订已提交！'+s.name+' 会打 '+phone+' 跟你确认，留意接听。</div>';}
else{bz.innerHTML='<div class="ok-msg">提交没成功，请稍后再试一次。</div>';}
}).catch(function(){bz.innerHTML='<div class="ok-msg">提交没成功，请检查网络后再试。</div>';});
};
}
/* 商家内容接口：shops.json 每家一份，页面打开时合并进来 */
var slDetailGoods=fetch('shops.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(d){
 return window.__slDetailId?slDetailConfig.then(function(){return d;}):d;
}).then(function(d){
(d.shops||[]).forEach(function(js){
SHOPS.forEach(function(s){
if(s.id===js.id){['deal','act','hours','menu','photos','booking'].forEach(function(k){if(js[k]!==undefined){if(s._ssotMaster&&(k==='hours'||k==='photos')){return;}s[k]=js[k];}});}
});
});
}).catch(function(){});
/* Unified select (v3.2): tapping any part of a shop on the map (category icon /
   name chip / route dot) is this one action - open the detail card and glide the
   map so the shop lands in the centre (zooming up to detail level if needed).
   While follow-me is on, selecting a shop pauses follow (same rule as a manual
   drag); tapping the locate button returns to your own position. */
function selectShop(s){
if(followMode){setFollow(false);}
tryCheckIn(s);openShop(s);
if(typeof refreshClusters==='function'){refreshClusters();}
if(typeof avoidCollisions==='function'){setTimeout(avoidCollisions,60);}
map.flyTo(pt(s),Math.max(map.getZoom(),detailZoom),{duration:0.65});
}
function facKindName(k){return k==='wc'?'\u536b\u751f\u95f4':(k==='pk'?'\u505c\u8f66\u573a':(k==='cul'?'\u6587\u5316\u5899':(k==='vc'?'\u6e38\u5ba2\u670d\u52a1\u4e2d\u5fc3':'\u51fa\u5165\u53e3')));}
function facLabel(f){return (f&&f.name)?f.name:facKindName(f?f.kind:'');} /* facfix 2026-12-10: fac display name = entity name; kind only picks icon/color, generic kind name is fallback when name missing */
function openFac(f){
promoRowsRestore();fill(facLabel(f),true,f.name,f.status,f.k1,f.v1,f.k2,f.v2,'设施位置为样板标注，正式上线前以街区现场核对为准');
if(f.story&&cfgOn('shopStory')){var ex=document.getElementById('extra');ex.innerHTML='<div class="row" id="storyRow"><div class="story-head" id="storyHead">这里的故事<span style="font-weight:400;font-size:12px;color:#a08b6d"> · 街区方提供</span> <span id="storyArrow">›</span></div><div class="story-body">'+((f._cid&&cfgOn('shopVoice'))?'<button class="voice-btn" id="voiceBtnFac">'+(_svPending(f._cid)?'\u6717\u8bfb\u751f\u6210\u4e2d':'\u25b6 \u542c\u5973\u58f0\u6717\u8bfb')+'</button>':'')+String(f.story).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n{3,}/g,'\n\n').replace(/\n/g,'<br>')+'</div></div>';var sh=document.getElementById('storyHead');if(sh){sh.onclick=function(){var row=document.getElementById('storyRow');var opening=!row.classList.contains('open');row.classList.toggle('open');document.getElementById('storyArrow').textContent=opening?'‹':'›';};}}
var vbf=document.getElementById('voiceBtnFac');
if(vbf){vbf.onclick=function(ev){if(ev&&ev.stopPropagation){ev.stopPropagation();}toggleStoryVoice(f._cid,vbf);};}
if(f._cid&&cfgOn('shopCompare')&&COMPARE[f._cid]&&!f._cmpOff){var ex2=document.getElementById('extra');if(ex2){var cbw=document.createElement('div');cbw.innerHTML='<button class="cmp-open-btn" id="cmpOpenBtnFac">看前后改造对比 · 拖动滑杆</button>';ex2.appendChild(cbw);document.getElementById('cmpOpenBtnFac').onclick=function(){toggleInlineCompare(f._cid,this);};}}
if(f._cid&&cfgOn('shopCompare')&&SINGLE_IMG[f._cid]&&!f._cmpOff){var ex3=document.getElementById('extra');if(ex3){var siw=document.createElement('div');siw.className='single-img';siw.innerHTML='<img src="'+disp(SINGLE_IMG[f._cid],1200)+'" alt="">';ex3.appendChild(siw);}}
}
function shopIconHtml(s){
/* SSOT 图标解析优先级：iconOverride(img 图片 / icon 图标名) > 旧 shopEdits 的 _iconImg（兼容保留）
   > categories[category_id].mapIcon（类别自动解析） > SHOP_ICONS[id] 逐店兜底 > 默认 bowl。 */
var ov=s._iconOverride;
if(ov&&ov.kind==='img'&&ov.url){return '<div class="pad"></div><div class="ic"><img src="'+ov.url+'" alt=""></div>';}
if(ov&&ov.kind==='icon'&&ov.name&&CAT_ICONS[ov.name]){return '<div class="pad"></div><div class="ic">'+CAT_ICONS[ov.name]+'</div>';}
if(s._iconImg){return '<div class="pad"></div><div class="ic"><img src="'+s._iconImg+'" alt=""></div>';}
var _cat=(typeof SSOT_CATEGORIES!=='undefined'&&s.category_id)?SSOT_CATEGORIES[s.category_id]:null;
if(_cat&&_cat.mapIcon&&CAT_ICONS[_cat.mapIcon]){return '<div class="pad"></div><div class="ic">'+CAT_ICONS[_cat.mapIcon]+'</div>';}
return '<div class="pad"></div><div class="ic">'+(CAT_ICONS[SHOP_ICONS[s.id]]||CAT_ICONS.bowl)+'</div>';
}
var VE_DRAG=/[?&]ve=1(&|$)/.test(location.search);
SHOPS.forEach(function(s){
var ic=L.marker(pt(s),{icon:L.divIcon({className:'mk-icon',html:shopIconHtml(s),iconSize:[0,0]}),keyboard:false,draggable:VE_DRAG});
ic.on('click',function(){selectShop(s);});
ic.addTo(baseGroup);ICON_MARKERS.push({s:s,m:ic});
var isPre=PRELABELS.indexOf(s.id)>=0||s.id===23;
var sedge=s.x>=860?' edge-r':(s.x<=140?' edge-l':'');
var chip='<div class="chip'+(isPre?' pre':'')+sedge+'"><span class="nm">'+s.name+'</span>'+(CFG.shopCoupon===true&&s.deal?'<span class="deal">惠</span>':'')+'</div>';
var lab=L.marker(pt(s),{icon:L.divIcon({className:'shop-label',html:'<div class="pad"></div>'+chip,iconSize:[0,0]}),keyboard:false,draggable:VE_DRAG});
lab.on('click',function(){selectShop(s);});
if(isPre){preLayer.addLayer(lab);}else{allLayer.addLayer(lab);}
labelMarkers.push({s:s,m:lab,pre:isPre});
});
var wcPts=[];
FACS.forEach(function(f){
var label=(f.kind==='pk'?'P ':'')+facLabel(f);
var edge=f.x>=860?' edge-r':(f.x<=140?' edge-l':'');
var m=L.marker(pt(f),{icon:L.divIcon({className:'fac',html:'<div class="fchip '+f.kind+edge+'">'+label+'</div>',iconSize:[0,0]}),keyboard:false,draggable:VE_DRAG});
m.on('click',function(){openFac(f);map.flyTo(pt(f),Math.max(map.getZoom(),detailZoom),{duration:0.6});});
m.addTo(baseGroup);FAC_MARKERS.push({f:f,m:m});
if(f.kind==='wc'){wcPts.push(f);}
});
var nearMode=false,fadeTimer=null;
function setAllLabels(show){if(window.SLMapLayout)SLMapLayout.schedule();}
function avoidCollisionsLegacy(){if(window.SLMapLayout)SLMapLayout.schedule();}
function avoidCollisions(){if(window.SLMapLayout)SLMapLayout.schedule();}
function syncLabels(){
applyLayer();
var _L=(typeof LV!=='undefined'&&LV&&LV.cur)?LV.cur:1;
var show=_L>=3;
map.getContainer().classList.toggle('far',_L===1);
if(show!==nearMode){nearMode=show;setAllLabels(show);setTimeout(avoidCollisions,show?420:120);}
document.getElementById('hint').textContent=(_L===1)?'远景先看大店和老故事，拉近看全部店名':(_L===2)?'再拉近一点，看全部店名':'点任意一家店，看今日优惠与活动';
}
map.on('zoomend',syncLabels);
map.on('zoomend',function(){if(typeof refreshClusters==='function'){refreshClusters();}});
map.on('moveend',function(){avoidCollisions();if(LV.cur>=3){refreshBubbles();}});
syncLabels();
setTimeout(avoidCollisions,350);
setTimeout(function(){if(typeof syncRouteBadges==='function'){syncRouteBadges();}if(typeof refreshClusters==='function'){refreshClusters();}},450);
setTimeout(function(){applyLayer();},600);
/* replay a basemap config that arrived before map init (see applyBaseMapCfg) */
if(window.__earlyBmCfg){var __ebc=window.__earlyBmCfg;window.__earlyBmCfg=null;try{applyBaseMapCfg(__ebc);}catch(e){}}
/* ===== 官方指定线路（Bruce 2026-12-09 定版，5 站）=====
   九十埠文化墙（九十埠广场）→ 有味沙市 → 江汉书院 → 胜利街老茶馆 → 起埠广场（115 年大树）。
   path 按呱呱实测轨迹重建的新路网用 Dijkstra 沿图算出（千分比坐标）。起埠广场暂无独立采集点位，
   末站暂落东出入口点（缺口已回报）。 */
var ROUTE={
stops:[{fac:"九十埠文化墙",label:"九十埠文化墙（九十埠广场）"},{id:23,label:"有味沙市"},{id:19,label:"江汉书院"},{id:13,label:"胜利街老茶馆"},{fac:"东出入口",label:"起埠广场（115 年大树）"}],
path:[[519, 681], [492, 640], [455, 600], [410, 560], [360, 540], [320, 520], [280, 490], [250, 460], [225, 440], [200, 420], [168, 412], [200, 400], [240, 375], [290, 350], [350, 340], [420, 345], [470, 330], [510, 300], [545, 255], [565, 215], [553, 195], [575, 240], [600, 280], [630, 300], [640, 316], [600, 360], [570, 410], [544, 454], [600, 440], [660, 420], [720, 405], [770, 400], [800, 397]]
};
var routePts=ROUTE.path.map(function(p){return pt({x:p[0],y:p[1]});});
var cumLen=[0];
for(var ci=1;ci<routePts.length;ci++){var cdx=routePts[ci][1]-routePts[ci-1][1],cdy=routePts[ci][0]-routePts[ci-1][0];cumLen.push(cumLen[ci-1]+Math.sqrt(cdx*cdx+cdy*cdy));}
function rebuildRouteGeom(){
routePts=ROUTE.path.map(function(p){return pt({x:p[0],y:p[1]});});
cumLen=[0];
for(var ci=1;ci<routePts.length;ci++){var cdx=routePts[ci][1]-routePts[ci-1][1],cdy=routePts[ci][0]-routePts[ci-1][0];cumLen.push(cumLen[ci-1]+Math.sqrt(cdx*cdx+cdy*cdy));}
}
function arcOf(p){
var best=1e18,bArc=0;
for(var i=1;i<routePts.length;i++){
var a=routePts[i-1],b=routePts[i];
var vx=b[1]-a[1],vy=b[0]-a[0];var L2=vx*vx+vy*vy||1;
var t=((p[1]-a[1])*vx+(p[0]-a[0])*vy)/L2;t=Math.max(0,Math.min(1,t));
var qx=a[1]+vx*t,qy=a[0]+vy*t;var d=(p[1]-qx)*(p[1]-qx)+(p[0]-qy)*(p[0]-qy);
if(d<best){best=d;bArc=cumLen[i-1]+Math.sqrt(L2)*t;}
}
return bArc;
}
var stopArc={};
SHOPS.forEach(function(s){stopArc[s.id]=arcOf(pt(s));});
function arcDistOf(p){
var best=1e18,bArc=0;
for(var i=1;i<routePts.length;i++){
var a=routePts[i-1],b=routePts[i];
var vx=b[1]-a[1],vy=b[0]-a[0];var L2=vx*vx+vy*vy||1;
var t=((p[1]-a[1])*vx+(p[0]-a[0])*vy)/L2;t=Math.max(0,Math.min(1,t));
var qx=a[1]+vx*t,qy=a[0]+vy*t;var d=(p[1]-qx)*(p[1]-qx)+(p[0]-qy)*(p[0]-qy);
if(d<best){best=d;bArc=cumLen[i-1]+Math.sqrt(L2)*t;}
}
return {arc:bArc,dist:Math.sqrt(best)};
}
var shopArc={};
SHOPS.forEach(function(s){shopArc[s.id]=arcDistOf(pt(s));});
function recomputeArcs(){
stopArc={};SHOPS.forEach(function(s){stopArc[s.id]=arcOf(pt(s));});
shopArc={};SHOPS.forEach(function(s){shopArc[s.id]=arcDistOf(pt(s));});
}
function addArrows(layer,pts,cls){
var cum=[0];
for(var i=1;i<pts.length;i++){var dx=pts[i][1]-pts[i-1][1],dy=pts[i][0]-pts[i-1][0];cum.push(cum[i-1]+Math.sqrt(dx*dx+dy*dy));}
var total=cum[cum.length-1];
[0.09,0.25,0.41,0.57,0.73,0.89].forEach(function(f){
var target=total*f,i=1;while(i<cum.length-1&&cum[i]<target){i++;}
var seg=(cum[i]-cum[i-1])||1,t=(target-cum[i-1])/seg;
var a=pts[i-1],b=pts[i];
var lat=a[0]+(b[0]-a[0])*t,lng=a[1]+(b[1]-a[1])*t;
var deg=Math.atan2(-(b[0]-a[0]),b[1]-a[1])*180/Math.PI;
L.marker([lat,lng],{icon:L.divIcon({className:'rarrow '+(cls||''),html:'<div class="a" style="transform:rotate('+deg.toFixed(1)+'deg)">➤</div>',iconSize:[0,0]}),keyboard:false,interactive:false}).addTo(layer);
});
}

/* ===== 四层缩放（Bruce 2026-12-09 定版）=====
   L1 最远：只显关键点（出入口×3、卫生间×2、老茶馆/有味沙市/江汉书店名牌）；
   L2：全部店铺图标＋名单内店名（keyShops∪prelabels）；L3：全部店名＋图标、底图锚定放大（前后对比照片气泡由 compareBubbles 开关控制、默认关，关时点进店里看）；
   L4：纯放大收顶，元素同 L3。层界以 nearZoom/detailZoom 为锚，显隐走
   opacity/display 过渡不闪烁；Leaflet 原生缩放以指针/手势焦点为锚、
   点选店铺 flyTo 以店铺为锚，中心不漂。 */
var LV={cur:0};
var KEY_SHOPS={13:1,19:1,23:1};
/* tier hysteresis: zooming in crosses a boundary immediately (stepped zooms land exactly on it); zooming back out holds the higher layer until 0.06 below the boundary, so labels do not flicker when a pinch slightly overshoots */
function layerOf(z){
var raw=(z<nearZoom)?1:(z<detailZoom)?2:(z<detailZoom+0.75)?3:4;
var cur=(typeof LV!=='undefined'&&LV)?(LV.cur||0):0;
if(!cur||raw===cur){return raw;}
if(raw>cur){return raw;}
var hi=(raw===1)?nearZoom:(raw===2)?detailZoom:detailZoom+0.75;
return (z<hi-0.06)?raw:cur;
}
/* tier membership: a shop label belongs to the always-on tier iff it is in keyShops or prelabels (both from scenic-config; no third list) */
function labelInTier(id){return !!((typeof KEY_SHOPS!=='undefined'&&KEY_SHOPS[id])||(typeof PRELABELS!=='undefined'&&PRELABELS.indexOf(id)>=0));}
function refreshLabelTiers(){
if(typeof labelMarkers==='undefined'||typeof preLayer==='undefined'||typeof allLayer==='undefined'){return;}
labelMarkers.forEach(function(it){
if(it.s._hidden){return;}
if(typeof catLayer!=='undefined'&&catLayer.hasLayer&&catLayer.hasLayer(it.m)){return;}
var want=labelInTier(it.s.id);
var inPre=preLayer.hasLayer(it.m),inAll=allLayer.hasLayer(it.m);
if(want&&!inPre){if(inAll){allLayer.removeLayer(it.m);}preLayer.addLayer(it.m);}
else if(!want&&inPre){preLayer.removeLayer(it.m);allLayer.addLayer(it.m);}
var preStyle=PRELABELS.indexOf(it.s.id)>=0;
if(it.pre!==preStyle){it.pre=preStyle;
var sedge=it.s.x>=860?' edge-r':(it.s.x<=140?' edge-l':'');
var chipHtml='<div class="chip'+(preStyle?' pre':'')+sedge+'"><span class="nm">'+it.s.name+'</span>'+(CFG.shopCoupon===true&&it.s.deal?'<span class="deal">惠</span>':'')+'</div>';
try{it.m.setIcon(L.divIcon({className:'shop-label',html:'<div class="pad"></div>'+chipHtml,iconSize:[0,0]}));}catch(e){}
}
});
if(typeof applyLabelGate==='function'){applyLabelGate();}
}
/* single place that gates label visibility per layer: L1 keyShops only, L2 keyShops+prelabels, L3+ all */
function applyLabelGate(){if(window.SLMapLayout)SLMapLayout.schedule();}
function applyLayer(){
if(typeof LV==='undefined'||!LV){return;}
var L=layerOf(map.getZoom());
if(L===LV.cur){if(window.SLMapLayout)SLMapLayout.schedule();return;}
LV.cur=L;
map.getContainer().dataset.lv=L;
applyLabelGate();
if(typeof officialLayer!=='undefined'){
var filter=window.__mpCmd&&__mpCmd.state(),rtEl=document.getElementById('routeToggle');
var routeOn=filter==='route'||(!filter&&cfgOn('officialRoute')&&!(rtEl&&rtEl.classList.contains('off'))&&L!==1);
if(routeOn&&!map.hasLayer(officialLayer))officialLayer.addTo(map);
else if(!routeOn&&map.hasLayer(officialLayer))map.removeLayer(officialLayer);
}
if(L>=3){refreshBubbles();}
else if(typeof bubbleLayer!=='undefined'&&map.hasLayer(bubbleLayer)){map.removeLayer(bubbleLayer);}
map.getContainer().classList.toggle('slim',L===2&&cfgOn('markerSlim'));
if(typeof syncRouteBadges==='function'){syncRouteBadges();}
if(window.SLMapLayout)SLMapLayout.schedule();
}
/* ===== 前后对比：照片气泡（只冒附近）＋全幅滑杆 ===== */
var bubbleLayer=L.layerGroup();
var bubbleMarkers={};
function bubbleAnchor(){
if(myLocXY){return myLocXY;}
if(curShop){return {x:curShop.x,y:curShop.y};}
var c=map.getCenter();return {x:c.lng/W*1000,y:(H-OFF_Y-c.lat)/SRC_H*1000};
}
function refreshBubbles(){
if(LV.cur<3||!cfgOn('shopCompare')||!cfgOn('compareBubbles')){if(map.hasLayer(bubbleLayer)){map.removeLayer(bubbleLayer);}return;}
var a=bubbleAnchor();
var cand=[];
for(var id in COMPARE){
var sp=null;for(var j=0;j<SHOPS.length;j++){if(SHOPS[j].id===+id){sp=SHOPS[j];break;}}
if(!sp){for(var j2=0;j2<FACS.length;j2++){if(FACS[j2]._cid===+id){sp=FACS[j2];break;}}}
if(!sp||sp._cmpOff){continue;}
var dd=Math.hypot(sp.x-a.x,sp.y-a.y);
cand.push({id:+id,sp:sp,d:dd});
}
cand.sort(function(p,q){return p.d-q.d;});
var show={},picked=[];
cand.forEach(function(c){
if(c.d>__pm('bubbleRadius',300)||picked.length>=__pm('bubbleMax',6)){return;}
var ok=true;
for(var i=0;i<picked.length;i++){if(Math.hypot(picked[i].sp.x-c.sp.x,picked[i].sp.y-c.sp.y)<__pm('bubbleGap',55)){ok=false;break;}}
if(ok){picked.push(c);show[c.id]=1;}
});
for(var bid in bubbleMarkers){
var on=!!show[bid];
var has=map.hasLayer(bubbleMarkers[bid]);
if(on&&!has){bubbleMarkers[bid].addTo(bubbleLayer);}
if(!on&&has){bubbleLayer.removeLayer(bubbleMarkers[bid]);}
}
if(!map.hasLayer(bubbleLayer)){bubbleLayer.addTo(map);}
}
function buildBubbles(){
for(var id in COMPARE){
(function(cid){
var sp=null;for(var j=0;j<SHOPS.length;j++){if(SHOPS[j].id===+cid){sp=SHOPS[j];break;}}
if(!sp){for(var j2=0;j2<FACS.length;j2++){if(FACS[j2]._cid===+cid){sp=FACS[j2];break;}}}
if(!sp){return;}
var e=COMPARE[cid][0];
var m=L.marker(pt(sp),{icon:L.divIcon({className:'cmp-bubble',html:'<div class="cmp-bub"><img src="'+e.thumb+'" alt=""><span class="cb-tag">前后对比</span></div>',iconSize:[0,0]}),keyboard:false});
m.on('click',function(){openCompare(cid);});
bubbleMarkers[cid]=m;
})(id);
}
}
var cmpCur=null,cmpPos=50;
/* ===== imgfix 2026-12-11: OSS display derivatives (x-oss-process) + no-stale-image swaps ===== */
function disp(u,w){if(!u||typeof u!=='string'){return u;}if(u.indexOf('static.timedoor.cn')<0){return u;}if(u.indexOf('x-oss-process')>=0){return u;}if(u.indexOf('/disp/')>=0||u.indexOf('-lite.')>=0){return u;}var sep=(u.indexOf('?')<0)?'?':'&';return u+sep+'x-oss-process=image/resize,w_'+(w||1200)+'/quality,q_80/format,jpg';}
function swapImg(el,url,w){if(!el){return;}var tok=(window.__heroTok=(window.__heroTok||0)+1);var target=disp(url,w||1200);el.style.opacity='0';var done=false;function fin(){if(done||tok!==window.__heroTok){return;}done=true;el.src=target;el.style.opacity='1';if(el.parentNode){el.parentNode.classList.remove('hero-loading');}}var pre=new Image();pre.onload=fin;pre.onerror=fin;pre.src=target;setTimeout(fin,15000);}
function openCompare(id){
var list=COMPARE[id];if(!list||!list.length){return;}
cmpCur=list[0];
var sp=null;for(var j=0;j<SHOPS.length;j++){if(SHOPS[j].id===+id){sp=SHOPS[j];break;}}
if(!sp){for(var j2=0;j2<FACS.length;j2++){if(FACS[j2]._cid===+id){sp=FACS[j2];break;}}}
document.getElementById('cmpTitle').textContent=(sp?sp.name:'')+' · 前后改造对比';
var ov=document.getElementById('cmpOverlay');ov.classList.add('open');
var f=document.getElementById('cmpFrame');
var aEl=document.getElementById('cmpAfter'),bEl=document.getElementById('cmpBefore');
var au=disp(cmpCur.after,1200),bu=disp(cmpCur.before,1200);
f.classList.add('cmp-loading');aEl.style.opacity='0';bEl.style.opacity='0';
var tok=(window.__cmpTok=(window.__cmpTok||0)+1),nDone=0;
function cmpLoaded(){if(tok!==window.__cmpTok){return;}
if(++nDone<2){return;}
f.classList.remove('cmp-loading');aEl.style.opacity='1';bEl.style.opacity='1';
setCmpPos(50);
var t0=Date.now();
var sweep=setInterval(function(){
var t=(Date.now()-t0)/1300;
if(t>=1){setCmpPos(50);clearInterval(sweep);return;}
setCmpPos(50-14*Math.sin(t*Math.PI));
},30);
}
var pa=new Image();pa.onload=function(){if(tok===window.__cmpTok){aEl.src=au;}cmpLoaded();};pa.onerror=function(){if(tok===window.__cmpTok){aEl.src=au;}cmpLoaded();};pa.src=au;
var pb=new Image();pb.onload=function(){if(tok===window.__cmpTok){bEl.src=bu;}cmpLoaded();};pb.onerror=function(){if(tok===window.__cmpTok){bEl.src=bu;}cmpLoaded();};pb.src=bu;
}
function setCmpPos(pct){
var _fw=document.getElementById("cmpFrame").clientWidth;var _km2=_fw?(24/_fw*100):2;cmpPos=Math.max(_km2,Math.min(100-_km2,pct));
document.getElementById('cmpBeforeWrap').style.width=cmpPos+'%';
document.getElementById('cmpHandle').style.left=cmpPos+'%';
var bw=document.getElementById('cmpBeforeWrap'),fr=document.getElementById('cmpFrame');
bw.querySelector('img').style.width=fr.clientWidth+'px';
bw.querySelector('img').style.height=fr.clientHeight+'px';
}
/* ===== 0.4.47 inline compare (shop detail sheet): same slider engine,
   rendered inside the sheet right under its button; the story stays
   below it in the same scroll. Full-screen openCompare remains for
   the map compare bubbles. ===== */
function setCmpPosIn(frame,pct){
var _km=frame.clientWidth?(24/frame.clientWidth*100):2;pct=Math.max(_km,Math.min(100-_km,pct));
var bw=frame.querySelector('.cmp-before-wrap'),hd=frame.querySelector('.cmp-handle');
bw.style.width=pct+'%';hd.style.left=pct+'%';
var img=bw.querySelector('img');img.style.width=frame.clientWidth+'px';img.style.height=frame.clientHeight+'px';
}
function bindCmpDrag(frame){
function fromEvent(e){var r=frame.getBoundingClientRect();var x=(e.touches&&e.touches[0])?e.touches[0].clientX:e.clientX;setCmpPosIn(frame,(x-r.left)/r.width*100);}
var drag=false;
frame.addEventListener('pointerdown',function(e){drag=true;try{frame.setPointerCapture(e.pointerId);}catch(_){}fromEvent(e);});
frame.addEventListener('pointermove',function(e){if(drag){fromEvent(e);}});
frame.addEventListener('pointerup',function(){drag=false;});
frame.addEventListener('pointercancel',function(){drag=false;});
}
function toggleInlineCompare(id,btn){
if(!btn||!btn.parentNode){openCompare(id);return;}
var host=btn.parentNode;
var box=host.querySelector('.cmp-inline');
if(box&&box.getAttribute('data-cmp-id')!==String(id)){box.parentNode.removeChild(box);box=null;}
if(box){
var openNow=box.style.display==='none';
box.style.display=openNow?'':'none';
btn.classList.toggle('on',openNow);
btn.textContent=openNow?'收起前后对比':'看前后改造对比 · 拖动滑杆';
if(openNow){setCmpPosIn(box.querySelector('.cmp-frame'),50);}
return;
}
var list=COMPARE[id];if(!list||!list.length){return;}
var e=list[0];
box=document.createElement('div');box.className='cmp-inline';box.setAttribute('data-cmp-id',String(id));
box.innerHTML='<div class="cmp-frame cmp-loading"><img src="'+disp(e.after,1200)+'" alt="现在"><div class="cmp-before-wrap"><img src="'+disp(e.before,1200)+'" alt="改造前"></div><span class="cmp-lab lb">改造前</span><span class="cmp-lab la">现在</span><div class="cmp-handle"><div class="cmp-knob">◂▸</div></div></div><div class="cmp-cap">'+(e.addr?e.addr+' · ':'')+'拖动滑杆看改造前后；继续下滑就能看'+pointNoun(shopById(id))+'的故事</div>';
host.insertBefore(box,btn.nextSibling);
bindCmpDrag(box.querySelector('.cmp-frame'));
var _fr=box.querySelector('.cmp-frame'),_ims=_fr.querySelectorAll('img'),_left=_ims.length;function _cd(){if(--_left<=0){_fr.classList.remove('cmp-loading');}}for(var _ii=0;_ii<_ims.length;_ii++){(function(im){if(im.complete&&im.naturalWidth>0){_cd();}else{im.addEventListener('load',_cd);im.addEventListener('error',_cd);}})(_ims[_ii]);}
setCmpPosIn(box.querySelector('.cmp-frame'),50);
btn.classList.add('on');btn.textContent='收起前后对比';
}
(function(){
var fr=document.getElementById('cmpFrame');
function fromEvent(e){
var r=fr.getBoundingClientRect();
var x=(e.touches&&e.touches[0])?e.touches[0].clientX:e.clientX;
setCmpPos((x-r.left)/r.width*100);
}
var drag=false;
fr.addEventListener('pointerdown',function(e){drag=true;fr.setPointerCapture(e.pointerId);fromEvent(e);});
fr.addEventListener('pointermove',function(e){if(drag){fromEvent(e);}});
fr.addEventListener('pointerup',function(){drag=false;});
fr.addEventListener('pointercancel',function(){drag=false;});
function closeCompare(){document.getElementById('cmpOverlay').classList.remove('open');}
document.getElementById('cmpDone').onclick=closeCompare;
document.getElementById('cmpX').onclick=closeCompare;
var cmpOvEl=document.getElementById('cmpOverlay'),cmpDnX=0,cmpDnY=0;
cmpOvEl.addEventListener('pointerdown',function(e){cmpDnX=e.clientX;cmpDnY=e.clientY;});
cmpOvEl.addEventListener('pointerup',function(e){
if(Math.abs(e.clientX-cmpDnX)>10||Math.abs(e.clientY-cmpDnY)>10){return;}
if(e.target===cmpOvEl||e.target.id==='cmpTitle'){closeCompare();}
});
})();


var officialLayer=L.layerGroup();
function buildOfficial(){
officialLayer.clearLayers();
L.polyline(routePts,{color:'#ffffff',weight:9,opacity:0.55}).addTo(officialLayer);
L.polyline(routePts,{color:'#b3541e',weight:4.5,opacity:0.85}).addTo(officialLayer);
addArrows(officialLayer,routePts,'');
ROUTE.stops.forEach(function(st,i){
var sp=null;
if(st.id){for(var j=0;j<SHOPS.length;j++){if(SHOPS[j].id===st.id){sp=SHOPS[j];break;}}}
else{for(var j2=0;j2<FACS.length;j2++){if(FACS[j2].name===st.fac){sp=FACS[j2];break;}}}
if(!sp){return;}
if(cfgOn('labelDedup')||window.SLMapLayout){return;} /* dedup v2 (freeze 2026-12-12): fac stops also skip standalone pill; badge+label go on the facility chip via syncRouteBadges */ /* 去重：站点与店铺同一家时不另起站牌，序号角标挂到店铺牌上（syncRouteBadges） */
var chip=L.marker(pt(sp),{icon:L.divIcon({className:'route-stop',html:'<div class="rstop"><span class="rn">'+(i+1)+'</span><span class="rl">'+(st.label||sp.name)+'</span></div>',iconSize:[0,0]}),keyboard:false});
chip.addTo(officialLayer);
});
if(typeof syncRouteBadges==='function'){syncRouteBadges();}
}
buildOfficial();
officialLayer.addTo(map);
/* 线路校准页(/debug2/calibrate/)保存的 route-cal.json 优先：存在则覆盖内置 v4 路径，保存即生效、删 json 即回滚 */
fetch('route-cal.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){
if(j&&j.path&&j.path.length>=2){
window.__routeCalPath=j.path.map(function(p){return [Math.round(p[0]),Math.round(p[1])];});
if(!window.__bmRouteLock){ROUTE.path=window.__routeCalPath;rebuildRouteGeom();recomputeArcs();buildOfficial();}
}
}).catch(function(){});
document.getElementById('routeToggle').onclick=function(){
if(map.hasLayer(officialLayer)){map.removeLayer(officialLayer);this.classList.add('off');}
else{officialLayer.addTo(map);this.classList.remove('off');}
if(typeof syncRouteBadges==='function'){syncRouteBadges();}
};
/* ===== 去拥挤 v4.2：站牌去重角标 + 密集聚合（开关 labelDedup / markerCluster） =====
   去重：官方线路站点与店铺同一家时，buildOfficial 不再另起站牌，序号角标由
   syncRouteBadges 挂到该店自己的名字牌上；角标只在线路显示中（officialLayer 在图上、
   且 officialRoute 与 labelDedup 都开）时出现，关线路/到 L1 线路自动隐藏时角标同步消失。
   聚合：只在 L2（LV.cur===2）且 markerCluster 开时工作——屏幕上图标圆心距 <30px 判重叠，
   并查集成团，≥2 家成一个「N 家店」圆点（点它飞到 L3 散开）；已选店与线路站点永不聚合。
   被聚合的店图标藏起、名字牌打 _clustered 标记交给本函数管，避让算法跳过它们。 */
var clusterLayer=L.layerGroup();
var clusterMarkers=[];
var clusteredIds={};
function syncRouteBadges(){
var show=(cfgOn('labelDedup')||!!window.SLMapLayout)&&cfgOn('officialRoute')&&typeof officialLayer!=='undefined'&&typeof map!=='undefined'&&map.hasLayer(officialLayer);
ROUTE.stops.forEach(function(st,i){
if(!st.id){return;}
var it=null;for(var j=0;j<labelMarkers.length;j++){if(labelMarkers[j].s.id===st.id){it=labelMarkers[j];break;}}
if(!it){return;}
var el=it.m.getElement();if(!el){return;}
var chip=el.querySelector('.chip');if(!chip){return;}
var bd=chip.querySelector('.rn-badge');
if(!bd){bd=document.createElement('span');bd.className='rn-badge';bd.textContent=(i+1);chip.insertBefore(bd,chip.firstChild);}
bd.classList.toggle('on',!!show);
});
ROUTE.stops.forEach(function(st,i){
if(st.id||!st.fac){return;}
var it=null;for(var j=0;j<FAC_MARKERS.length;j++){if(FAC_MARKERS[j].f.name===st.fac){it=FAC_MARKERS[j];break;}}
if(!it){return;}
var el=it.m.getElement();if(!el){return;}
var chip=el.querySelector('.fchip');if(!chip){return;}
var bd=chip.querySelector('.rn-badge');
if(!bd){bd=document.createElement('span');bd.className='rn-badge';bd.textContent=(i+1);chip.insertBefore(bd,chip.firstChild);}
bd.classList.toggle('on',!!show);
var tn=null;for(var n=0;n<chip.childNodes.length;n++){if(chip.childNodes[n].nodeType===3&&chip.childNodes[n].textContent.trim()){tn=chip.childNodes[n];break;}}
if(tn){if(chip._origTxt===undefined){chip._origTxt=tn.textContent;}tn.textContent=show?(st.label||st.fac):chip._origTxt;}
});
}
function refreshClusters(){if(window.SLMapLayout)SLMapLayout.schedule();}
/* ===== 分流分配（演示）：同一条主动线，按游客身份种子随机方向＋打卡站子集，
   相邻打卡站沿线距离 ≥30 米；同一种子结果稳定，本人路线不变。 ===== */
var METER_PER_PX=0.25; /* 草案换算：整图宽约 300 米，待街区方确认实际尺度 */
var MIN_GAP_M=30;
function hashStr(s){var h=2166136261;for(var i=0;i<s.length;i++){h^=s.charCodeAt(i);h=Math.imul(h,16777619);}return h>>>0;}
function rng32(a){return function(){a|=0;a=a+0x6D2B79F5|0;var t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};}
var myRoute=null,myLayer=L.layerGroup().addTo(map),passLayer=L.layerGroup().addTo(map),myMarkers={};
function interestIds(){
if(!selInterests.length){return null;}
var set={};
CATS.forEach(function(c){if(selInterests.indexOf(c.key)>=0){c.ids.forEach(function(id){set[id]=1;});}});
return Object.keys(set).map(function(x){return parseInt(x,10);});
}
function recScore(s,spanA,spanB){
var p=mergedProfile(s.id);
var sc=0;
var ii=interestIds();
if(ii&&ii.indexOf(s.id)>=0){sc+=REC_WEIGHTS.interest;}
if(p.visits===0){sc+=REC_WEIGHTS.unvisited;}
var ad=shopArc[s.id],enr=0;
if(spanA!==undefined&&spanB!==undefined){
if(ad.arc>=spanA-40&&ad.arc<=spanB+40){enr=1;}
else if(ad.dist<=95){enr=0.5;}
}else if(ad.dist<=95){enr=0.6;}
sc+=REC_WEIGHTS.enroute*enr;
sc-=Math.min(REC_WEIGHTS.shownCap,REC_WEIGHTS.perShown*(recShown[s.id]||0));
return sc;
}
function buildMyRoute(){
var rnd=rng32(hashStr(sid));
var dir=rnd()<0.5?1:-1;
var poolIds=interestIds();
var allStops=ROUTE.stops.filter(function(st){return st.id;});
var pool=poolIds?allStops.filter(function(st){return poolIds.indexOf(st.id)>=0;}):allStops.slice();
var filled=false,fillNote='';
if(poolIds&&pool.length<3&&pool.length>0){
filled=true;
var rest=allStops.filter(function(st){return pool.indexOf(st)<0;});
rest.sort(function(a,b){
var da=Math.min.apply(null,pool.map(function(p){return Math.abs(stopArc[p.id]-stopArc[a.id]);}));
var db=Math.min.apply(null,pool.map(function(p){return Math.abs(stopArc[p.id]-stopArc[b.id]);}));
return da-db;
});
while(pool.length<3&&rest.length){pool.push(rest.shift());}
fillNote='你选的兴趣在这条街上顺路的站还不满 3 个，已从同兴趣的临近站补齐给你。';
}
var ordered=pool.slice().sort(function(a,b){return dir>0?stopArc[a.id]-stopArc[b.id]:stopArc[b.id]-stopArc[a.id];});
var gapPx=MIN_GAP_M/METER_PER_PX,chosen=[],lastArc=null;
ordered.forEach(function(st){
var arc=stopArc[st.id];
if(lastArc===null||Math.abs(arc-lastArc)>=gapPx){
if(lastArc===null||rnd()<0.82){chosen.push(st);lastArc=arc;}
}
});
if(chosen.length<3){
[30,20,12].forEach(function(g){
if(chosen.length>=3){return;}
var gp=g/METER_PER_PX;
ordered.forEach(function(st){
if(chosen.length>=3||chosen.indexOf(st)>=0){return;}
var ok=true;
chosen.forEach(function(c){if(Math.abs(stopArc[c.id]-stopArc[st.id])<gp){ok=false;}});
if(ok){chosen.push(st);}
});
if(g<MIN_GAP_M&&chosen.length>=3){filled=true;if(!fillNote){fillNote='兴趣池里的站挨得比较近，已适当放宽间距帮你凑齐这条线。';}}
});
chosen.sort(function(a,b){return dir>0?stopArc[a.id]-stopArc[b.id]:stopArc[b.id]-stopArc[a.id];});
}
var chosenIds=chosen.map(function(st){return st.id;});
var spanA=chosen.length?Math.min.apply(null,chosen.map(function(st){return stopArc[st.id];})):0;
var spanB=chosen.length?Math.max.apply(null,chosen.map(function(st){return stopArc[st.id];})):0;
var passCand=SHOPS.filter(function(s){return chosenIds.indexOf(s.id)<0;});
passCand.forEach(function(s){s._rs=recScore(s,spanA,spanB)+rnd()*10;});
passCand.sort(function(a,b){return b._rs-a._rs;});
var passBy=passCand.slice(0,6);
myRoute={dir:dir,chosen:chosen,done:{},passBy:passBy};
myLayer.clearLayers();passLayer.clearLayers();myMarkers={};
var pts=dir>0?routePts:routePts.slice().reverse();
L.polyline(pts,{color:'#ffffff',weight:10,opacity:0.6}).addTo(myLayer);
L.polyline(pts,{color:'#2f7fd0',weight:5,opacity:0.95,dashArray:'12 9'}).addTo(myLayer);
addArrows(myLayer,pts,'blue');
var entry=dir>0?routePts[0]:routePts[routePts.length-1];
var exitP=dir>0?routePts[routePts.length-1]:routePts[0];
L.marker(entry,{icon:L.divIcon({className:'ck end',html:'<div class="dot">进</div>',iconSize:[0,0]}),keyboard:false,interactive:false}).addTo(myLayer);
L.marker(exitP,{icon:L.divIcon({className:'ck end',html:'<div class="dot">出</div>',iconSize:[0,0]}),keyboard:false,interactive:false}).addTo(myLayer);
chosen.forEach(function(st,i){
var s=SHOPS.filter(function(x){return x.id===st.id;})[0];
var m=L.marker(pt(s),{icon:L.divIcon({className:'ck'+(SHOW_NUM_BADGES?'':' nonum'),html:'<div class="dot">'+(SHOW_NUM_BADGES?(i+1):'')+'</div>',iconSize:[0,0]}),keyboard:false});
m.on('click',function(){selectShop(s);});
m.addTo(myLayer);myMarkers[st.id]=m;
});
passBy.forEach(function(s){
var lab=L.marker(pt(s),{icon:L.divIcon({className:'shop-label pass',html:'<div class="chip'+(s.x>=860?' edge-r':(s.x<=140?' edge-l':''))+'"><span class="nm">'+s.name+'</span></div>',iconSize:[0,0]}),keyboard:false});
lab.on('click',function(){selectShop(s);});
lab.addTo(passLayer);
});
var rf=document.getElementById('rpFill');
if(filled&&fillNote){rf.textContent=fillNote;rf.style.display='block';}else{rf.style.display='none';}
renderRoutePanel();
document.getElementById('routePanel').classList.add('open');
renderDiscovery();
}
function renderRoutePanel(){
if(!myRoute){return;}
document.getElementById('rpTitle').textContent='我的兴趣路线 · '+(myRoute.dir>0?'南进北出':'北进南出');
var h='';
myRoute.chosen.forEach(function(st,i){
var s=SHOPS.filter(function(x){return x.id===st.id;})[0];
h+='<span class="st'+(myRoute.done[st.id]?' done':'')+'">'+(i+1)+'. '+s.name+'</span>';
});
document.getElementById('rpList').innerHTML=h;
var pp=document.getElementById('rpPass'),pl=document.getElementById('rpPassList');
if(myRoute.passBy&&myRoute.passBy.length){
pp.style.display='block';
var h2='';
myRoute.passBy.forEach(function(s){h2+='<span class="st" data-pass="'+s.id+'">'+s.name+'</span>';});
pl.innerHTML=h2;
pl.querySelectorAll('[data-pass]').forEach(function(el){
el.onclick=function(){
var s=SHOPS.filter(function(x){return x.id===parseInt(el.getAttribute('data-pass'),10);})[0];
if(s){selectShop(s);}
};
});
}else{pp.style.display='none';}
var dn=Object.keys(myRoute.done).length;
document.getElementById('rpProg').textContent='打卡 '+dn+'/'+myRoute.chosen.length+(dn>=myRoute.chosen.length?' · 全部完成 🎉':' · 点地图上的店打卡（跳过也完全没关系）');
}
function tryCheckIn(s){
if(window.__slDetailId)return;
if(!myRoute||myRoute.done[s.id]){return;}
var isIn=myRoute.chosen.some(function(st){return st.id===s.id;});
if(!isIn){return;}
myRoute.done[s.id]=true;
famEvent(s.id,'checkin');
var m=myMarkers[s.id];
if(m){m.setIcon(L.divIcon({className:'ck done',html:'<div class="dot">✓</div>',iconSize:[0,0]}));}
renderRoutePanel();
}
document.getElementById('drawBtn').onclick=function(){if(!cfgOn('interestRoute')){return;}openIntModal();};
document.getElementById('rpClose').onclick=function(){document.getElementById('routePanel').classList.remove('open');};
document.getElementById('rpNewId').onclick=function(){
sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);
localStorage.setItem('sl_sid',sid);
buildMyRoute();
};
document.getElementById('fitBtn').onclick=function(){stopStoryVoice();sheet.classList.remove('open');map.flyTo(regionCenter(),coverZoom,{duration:0.6});document.getElementById('hint').style.opacity='1';};
document.getElementById('wcBtn').onclick=function(){
var c=map.getCenter(),best=null,bd=1e18;
wcPts.forEach(function(f){var p=pt(f);var d=(p[0]-c.lat)*(p[0]-c.lat)+(p[1]-c.lng)*(p[1]-c.lng);if(d<bd){bd=d;best=f;}});
if(best){openFac(best);map.flyTo(pt(best),Math.max(map.getZoom(),detailZoom),{duration:0.6});}
};
document.getElementById('sClose').onclick=function(){stopStoryVoice();sheet.classList.remove('open');};
map.on('click',function(){stopStoryVoice();sheet.classList.remove('open');});
/* ===== v3 模块：兴趣选择 / 熟悉度 / 今日新发现 / 全景层 ===== */
var curShop=null;
var selInterests=[];
try{selInterests=JSON.parse(localStorage.getItem('sl_interests')||'[]');}catch(e){selInterests=[];}
function openIntModal(){
var box=document.getElementById('imCats');
box.innerHTML='';
CATS.forEach(function(c){
var b=document.createElement('button');
b.className='im-cat'+(selInterests.indexOf(c.key)>=0?' on':'');
b.textContent=c.label;
b.onclick=function(){
var i=selInterests.indexOf(c.key);
if(i>=0){selInterests.splice(i,1);b.classList.remove('on');}
else{selInterests.push(c.key);b.classList.add('on');}
document.getElementById('imGo').disabled=selInterests.length===0;
};
box.appendChild(b);
});
document.getElementById('imGo').disabled=selInterests.length===0;
document.getElementById('intModal').classList.add('open');
}
document.getElementById('imGo').onclick=function(){
try{localStorage.setItem('sl_interests',JSON.stringify(selInterests));}catch(e){}
document.getElementById('intModal').classList.remove('open');
buildMyRoute();
};
document.getElementById('imSkip').onclick=function(){
selInterests=[];
try{localStorage.setItem('sl_interests','[]');}catch(e){}
document.getElementById('intModal').classList.remove('open');
buildMyRoute();
};
var toastTimer=null;
function toast(msg){
var t=document.getElementById('toast');
t.textContent=msg;t.classList.add('show');
clearTimeout(toastTimer);
toastTimer=setTimeout(function(){t.classList.remove('show');},2800);
}
/* ---- 熟悉度：本地先记（localStorage 镜像），同时上报后端 /fam 落库；后端返回为准。【开关口径（Bruce 2026-12-09 亲定）：记录与计算常开、不受 shopFamiliarity 影响；该开关只控制前台显示（进度条/折扣标签/提示气泡），关掉显示后台照样攒数】 ---- */
var famServer={},famLocal={},recShown={};
try{famLocal=JSON.parse(localStorage.getItem('sl_fam')||'{}');}catch(e){famLocal={};}
function mergedProfile(id){
var sp=famServer[id],lp=famLocal[id];
if(sp){return {score:sp.score||0,visits:sp.visits||0,ice:!!sp.ice_used};}
if(lp){return {score:lp.score||0,visits:lp.visits||0,ice:!!lp.ice};}
return {score:0,visits:0,ice:false};
}
function famTierOf(score){
var t='未到访';
FAM_CFG.tiers.forEach(function(x){if(score>=x.min){t=x.name;}});
return t;
}
function famNext(score){
for(var i=0;i<FAM_CFG.tiers.length;i++){
if(score<FAM_CFG.tiers[i].min){return {name:FAM_CFG.tiers[i].name,need:FAM_CFG.tiers[i].min-score};}
}
return null;
}
function famPost(payload){
return fetch(API+'fam',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)}).then(function(r){return r.json();}).catch(function(){return null;});
}
/* famEvent：无论前台显示开关开没开都照常记录（本地镜像＋后端 /fam 落库）——开关只管显示，不管计算 */
function famEvent(shopId,ev){
if(window.__slDetailId)return;
var lp=famLocal[shopId]||{score:0,visits:0,ice:false};
var w=FAM_CFG.weights[ev]||0;
if(ev==='checkin'||ev==='icebreak'){lp.visits+=1;lp.score+=w;if(ev==='icebreak'){lp.ice=true;}}
else if(ev==='story'){lp.score+=w;}
famLocal[shopId]=lp;
try{localStorage.setItem('sl_fam',JSON.stringify(famLocal));}catch(e){}
famPost({sid:sid,shop_id:shopId,event:ev}).then(function(d){
if(d&&d.ok&&d.profiles){famServer=d.profiles;}
var p=(d&&d.ok&&d.profile)?{score:d.profile.score||0,visits:d.profile.visits||0}:mergedProfile(shopId);
if(w>0&&cfgOn('shopFamiliarity')&&!nonShopCat(shopById(shopId))){ /* 只关这条提示气泡的显示；记录在上面已经照常落库 */
var nx=famNext(p.score),msg;
if(ev==='icebreak'){msg='首访价已用 · 这家店给你建了档，熟悉度 +'+w;}
else if(ev==='story'){msg='故事看完啦 · 熟悉度 +'+w;}
else{msg='到店打卡 · 熟悉度 +'+w;}
if(nx){msg+=' · 还差 '+Math.ceil(nx.need/3)+' 次到「'+nx.name+'」';}
else{msg+=' · 已是「老朋友」，折扣最高档';}
toast(msg);
}
renderDiscovery();
if(sheet.classList.contains('open')&&curShop&&curShop.id===shopId){renderShopExtras(curShop);}
});
}
function loadFamState(){
fetch(API+'famstate?sid='+encodeURIComponent(sid)).then(function(r){return r.json();}).then(function(d){
if(d&&d.ok){famServer=d.profiles||{};recShown=d.rec_shown||{};}
renderDiscovery();
}).catch(function(){renderDiscovery();});
}
/* ---- 今日新发现：只推没去过的店；全去过则回退去得最少的一家 ---- */
var discState=null,discCollapsed=true;
function todayKey(){var d=new Date();return d.getFullYear()+'-'+(d.getMonth()+1)+'-'+d.getDate();}
function pickDiscovery(){
var unvisited=SHOPS.filter(function(s){return mergedProfile(s.id).visits===0&&!nonShopCat(s);});
var fallback=false,pool=unvisited;
if(!pool.length){
fallback=true;
var min=Math.min.apply(null,SHOPS.map(function(s){return mergedProfile(s.id).visits;}));
pool=SHOPS.filter(function(s){return mergedProfile(s.id).visits===min&&!nonShopCat(s);});
}
var spanA,spanB;
if(myRoute&&myRoute.chosen.length){
spanA=Math.min.apply(null,myRoute.chosen.map(function(st){return stopArc[st.id];}));
spanB=Math.max.apply(null,myRoute.chosen.map(function(st){return stopArc[st.id];}));
}
var rnd=rng32(hashStr(sid+'|disc|'+todayKey()));
var best=null,bestScore=-1e18;
pool.forEach(function(s){
var sc=recScore(s,spanA,spanB)+rnd()*4;
if(sc>bestScore){bestScore=sc;best=s;}
});
return {shop:best,fallback:fallback};
}
function renderDiscovery(){
if(window.__slDetailId)return;
var card=document.getElementById('discCard'),pill=document.getElementById('discPill');
if(CFG.discovery!==true){card.style.display='none';pill.style.display='none';return;}
if(panoMode){card.style.display='none';pill.style.display='none';return;}
discState=pickDiscovery();
if(!discState||!discState.shop){card.style.display='none';pill.style.display='none';return;}
var s=discState.shop;
pill.textContent='✦ 今日新发现 · '+s.name+(discState.fallback?' · 再访新优惠':' · 首访专属')+' ›';
document.getElementById('dcName').textContent=s.name;
document.getElementById('dcLine').innerHTML=discState.fallback
?'这家你已经去过啦 — <b>再去一次有新优惠</b>（'+FAM_CFG.discountNote+'）。去不去随你，不去没有任何损失。'
:'你还没去过这家。今天第一次去，享<b>首访专属折扣，仅此一次</b>（'+FAM_CFG.discountNote+'）。去不去随你，不去没有任何损失。';
document.getElementById('discUse').textContent=discState.fallback?'模拟再去一次':'模拟到店 · 用首访价';
if(discCollapsed){card.style.display='none';pill.style.display='block';}
else{card.style.display='block';pill.style.display='none';}
var key='sl_disc_'+todayKey();
if(localStorage.getItem(key)!==String(s.id)){
try{localStorage.setItem(key,String(s.id));}catch(e){}
famPost({sid:sid,shop_id:s.id,event:'rec_shown'}).then(function(d){
if(d&&d.ok&&d.rec_shown){recShown=d.rec_shown;}
});
}
}
document.getElementById('discGo').onclick=function(){
if(!discState){return;}
var s=discState.shop;selectShop(s);
};
document.getElementById('discUse').onclick=function(){
if(!discState){return;}
famEvent(discState.shop.id,discState.fallback?'checkin':'icebreak');
};
document.getElementById('discHide').onclick=function(){discCollapsed=true;renderDiscovery();};
document.getElementById('discPill').onclick=function(){discCollapsed=false;renderDiscovery();};
/* ---- 店铺详情卡：熟悉度进度 + 折扣标签 + 集章邀请 + 这家店的故事 ---- */
function renderShopExtras(s){
if(!(_svId!==null&&+_svId===+s.id)){stopStoryVoice();}else{setTimeout(function(){if(_svId!==null&&+_svId===+s.id){var nb=document.getElementById('voiceBtn');if(nb){_svBtn=nb;_svSetLabel(_svAudio&&!_svAudio.paused?'playing':'paused');}}},0);} /* voicefix 2026-12-13: rebind swapped button after same-shop re-render */ /* voicefix 2026-12-13: async re-render of the same shop must not kill its playing story voice (was: unconditional stop -> play() AbortError -> wrong 'unavailable' label) */
var _storyWasOpen=false;var _sr=document.getElementById('storyRow');if(_sr&&_sr.classList.contains('open')){_storyWasOpen=true;}
var famOn=cfgOn('shopFamiliarity')&&!nonShopCat(s);
var z=document.getElementById('famZone');
var p=mergedProfile(s.id);
var tier=famTierOf(p.score);
var fl=document.getElementById('sFam');
if(!famOn){fl.innerHTML='';}
var tag='';
if(famOn&&p.visits===0&&!p.ice){tag='<span class="tagrow tag-ice">首访专属价 · 仅一次</span>';}
else if(p.visits>0){tag='<span class="tagrow tag-tier">'+tier+'价 · 越熟折扣越高</span>';}
if(famOn&&p.visits===0&&p.score===0){
fl.innerHTML='你和这家店：<b>还没去过</b>'+tag+'<div style="margin-top:3px">第一次到店就给你建档，之后越来越熟、折扣一档比一档高。</div>';
}else if(famOn){
var nx=famNext(p.score);
var pct=Math.min(100,Math.round(p.score/FAM_CFG.topScore*100));
var nxTxt=nx?('再来 '+Math.ceil(nx.need/3)+' 次到「'+nx.name+'」，折扣更高（下一档：'+nx.name+'价 · '+FAM_CFG.discountNote+')'):'已是最高档「老朋友」，享老朋友价（'+FAM_CFG.discountNote+')';
fl.innerHTML='你和这家店：<b>'+tier+'</b> · 来过 '+p.visits+' 次'+tag+'<div class="fam-bar"><i style="width:'+pct+'%"></i></div><div style="margin-top:3px">'+nxTxt+'</div>';
}
var h='';
var isChosen=myRoute&&myRoute.chosen.some(function(st){return st.id===s.id;});
if(cfgOn('shopStamp')&&isChosen){
h+='<div class="row"><div class="k">'+(nonShopCat(s)?'到此集章':'到店集章')+' · 街区礼品（占位）</div><div class="v">'+(nonShopCat(s)?'在这里打卡集一枚章，集齐本条路线的印章，可在北口服务台领取街区小礼品（礼品为占位，具体以街区公布为准）。这是邀请 — 跳过任何一处都没关系。':'到这家店打卡集一枚章，集齐本条路线的印章，可在北口服务台领取街区小礼品（礼品为占位，具体以街区公布为准）。这是邀请 — 跳过任何一家都没关系。')+'</div></div>';
}
var st=STORIES[s.id];
if(cfgOn('shopCompare')&&COMPARE[s.id]&&!s._cmpOff){h+='<button class="cmp-open-btn" id="cmpOpenBtn">看前后改造对比 · 拖动滑杆</button>';}
if(cfgOn('shopCompare')&&SINGLE_IMG[s.id]&&!s._cmpOff){h+='<div class="single-img"><img src="'+disp(SINGLE_IMG[s.id],1200)+'" alt=""></div>';}
if(cfgOn('shopStory')){h+='<div class="row" id="storyRow"><div class="story-head" id="storyHead">'+pointNoun(s)+'的故事<span style="font-weight:400;font-size:12px;color:#a08b6d"> · '+(st?st.c:window.__storyStatusText||'正在收集')+'</span> <span id="storyArrow">›</span></div><div class="story-body">'+(st&&cfgOn('shopVoice')?'<button class="voice-btn" id="voiceBtn">'+(_svPending(s.id)?'\u6717\u8bfb\u751f\u6210\u4e2d':'\u25b6 \u542c\u5973\u58f0\u6717\u8bfb')+'</button>':'')+(st?String(st.t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n{3,}/g,'\n\n').replace(/\n/g,'<br>'):window.__storyStatusText||(s.category_id==='culture'?'这个景点的故事正在收集 — 等景区方来讲；暂时没有公开资料，我们不编。':(s.category_id==='service'?'这个设施的故事正在收集 — 暂时没有公开资料，我们不编。':'这家店的故事正在收集 — 等店主来讲；暂时没有公开资料，我们不编。')))+'</div></div>';
if(!window.__slDetailId&&famOn&&p.visits===0){
h+='<button class="sim-btn" id="simCheckin">模拟到店打卡（演示）</button>';
}
}
z.innerHTML=h;
if(_storyWasOpen){var _nr=document.getElementById('storyRow');if(_nr){_nr.classList.add('open');var _na=document.getElementById('storyArrow');if(_na){_na.textContent='‹';}}}
var sh=document.getElementById('storyHead');
if(sh){sh.onclick=function(){
var row=document.getElementById('storyRow');
var opening=!row.classList.contains('open');
row.classList.toggle('open');
document.getElementById('storyArrow').textContent=opening?'‹':'›';
if(opening&&st&&!s._storySeen){s._storySeen=true;famEvent(s.id,'story');}
if(!opening){stopStoryVoice();}
};}
var vb=document.getElementById('voiceBtn');
if(vb){vb.onclick=function(ev){if(ev&&ev.stopPropagation){ev.stopPropagation();}toggleStoryVoice(s.id,vb);};}
var cb=document.getElementById('cmpOpenBtn');
if(cb){cb.onclick=function(){toggleInlineCompare(s.id,cb);};}
var sb=document.getElementById('simCheckin');
if(sb){sb.onclick=function(){famEvent(s.id,'checkin');};}
}
/* fullmap 2026-12-11: pano overlay removed - the guide renders exactly one
   basemap image (the activeBaseMap entry); region lock replaces pano mode. */
var panoMode=false;
/* 实时人气统计：打开即计数，心跳保活，面板每30秒刷新 */
var API='api/';
var sid=localStorage.getItem('sl_sid');
if(!sid&&!window.__slDetailId){sid='s'+Date.now().toString(36)+Math.random().toString(36).slice(2,8);localStorage.setItem('sl_sid',sid);}
/* [idlink-adopt] 身份打通（2026-12-10）：小程序原生层经 web-view URL 带 uid
 * （utils/user.js 的游客 id）时，本页采纳 uid 为 sid——熟悉度/集章
 * 从此与定位小人资料（服务端 avatars.json 按 uid 存）同人同号。采纳前
 * 先把旧 sid 报给服务端 /link 落映射并合并旧 sid 历史（同一页面会话内
 * 同时持有两个 id，即合并证据）；独立网页（无 uid 参数）行为不变。 */
(function(){
var m=/[?&]uid=([^&]*)/.exec(location.search||'');
if(!m){return;}
var uid='';try{uid=decodeURIComponent(m[1]);}catch(e){uid=m[1];}
uid=uid.replace(/[^A-Za-z0-9_-]/g,'').slice(0,64);
if(uid.indexOf('guest-')!==0||uid===sid){return;}
var oldSid=sid;
sid=uid;
try{localStorage.setItem('sl_sid',sid);localStorage.removeItem('sl_fam');}catch(e){}
famLocal={};
try{fetch(API+'link',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({uid:uid,sid:oldSid}),keepalive:true});}catch(e){}
})();
function post(path){try{fetch(API+path,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({sid:sid}),keepalive:true});}catch(e){}}
if(!window.__slDetailId){
post('visit');
loadFamState();
setInterval(function(){post('ping');},30000);
}
/* ===== 实时定位 v2「导航级」：蓝点「我在这」＋跟随（2026-12-08 升级） =====
   坐标两条来源，新的优先：
   1) 持续中转推送：小程序原生定位（GCJ-02，startLocationUpdate 事件流）
      经原生层 utils/locrelay.js 约每 1 秒 POST 到 /api/loc，中转服务
      （shengli-locws）随即经 WebSocket 长连接（wss://同域/ws/loc?id=）
      推给本页——端到端亚秒级；WS 断线自动重连，重连期间退回 3 秒
      轮询 GET api/loc?id= 兜底（同一 handleFix 入口、时间戳去重）；
   2) 一次性带参：scenicweb.open 打开时 ?lat=&lng= 的首个坐标垫底。
   显示管线（导航同款三层）：原始坐标先 EMA 平滑滤波（α=0.45，单点
   抖动不画）→ 吸附到 walkways.json 路网最近路段（米制投影，≤30 米
   才吸、吸附只改显示、原始坐标不动）→ 蓝点向目标插值滑动（rAF
   指数趋近，不跳点）。朝向：罗盘 heading 优先（经仿射换算成图上
   角度）、无罗盘时用移动航向兜底，画成蓝点上的小扇形。
   GCJ-02→图上千分比坐标用仿射标定，锚点＝图上 4 家同名店的实测站位 GPS
   （麒麟轩/老曾牛腩/胜利街茶馆/江汉书店，源 v1 导览站数据），核心区残差 ≤14‰；
   投影落到图幅外（含人在外地）一律撤点、不画假点。
   跟随态：点 ◎ 定位钮 → 镜头平滑飞到蓝点居中并进入跟随，人走蓝点与
   镜头实时跟随；手动拖图即暂停跟随（不跟人抢图），再点 ◎ 恢复；
   店铺详情卡打开时跟随不抢镜头。 */
var GEO_CAL={a:-3.672,b:6.239,tx:354.769,c:13.392,d:-8.212,ty:525.854,la0:30.3042,ln0:112.2538,KX:111320*Math.cos(30.3042*Math.PI/180),KY:110540};
function geoToXY(lat,lng){
var ex=(lng-GEO_CAL.ln0)*GEO_CAL.KX,ny=(lat-GEO_CAL.la0)*GEO_CAL.KY;
return {x:GEO_CAL.a*ex+GEO_CAL.b*ny+GEO_CAL.tx,y:GEO_CAL.c*ex+GEO_CAL.d*ny+GEO_CAL.ty};
}

/* ===== 2D 定位接新校准（2026-12-21 WIRE-2D）：与 3D 同源 =====
   运行时读 /ops/v1/gps.json（现行发布校准：StreetGPS fit＋双图 mesh），
   输入按本页既有口径为 GCJ-02，先转 WGS84，再 fit 投影＋mesh 分区插值
   （Map2.joint 口径）到千分比坐标；投影点落在 mesh 外时钳制到最近三角面，
   连续降级不跳变。gps.json 未加载/失败/校验不过/投影出界 → 回落 GEO_CAL。
   mesh 的 mx/my 为编辑器世界图百分比（1206×2610），换算到千分比用现行
   底图规格 aerial-202612x（offY=903、srcH=804）：X=mx*10、Y=(my*26.1-903)/0.804。 */
var SL_GPS_FIT=null,SL_GPS_TRY=0;
function slGpsLoad(){
if(SL_GPS_FIT||window.__slGpsPromise){return;}
if(Date.now()-SL_GPS_TRY<20000){return;}
SL_GPS_TRY=Date.now();
window.__slGpsPromise=fetch('https://shengli.timedoor.cn/ops/v1/gps.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(f){
window.__slGpsPromise=null;
if(f&&f.modelId==='shengli/e71dbc3b55b29ca9da1bf511/cbc8b9f63fb23f0a3d4df894'&&f.crs==='WGS84'&&f.mesh&&f.mesh.version===1&&Array.isArray(f.mesh.nodes)&&Array.isArray(f.mesh.faces)&&f.bounds&&isFinite(f.a)){SL_GPS_FIT=f;}
}).catch(function(){window.__slGpsPromise=null;});
}
function slTLat(x,y){var r=-100+2*x+3*y+0.2*y*y+0.1*x*y+0.2*Math.sqrt(Math.abs(x));r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;r+=(20*Math.sin(y*Math.PI)+40*Math.sin(y/3*Math.PI))*2/3;r+=(160*Math.sin(y/12*Math.PI)+320*Math.sin(y*Math.PI/30))*2/3;return r;}
function slTLng(x,y){var r=300+x+2*y+0.1*x*x+0.1*x*y+0.1*Math.sqrt(Math.abs(x));r+=(20*Math.sin(6*x*Math.PI)+20*Math.sin(2*x*Math.PI))*2/3;r+=(20*Math.sin(x*Math.PI)+40*Math.sin(x/3*Math.PI))*2/3;r+=(150*Math.sin(x/12*Math.PI)+300*Math.sin(x*Math.PI/30))*2/3;return r;}
function slWgsToGcj(lat,lng){var a=6378245,ee=0.006693421622965943;var dLa=slTLat(lng-105,lat-35),dLn=slTLng(lng-105,lat-35);var rad=lat/180*Math.PI,magic=1-ee*Math.sin(rad)*Math.sin(rad),sq=Math.sqrt(magic);return {lat:lat+(dLa*180)/((a*(1-ee))/(magic*sq)*Math.PI),lng:lng+(dLn*180)/(a/sq*Math.cos(rad)*Math.PI)};}
function slGcjToWgs(lat,lng){
if(!(lng>73.66&&lng<135.05&&lat>3.86&&lat<53.55)){return {lat:lat,lng:lng};}
var w={lat:lat,lng:lng};
for(var i=0;i<4;i++){var g=slWgsToGcj(w.lat,w.lng);w={lat:w.lat+(lat-g.lat),lng:w.lng+(lng-g.lng)};}
return w;
}
function slMeshInterp(mesh,gx,gz){
for(var fi=0;fi<mesh.faces.length;fi++){var ids=mesh.faces[fi];var u=mesh.nodes[ids[0]],v=mesh.nodes[ids[1]],w=mesh.nodes[ids[2]];
var X=v[0]-u[0],Y=v[1]-u[1],U=w[0]-u[0],V=w[1]-u[1],D=X*V-Y*U;if(!D){continue;}
var s=((gx-u[0])*V-(gz-u[1])*U)/D,t=((gz-u[1])*X-(gx-u[0])*Y)/D;
if(!isFinite(s+t)||Math.min(1-s-t,s,t)<-1e-8){continue;}
var r=1-s-t;return {x:u[2]*r+v[2]*s+w[2]*t,y:u[3]*r+v[3]*s+w[3]*t};}
return null;
}
function slMeshClamp(mesh,gx,gz){
var best=null,bd=1e18;
for(var fi=0;fi<mesh.faces.length;fi++){var ids=mesh.faces[fi];var u=mesh.nodes[ids[0]],v=mesh.nodes[ids[1]],w=mesh.nodes[ids[2]];
var X=v[0]-u[0],Y=v[1]-u[1],U=w[0]-u[0],V=w[1]-u[1],D=X*V-Y*U;if(!D){continue;}
var s=((gx-u[0])*V-(gz-u[1])*U)/D,t=((gz-u[1])*X-(gx-u[0])*Y)/D;
s=Math.max(0,Math.min(1,s));t=Math.max(0,Math.min(1-s,t));
var px=u[0]*(1-s-t)+v[0]*s+w[0]*t,pz=u[1]*(1-s-t)+v[1]*s+w[1]*t;
var d2=(px-gx)*(px-gx)+(pz-gz)*(pz-gz);
if(d2<bd){bd=d2;best={x:u[2]*(1-s-t)+v[2]*s+w[2]*t,y:u[3]*(1-s-t)+v[3]*s+w[3]*t};}
}
return best;
}
function geoToXYCal(lat,lng){
var f=SL_GPS_FIT;
if(!f){slGpsLoad();return null;}
if(!isFinite(lat)||!isFinite(lng)){return null;}
var w=slGcjToWgs(lat,lng);
var qx=(w.lng-f.lng)*111320*Math.cos(f.lat*Math.PI/180),qy=(w.lat-f.lat)*111132;
if(!(qx>=f.bounds[0][0]&&qx<=f.bounds[0][1]&&qy>=f.bounds[1][0]&&qy<=f.bounds[1][1])){return null;}
var h=qx-f.u,k=qy-f.v,gx=f.x+f.a*h+f.b*k,gz=f.z+f.c*h+f.d*k;
if(!(gx>=-68&&gx<=70&&gz>=-46&&gz<=51)){return null;}
var m=slMeshInterp(f.mesh,gx,gz)||slMeshClamp(f.mesh,gx,gz);
if(!m){return null;}
return {x:m.x*10,y:(m.y*26.1-903)/0.804};
}
slGpsLoad();
var myLocMarker=null,myLocXY=null;
/* 显示管线状态：locFilt=EMA 平滑后的图坐标；locTarget=吸附后的滑动目标；
   locDisp=当前显示位置（rAF 插值趋近 locTarget）；myLocXY 恒等于 locDisp，
   供跟随与定位钮使用。朝向 css 角：locHdgCss（罗盘换算）优先、locMoveCss
   （移动航向）兜底，皆为 null 时不画扇形。 */
var locFilt=null,locPrevFilt=null,locTarget=null,locDisp=null,locHdgCss=null,locMoveCss=null,locFanShown=null;
var OLD_ROAD_N={"GS":[548,838],"PL1":[489,762],"J1":[543,694],"S0":[88,362],"S1":[155,415],"S2":[186,425],"S3":[231,466],"S4":[281,518],"S5":[342,581],"S6":[385,617],"S7":[413,657],"S8":[450,712],"B1":[580,650],"B2":[630,605],"B3":[680,548],"B4":[720,500],"B5":[762,462],"B6":[852,428],"D1":[478,558],"D2":[520,530],"D3":[580,512],"D4":[650,492],"AP1":[520,620],"T2":[795,418],"T3":[748,392],"T4":[702,362],"T5":[662,318],"L3":[640,262],"L1":[605,255],"GN":[618,188],"N3":[545,180],"N2":[455,182],"N1":[350,185],"P1":[330,215],"P2":[430,225],"P3":[405,298],"G1":[400,372],"C2":[720,240],"C3":[810,228],"C4":[900,212],"C5":[978,192],"E1":[905,255],"E2":[866,312],"E3":[858,375],"d1":[776,413],"d2":[748,397],"d3":[721,376],"d4":[694,359],"d5":[655,300],"d6":[713,478],"d7":[660,598],"d8":[616,644],"d9":[473,694],"d10":[452,672],"d11":[431,650],"d12":[410,615],"d13":[545,505],"d14":[372,545],"d15":[320,490],"d16":[265,445],"d17":[218,393],"d18":[430,378],"d19":[560,242],"d20":[325,603],"d21":[255,533],"d22":[209,474],"d23":[178,458],"d24":[138,425]};
var OLD_ROAD_E=[["GS","PL1"],["PL1","S8"],["PL1","J1"],["J1","B1"],["S8","J1"],["S0","S1"],["S1","S2"],["S2","S3"],["S3","S4"],["S4","S5"],["S5","S6"],["S6","S7"],["S7","S8"],["B1","B2"],["B2","B3"],["B3","B4"],["B4","B5"],["B5","B6"],["B1","AP1"],["D1","D2"],["D2","D3"],["D3","D4"],["D4","B4"],["D1","AP1"],["B6","T2"],["T2","T3"],["T3","T4"],["T4","T5"],["T5","L3"],["T5","d5"],["L3","L1"],["L1","GN"],["GN","N3"],["L3","C2"],["N3","N2"],["N2","N1"],["N1","P1"],["N2","P2"],["P1","P2"],["P2","P3"],["P3","G1"],["G1","d18"],["C2","C3"],["C3","C4"],["C4","C5"],["C5","E1"],["E1","E2"],["E2","E3"],["E3","B6"],["d1","T2"],["d1","B6"],["d2","T3"],["d3","T3"],["d3","T4"],["d4","T4"],["d6","B4"],["d6","D4"],["d7","B2"],["d7","B3"],["d8","B1"],["d8","B2"],["d9","S8"],["d9","PL1"],["d10","S7"],["d10","S8"],["d11","S7"],["d11","S6"],["d12","S6"],["d12","S7"],["d13","D3"],["d13","D2"],["d14","S5"],["d14","S6"],["d15","S4"],["d15","S5"],["d16","S3"],["d16","S4"],["d17","S2"],["d17","S3"],["d19","L1"],["d19","L3"],["d20","S5"],["d20","S6"],["d21","S3"],["d21","S4"],["d22","S3"],["d22","S2"],["d23","S1"],["d23","S2"],["d24","S0"],["d24","S1"]];
var ROAD_N={"N93": [509, 672], "N80": [684, 548], "N108": [640, 892], "N110": [638, 915], "N04": [592, 259], "N66": [166, 486], "N08": [649, 289], "N63": [247, 472], "N13": [645, 315], "N106": [592, 868], "N98": [517, 694], "N06": [459, 272], "N68": [299, 500], "N36": [131, 400], "N49": [226, 452], "N91": [521, 670], "N02": [565, 239], "N71": [305, 512], "N81": [329, 554], "N90": [573, 667], "N69": [234, 503], "N99": [500, 698], "N33": [406, 382], "N58": [239, 461], "N07": [630, 274], "N38": [398, 404], "N43": [715, 425], "N25": [195, 357], "N64": [272, 479], "N24": [408, 354], "N35": [150, 398], "N74": [512, 517], "N11": [564, 301], "N34": [436, 394], "N18": [711, 334], "N50": [196, 453], "N20": [484, 338], "N70": [745, 503], "N57": [260, 461], "N104": [583, 820], "N87": [648, 609], "N62": [230, 468], "N30": [203, 370], "N22": [547, 344], "N26": [240, 360], "N12": [519, 303], "N21": [704, 342], "N77": [326, 539], "N32": [88, 373], "N10": [660, 295], "N45": [766, 438], "N86": [410, 598], "N42": [172, 421], "N76": [303, 534], "N55": [535, 459], "N109": [661, 905], "N111": [632, 925], "N84": [431, 575], "N89": [385, 633], "N85": [314, 578], "N46": [224, 440], "N83": [347, 574], "N103": [554, 754], "N19": [276, 336], "N100": [497, 705], "N39": [732, 411], "N31": [736, 370], "N79": [300, 541], "N61": [238, 468], "N95": [589, 688], "N01": [584, 192], "N05": [615, 260], "N51": [205, 454], "N101": [527, 710], "N52": [401, 456], "N75": [337, 518], "N88": [664, 618], "N53": [783, 456], "N94": [531, 687], "N92": [612, 670], "N73": [273, 515], "N78": [387, 541], "N41": [755, 416], "N37": [794, 403], "N107": [253, 883], "N72": [253, 513], "N47": [216, 444], "N09": [541, 295], "N48": [242, 448], "N102": [541, 734], "N15": [502, 324], "N27": [387, 365], "N97": [495, 692], "N60": [216, 467], "N67": [304, 489], "N40": [194, 412], "N56": [214, 460], "N29": [132, 369], "N59": [765, 466], "N65": [343, 482], "N03": [637, 252], "N17": [322, 331], "N105": [218, 851], "N16": [532, 329], "N23": [90, 349], "N96": [471, 690], "N44": [221, 426], "N28": [231, 367], "N54": [250, 458], "N14": [566, 323], "N82": [360, 571]};
var ROAD_E=[["N02", "N01"], ["N03", "N13"], ["N04", "N05"], ["N05", "N08"], ["N06", "N15"], ["N07", "N03"], ["N08", "N13"], ["N09", "N11"], ["N10", "N21"], ["N100", "N98"], ["N101", "N102"], ["N102", "N103"], ["N103", "N104"], ["N103", "N106"], ["N104", "N108"], ["N105", "N107"], ["N106", "N111"], ["N108", "N110"], ["N11", "N04"], ["N11", "N14"], ["N110", "N109"], ["N12", "N02"], ["N12", "N09"], ["N13", "N10"], ["N14", "N07"], ["N15", "N12"], ["N16", "N02"], ["N16", "N22"], ["N17", "N24"], ["N17", "N27"], ["N18", "N21"], ["N18", "N31"], ["N19", "N17"], ["N20", "N15"], ["N22", "N11"], ["N23", "N32"], ["N24", "N06"], ["N25", "N26"], ["N26", "N19"], ["N27", "N33"], ["N28", "N19"], ["N29", "N23"], ["N29", "N30"], ["N30", "N28"], ["N31", "N39"], ["N34", "N20"], ["N35", "N42"], ["N36", "N25"], ["N36", "N32"], ["N36", "N35"], ["N36", "N51"], ["N38", "N33"], ["N39", "N41"], ["N40", "N44"], ["N41", "N45"], ["N42", "N40"], ["N43", "N39"], ["N44", "N49"], ["N45", "N59"], ["N47", "N46"], ["N47", "N48"], ["N47", "N49"], ["N47", "N60"], ["N47", "N62"], ["N48", "N58"], ["N48", "N61"], ["N49", "N54"], ["N49", "N61"], ["N50", "N47"], ["N51", "N49"], ["N52", "N34"], ["N53", "N37"], ["N55", "N13"], ["N56", "N58"], ["N56", "N60"], ["N56", "N62"], ["N57", "N67"], ["N57", "N68"], ["N58", "N64"], ["N58", "N72"], ["N60", "N54"], ["N60", "N62"], ["N61", "N63"], ["N62", "N61"], ["N62", "N69"], ["N64", "N79"], ["N65", "N38"], ["N66", "N60"], ["N69", "N73"], ["N70", "N53"], ["N70", "N59"], ["N71", "N65"], ["N71", "N76"], ["N72", "N64"], ["N73", "N68"], ["N74", "N55"], ["N75", "N52"], ["N75", "N83"], ["N76", "N77"], ["N77", "N75"], ["N79", "N81"], ["N80", "N70"], ["N82", "N78"], ["N83", "N78"], ["N83", "N86"], ["N84", "N74"], ["N85", "N81"], ["N85", "N83"], ["N86", "N96"], ["N87", "N70"], ["N88", "N80"], ["N89", "N84"], ["N90", "N87"], ["N91", "N102"], ["N92", "N88"], ["N93", "N91"], ["N93", "N98"], ["N94", "N101"], ["N94", "N90"], ["N95", "N92"], ["N96", "N97"], ["N97", "N100"], ["N98", "N95"], ["N99", "N98"]];
var ROAD_M=null;
function xyToM(x,y){var det=GEO_CAL.a*GEO_CAL.d-GEO_CAL.b*GEO_CAL.c;return {ex:((x-GEO_CAL.tx)*GEO_CAL.d-GEO_CAL.b*(y-GEO_CAL.ty))/det,ny:(GEO_CAL.a*(y-GEO_CAL.ty)-GEO_CAL.c*(x-GEO_CAL.tx))/det};}
function mToXY(ex,ny){return {x:GEO_CAL.a*ex+GEO_CAL.b*ny+GEO_CAL.tx,y:GEO_CAL.c*ex+GEO_CAL.d*ny+GEO_CAL.ty};}
function roadInit(){if(ROAD_M){return;}ROAD_M={};for(var k in ROAD_N){ROAD_M[k]=xyToM(ROAD_N[k][0],ROAD_N[k][1]);}}
/* 把图坐标点吸附到路网最近路段：全程在米制坐标里算（仿射逆变换），
   最近距离 ≤30 米才返回吸附点，否则返回 null（显示原始平滑点）。 */
/* 吸附带迟滞：记住上次命中的路段，只要当前点离它不比全局最近路段
   远 3 米以上就继续贴它——街两侧平行路（如 S 线与 P 线相距约 16 米）
   之间不来回跳，目标点不横跳，蓝点就不抽风。 */
var locSnapEdge=-1;
function projOnEdge(pm,i){
var A=ROAD_M[ROAD_E[i][0]],B=ROAD_M[ROAD_E[i][1]];
if(!A||!B){return null;}
var dx=B.ex-A.ex,dy=B.ny-A.ny,L2=dx*dx+dy*dy;
var t=L2?((pm.ex-A.ex)*dx+(pm.ny-A.ny)*dy)/L2:0;
t=Math.max(0,Math.min(1,t));
var qx=A.ex+dx*t,qy=A.ny+dy*t,ddx=pm.ex-qx,ddy=pm.ny-qy;
return {ex:qx,ny:qy,d2:ddx*ddx+ddy*ddy};
}
function snapRoad(p){
roadInit();
var pm=xyToM(p.x,p.y),best=null,bd=1e12,bi=-1;
for(var i=0;i<ROAD_E.length;i++){
var r=projOnEdge(pm,i);
if(r&&r.d2<bd){bd=r.d2;best=r;bi=i;}
}
if(!best||bd>900){locSnapEdge=-1;return null;}
if(locSnapEdge>=0&&locSnapEdge!==bi){
var keep=projOnEdge(pm,locSnapEdge);
if(keep&&keep.d2<=900&&keep.d2<=bd+9){best=keep;bi=locSnapEdge;}
}
locSnapEdge=bi;
return mToXY(best.ex,best.ny);
}

/* ===== 手绘路网吸附（Bruce 2026-12-09 亲定，校准页 /debug2/calibrate/ 维护）=====
   游客实际位置先 EMA 平滑（locFilt），再优先投影到手绘路网 roadnet-cal.json 的
   最近线段：判定用相对位置（在哪段路上、沿路多远），不迷信 GPS 绝对坐标。
   手绘段端点先过仿射到米制空间，与轨迹路网同法投影＋迟滞（贴住上次路段、
   不横跳）；阈值 CFG.roadnetSnapMax（米，scenic-config 可调，默认 30）。
   离手绘网太远返回 null，调用方回落 snapRoad（轨迹路网）→原始平滑点。
   朝向扇形不变：仍罗盘优先、移动航向兜底（不取线段方向，免得停步时乱转）。 */
var CAL_SEGS=null,locCalKey='';
function calInit(){
if(CAL_SEGS!==null){return;}
CAL_SEGS=[];
fetch('roadnet-cal.json',{cache:'no-store'}).then(function(r){return r.ok?r.json():null;}).then(function(j){
var segs=[];
if(j&&j.lines&&j.lines.length){
j.lines.forEach(function(line,li){
for(var i=1;i<line.length;i++){
var A=xyToM(line[i-1][0],line[i-1][1]),B=xyToM(line[i][0],line[i][1]);
segs.push({k:li+':'+(i-1),ax:A.ex,ay:A.ny,bx:B.ex,by:B.ny});
}
});
}
CAL_SEGS=segs;
}).catch(function(){CAL_SEGS=[];});
}
function projSegM(pm,s){
var dx=s.bx-s.ax,dy=s.by-s.ay,L2=dx*dx+dy*dy;
var t=L2?((pm.ex-s.ax)*dx+(pm.ny-s.ay)*dy)/L2:0;
t=Math.max(0,Math.min(1,t));
var qx=s.ax+dx*t,qy=s.ay+dy*t,ddx=pm.ex-qx,ddy=pm.ny-qy;
return {ex:qx,ny:qy,d2:ddx*ddx+ddy*ddy};
}
function snapCalRoad(p){
calInit();
if(!CAL_SEGS||!CAL_SEGS.length){return null;}
var pm=xyToM(p.x,p.y);
var maxM=(typeof CFG!=='undefined'&&CFG.roadnetSnapMax>0)?CFG.roadnetSnapMax:30,max2=maxM*maxM;
var best=null,bd=1e12,bk='';
for(var i=0;i<CAL_SEGS.length;i++){
var r=projSegM(pm,CAL_SEGS[i]);
if(r.d2<bd){bd=r.d2;best=r;bk=CAL_SEGS[i].k;}
}
if(!best||bd>max2){locCalKey='';return null;}
if(locCalKey&&locCalKey!==bk){
for(var j=0;j<CAL_SEGS.length;j++){
if(CAL_SEGS[j].k!==locCalKey){continue;}
var keep=projSegM(pm,CAL_SEGS[j]);
if(keep.d2<=max2&&keep.d2<=bd+9){best=keep;bk=locCalKey;}
break;
}
}
locCalKey=bk;
return mToXY(best.ex,best.ny);
}
function geoVecToCss(vx,vy){return Math.atan2(vx,-vy)*180/Math.PI;}
/* 地理方位角（北=0、顺时针）→ 图上 CSS 旋转角：仿射本身含旋转，
   须把方位向量先过仿射再量角，不能直接拿方位角当旋转角。 */
function hdgToCss(h){
var r=h*Math.PI/180,ex=Math.sin(r),ny=Math.cos(r);
return geoVecToCss(GEO_CAL.a*ex+GEO_CAL.b*ny,GEO_CAL.c*ex+GEO_CAL.d*ny);
}
/* ===== 定位小人尺寸/头像（街区方反馈 2026-12-09，debug2）=====
   原始尺寸（未缩放）：扇形 72px、脉冲圈 46px、蓝点 15px。街区方反馈小人
   有点大：现以 LOC_SIZE.BASE=0.63 整体缩小，并随地图 zoom 缩放——
   scale = BASE × PER^(zoom − coverZoom)，clamp 到 [MIN, MAX]（永不大于
   原尺寸），coverZoom（点定位钮的飞行落点档）处恰为 BASE。参数只此一处。
   头像通道：URL 参数 ?avatar=<https 地址>（小程序 scenicweb.open 拼接，
   原生侧改法见待办）或定位消息字段 avatar；图片预加载成功才换皮，
   失败/缺失一律保持默认蓝点小人，绝不挡定位。qlogo 头像图带
   referrerpolicy=no-referrer 防微信图床按 Referer 拦图。 */
var LOC_SIZE={BASE:0.63,PER:1.4,MIN:0.45,MAX:1.0};
var locScaleCur=null,locAvatarUrl=null;
function locScale(){
var ref=(typeof coverZoom==='number'&&isFinite(coverZoom))?coverZoom:0;
var s=LOC_SIZE.BASE*Math.pow(LOC_SIZE.PER,map.getZoom()-ref);
return Math.max(LOC_SIZE.MIN,Math.min(LOC_SIZE.MAX,s));
}
function syncLocScale(){
if(!myLocMarker){return;}
var el=myLocMarker.getElement();if(!el){return;}
var w=el.querySelector('.ml-wrap');if(!w){return;}
var s=locScale();
if(locScaleCur!==s){locScaleCur=s;w.style.transform='scale('+s+')';}
}
map.on('zoom zoomend move',function(){syncLocScale();});
/* 民国风角色（街区方定版 2026-12-09）：年龄段×性别 10 款＋默认款。
   占位图路径 marker-chars/<band>-<gender>.png（默认款 default.png），终图
   按同名同画布替换：画布 200×280、透明底、头部中心固定 (100,46)、脚底
   落画布底边。CHAR_BADGE 为每款的胸章锚点（画布坐标，200×280）：nl/nr=挂绳在
   颈部两侧的挂点、b=胸章中心、d=胸章直径；头像圆形裁切＋金边作胸章，
   挂绳（SVG 两条斜线）从颈部垂到胸章顶部。终图到位后按款校准锚点。
   age/gender 来自 URL 参数或定位消息字段，缺失/非法一律默认款；角色图
   预加载成功才换上，失败回落默认款、默认款也失败回落蓝点，绝不挡定位。 */
/* 胸章规格（Bruce 2026-12-09 定版，相对单位，适配各款不同宽高比的终图）：
   直径＝图宽 30%，圆心锚点 (49%, 46%)，红绳从领口两点 (42.5%,31%)/(55.5%,31%)
   汇到章顶，金色描边。终图在 OSS marker-chars/（站立图＋-stride 迈步图）。 */
var CHAR_BASE='https://static.timedoor.cn/marker-chars/';
var CHAR_BADGE={'default':{cx:49,cy:46,d:30,nl:[42.5,31],nr:[55.5,31]}};
var CHAR_AGES={child:1,teen:1,young:1,middle:1,senior:1};
var locCharKey=null,locCharUrl=null,locStrideUrl=null;
function charKeyFor(age,gender){
if(CHAR_AGES[age]&&(gender==='m'||gender==='f')){return age+'-'+gender;}
if(gender==='m'||gender==='f'){return 'young-'+gender;} /* [gg2-fix 2026-12-14] gender chosen but birthday unset: young variant of that gender, not the male default */
return 'default';
}

var slStridePending=null;
function slLoadStride(key){
 if(!key||locStrideUrl||slStridePending===key)return;
 slStridePending=key;
 var im=new Image();
 im.onload=function(){if(key===locCharKey&&locCharUrl)locStrideUrl=im.src;};
 im.src=CHAR_BASE+key+'-stride.png';
}
function setLocChar(key){
if(key===locCharKey&&locCharUrl){return;}
var url=CHAR_BASE+key+'.png';
var img=new Image();
img.onload=function(){
locCharKey=key;locCharUrl=url;locStrideUrl=null;
slStridePending=null;
refreshLocIcon();
};
img.onerror=function(){if(key!=='default'){setLocChar('default');}};
img.src=url;
}
function locIcon(){
if(locCharUrl){
var bd=CHAR_BADGE[locCharKey]||CHAR_BADGE['default'];
var chtml='<div class="ml-wrap"><div class="ml-fan"></div><div class="ml-pulse"></div><div class="ml-char"><div class="ml-char-walk"><img class="ml-char-img" src="'+locCharUrl+'" alt="">';
if(locAvatarUrl&&cfgOn('charAvatar')){
var bt=bd.cy-bd.d/2+1.5;
chtml+='<svg class="ml-strap" viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M'+bd.nl[0]+' '+bd.nl[1]+' L'+bd.cx+' '+bt+' L'+bd.nr[0]+' '+bd.nr[1]+'" fill="none" stroke="#b03a2e" stroke-width="2.4" stroke-linecap="round"/></svg>';
chtml+='<img class="ml-badge" src="'+locAvatarUrl+'" alt="" referrerpolicy="no-referrer" style="left:'+bd.cx+'%;top:'+bd.cy+'%;width:'+bd.d+'%">';}
chtml+='</div></div><div class="ml-tag">\u6211\u5728\u8fd9</div></div>';
return L.divIcon({className:'myloc has-char'+(locAvatarUrl?' has-avatar':''),html:chtml,iconSize:[0,0]});
}
var html='<div class="ml-wrap"><div class="ml-fan"></div><div class="ml-pulse"></div><div class="ml-dot"></div>';
if(locAvatarUrl){html+='<img class="ml-avatar" src="'+locAvatarUrl+'" alt="" referrerpolicy="no-referrer">';}
html+='<div class="ml-tag">\u6211\u5728\u8fd9</div></div>';
return L.divIcon({className:'myloc'+(locAvatarUrl?' has-avatar':''),html:html,iconSize:[0,0]});
}
function refreshLocIcon(){
if(!myLocMarker){return;}
locFanShown=null;locScaleCur=null;
myLocMarker.setIcon(locIcon());
applyFan();syncLocScale();
}
function setLocAvatar(u){
if(!u||typeof u!=='string'){return;}
if(!/^https:\/\//i.test(u)){return;}
u=u.replace(/["<>]/g,'');
if(u===locAvatarUrl){return;}
var img=new Image();
img.onload=function(){locAvatarUrl=u;refreshLocIcon();};
img.onerror=function(){};
try{img.referrerPolicy='no-referrer';}catch(e){}
img.src=u;
}
function applyFan(){
if(!myLocMarker){return;}
var el=myLocMarker.getElement();
if(!el){return;}
var fan=el.querySelector('.ml-fan');
if(!fan){return;}
var css=(locHdgCss!==null)?locHdgCss:locMoveCss;
if(css===null){if(locFanShown!==null){fan.style.display='none';locFanShown=null;}return;}
var deg=Math.round(css*10)/10;
if(locFanShown!==deg){fan.style.display='block';fan.style.transform='translate(-50%,-50%) rotate('+deg+'deg)';locFanShown=deg;}
syncLocScale();
}
function hideMyLoc(){
myLocXY=null;locFilt=null;locPrevFilt=null;locTarget=null;locDisp=null;locHdgCss=null;locMoveCss=null;locFanShown=null;
locSnapEdge=-1;
if(myLocMarker){locLayer.removeLayer(myLocMarker);myLocMarker=null;}
setFollow(false);
}
var locGlideOn=false,locLastFrame=0,locLastPan=0;
function startGlide(){if(locGlideOn){return;}locGlideOn=true;locLastFrame=0;requestAnimationFrame(glideStep);}
function glideStep(ts){
if(!myLocMarker||!locTarget||!locDisp){locGlideOn=false;return;}
var dt=locLastFrame?Math.min(100,ts-locLastFrame):16;
locLastFrame=ts;
var k=1-Math.exp(-dt/320);
locDisp={x:locDisp.x+(locTarget.x-locDisp.x)*k,y:locDisp.y+(locTarget.y-locDisp.y)*k};
var dx=locTarget.x-locDisp.x,dy=locTarget.y-locDisp.y;
myLocXY={x:locDisp.x,y:locDisp.y};
myLocMarker.setLatLng(pt(locDisp));
applyFan();
if(followMode&&ts-locLastPan>350){locLastPan=ts;followPan();}
if(dx*dx+dy*dy>0.004){requestAnimationFrame(glideStep);}
else{
locDisp={x:locTarget.x,y:locTarget.y};
myLocXY={x:locDisp.x,y:locDisp.y};
myLocMarker.setLatLng(pt(locDisp));
locGlideOn=false;
}
}
/* ===== 小人默认落点（0.4.40，Bruce 口径：新用户一打开导览图就应看见小人）=====
   家点＝九十埠广场南出入口：图上绘制落点 (632,918) 经 GEO_CAL 逆投影回的
   经纬度，保证正投影恰好落回入口。规则：
   - 还没有真实定位时（冷启动无种子/中转未到），小人先站在家点；
   - 真实定位投影出图幅（人在景区外/图缘外）不再撤点：没站过真实点就回
     家点站着，已站过真实点就停在原地不撤（旧口径「出图一律撤点」废止）；
   - 真实定位进图幅即接管跟随（locRealShown=true），与旧行为一致。 */
var LOC_HOME={lat:30.305073,lng:112.254720};
var locRealShown=false,locIsHome=false;
function showHomeLoc(){
if(locRealShown){return;}
locIsHome=true;
showMyLocRaw(LOC_HOME.lat,LOC_HOME.lng,false);
}
/* ===== 0.4.41 跟随链路修复：局部标定修正＋图外救援＋抗飘平滑 =====
   诊断（2026-12-10，呱呱 0.4.40 体验版实测「小人不跟／跟了也飘」）：
   ① 不跟：GEO_CAL 按主街拟合，九十埠广场一带是手绘压缩透视区——集章站
      GPS 与绘制点逐点对残差：老茶馆 0.3 米／江汉书店 0.5 米／麒麟轩
      1.2 米／老曾牛腩 8.7 米／游客服务中心 21.8 米／文化墙 80.6 米。
      文化墙一带真人 GPS 投影落到 (20,1330) 等图外点，被图幅门一律拒绝
      → 小人永远停在家点。② 飘：该区仿射放大倍率高达约 18‰/米，人站着
      不动 GPS 米制抖动仅约 5 米、投影抖动却达 44×101‰；旧平滑只有
      0.45 EMA、无死区、不看 acc 精度，抖动直接透传到标记。
   修法（只动跟随链路，家点规则 LOC_HOME/showHomeLoc 未动）：
   a) 局部标定修正 locCorr：用上表 6 个控制点（GPS 米制坐标→残差向量），
      对实时 GPS 在米制空间做反距离加权（IDW）修正后再投影；主街残差
      约 0 处修正量自动约 0、行为与旧版一致，广场区按数据拉回图内。
   b) 图外救援 rescueSnapXY：修正后仍出图的点，在米制空间找手绘路网
      最近路段，50 米内把吸附点当真实位置（外地/外市距离上千米不救援，
      维持 0.4.40 原口径：没站过真实点回家点、站过停原地）。
   c) 抗飘：RawP 的 EMA 改为米制死区门控——位移小于死区（随 acc 取
      3.5~10 米）只给 0.06 的泄漏系数（零均值抖动被平均掉、真走动持续
      同向位移会累积穿过死区），位移越大系数越大（0.35／0.6）。 */
var LOC_FIX=[
[42.38,-28.74,1.00,80.60],
[-2.88,-28.30,2.71,21.66],
[-18.26,-27.41,1.03,0.64],
[-12.49,-16.69,-5.32,-6.90],
[20.76,42.78,-0.05,-0.26],
[-8.65,26.97,0.48,-0.01]
];
function locCorr(ex,ny){
var sw=0,sx=0,sy=0;
for(var i=0;i<LOC_FIX.length;i++){
var dx=ex-LOC_FIX[i][0],dy=ny-LOC_FIX[i][1];
var w=1/(dx*dx+dy*dy+25);
sw+=w;sx+=w*LOC_FIX[i][2];sy+=w*LOC_FIX[i][3];
}
if(!sw){return {ex:0,ny:0};}
return {ex:sx/sw,ny:sy/sw};
}
var RESCUE_SNAP_M=50;
function rescueSnapXY(p){
calInit();
if(!CAL_SEGS||!CAL_SEGS.length){return null;}
var pm=xyToM(p.x,p.y),best=null,bd=RESCUE_SNAP_M*RESCUE_SNAP_M;
for(var i=0;i<CAL_SEGS.length;i++){
var r=projSegM(pm,CAL_SEGS[i]);
if(r&&r.d2<bd){bd=r.d2;best=r;}
}
if(!best){return null;}
var q=mToXY(best.ex,best.ny);
if(!(q.x>=-40&&q.x<=1040&&q.y>=-40&&q.y<=1040)){return null;}
return q;
}
function showMyLoc(lat,lng,fly,hdg,acc){
var p=geoToXYCal(lat,lng);
if(!p){
var ex=(lng-GEO_CAL.ln0)*GEO_CAL.KX,ny=(lat-GEO_CAL.la0)*GEO_CAL.KY;
var cf=locCorr(ex,ny);
p=mToXY(ex+cf.ex,ny+cf.ny);
}
if(!(p.x>=-40&&p.x<=1040&&p.y>=-40&&p.y<=1040)){
var rp=rescueSnapXY(p);
if(rp){
locRealShown=true;locIsHome=false;
return showMyLocRawP(rp,fly,hdg,acc);
}
if(!locRealShown){showHomeLoc();}
return false;
}
locRealShown=true;locIsHome=false;
return showMyLocRawP(p,fly,hdg,acc);
}
function showMyLocRaw(lat,lng,fly,hdg){
return showMyLocRawP(geoToXY(lat,lng),fly,hdg,null);
}
function showMyLocRawP(p,fly,hdg,acc){
if(!(p.x>=-40&&p.x<=1040&&p.y>=-40&&p.y<=1040)){
return false;
}
if(!locFilt){locFilt={x:p.x,y:p.y};}
else{
var pmF=xyToM(locFilt.x,locFilt.y),pmN=xyToM(p.x,p.y);
var gdx=pmN.ex-pmF.ex,gdy=pmN.ny-pmF.ny,gd=Math.sqrt(gdx*gdx+gdy*gdy);
var deadM=isFinite(acc)?Math.max(3.5,Math.min(10,acc*0.2)):6;
var al=gd<deadM?0.06:(gd>30?0.6:0.35);
locFilt={x:locFilt.x+(p.x-locFilt.x)*al,y:locFilt.y+(p.y-locFilt.y)*al};
}
if(locPrevFilt){
var mdx=locFilt.x-locPrevFilt.x,mdy=locFilt.y-locPrevFilt.y;
if(mdx*mdx+mdy*mdy>4){locMoveCss=geoVecToCss(mdx,mdy);}
}
locPrevFilt={x:locFilt.x,y:locFilt.y};
if(isFinite(hdg)){locHdgCss=hdgToCss(hdg);}
var sn=snapCalRoad(locFilt);
if(!sn){sn=snapRoad(locFilt);}
locTarget=sn||{x:locFilt.x,y:locFilt.y};
if(!myLocMarker){
locDisp={x:locTarget.x,y:locTarget.y};
myLocXY={x:locDisp.x,y:locDisp.y};
myLocMarker=L.marker(pt(locDisp),{icon:locIcon(),keyboard:false,interactive:false,zIndexOffset:1000});
myLocMarker.addTo(locLayer);
applyFan();syncLocScale();
}else{
startGlide();
}
if(fly){map.flyTo(pt(locTarget),Math.max(map.getZoom(),coverZoom),{duration:0.6});}
return true;
}
/* 跟随态开关：按钮变蓝填充为在跟随；用户手动拖图自动暂停 */
var followMode=false;
function setFollow(on){
followMode=!!on;
document.getElementById('locBtn').classList.toggle('on',followMode);
}
map.on('dragstart',function(){if(followMode){setFollow(false);}});
function followPan(){
if(!followMode||!myLocXY){return;}
var sh=document.getElementById('sheet');
if(sh&&sh.classList.contains('open')){return;}
map.panTo(pt(myLocXY),{animate:true,duration:0.5});
}
var qsLoc={};location.search.replace(/[?&]([^=&]+)=([^&]*)/g,function(_,k,v){qsLoc[k]=v;});
var qLat=parseFloat(qsLoc.lat),qLng=parseFloat(qsLoc.lng);
if(qsLoc.avatar){try{setLocAvatar(decodeURIComponent(qsLoc.avatar));}catch(e){}}
setLocChar(charKeyFor(qsLoc.age,qsLoc.gender));
/* avatar-profile-refresh 2026-12-13 (debug2 web-side fix): the avatar/age/gender
   in the guide URL are a snapshot taken when the mini-program built the URL.
   After the visitor edits the profile and returns, the old URL is reused and
   the marker character never updates. Fetch the stored profile once by uid
   after load and override the snapshot; stay silent on any failure. */
(function(){
if(!qsLoc.uid){return;}
fetch('/api/avatar/profile?uid='+encodeURIComponent(qsLoc.uid)).then(function(r){return r.json();}).then(function(j){
if(!j||!j.ok||!j.profile){return;}
var p=j.profile;
if(p.avatar){setLocAvatar(p.avatar);}
if(p.age||p.gender){setLocChar(charKeyFor(p.age,p.gender));} /* [gg2-fix 2026-12-14] gender-only refresh also applies */
}).catch(function(){});
})();
if(isFinite(qLat)&&isFinite(qLng)){
if(qsLoc.fb){showHomeLoc();}
else{showMyLoc(qLat,qLng,false);}
}else{
showHomeLoc();
}
/* 持续中转 v2：WebSocket 推送为主、3 秒轮询兜底。
   WS 地址 wss://<同域>/ws/loc?id=<locid>，中转服务在新坐标入库的同一
   时刻推下来，端到端亚秒级；断线按 1→2→4…15 秒退避自动重连，重连
   期间轮询顶上，WS 一通就停轮询。两条路都走 handleFix、按 ts 去重，
   不会重复画点。 */
var liveTs=0;
/* 调试叠加：?shownet=old|new 对比新旧路网 */
(function(){
var q=new URLSearchParams(location.search).get('shownet');
if(q!=='old'&&q!=='new'){return;}
var N=(q==='old')?OLD_ROAD_N:ROAD_N,E=(q==='old')?OLD_ROAD_E:ROAD_E;
var g=L.layerGroup();
E.forEach(function(e){
if(N[e[0]]&&N[e[1]]){L.polyline([pt({x:N[e[0]][0],y:N[e[0]][1]}),pt({x:N[e[1]][0],y:N[e[1]][1]})],{color:q==='old'?'#888':'#d42a2a',weight:2.5,opacity:0.8}).addTo(g);}
});
g.addTo(map);
var tag=document.createElement('div');
tag.textContent=(q==='old'?'旧路网（改前）':'新路网（实测轨迹重建）');
tag.style.cssText='position:fixed;top:64px;left:50%;transform:translateX(-50%);z-index:3000;background:rgba(0,0,0,.72);color:#fff;padding:6px 14px;border-radius:14px;font-size:13px;';
document.body.appendChild(tag);
})();
buildBubbles();
/* ===== 走路帧动画（Bruce 2026-12-09 定版：要有活人感）=====
   2 帧（站立＋迈步，迈步镜像得反向步）：站立→左步→站立→右步循环；
   身子起伏约 3.5px＋±1.1° 微倾；步频随定位流速度变；起步/停步各约
   0.3 秒包络过渡；静止超 3 秒切呼吸待机；胸章弹簧滞后轻晃。
   只改小人皮肤层，不碰平滑/吸附/朝向逻辑。参数集中在 WALK。 */
var WALK={amp:0,phase:0,lastTs:0,lastDisp:null,speed:0,stillSince:0,frame:-1,badgeBob:0};
function walkTick(ts){
if(!myLocMarker){requestAnimationFrame(walkTick);return;}
var dt=WALK.lastTs?Math.min(90,ts-WALK.lastTs):16;
WALK.lastTs=ts;
var el=myLocMarker.getElement();
var w=el?el.querySelector('.ml-char-walk'):null;
if(!w||!locCharUrl||!cfgOn('walkAnim')){
if(w&&WALK.frame!==-2){w.style.transform='';WALK.frame=-2;}
requestAnimationFrame(walkTick);return;
}
var img=w.querySelector('.ml-char-img');
var badge=w.querySelector('.ml-badge');
if(locDisp&&WALK.lastDisp){
var dd=Math.hypot(locDisp.x-WALK.lastDisp.x,locDisp.y-WALK.lastDisp.y);
var inst=dd/Math.max(1,dt)*1000;
WALK.speed=WALK.speed*0.75+inst*0.25;
}
WALK.lastDisp=locDisp?{x:locDisp.x,y:locDisp.y}:null;
var moving=WALK.speed>2.2;
if(moving){slLoadStride(locCharKey);WALK.stillSince=ts;}
var target=moving?1:0;
var rate=dt/300;
WALK.amp+=Math.max(-rate,Math.min(rate,target-WALK.amp));
var bobY=0,tilt=0;
if(WALK.amp>0.02){
var period=Math.max(__pm('walkStepMin',420),Math.min(__pm('walkStepMax',950),950-WALK.speed*7));
WALK.phase=(WALK.phase+dt/period)%1;
var f=Math.floor(WALK.phase*4);
if(f!==WALK.frame){
WALK.frame=f;
if(locStrideUrl){
if(f===1){img.src=locStrideUrl;img.style.transform='';}
else if(f===3){img.src=locStrideUrl;img.style.transform='scaleX(-1)';}
else{img.src=locCharUrl;img.style.transform='';}
}
}
bobY=-3.5*Math.abs(Math.sin(WALK.phase*2*Math.PI))*WALK.amp;
tilt=1.1*Math.sin(WALK.phase*2*Math.PI)*WALK.amp;
}else if(ts-WALK.stillSince>3000){
if(WALK.frame!==0&&locStrideUrl){img.src=locCharUrl;img.style.transform='';WALK.frame=0;}
bobY=1.1*Math.sin(ts/1300);
}
w.style.transform='translateY('+bobY.toFixed(2)+'px) rotate('+tilt.toFixed(2)+'deg)';
if(badge){
WALK.badgeBob+=(bobY-WALK.badgeBob)*Math.min(1,dt/110);
var lag=(WALK.badgeBob-bobY)*0.9;
badge.style.transform='translate(-50%,-50%) translate('+(lag*0.4).toFixed(2)+'px,'+lag.toFixed(2)+'px)';
}
requestAnimationFrame(walkTick);
}
requestAnimationFrame(walkTick);
setInterval(function(){if(LV.cur>=3){refreshBubbles();}},2500);
/* ===== 完善我的定位小人入口（仅小程序 web-view 环境）===== */
(function(){
var isMP=(window.__wxjs_environment==='miniprogram')||/miniProgram/i.test(navigator.userAgent);
if(!isMP){return;}
document.documentElement.classList.add('wxmp');
var b=document.getElementById('profileBtn');
if(!b){return;}
b.style.display='block';
b.onclick=function(){
if(window.wx&&wx.miniProgram&&wx.miniProgram.navigateTo){
wx.miniProgram.navigateTo({url:'/pages/home/home?from=map',fail:function(){showToast('回小程序首页就能完善小人');}});
}else{
showToast('回小程序首页就能完善小人');
}
};
})();
function handleFix(d){
if(!d||!d.ok||!isFinite(d.lat)||!isFinite(d.lng)){return;}
if(d.ts&&d.ts<=liveTs){return;}
liveTs=d.ts||Date.now();
if(d.avatar){setLocAvatar(d.avatar);}
if(d.age||d.gender){setLocChar(charKeyFor(d.age,d.gender));}
showMyLoc(d.lat,d.lng,false,isFinite(d.hdg)?d.hdg:null,isFinite(d.acc)?d.acc:null);
}
var pollTimer=null;
function pollLoc(){
if(!qsLoc.locid){return;}
fetch(API+'loc?id='+encodeURIComponent(qsLoc.locid)).then(function(r){return r.json();}).then(handleFix).catch(function(){});
}
function startPolling(){if(pollTimer||!qsLoc.locid){return;}pollLoc();pollTimer=setInterval(pollLoc,3000);}
function stopPolling(){if(pollTimer){clearInterval(pollTimer);pollTimer=null;}}
var wsSock=null,wsRetryMs=1000;
function scheduleWs(){
var w=wsRetryMs;
wsRetryMs=Math.min(15000,wsRetryMs*2);
setTimeout(wsConnect,w);
}
function wsConnect(){
if(!qsLoc.locid||wsSock){return;}
var url=(location.protocol==='https:'?'wss://':'ws://')+location.host+'/ws/loc?id='+encodeURIComponent(qsLoc.locid);
var s;
try{s=new WebSocket(url);}catch(e){scheduleWs();return;}
wsSock=s;
s.onopen=function(){wsRetryMs=1000;stopPolling();};
s.onmessage=function(ev){try{handleFix(JSON.parse(ev.data));}catch(e){}};
s.onclose=function(){if(wsSock===s){wsSock=null;}startPolling();scheduleWs();};
s.onerror=function(){try{s.close();}catch(e){}};
}
if(qsLoc.locid){startPolling();wsConnect();}
document.getElementById('locBtn').onclick=function(){
if(myLocXY){map.flyTo(pt(myLocXY),Math.max(map.getZoom(),coverZoom),{duration:0.6});setFollow(true);return;}
if(isFinite(qLat)&&isFinite(qLng)&&showMyLoc(qLat,qLng,true)){setFollow(true);return;}
if(navigator.geolocation){
navigator.geolocation.getCurrentPosition(function(pos){
if(!showMyLoc(pos.coords.latitude,pos.coords.longitude,true,null,pos.coords.accuracy)){toast('定位不在胜利街图上');}
else{setFollow(true);}
},function(){toast('还没拿到定位 · 在小程序里允许定位后重进这一页');},{timeout:6000});
}else{toast('还没拿到定位 · 在小程序里允许定位后重进这一页');}
};
