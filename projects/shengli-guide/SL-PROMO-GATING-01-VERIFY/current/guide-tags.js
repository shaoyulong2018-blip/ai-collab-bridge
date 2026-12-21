
/* ===== 结构化配置接线（2026-12-09 配置化）：显示参数/名单/线路/店铺编辑/底图/熟悉度/推荐权重/活动/节日包/预览 ===== */
function _esc2(t){return String(t==null?'':t).replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;');}
var _festForce=null;


var EXTRA_MARKERS={};
function buildExtraMarkers(s){
  var existingIcon=ICON_MARKERS.find(function(it){return String(it.s.id)===String(s.id);});
  var existingLabel=labelMarkers.find(function(it){return String(it.s.id)===String(s.id);});
  if(existingIcon&&existingLabel){return EXTRA_MARKERS[s.id]={ic:existingIcon.m,lab:existingLabel.m};}

  var ic=L.marker(pt(s),{icon:L.divIcon({className:'mk-icon',html:shopIconHtml(s),iconSize:[0,0]}),keyboard:false,draggable:VE_DRAG});
  ic.on('click',function(){selectShop(s);});
  var lab=L.marker(pt(s),{icon:L.divIcon({className:'shop-label',html:'<div class="pad"></div><div class="chip"><span class="nm">'+s.name+'</span></div>',iconSize:[0,0]}),keyboard:false,draggable:VE_DRAG});
  lab.on('click',function(){selectShop(s);});
  EXTRA_MARKERS[s.id]={ic:ic,lab:lab};
  ICON_MARKERS.push({s:s,m:ic});
  labelMarkers.push({s:s,m:lab,pre:false});
  if(VE_DRAG){
    var _post=function(mk){mk.on('dragend',function(){var ll=mk.getLatLng();var px=Math.round(ll.lng/W*10000)/10,py=Math.round((H-OFF_Y-ll.lat)/SRC_H*10000)/10;s.x=px;s.y=py;var em=EXTRA_MARKERS[s.id];if(em){em.ic.setLatLng(pt(s));em.lab.setLatLng(pt(s));}try{window.parent.postMessage({type:'ve-marker',id:s.id,x:px,y:py},location.origin);}catch(e){}});};
    _post(ic);_post(lab);
  }
  return EXTRA_MARKERS[s.id];
}
function applyExtraShops(es){
  if(!es||typeof es!=='object'){return;}
  for(var id in es){var e=es[id];if(!e||typeof e!=='object'){continue;}
    var sid=+id;if(!sid){continue;}
    var s=null,i;for(i=0;i<SHOPS.length;i++){if(SHOPS[i].id===sid){s=SHOPS[i];break;}}
    if(!s){s={id:sid,name:e.name||('店铺'+sid),x:(typeof e.x==='number'?e.x:500),y:(typeof e.y==='number'?e.y:500)};SHOPS.push(s);}
    if(e.name){s.name=e.name;}
    if(typeof e.x==='number'){s.x=e.x;}
    if(typeof e.y==='number'){s.y=e.y;}
    if(e.icon&&typeof SHOP_ICONS!=='undefined'){SHOP_ICONS[sid]=e.icon;}
    s._extra=true;
    var mk=EXTRA_MARKERS[sid]||buildExtraMarkers(s);
    mk.ic.setIcon(L.divIcon({className:'mk-icon',html:shopIconHtml(s),iconSize:[0,0]}));
    mk.lab.setIcon(L.divIcon({className:'shop-label',html:'<div class="pad"></div><div class="chip"><span class="nm">'+s.name+'</span></div>',iconSize:[0,0]}));
    mk.ic.setLatLng(pt(s));mk.lab.setLatLng(pt(s));
    if(e.hidden){
      s._hidden=true;
      if(baseGroup.hasLayer(mk.ic)){baseGroup.removeLayer(mk.ic);}
      if(allLayer.hasLayer(mk.lab)){allLayer.removeLayer(mk.lab);}
      if(preLayer.hasLayer(mk.lab)){preLayer.removeLayer(mk.lab);}
      if(map.hasLayer(mk.lab)){map.removeLayer(mk.lab);}
    }else{
      delete s._hidden;
      if(!baseGroup.hasLayer(mk.ic)){mk.ic.addTo(baseGroup);}
      if(!allLayer.hasLayer(mk.lab)&&!preLayer.hasLayer(mk.lab)){allLayer.addLayer(mk.lab);}
    }
  }
  if(typeof avoidCollisions==='function'){setTimeout(function(){try{avoidCollisions();}catch(e){}},90);}
}
function applyCompareEdits(ce){
  for(var id in ce){var e=ce[id];if(!e||typeof e!=='object'){continue;}
    var cid=isNaN(+id)?id:+id;
    if(e.mode==='none'){delete COMPARE[cid];delete SINGLE_IMG[cid];}
    else if(e.mode==='single'){delete COMPARE[cid];if(e.single){SINGLE_IMG[cid]=e.single;}else{delete SINGLE_IMG[cid];}}
    else if(e.mode==='compare'){if(Object.prototype.toString.call(e.pairs)==='[object Array]'&&e.pairs.length){COMPARE[cid]=e.pairs.map(function(p){return {before:p.before,after:p.after,thumb:p.thumb||p.after,addr:p.addr||''};});}delete SINGLE_IMG[cid];}
  }
  if(typeof refreshBubbles==='function'){try{refreshBubbles();}catch(e){}}
}
function applyMarkerPos(mp){
  if(!mp||typeof mp!=='object'){return;}
  var sh=mp.shops||{},i,j;
  for(var id in sh){var p=sh[id];if(!p){continue;}
    for(i=0;i<SHOPS.length;i++){if(SHOPS[i].id===+id){SHOPS[i].x=+p.x;SHOPS[i].y=+p.y;}}
  }
  if(typeof ICON_MARKERS!=='undefined'){for(i=0;i<ICON_MARKERS.length;i++){ICON_MARKERS[i].m.setLatLng(pt(ICON_MARKERS[i].s));}}
  if(typeof labelMarkers!=='undefined'){for(j=0;j<labelMarkers.length;j++){labelMarkers[j].m.setLatLng(pt(labelMarkers[j].s));}}
  var fa=mp.facs||{};
  for(var fk in fa){var fp=fa[fk];if(!fp){continue;}var fi=parseInt(String(fk).substring(1),10);if(FACS[fi]){FACS[fi].x=+fp.x;FACS[fi].y=+fp.y;}}
  if(typeof FAC_MARKERS!=='undefined'){for(i=0;i<FAC_MARKERS.length;i++){FAC_MARKERS[i].m.setLatLng(pt(FAC_MARKERS[i].f));}}
  if(typeof refreshClusters==='function'){try{refreshClusters();}catch(e){}}
  if(typeof avoidCollisions==='function'){setTimeout(function(){try{avoidCollisions();}catch(e){}},90);}
}
function applyShopEdits(edits){
  for(var id in edits){var ed=edits[id];if(!ed){continue;}
    if(+id===119){for(var f0=0;f0<FACS.length;f0++){if(FACS[f0]._cid===119){if(ed.compare===false){FACS[f0]._cmpOff=true;}else if(ed.compare===true){FACS[f0]._cmpOff=false;}}}continue;}
    var s=null;for(var i=0;i<SHOPS.length;i++){if(SHOPS[i].id===+id){s=SHOPS[i];break;}}
    if(!s){continue;}
    if(typeof ed.name==='string'&&ed.name){s.name=ed.name;}
    if(typeof ed.icon==='string'&&ed.icon){SHOP_ICONS[s.id]=ed.icon;}
    if(typeof ed.img==='string'){s.img=ed.img;}
    if(Object.prototype.toString.call(ed.photos)==='[object Array]'){s.photos=ed.photos;s._photosCfg=ed.photos.length>0;}
    if(typeof ed.iconImg==='string'){s._iconImg=ed.iconImg;}
    if(ed.compare===false){s._cmpOff=true;}else if(ed.compare===true){s._cmpOff=false;}
    for(var a=0;a<ICON_MARKERS.length;a++){if(ICON_MARKERS[a].s.id===s.id){ICON_MARKERS[a].m.setIcon(L.divIcon({className:'mk-icon',html:shopIconHtml(s),iconSize:[0,0]}));break;}}
    for(var b=0;b<labelMarkers.length;b++){if(labelMarkers[b].s.id===s.id){var chip='<div class="chip'+(labelMarkers[b].pre?' pre':'')+'"><span class="nm">'+_esc2(s.name)+'</span>'+(CFG.shopCoupon===true&&s.deal?'<span class="deal">惠</span>':'')+'</div>';labelMarkers[b].m.setIcon(L.divIcon({className:'shop-label',html:'<div class="pad"></div>'+chip,iconSize:[0,0]}));break;}}
  }
  if(typeof syncRouteBadges==='function'){syncRouteBadges();}
  if(typeof syncLabels==='function'){syncLabels();}
}
function _actWindowOk(a){var now=new Date();function pd(x){if(!x){return null;}var d=new Date(String(x).replace(' ','T'));return isNaN(d.getTime())?null:d;}var st=pd(a.startAt),en=pd(a.endAt);if(st&&now<st){return false;}if(en&&now>en){return false;}return true;}
function _activeActs(){var out=[];var list=(typeof CFG!=='undefined'&&CFG.activities)||[];for(var i=0;i<list.length;i++){var a=list[i];if(a&&a.enabled&&_actWindowOk(a)){out.push(a);}}return out;}
function _actForShop(a,shopId){return !a.shopIds||!a.shopIds.length||a.shopIds.indexOf(shopId)>=0;}
var _openShop0=openShop;
openShop=function(s){_openShop0(s);try{
  var acts=_activeActs();if(!acts.length){return;}
  var v1=document.getElementById('v1'),v2=document.getElementById('v2'),k1=document.getElementById('k1'),k2=document.getElementById('k2');
  acts.forEach(function(a){
    if(!_actForShop(a,s.id)){return;}
    if(a.type==='coupon'&&a.params&&a.params.dealText&&v1&&cfgOn('shopCoupon')){v1.textContent=a.params.dealText;if(k1){k1.textContent='活动优惠';k1.parentNode.style.display='';}}
    if(a.type==='festival'&&a.params&&a.params.couponText&&v1&&cfgOn('shopCoupon')){v1.textContent=a.params.couponText;if(k1){k1.parentNode.style.display='';}}
    if((a.type==='stamp'||a.type==='route')&&v2&&cfgOn('shopActivity')){v2.textContent=(a.title||a.name)+(a.reward?' · '+a.reward:'');if(k2){k2.textContent='正在进行';k2.parentNode.style.display='';}}
  });
}catch(e){}};
var MOTIF_CH={lantern:'灯',fu:'福',fireworks:'喜',moon:'月',zongzi:'粽',flag:'旗',peony:'花',willow:'柳',none:''};
function _currentFest(){var list=(typeof CFG!=='undefined'&&CFG.activities)||[];var f=null,i;
  if(_festForce){for(i=0;i<list.length;i++){if(list[i]&&list[i].type==='festival'&&list[i].id===_festForce){return list[i];}}}
  for(i=0;i<list.length;i++){var a=list[i];if(a&&a.type==='festival'&&a.enabled&&_actWindowOk(a)){f=a;}}
  return f;}
function renderFestBanner(){
  var f=_currentFest();var old=document.getElementById('festBanner');
  if(!f){if(old&&old.parentNode){old.parentNode.removeChild(old);}return;}
  var p=f.params||{};
  var b=old||document.createElement('div');b.id='festBanner';b.className='fest-banner';
  var motif=MOTIF_CH[p.motif]||'';var chips='';
  if(motif){for(var i=0;i<5;i++){chips+='<span class="fest-chip">'+motif+'</span>';}}
  var sub='';
  if(p.stampTarget>0){sub+='<div class="fest-sub">集章活动进行中：集满 '+p.stampTarget+' 章有礼'+(f.reward?' · '+_esc2(f.reward):'')+'</div>';}
  if(p.couponText){sub+='<div class="fest-sub">'+_esc2(p.couponText)+'</div>';}
  b.innerHTML='<div class="fest-chips">'+chips+'</div><div class="fest-main"><div class="fest-title">'+_esc2(p.welcomeText||f.title||f.name)+'</div>'+sub+'</div><div class="fest-chips">'+chips+'</div>';
  b.style.background='linear-gradient(90deg,'+(p.primaryColor||'#C0392B')+','+(p.accentColor||'#D4A017')+')';
  if(!old){document.body.appendChild(b);}
}
/* ===== 底图可换机制（2026-12-11 debug2）：scenic-config.baseMaps 每图一条目
   {id,name,file,srcH,offY,points,routePath?}，activeBaseMap 选当前图；
   点位随图切换（points 口径同 markerPos）；无 baseMaps 时回落旧 baseMap+markerPos。 ===== */
function applyBaseMapCfg(s){
  window.__bmHandled=false;
  if(!s||Object.prototype.toString.call(s.baseMaps)!=='[object Array]'||!s.baseMaps.length){return false;}
  var ent=null,i;
  for(i=0;i<s.baseMaps.length;i++){if(s.baseMaps[i]&&s.baseMaps[i].id===(s.activeBaseMap||window.__bmId)){ent=s.baseMaps[i];break;}}
  if(!ent){ent=s.baseMaps[0];}
  if(!ent||typeof ent.file!=='string'){return false;}
  /* race guard: scenic-config can resolve before the map script block has run
     (warm cache / fast network). Mutating OFF_Y/SRC_H/REG now would be clobbered
     by the map block's own initializers or throw on the missing REG, leaving a
     half-applied calibration. Stash it; the map block replays it once map and
     markers exist. */
  if(typeof map==='undefined'||typeof baseOverlay==='undefined'||typeof REG==='undefined'){window.__earlyBmCfg=s;return false;}
  window.__bmHandled=true;window.__bmId=ent.id;
  if(typeof ent.srcH==='number'&&ent.srcH>0){SRC_H=ent.srcH;}
  if(typeof ent.offY==='number'&&ent.offY>=0){OFF_Y=ent.offY;}
  if(typeof baseOverlay!=='undefined'&&baseOverlay){try{baseOverlay.setUrl('https://static.timedoor.cn/'+ent.file);}catch(e){}}
  if(typeof ent.regH==='number'&&ent.regH>0&&typeof ent.regOffY==='number'){REG.offY=ent.regOffY;REG.h=ent.regH;}else{REG.offY=OFF_Y;REG.h=SRC_H;}
  var bmChanged=(window.__bmIdPrev!==ent.id);window.__bmIdPrev=ent.id;
  if(typeof applyRegionConstraints==='function'){applyRegionConstraints(bmChanged,bmChanged);}
  window.__bmLabelsOk=(ent.id==='v6');
  if(!window.__bmLabelsOk&&typeof labelsOverlay!=='undefined'&&labelsOverlay&&typeof map!=='undefined'&&map&&map.hasLayer(labelsOverlay)){map.removeLayer(labelsOverlay);}
  if(ent.points&&typeof ent.points==='object'){try{applyMarkerPos(ent.points);}catch(e){}}
  else if(s.markerPos&&typeof s.markerPos==='object'){try{applyMarkerPos(s.markerPos);}catch(e){}}
  if(window.__routePathOrig===undefined&&typeof ROUTE!=='undefined'&&ROUTE.path){window.__routePathOrig=ROUTE.path;}
  if(Object.prototype.toString.call(ent.routePath)==='[object Array]'&&ent.routePath.length>=2){
    window.__bmRouteLock=true;
    if(typeof ROUTE!=='undefined'){ROUTE.path=ent.routePath.map(function(p){return [Math.round(p[0]),Math.round(p[1])];});if(typeof rebuildRouteGeom==='function'){rebuildRouteGeom();}if(typeof recomputeArcs==='function'){recomputeArcs();}if(typeof buildOfficial==='function'){buildOfficial();}}
  }else{
    window.__bmRouteLock=false;
    var rp=window.__routeCalPath||window.__routePathOrig;
    if(rp&&typeof ROUTE!=='undefined'&&ROUTE.path!==rp){ROUTE.path=rp;if(typeof rebuildRouteGeom==='function'){rebuildRouteGeom();}if(typeof recomputeArcs==='function'){recomputeArcs();}if(typeof buildOfficial==='function'){buildOfficial();}}
  }
  if(typeof refreshClusters==='function'){try{refreshClusters();}catch(e){}}
  return true;
}
/* ===== SSOT 店铺主表接线（2026-12-10 整改） =====
   scenic-config.shopsMaster 是店铺业务字段的唯一数据源：配置加载后按 id 覆盖进运行时 SHOPS
   （name/category_id/desc/img/photos/address/hours/openStatus/sort/visible/iconOverride）。
   类别表 scenic-config.categories 填充 SSOT_CATEGORIES，图标由 shopIconHtml 按 category_id 解析。
   ssotMeta.dataVersion 存 localStorage（sl_ssot_ver）；同页内再次应用到新版本时自动重拉配置刷新，
   首次进入页面时本次 fetch 本身即最新数据，只记录版本号。 */
var SSOT_META={applied:false,dataVersion:null};
function ssotCheckVersion(meta){
if(window.__slDetailId)return;
  if(!meta||meta.dataVersion==null){return;}
  var v=String(meta.dataVersion);SSOT_META.dataVersion=v;
  var old=null;try{old=localStorage.getItem('sl_ssot_ver');}catch(e){}
  if(old===v){return;}
  try{localStorage.setItem('sl_ssot_ver',v);}catch(e){}
  if(old!==null&&SSOT_META.applied&&!window.__ssotReloading){
    window.__ssotReloading=true;
    window.__slCfgJson().then(function(j){
      var s2=j&&j.scenic&&j.scenic.shengli;
      if(s2&&typeof applyStructuredCfg==='function'){applyStructuredCfg(s2);}
      if(typeof applyCfg==='function'){applyCfg();}
      window.__ssotReloading=false;
    }).catch(function(){window.__ssotReloading=false;});
  }
}
function ssotFoodIds(){var out=[];if(typeof SHOPS==='undefined'){return out;}for(var i=0;i<SHOPS.length;i++){var s=SHOPS[i];if(s.category_id==='food'&&!s._hidden){out.push(s.id);}}return out;}
function ssotSyncDerived(){
  /* 分类只由主表派生，故事和功能模块各自独立。 */
  if(typeof CATS!=='undefined'){for(var i=0;i<CATS.length;i++){if(CATS[i].key==='food'){CATS[i].ids=ssotFoodIds();}}}
  if(typeof window.__ssotCategorySync==='function'){try{window.__ssotCategorySync();}catch(e){}}
  if(typeof window.__ssotTgSync==='function'){try{window.__ssotTgSync();}catch(e){}}
  if(typeof window.__ssotBtnSync==='function'){try{window.__ssotBtnSync();}catch(e){}}
}
function ssotRefreshShop(s){
  try{
    var a,b;
    if(typeof ICON_MARKERS!=='undefined'){for(a=0;a<ICON_MARKERS.length;a++){if(ICON_MARKERS[a].s.id===s.id){ICON_MARKERS[a].m.setIcon(L.divIcon({className:'mk-icon',html:shopIconHtml(s),iconSize:[0,0]}));break;}}}
    if(typeof labelMarkers!=='undefined'){for(b=0;b<labelMarkers.length;b++){if(labelMarkers[b].s.id===s.id){var chip='<div class="chip'+(labelMarkers[b].pre?' pre':'')+'"><span class="nm">'+_esc2(s.name)+'</span>'+(CFG.shopCoupon===true&&s.deal?'<span class="deal">惠</span>':'')+'</div>';labelMarkers[b].m.setIcon(L.divIcon({className:'shop-label',html:'<div class="pad"></div>'+chip,iconSize:[0,0]}));break;}}}
    var ex=(typeof EXTRA_MARKERS!=='undefined')?EXTRA_MARKERS[s.id]:null;
    if(ex){ex.ic.setIcon(L.divIcon({className:'mk-icon',html:shopIconHtml(s),iconSize:[0,0]}));ex.lab.setIcon(L.divIcon({className:'shop-label',html:'<div class="pad"></div><div class="chip"><span class="nm">'+_esc2(s.name)+'</span></div>',iconSize:[0,0]}));}
  }catch(e){}
}
function ssotSetVisible(s,vis){
  var ic=null,lab=null,labPre=false,i;
  if(typeof ICON_MARKERS!=='undefined'){for(i=0;i<ICON_MARKERS.length;i++){if(ICON_MARKERS[i].s.id===s.id){ic=ICON_MARKERS[i].m;break;}}}
  if(typeof labelMarkers!=='undefined'){for(i=0;i<labelMarkers.length;i++){if(labelMarkers[i].s.id===s.id){lab=labelMarkers[i].m;labPre=(typeof labelInTier==='function')?labelInTier(labelMarkers[i].s.id):!!labelMarkers[i].pre;break;}}}
  var ex=(typeof EXTRA_MARKERS!=='undefined')?EXTRA_MARKERS[s.id]:null;
  if(!ic&&ex){ic=ex.ic;}
  if(!lab&&ex){lab=ex.lab;}
  try{
    if(!vis){
      s._hidden=true;
      if(ic&&typeof baseGroup!=='undefined'&&baseGroup.hasLayer(ic)){baseGroup.removeLayer(ic);}
      if(lab){
        if(typeof allLayer!=='undefined'&&allLayer.hasLayer(lab)){allLayer.removeLayer(lab);}
        if(typeof preLayer!=='undefined'&&preLayer.hasLayer(lab)){preLayer.removeLayer(lab);}
        if(typeof catLayer!=='undefined'&&catLayer.hasLayer&&catLayer.hasLayer(lab)){catLayer.removeLayer(lab);}
        if(typeof map!=='undefined'&&map.hasLayer(lab)){map.removeLayer(lab);}
      }
    }else{
      if(s._hidden){delete s._hidden;}
      if(ic&&typeof baseGroup!=='undefined'&&!baseGroup.hasLayer(ic)){ic.addTo(baseGroup);}
      if(lab&&typeof allLayer!=='undefined'&&!allLayer.hasLayer(lab)&&!(typeof preLayer!=='undefined'&&preLayer.hasLayer(lab))){
        if(labPre&&typeof preLayer!=='undefined'){preLayer.addLayer(lab);}else{allLayer.addLayer(lab);}
      }
    }
  }catch(e){}
}
function facChipHtml(f){
var label=(f.kind==='pk'?'P ':'')+facLabel(f);
var edge=f.x>=860?' edge-r':(f.x<=140?' edge-l':'');
var ic='';
var ov=f._iconOverride;
if(ov&&ov.kind==='img'&&ov.url){ic='<img src="'+ov.url+'" alt="" style="width:14px;height:14px;vertical-align:-2px;margin-right:3px;border-radius:3px">';}
else if(ov&&ov.kind==='icon'&&ov.name&&typeof CAT_ICONS!=='undefined'&&CAT_ICONS[ov.name]){ic='<span style="display:inline-block;width:14px;height:14px;vertical-align:-2px;margin-right:3px">'+CAT_ICONS[ov.name]+'</span>';}
return '<div class="fchip '+f.kind+edge+'">'+ic+label+'</div>';
}
function facSetVisible(f,on){
var rec=null,i;
if(typeof FAC_MARKERS!=='undefined'){for(i=0;i<FAC_MARKERS.length;i++){if(FAC_MARKERS[i].f===f){rec=FAC_MARKERS[i];break;}}}
if(!rec||typeof baseGroup==='undefined'){return;}
if(on){f._hidden=false;if(!baseGroup.hasLayer(rec.m)){rec.m.addTo(baseGroup);}}
else{f._hidden=true;if(baseGroup.hasLayer(rec.m)){baseGroup.removeLayer(rec.m);}}
}
function buildFacMarker(f){
var m=L.marker(pt(f),{icon:L.divIcon({className:'fac',html:facChipHtml(f),iconSize:[0,0]}),keyboard:false,draggable:typeof VE_DRAG!=='undefined'&&VE_DRAG});
m.on('click',function(){openFac(f);map.flyTo(pt(f),Math.max(map.getZoom(),detailZoom),{duration:0.6});});
m.addTo(baseGroup);FAC_MARKERS.push({f:f,m:m});
if(f.kind==='wc'&&typeof wcPts!=='undefined'){wcPts.push(f);}
return m;
}
function applyFacilitiesMaster(s){
if(!s||typeof s!=='object'){window.__facMaster={ok:false,reason:'no-config'};return;}
var master=s.facilitiesMaster;
if(!master||typeof master!=='object'){window.__facMaster={ok:false,reason:'facilitiesMaster-missing'};return;}
window.__facMasterOn=true;
window.__facMaster={ok:true,source:'facilitiesMaster',total:Object.keys(master).length,at:new Date().toISOString()};
var pos=(s.markerPos&&s.markerPos.facs)||{};
var ids=Object.keys(master).sort(function(a,b){return parseInt(a.substring(1),10)-parseInt(b.substring(1),10);});
ids.forEach(function(fid){
var m=master[fid];if(!m||typeof m!=='object'){return;}
var idx=parseInt(fid.substring(1),10);if(isNaN(idx)){return;}
while(FACS.length<idx){FACS.push({kind:'en',name:'',x:0,y:0,status:'',k1:'',v1:'',k2:'',v2:'',_hidden:true});}
var f=FACS[idx];
if(!f){f={kind:'wc',name:'',x:600,y:600,status:'',k1:'',v1:'',k2:'',v2:''};FACS[idx]=f;}
if(typeof m.kind==='string'&&m.kind){f.kind=m.kind;}
if(typeof m.name==='string'&&m.name){f.name=m.name;}
if(typeof m.status==='string'){f.status=m.status;}
if(typeof m.k1==='string'){f.k1=m.k1;}
if(typeof m.v1==='string'){f.v1=m.v1;}
if(typeof m.k2==='string'){f.k2=m.k2;}
if(typeof m.v2==='string'){f.v2=m.v2;}
if(typeof m.story==='string'){f.story=m.story;}
if(m.cid!=null&&!isNaN(+m.cid)){f._cid=+m.cid;}
f._iconOverride=(m.iconOverride&&typeof m.iconOverride==='object')?m.iconOverride:null;
f._facId=fid;
var p=pos[fid];
if(p&&typeof p.x==='number'&&typeof p.y==='number'){f.x=p.x;f.y=p.y;}
var rec=null,i;
if(typeof FAC_MARKERS!=='undefined'){for(i=0;i<FAC_MARKERS.length;i++){if(FAC_MARKERS[i].f===f){rec=FAC_MARKERS[i];break;}}}
if(!rec){buildFacMarker(f);}
else{rec.m.setLatLng(pt(f));rec.m.setIcon(L.divIcon({className:'fac',html:facChipHtml(f),iconSize:[0,0]}));}
facSetVisible(f,m.visible!==false);
});
window.__facMaster.rendered=ids.filter(function(fid){return master[fid]&&master[fid].visible!==false;}).length;window.__facMaster.ids=ids.slice();
if(typeof refreshClusters==='function'){try{refreshClusters();}catch(e){}}
}
/* 测试钩子（无头/真机取证用）：window.__facs() 看运行时便民点全量状态。 */
window.__facs=function(){if(typeof FACS==='undefined'){return [];}return FACS.map(function(f,i){return f?{idx:i,id:f._facId||('f'+i),kind:f.kind,name:f.name,x:f.x,y:f.y,hidden:!!f._hidden}:null;});};
function applyShopsMaster(s){
  if(!s||typeof s!=='object'){return;}
  if(Object.prototype.toString.call(s.categories)==='[object Array]'){
    var cm={};s.categories.forEach(function(c){if(c&&c.id){cm[c.id]=c;}});
    if(typeof SSOT_CATEGORIES!=='undefined'){SSOT_CATEGORIES=cm;}
  }
  var master=s.shopsMaster;
  if(master&&typeof master==='object'){
    window.__ssotMasterOn=true;
    // Rebuild from this snapshot only. Removed or hidden IDs must not survive refresh.
    var categoryIds = Object.create(null);
    window.__ssotCategoryIds = categoryIds;
    for(var id in master){
      var m=master[id];if(!m||typeof m!=='object'){continue;}
      var sid=(m.id!=null&&!isNaN(+m.id))?+m.id:+id;if(!sid){continue;}
      var shop=null,i;
      for(i=0;i<SHOPS.length;i++){if(SHOPS[i].id===sid){shop=SHOPS[i];break;}}
      if(!shop){
        shop={id:sid,name:m.name||('店铺'+sid),x:500,y:500};
        SHOPS.push(shop);
        if(typeof buildExtraMarkers==='function'){try{buildExtraMarkers(shop);}catch(e){}}
      }
      shop._ssotMaster=true;
      if(m.visible!==false && typeof m.category_id==='string' && m.category_id){
        var members=categoryIds[m.category_id] || (categoryIds[m.category_id]=[]);
        if(members.indexOf(sid)<0) members.push(sid);
      }
      if(typeof m.name==='string'&&m.name){shop.name=m.name;}
      if(typeof m.category_id==='string'){shop.category_id=m.category_id;}
      if(typeof m.desc==='string'){shop.desc=m.desc;}
      if(typeof m.img==='string'&&m.img){shop.img=m.img;}
      if(Object.prototype.toString.call(m.photos)==='[object Array]'){shop.photos=m.photos;shop._photosCfg=m.photos.length>0;}
      if(typeof m.address==='string'){shop.address=m.address;}
      if(typeof m.hours==='string'&&m.hours){shop.hours=m.hours;}
      if(typeof m.openStatus==='string'){shop.openStatus=m.openStatus;}
      if(typeof m.sort==='number'){shop.sort=m.sort;}
      shop._iconOverride=(m.iconOverride&&typeof m.iconOverride==='object')?m.iconOverride:null;
      if(m.modules&&typeof m.modules==='object'){shop.modules=m.modules;}
      ssotSetVisible(shop,m.visible!==false);
      ssotRefreshShop(shop);
    }
    ssotSyncDerived();
  }
  if(s.ssotMeta){try{ssotCheckVersion(s.ssotMeta);}catch(e){}}
  SSOT_META.applied=true;
  if(typeof syncRouteBadges==='function'){try{syncRouteBadges();}catch(e){}}
  if(typeof refreshClusters==='function'){try{refreshClusters();}catch(e){}}
}
/* 测试钩子（无头/真机取证用）：window.__ssot.shop(id) 看运行时店铺对象，
   window.__ssot.iconHtml(id) 看该店最终图标 HTML，foodIds/catSetsFood 看派生筛选集合。 */
window.__ssot={
  version:function(){return SSOT_META.dataVersion;},
  masterOn:function(){return !!window.__ssotMasterOn;},
  shop:function(id){if(typeof SHOPS==='undefined'){return null;}for(var i=0;i<SHOPS.length;i++){if(SHOPS[i].id===+id){return SHOPS[i];}}return null;},
  iconHtml:function(id){var s=window.__ssot.shop(id);return s?shopIconHtml(s):null;},
  foodIds:function(){return ssotFoodIds();},
  catSetsFood:function(){return (typeof window.__ssotCatSetsFood==='function')?window.__ssotCatSetsFood():null;}
};
function applyStructuredCfg(s){
  if(!s||typeof s!=='object'){return;}
  try{
    if(s.params&&typeof s.params==='object'){CFG.params=s.params;
      if(window.SLMapLayout)SLMapLayout.schedule();
      var rs=document.documentElement.style;
      rs.setProperty('--slim-scale',__pm('slimScale',0.8));
      rs.setProperty('--char-h',__pm('charHeight',56)+'px');
      if(typeof CHAR_BADGE!=='undefined'&&CHAR_BADGE['default']){CHAR_BADGE['default'].d=__pm('badgeD',30);CHAR_BADGE['default'].cx=__pm('badgeCx',49);CHAR_BADGE['default'].cy=__pm('badgeCy',46);}
    }
    if(Object.prototype.toString.call(s.keyShops)==='[object Array]'&&typeof KEY_SHOPS!=='undefined'){for(var kk in KEY_SHOPS){delete KEY_SHOPS[kk];}s.keyShops.forEach(function(id){KEY_SHOPS[id]=1;});}
    if(Object.prototype.toString.call(s.prelabels)==='[object Array]'&&typeof PRELABELS!=='undefined'){PRELABELS.length=0;s.prelabels.forEach(function(id){PRELABELS.push(id);});}
    if(typeof refreshLabelTiers==='function'){try{refreshLabelTiers();}catch(e){}}
    if(s.fam&&typeof s.fam==='object'&&typeof FAM_CFG!=='undefined'){if(s.fam.weights){FAM_CFG.weights=s.fam.weights;}if(s.fam.tiers){FAM_CFG.tiers=s.fam.tiers;}if(typeof s.fam.topScore==='number'){FAM_CFG.topScore=s.fam.topScore;}if(typeof s.fam.discountNote==='string'){FAM_CFG.discountNote=s.fam.discountNote;}}
    if(s.recWeights&&typeof s.recWeights==='object'&&typeof REC_WEIGHTS!=='undefined'){for(var rk in s.recWeights){if(typeof s.recWeights[rk]==='number'){REC_WEIGHTS[rk]=s.recWeights[rk];}}}
    if(s.shopEdits&&typeof s.shopEdits==='object'){applyShopEdits(s.shopEdits);}
    if(s.extraShops&&typeof s.extraShops==='object'){try{applyExtraShops(s.extraShops);}catch(e){}}
    try{applyShopsMaster(s);}catch(e){if(window.console){console.warn('applyShopsMaster',e);}}
    try{applyFacilitiesMaster(s);}catch(e){if(window.console){console.warn('applyFacilitiesMaster',e);}}
    if(s.compareEdits&&typeof s.compareEdits==='object'){try{applyCompareEdits(s.compareEdits);}catch(e){}}
    if(!applyBaseMapCfg(s)&&s.markerPos&&typeof s.markerPos==='object'){try{applyMarkerPos(s.markerPos);}catch(e){}}
    if(Object.prototype.toString.call(s.routeStops)==='[object Array]'&&s.routeStops.length&&typeof ROUTE!=='undefined'){ROUTE.stops=s.routeStops;if(typeof syncRouteBadges==='function'){syncRouteBadges();}}
    if(!window.__bmHandled&&typeof s.baseMap==='string'&&typeof baseOverlay!=='undefined'&&baseOverlay){try{baseOverlay.setUrl('https://static.timedoor.cn/'+s.baseMap);}catch(e){}}
    if(Object.prototype.toString.call(s.activities)==='[object Array]'){CFG.activities=s.activities;}
    if(Object.prototype.toString.call(s.voiceTemplates)==='[object Array]'){CFG.voiceTemplates=s.voiceTemplates;}
    if(typeof s.activeVoiceTemplate==='string'){CFG.activeVoiceTemplate=s.activeVoiceTemplate;}
    if('_forceFest' in s){_festForce=s._forceFest||null;}
    if(typeof s.routeName==='string'&&s.routeName){var _rtn=document.getElementById('routeToggle');if(_rtn){_rtn.textContent=s.routeName;}}
    if(Object.prototype.toString.call(s.detailOrder)==='[object Array]'&&s.detailOrder.length){CFG.detailOrder=s.detailOrder;}
    if(Object.prototype.toString.call(s.guideButtons)==='[object Array]'&&s.guideButtons.length){CFG.guideButtons=s.guideButtons;if(typeof renderGuideBar==='function'){renderGuideBar();}if(typeof window.__ssotBtnSync==='function'){try{window.__ssotBtnSync();}catch(e){}}}
    if(typeof applyLayer==='function'){applyLayer();}
    if(typeof syncLabels==='function'){syncLabels();}
    if(typeof refreshClusters==='function'){refreshClusters();}
    if(typeof refreshBubbles==='function'){refreshBubbles();}
    renderFestBanner();
  }catch(e){if(window.console){console.warn('applyStructuredCfg',e);}}
}
window.__voiceTpl=function(){var list=(typeof CFG!=='undefined'&&CFG.voiceTemplates)||[];var id=(typeof CFG!=='undefined'&&CFG.activeVoiceTemplate)||'female-guide';for(var i=0;i<list.length;i++){if(list[i].id===id){return list[i];}}return list[0]||null;};
window.__voiceUrl=function(shopId){var t=window.__voiceTpl();var dir=(t&&t.audioDir)||'audio/story';return 'https://static.timedoor.cn/'+dir+'/'+shopId+'.mp3';};
window.__voiceFallbackUrl=function(shopId){return 'https://static.timedoor.cn/audio/story/'+shopId+'.mp3';};
/* SL-STORY-01: ONLY after the full story set has been committed and verified.
   The editor now owns the whole list. Missing IDs must stay absent. */
(function(){
  STORIES=Object.create(null);
  window.__storyStatusText="故事加载中…";
  function loadStories(){
    return fetch('/debug2/stories-config.json',{cache:'no-store'}).then(function(r){
      if(!r.ok)throw Error('stories unavailable');
      return r.json();
    }).then(function(j){
      var st=j&&j.stories;
      if(!st||typeof st!=='object'||Array.isArray(st))throw Error('invalid stories');
      var rows=Object.create(null);
      Object.keys(st).forEach(function(id){
        var o=st[id];
        if(!/^[1-9][0-9]*$/.test(id)||!o||typeof o.t!=='string'||!o.t.trim())return;
        if(id==='119'){
          for(var i=0;i<FACS.length;i++){if(FACS[i]._cid===119)FACS[i].story=o.t;}
        }else{
          rows[id]={c:o.c||'街区方提供',t:o.t};
        }
      });
      return rows;
    });
  }
  function finish(rows){
    window.__storyStatusText=rows?'':'故事暂时无法加载，请稍后刷新。';
    if(rows)STORIES=rows;
    if(typeof curShop!=='undefined'&&curShop&&sheet.classList.contains('open')){
      renderShopExtras(curShop);
    }
  }
  loadStories().catch(loadStories).then(finish,function(){finish(null);});
})();
fetch('/debug2/story-voice-status.json',{cache:'no-store'}).then(function(r){return r.json();}).then(function(j){if(j&&typeof j==='object'){window.SVSTATUS=j;}}).catch(function(){}); /* storyvoice 2026-12-13 */
if(/[?&]preview=1/.test(location.search)){
  window.addEventListener('message',function(e){
    if(e.origin!==location.origin){return;}
    var d=e.data;if(!d||d.type!=='ops-preview'||!d.cfg){return;}
    try{
      var c=d.cfg;
      for(var k in c){if(typeof c[k]==='boolean'&&k in CFG){CFG[k]=c[k];}}
      if(typeof c.roadnetSnapMax==='number'){CFG.roadnetSnapMax=c.roadnetSnapMax;}
      if(typeof c.bgmVolume==='number'){CFG.bgmVolume=c.bgmVolume;}
      if(typeof applyCfg==='function'){applyCfg();}
      applyStructuredCfg(c);
    }catch(err){}
  });
  if(window.parent&&window.parent!==window){window.parent.postMessage({type:'preview-ready'},location.origin);}
}
if(window.__earlyStructuredCfg){var __esc=window.__earlyStructuredCfg;window.__earlyStructuredCfg=null;try{applyStructuredCfg(__esc);}catch(e){}}
