import {labels,fields} from './forms.js'
import {renderRecords} from './records.js'
import {deskMap,mapVersion} from './basemap.mjs'
import {space} from './marker-space.mjs'
import {maps} from './guide/map.js';
import {openMap,editorProjection} from './guide/map-workspace.js';
const $=id=>document.getElementById(id),version='SL-OPS-P1.1.0';
const el=(t,v='')=>{const n=document.createElement(t);n.textContent=v;return n};
let timer;
function msg(t){
 const opened=$('modal')
 if(opened?.open){
  let n=$('panelMsg')
  if(!n){n=el('div');n.id='panelMsg';n.setAttribute('role','status');$('mc').before(n)}
  n.textContent=t;return
 }
 const n=$('toast');n.hidden=false;n.textContent=t;clearTimeout(timer);timer=setTimeout(()=>n.hidden=true,6000)}
function run(fn){return async e=>{const b=e?.currentTarget;if(b)b.disabled=true;try{await fn()}catch(err){msg(err.message)}finally{if(b)b.disabled=false;if(site&&$('desk')&&!$('desk').hidden)state()}}}
function button(t,fn){const b=el('button',t);b.type='button';b.onclick=run(fn);return b}
function field(box,label,value,set,kind='textarea'){
 const l=el('label',label),n=el(kind);n.value=value??'';n.oninput=()=>set(n.value);l.append(n);box.append(l);return n
}
const clone=x=>structuredClone(x),raw=x=>JSON.stringify(x,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v),pretty=v=>JSON.stringify(v,null,2);
async function api(path,data,base){
 const headers={'X-SL-Client':version};
 if(base)headers['X-SL-Base']=base;
 if(data&&!(data instanceof FormData))headers['Content-Type']='application/json';
 const r=await fetch('/ops/v1/'+path,{method:data?'POST':'GET',cache:'no-store',headers,body:data instanceof FormData?data:data?raw(data):undefined});
 const v=await r.json();if(!r.ok)throw Error(v.error||'操作失败');
 return {v,rev:r.headers.get('X-SL-Revision')}
}
let imageKey,session,config,initial,story,originalStories,base,storyBase,map,selected,stage,env,site;
const dirty=()=>raw(initial)!==raw(config)||raw(story)!==raw(originalStories);
window.onbeforeunload=e=>{if(dirty()){e.preventDefault();e.returnValue=''}};
const modal=$('modal'),box=$('mc');
function dialog(t){$('panelMsg')?.remove();$('mc').querySelectorAll('audio').forEach(n=>n.pause());$('mt').textContent=t;box.replaceChildren();if(!modal.open)modal.showModal()}
modal.addEventListener('close',()=>box.querySelectorAll('audio').forEach(n=>n.pause()));
$('x').onclick=()=>modal.close();
const logout=async()=>{if(confirm(draftScope==='session'?'退出后本次登录的草稿将不可用，确定退出？':'确认退出登录？未保存的修改会丢失。')){await api('logout',{});config=initial;story=originalStories;location.reload()}};
function upload(parent,path,rev,done){
 const i=el('input');i.type='file';i.accept='image/*';parent.append(i,button('上传',async()=>{
  if(!i.files.length||!confirm(path==='guide-map-upload'?'确认上传并立即更换导览底图？':'确认上传图片？'))return;
  const f=new FormData();f.append('file',i.files[0]);const {v}=await api(path,f,rev);await done(v);
 }))
}
async function owner(){
 const {v,rev}=await api('portal/me'),p=$('owner');p.hidden=false;
 const shop=v.shop||v.data||v,fields=v.draft?.fields||shop;
 p.replaceChildren(el('h1',shop.name||'本店管理'),button('退出登录',logout));
 const edits={};
 for(const [k,t] of Object.entries({hoursWeekly:'每周营业时间',hoursTemp:'临时营业调整',bookingPaused:'暂停预订',menuImages:'菜单图片',img:'门店图片',photos:'照片'})){
  field(p,t,k==='img'?fields[k]:pretty(fields[k]),v=>edits[k]=v)
 }
 p.append(button('保存草稿',async()=>{
  const changes=Object.fromEntries(Object.entries(edits).map(([k,v])=>[k,k==='img'?v:JSON.parse(v)]));
  if(!Object.keys(changes).length)return;
  await api('portal/draft',{fields:changes},rev);await owner()
 }));
 for(const [op,t] of [['publish','发布已保存草稿'],['draft/discard','放弃草稿'],['rollback','恢复上一版']])p.append(button(t,async()=>{
  if(Object.keys(edits).length)throw Error('请先保存本次编辑或重新载入');
  if(confirm(t+'？')){await api('portal/'+op,{},rev);await owner()}
 }));
 upload(p,'portal/upload',null,v=>p.append(el('p',v.url)));
 p.append(button('问答摘要',()=>inspect('portal/ask-summary','问答摘要')),el('h2','发布历史'),el('pre',pretty(v.history||[])))
}
let saved='',draftRev,draftScope,draftNumber
const can=k=>!session.readOnly&&session.groups?.includes(k)
function delta(){
 const shengli=Object.fromEntries(Object.entries(config).filter(([k,v])=>raw(initial[k])!==raw(v)))
 return {base,storyBase,shengli,...(raw(story)!==raw(originalStories)?{stories:story}:{})}
}
function state(){
 const changed=dirty(),synced=changed&&saved===raw(delta())
 $('version').textContent='主表 v'+config.ssotMeta.dataVersion+' · '+(synced?'草稿 v'+draftNumber:changed?'未保存':'导览图 v'+map.version)
 $('save').disabled=!!session.readOnly||!changed||synced
 $('publish').disabled=!!session.readOnly||!synced
 $('discard').disabled=!changed
 $('check').textContent=site.pois.filter(p=>p.visible).length+' 个可见点位 · '+site.route.length+' 个动线节点'
 $('notice').textContent=session.readOnly?'当前只读，不能保存或发布。':draftScope==='session'?'草稿仅在本次登录内可用，退出后无法取回。':'草稿独立保存，核对并发布后才会更新导览。'
}
function validate(){
 if(site.pois.some(p=>!p.name?.trim()))throw Error('请填写地点名称')
 const changes=Object.keys(delta().shengli)
 if(changes.some(k=>!can(k)))throw Error('本次修改含未授权分组，请核对权限')
 if(changes.includes('baseMaps')&&changes.includes('markerPos'))throw Error('底图版本和点位请分别保存')
 const projection=editorProjection(config,session.markerUnit,initial)
 if(changes.includes('markerPos')){
  if(projection.problem)throw Error(projection.problem)
  projection.validate(config.markerPos)
 }else space(config,session.markerUnit).validate(config.markerPos)
}
async function watchDraft(){
 const {v,rev}=await api('admin-drafts');draftRev=rev;draftScope=v.scope;return v
}
async function saveDraft(){
 if(!dirty())return
 validate()
 if(!draftRev){await watchDraft();throw Error('已重新连接草稿库，请先核对版本记录后再保存')}
 const sent=clone(delta())
 const {v,rev}=await api('admin-drafts',sent,draftRev)
 draftRev=rev;draftNumber=v.history[0].id;saved=raw(sent);state()
 msg('已保存草稿 v'+draftNumber+'，游客端未改变')
}
async function versions(){
 const v=await watchDraft()
 menu('版本记录','主表 v'+initial.ssotMeta.dataVersion+' · 导览图 v'+map.version+'。'+(v.scope==='session'?'草稿仅限本次登录。':'保留最近 10 份个人草稿，最长 30 天。'))
 if(!v.history.length)box.append(el('p','暂无草稿记录'))
 for(const h of v.history){
  const b=button('草稿 v'+h.id+' · '+new Date(h.at).toLocaleString('zh-CN')+' · '+h.groups.map(k=>labels[k]||k).concat(h.hasStories?['地点故事']:[]).join('、'),async()=>{
   if(!confirm('将选中草稿载入工作台，替换当前编辑内容？不会发布。'))return
   const [{v,rev},c,t]=await Promise.all([api('admin-drafts?id='+h.id),api('scenic-config'),api('stories-config')])
   const d=v.draft
   if(d.base!==base||d.storyBase!==storyBase||base!==c.rev||storyBase!==t.rev)throw Error('主表或故事已更新，不能直接覆盖。请重新载入核对。')
   config=Object.assign(clone(initial),d.shengli);story=d.stories??clone(originalStories)
   draftRev=rev;draftNumber=h.id;saved=raw(d);refresh();modal.close()
  })
  b.className='full';box.append(b)
 }
}
function menu(title,note='',items=[]){
 dialog(title)
 if(note)box.append(Object.assign(el('p',note),{className:'status'}))
 if(items.length){
  const row=el('div');row.className='options'
  for(const [label,fn] of items)row.append(button(label,fn))
  box.append(row)
 }
}
function groupForm(k){
 if(!Object.hasOwn(config,k))return menu(labels[k]||k,'当前景区没有返回这项配置，原数据保持不变。')
 editor(k==='tgScenes'?'时光门编辑器':labels[k]||k,config[k],v=>{config[k]=v;refresh()},!can(k)||k==='baseMaps')
}
function editor(t,data,save,readOnly=false){
 menu(t,readOnly?'当前配置只读。':'应用后回到工作台保存草稿，核对并发布后生效。')
 const wrap=el('div'),next=clone(data);box.append(wrap)
 if(!next||typeof next!=='object')return box.append(el('p',String(next??'暂无内容')))
 fields(wrap,next,()=>{},readOnly)
 if(!wrap.childElementCount){box.append(el('p','暂无记录'));return}
 if(!readOnly){
  const foot=el('div');foot.className='foot'
  foot.append(button('取消',()=>modal.close()),Object.assign(button('应用修改',async()=>{
   const bad=wrap.querySelector(':invalid');if(bad)return bad.reportValidity()
   await save(next);modal.close();state()
  }),{className:'primary'}));box.append(foot)
 }
}
async function inspect(path,t){
 menu(t,'正在读取…')
 const {v}=await api(path)
 if(!modal.open||$('mt').textContent!==t)return
 box.replaceChildren();renderRecords(box,v)
}
const configItem=k=>[labels[k]||k,()=>groupForm(k)]
const readItem=(p,t)=>[t,()=>inspect(p,t)]
function pickPlaces(title,pred){
 menu(title,'选择地点，回到工作台编辑。')
 const list=site.pois.filter(pred)
 if(!list.length)box.append(el('p','没有符合条件的点位'))
 for(const p of list)box.append(Object.assign(button(p.name,()=>{modal.close();choose(p.id);$('ops').scrollIntoView({block:'start'})}),{className:'full'}))
}
function switches(title,keys,extras=[]){
 menu(title,'仅显示已接入的景区配置。灰色项目在当前权限下只读。',extras)
 const options=el('div');options.className='switches';box.append(options)
 for(const k of keys){
  if(typeof config[k]==='boolean'){
   const label=el('label',labels[k]);label.className='tick'
   const n=el('input');n.type='checkbox';n.checked=config[k];n.disabled=!can(k)
   n.onchange=()=>{config[k]=n.checked;state()};label.prepend(n);options.append(label)
  }else if(typeof config[k]==='number'&&(k.endsWith('Vol')||k==='bgmVolume')){
   const l=el('label'),a=el('span'),n=el('input');n.type='range';n.min=0;n.max=1;n.step=.01;n.value=config[k];n.disabled=!can(k)
   const show=()=>a.textContent=labels[k]+' · '+Math.round(n.value*100)+'%'
   n.oninput=()=>{config[k]=Number(n.value);show();state()};show();l.append(a,n);options.append(l)
  }
 }
 if(options.childElementCount)box.append(el('small','此页调整只修改当前编辑内容，关闭后请保存草稿。'))
}
async function voices(){
 if(dirty())throw Error('请先发布当前草稿，或放弃修改再核对已发布配音。')
 dialog('配音核对');await (await import('./review.js')).panel(box,api,msg)
}
async function cards(){dialog('分享卡管理');await (await import('./cards-ui.js')).cardsPanel(box,api)}
async function skin(){
 dialog('皮肤设置');const {v,rev}=await api('skin')
 box.append(el('p','当前默认 · '+(v.theme==='newyear'?'江城新岁':'日常')+'。游客手动选择优先。'))
 for(const [theme,name] of [['daily','日常'],['newyear','江城新岁']])box.append(button('设为'+name,async()=>{
  if(!confirm('立即更改默认皮肤？'))return
  await api('skin',{theme},rev);if((await api('skin')).v.theme!==theme)throw Error('回读不符，请刷新查看')
  modal.close();msg('已更新默认皮肤')
 }))
 ;(await import('./newyear.js')).newYear(box)
}
function samples(){
 menu('选用音色','这里设置合成用的音色。需生成并试听确认成品，游客才能听到新录音。')
 for(const t of config.voiceTemplates||[]){
  const row=el('section')
  row.append(button((config.activeVoiceTemplate===t.id?'✓ ':'')+t.name,()=>{
   if(!can('activeVoiceTemplate')||!t.voice||!t.sample)throw Error('未获写入权限或缺少音色与样音')
   config.activeVoiceTemplate=t.id;modal.close();state()
  }))
  if(t.sample&&/^(https:\/\/static\.timedoor\.cn\/|\/audio\/)/.test(t.sample)){
   const a=el('audio');a.preload='none';a.controls=true;a.src=t.sample
   a.onplay=()=>box.querySelectorAll('audio').forEach(b=>{if(a!==b)b.pause()})
   row.append(a)
  }
  box.append(row)
 }
 if(!config.voiceTemplates?.length)box.append(el('p','暂无已绑定的语音模板'))
}
function calibration(k,t){return [t,async()=>{
 const {v,rev}=await api(k);delete v.ok
 editor(t,v,async data=>{
  if(!confirm('立即发布'+t+'？此设置独立生效。'))throw Error('已取消')
  await api(k==='smartloc-params'?'smartloc-config':k,data,rev);msg('已提交，请回读核对')
 },session.readOnly)
 box.querySelector('p').textContent='此配置独立保存。应用修改时需要确认，确认后立即生效。'
}]}
async function replaceMap(){
 if(dirty())throw Error('请先处理当前未发布内容')
 const before=await api('guide-map');dialog('更换导览图')
 upload(box,'guide-map-upload',before.rev,async()=>{
  const after=await api('guide-map')
  if(after.v.version!==before.v.version+1||!after.v.site.guideMap||after.v.site.guideMap===before.v.site.guideMap)throw Error('导览图版本或地址未通过核对')
  modal.close();await load()
 })
}
function mapTools(){
 menu('地图与开场','编辑器支持双图标注和 GPS 校准。底图版本及导览图分别核对。',[
 ['地图编辑器',()=>{modal.close();$('launchMap').click()}],configItem('baseMaps'),configItem('params'),
 calibration('roadnet-cal','路网校准'),calibration('route-cal','路线校准'),calibration('smartloc-params','定位参数'),
 ['更换导览图',replaceMap],['图片上传',()=>{dialog('图片上传');upload(box,'upload-img',null,v=>box.append(el('p',v.url)))}],
 ['开场与配乐',opening]])
}
function opening(){
 switches('开场与配乐',['openingVoice','bgm','bgmVolume','openingBgmVol','openingVoiceVol'],[['选用音色',samples],configItem('voiceTemplates'),configItem('params')])
}
function member(){
 menu('我的成员编号','景区管理员 · 胜利街')
 box.append(el('p',session.memberId?'成员编号 '+session.memberId:'当前登录服务未提供成员编号。'))
}
function check(){
 menu('功能自检','当前编辑内容的本地检查，不代表现场 GPS 或语音试听通过。')
 const ids=new Set(site.pois.map(p=>p.id))
 const rows=[
 ['点位',site.pois.length+' 处，未标注 '+site.pois.filter(p=>!p.flat).length+' 处'],
 ['底图',$('base').naturalWidth?'已载入':'尚未载入'],
 ['三维模型',!site.model?'未配置':$('loading').hidden?'已加载视图':'待检查'],
 ['动线',site.route.length+' 站，未匹配 '+site.route.filter(k=>!ids.has(k)).length+' 站'],
 ['地点故事',Object.keys(story).length+' 条，未匹配 '+Object.keys(story).filter(k=>!ids.has(k)).length+' 条'],
 ['时光门',Object.keys(config.tgScenes||{}).length+' 个场景'],
 ['讲解音色',config.voiceTemplates?.find(t=>t.id===config.activeVoiceTemplate)?.name||'请检查绑定']]
 for(const [name,result] of rows)box.append(el('p',name+' · '+result))
}
function dataModule(title,keys,actions=[]){
 const entries=keys.filter(k=>Object.hasOwn(config,k))
 menu(title,entries.length?'读取当前景区已提供的数据。':'当前接口未返回独立的'+title+'数据。未提供的记录不会显示为零。',actions)
 for(const key of entries){
  if(['records','bookings'].includes(key)){renderRecords(box,{[key]:config[key]});continue}
  const b=button(labels[key]||({activities:'活动',coupons:'体验券',bookings:'预订',records:'记录',questions:'问答题库',stations:'站点'})[key]||key,()=>groupForm(key))
  box.append(b)
 }
}
function modules(){
 const shop=id=>Object.hasOwn(config.shopsMaster,id)
 const list=[
 ['运营看板',()=>menu('运营看板','胜利街 · '+site.pois.length+' 个点位 · '+Object.keys(story).length+' 篇故事',[readItem('dashboard','运营概览'),readItem('data','运营统计')])],
 ['功能自检',check],
 ['门户与开关',()=>switches('门户与开关',['interestRoute','officialRoute','shopStory','shopCompare','shopStamp','shopVoice','shopMenu','shopPhotos','timeGate','shopBooking','shopActivity','shopCoupon'],[configItem('portalContent'),configItem('guideButtons'),['皮肤设置',skin]])],
 ['地图与开场',mapTools],
 ['分类与标注',()=>menu('分类与标注','选择地点修改资料，位置标注使用地图编辑器。',[configItem('categories'),['店铺与景点',()=>pickPlaces('店铺与景点',p=>shop(p.id))],['设施',()=>pickPlaces('设施',p=>!shop(p.id))],['地图编辑器',()=>{modal.close();$('launchMap').click()}]])],
 ['故事与配音',()=>menu('故事与配音','简介和故事分别维护，讲解使用故事正文。',[['编辑地点故事',()=>pickPlaces('编辑地点故事',p=>shop(p.id))],['故事与时光门配音',voices],['选用音色',samples],configItem('voiceTemplates')])],
 ['开场与配乐',opening],
 ['时光门编辑器',()=>groupForm('tgScenes')],
 ['集章与题库',()=>dataModule('集章与题库',['stamps','stations','quiz','questions'],[readItem('content-base','站点清单'),configItem('portalContent')])],
 ['活动与体验券',()=>dataModule('活动与体验券',['activities','coupons'],[['查看参与地点',()=>pickPlaces('活动地点',p=>{const r=rowFor(p.id)[1];return !!(r.deal||r.act||r.activity||r.coupon)})],['门户开关',()=>switches('活动与体验券',['shopActivity','shopCoupon'])]])],
 ['记录与预订',()=>dataModule('记录与预订',['records','bookings'],[readItem('data','运营统计'),['开放预订的地点',()=>pickPlaces('开放预订的地点',p=>rowFor(p.id)[1].booking?.enabled)]])],
 ['停用点位',()=>pickPlaces('停用点位',p=>!p.visible)],
 ['迁移核对',()=>menu('迁移核对','主表 v'+config.ssotMeta.dataVersion+' · 导览图 v'+map.version,[readItem('ssot-check','主表对账'),readItem('content-base','站点清单'),['功能自检',check]])],
 readItem('askdata','游客留言'),
 ['成员权限',()=>menu('成员权限','景区管理员 · '+(session.readOnly?'只读':'分组授权')+'。成员授权由原账号服务管理。',[['我的成员编号',member],readItem('portal/admin/shops','店主管理'),['当前分组',()=>menu('当前分组',(session.groups||[]).map(k=>labels[k]||k).join('、')||'未提供分组')]])],
 ['分享卡管理',cards]]
 const nav=$('experience');nav.replaceChildren()
 for(const [title,fn] of list){const b=button(title,fn);if(!nav.childElementCount)b.className='primary';nav.append(b)}
 nav.append(el('small',session.readOnly?'只读核验':'胜利街 · '+(session.mode==='production'?'正式运营':'隔离验证')))
}
function downloadSite(){
 if(!confirm('导出已发布的地点、分类、坐标和故事资料到本机？不含账号、访客和预订记录。'))return
 const rows=[]
 for(const k of ['shopsMaster','facilitiesMaster'])for(const [id,r] of Object.entries(initial[k])){
  const {name,category_id,visible,desc}=r
  rows.push({id,name,category_id,visible,desc,position:initial.markerPos[k==='shopsMaster'?'shops':'facs'][id],story:originalStories[id]&&{t:originalStories[id].t,c:originalStories[id].c}})
 }
 const doc={site:'shengli',version:initial.ssotMeta.dataVersion,mapVersion:map.version,rows}
 const a=el('a');a.href=URL.createObjectURL(new Blob([pretty(doc)],{type:'application/json'}));a.download='shengli-v'+doc.version+'.json';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1000)
}
function view(){
 const coords=editorProjection(config,session.markerUnit,initial);
 if(coords.problem)msg(coords.problem)
 else coords.validate(config.markerPos);
 const spec=config.baseMapSpec||{},model=session.model;
 let image;
 try{image=deskMap(config,map,session)}catch(e){msg(e.message)}
 const assets={...(model?.assets||{})};
 if(image&&typeof image==='string')assets[imageKey]={src:image,width:spec.canvasW||1206,height:spec.canvasH||2610,kind:'image',...coords.region,pointProblem:coords.problem};
 env={assets,root:'/ops/v1/'};
 const categories=Object.fromEntries(config.categories.map(c=>[c.id,c.name]));categories.service??='公共设施';
 const pois=[];
 for(const [group,source] of [['shops',config.shopsMaster],['facs',config.facilitiesMaster]]){
  for(const [id,r] of Object.entries(source)){
   const xyz=config.overlookAnchors?.[id];
   pois.push({id,name:r.name,cat:r.category_id||'service',visible:r.visible!==false&&!r.recycledAt,flat:coords.points?.[group]?.[id]?coords.flat(coords.points[group][id]):null,xyz:xyz&&model?{...xyz,model:model.id}:null,featured:config.keyShops?.some(k=>String(k)===id)})
  }
 }
 site={id:'shengli',name:'胜利街',rev:config.ssotMeta.dataVersion,mapId:assets[imageKey]?imageKey:null,model:model?.id||null,three:!!model,experience:{portal:{cluster:52,zoom:1.7,styles:{}}},categories,pois,route:config.routeStops.map(r=>String(r.id))};
}
function rowFor(id){
 const fac=Object.hasOwn(config.facilitiesMaster,id)
 return [fac,(fac?config.facilitiesMaster:config.shopsMaster)[id]]
}
function choose(id){
 const [fac,r]=rowFor(id)
 if(!r){$('fields').hidden=true;$('begin').hidden=false;return}
 selected=id
 $('fields').hidden=false;$('begin').hidden=true;$('pid').textContent='编号 '+id;
 $('fields').disabled=!!session.readOnly
 const bind=(key,obj,prop,show=true)=>{
   const n=$(key);n.parentElement.hidden=!show
   if(n.type==='checkbox')n.checked=obj[prop]!==false;else n.value=obj[prop]??''
   n.oninput=()=>{obj[prop]=n.type==='checkbox'?n.checked:n.value;refresh(false)}
 }
 bind('name',r,'name');bind('visible',r,'visible')
 $('cat').replaceChildren(...config.categories.map(c=>new Option(c.name,c.id)))
 bind('cat',r,'category_id',!fac)
 if(!fac&&!$('cat').value)$('cat').add(new Option('待核对分类',r.category_id??'',true,true))
 bind('status',r,'status',!fac&&['open','closed'].includes(r.status))
 bind('description',r,'desc',!fac||typeof r.desc==='string')
 bind('address',r,fac?'v1':'address',!fac||r.k1==='位置')
 bind('directions',r,fac?'v2':'directions',fac?r.k2==='怎么走':typeof r.directions==='string')
 bind('hours',r,fac?'status':'hours',fac||!r.hours||typeof r.hours==='string')
 bind('menu',r,'menu',typeof r.menu==='string')
 $('featured').parentElement.hidden=!Array.isArray(config.keyShops)||fac
 $('featured').checked=site.pois.find(p=>p.id===id)?.featured===true
 $('featured').disabled=!can('keyShops')
 $('featured').oninput=()=>{config.keyShops=config.keyShops.filter(k=>String(k)!==id);if($('featured').checked)config.keyShops.push(r.id);refresh(false)}
 $('storyTitle').parentElement.hidden=fac
 $('story').readOnly=false
 if(fac)bind('story',r,'story')
 else{
  const row=story[id],schema=session.storyFormat
  const ambiguous=!schema&&(!row||('t' in row)===('c' in row))
  const bodyT=schema==='body-t'||(!schema&&row&&'t' in row)
  $('storyTitle').parentElement.hidden=schema!=='title-c'
  $('storyTitle').oninput=null
  $('story').readOnly=ambiguous
  if(ambiguous){
   $('story').value='请先核对故事正文和来源字段，原文未修改。'
   $('story').oninput=null
  }else{
   const fields=[['story',bodyT?'t':'c']]
   if(schema==='title-c')fields.push(['storyTitle','t'])
   for(const [control,k] of fields){
    $(control).value=row?.[k]??''
    $(control).oninput=()=>{story[id]??=bodyT?{t:''}:{t:'',c:''};story[id][k]=$(control).value;state()}
   }
  }
 }
 const photo=$('photo')
 photo.hidden=true;photo.removeAttribute('src')
 if(typeof r.img==='string'&&/^(https:\/\/static\.timedoor\.cn\/|\/(?!\/))/.test(r.img)){photo.src=r.img;photo.hidden=false}
 $('uploadPhoto').hidden=$('removePhoto').hidden=fac
 $('removePhoto').disabled=!r.img
 $('uploadPhoto').onclick=()=>{dialog('上传地点照片');upload(box,'upload-img',null,v=>{
  if(!/^https:\/\/static\.timedoor\.cn\//.test(v.url))throw Error('请核实图片地址')
  r.img=v.url;modal.close();refresh()
 })}
 $('removePhoto').onclick=()=>{r.img='';refresh()}
 const tools=$('pointTools');tools.replaceChildren()
 if(!fac)tools.append(button('配音与试听',voices),button('时光门',()=>groupForm('tgScenes')),button('每周时间',()=>editor('每周时间',r.hoursWeekly||{},v=>{r.hoursWeekly=v;state()})))
 $('discard').onclick=()=>{if(confirm('放弃未发布的修改，返回上次载入的正式数据？')){config=clone(initial);story=clone(originalStories);saved='';refresh()}}
 const poi=site.pois.find(p=>p.id===id)
 $('coords').textContent=(poi.flat?'2D 已标注':'2D 待标注')+' · '+(poi.xyz?'3D 已标注':'3D 待标注')
 for(const d of [2,3]){
  const b=$('locate'+d)
  b.disabled=!poi.visible||(d===2?!site.mapId:!site.model)
  b.onclick=()=>{if(d===2&&!$('base').naturalWidth)return msg('底图未载入，暂不能标注。');if(d===3&&!can('overlookAnchors'))return msg('当前授权未开放 3D 写入，可在地图编辑器查看。');stage.choose(d)}
 }
 state();draw()
}
function placePoint(d,p){
 try{
  if(!selected)return
  if(d===2){
   const rows=config.markerPos[rowFor(selected)[0]?'facs':'shops']
   const projection=editorProjection(config,session.markerUnit,initial)
   if(projection.problem)throw Error(projection.problem)
   rows[selected]=projection.store(p,rows[selected])
  }else{
   if(!can('overlookAnchors'))throw Error('当前授权未开放 3D 写入')
   config.overlookAnchors??={}
   config.overlookAnchors[selected]={...config.overlookAnchors[selected],...p,model:site.model,source:'picked'}
  }
  refresh();msg('已标注，请保存草稿并核对发布')
 }catch(e){msg(e.message)}
}
function draw(){
 const rows=site.pois.filter(p=>(!$('filter').value||p.cat===$('filter').value)&&(p.name.includes($('query').value)||p.id.includes($('query').value)));
 $('places').replaceChildren(...rows.map(p=>button(p.name+(p.visible?'':' · 隐藏'),()=>choose(p.id))));
 $('hitCount').textContent=rows.length+' 处';stage.update(site,env,rows.filter(p=>p.visible),selected)
}
function refresh(panel=true){
 view();const sel=$('filter'),f=sel.value;sel.replaceChildren(new Option('全部分类',''));for(const [k,v] of Object.entries(site.categories))sel.add(new Option(v,k));
 sel.value=Object.hasOwn(site.categories,f)?f:'';
 if(panel)choose(site.pois.find(p=>p.id===selected)?.id||site.pois[0]?.id);draw();state()
}
async function load(){
 const [c,t,m]=await Promise.all(['scenic-config','stories-config','guide-map'].map(k=>api(k)));
 config=c.v.scenic.shengli;initial=clone(config);base=c.rev;
 story=t.v.stories;if(!story)throw Error('故事响应格式不符，请核对服务版本');
 originalStories=clone(story);storyBase=t.rev;
 map=m.v;
 imageKey=await mapVersion(config,map);
 $('heading').textContent='胜利街';$('version').textContent='主表 v'+config.ssotMeta.dataVersion+' · 导览图 v'+map.version;
 $('who').textContent='景区管理员'
 document.querySelector('#account .flag').textContent=session.mode==='production'?'正式运营':'隔离验证'
 $('site').replaceChildren(new Option('胜利街 · shengli','shengli'))
 $('site').value='shengli'
 saved='';draftRev=null;draftScope=null
 $('memberCode').onclick=member;$('logout').onclick=run(logout)
 $('export').onclick=downloadSite;$('history').onclick=run(versions);$('save').onclick=run(saveDraft)
 $('reload').onclick=run(async()=>{if(!dirty()||saved===raw(delta())||confirm('放弃未保存的修改并重新载入？'))await load()})
 $('settings').onclick=mapTools
 modules()
 
 $('entry').hidden=true;$('system').hidden=$('desk').hidden=false;
 $('visitor').href='/guide/';$('visitor').target='_blank';
 $('stamp').onclick=()=>inspect('content-base','集章站点').catch(e=>msg(e.message));
 $('route').onclick=()=>stage.path(true);
 $('filter').onchange=$('query').oninput=draw;
 $('publish').onclick=run(async()=>{
  validate()
  if(saved!==raw(delta()))throw Error('请先保存草稿')
 
  const changes=Object.fromEntries(Object.entries(config).filter(([k,v])=>raw(initial[k])!==raw(v)));
  const groups=Object.keys(changes),stories=raw(story)!==raw(originalStories);
  if(!groups.length&&!stories)return msg('没有修改');
  dialog('核对并发布');
  const action=(t,fn)=>box.append(button(t,async()=>{
   if(saved!==raw(delta()))throw Error('编辑内容已变化，请先重新保存草稿')
   if(!confirm(t+'？保存后导览同步更新。'))return;
   await fn();modal.close();if(!dirty())await load();else{saved='';state();msg('本组已发布，剩余内容请按新版本重新保存草稿并核对')}
  }));
  if(groups.length)action('发布主表 · '+groups.map(k=>labels[k]||k).join('、'),async()=>{
   const prior=initial.ssotMeta.dataVersion;
   await api('scenic-config',{shengli:changes},base);
   const next=await api('scenic-config'),s=next.v.scenic.shengli;
   if(s.ssotMeta.dataVersion!==prior+1)throw Error('请重新核对服务端版本');
   for(const k of ['markerPos','overlookAnchors'])if(k in changes&&raw(s[k])!==raw(changes[k]))throw Error('服务端未按预期保存 '+k+'，请核对');
   config=s;initial=clone(s);base=next.rev;refresh()
  });
  if(stories)action('发布故事 · '+Object.keys(story).filter(k=>raw(story[k])!==raw(originalStories[k])).length+' 条',async()=>{
   await api('stories-config',{stories:story},storyBase);
   const next=await api('stories-config');
   if(raw(next.v.stories)!==raw(story))throw Error('故事回读不一致，请重新核对');
   storyBase=next.rev;originalStories=clone(story)
  })
 });
 $('launchMap').onclick=run(async()=>{
  const start=base;
  if(!site.mapId)throw Error('请先核实正式底图');
  if(await mapVersion(config,map)!==imageKey)throw Error('请先发布底图修改并重新载入，再进入地图编辑器');
  const projection=editorProjection(config,session.markerUnit,initial);
  if(projection.problem&&!confirm(projection.problem+'。点位暂不可保存，仍可打开现场校准。继续？'))return;
  const projects=(await api('projects')).v;
  env.assets={...projects,...env.assets};
  await openMap({site,env,root:'map',valid:()=>start===base,message:msg,locate:choose,
   async api(path,data){
    if(path==='map'){
     const [c,m]=await Promise.all([api('scenic-config'),api('guide-map')]);
     const fresh=c.v.scenic.shengli;
     if(c.rev!==start||await mapVersion(fresh,m.v)!==site.mapId||
       raw(editorProjection(fresh,session.markerUnit).region)!==raw(projection.region))throw Error('主表或导览图已更新，请重新载入');
     return {draft:site}
    }
    if(path==='map/library')return (await api('projects')).v;
    if(path.startsWith('map/upload?kind=project')){const res=await fetch('/ops/v1/project',{method:'POST',body:data,headers:{'Content-Type':'application/octet-stream','X-SL-Client':version}});
     const saved=await res.json();if(!res.ok)throw Error(saved.error);return saved}
    throw Error('底图或绘图图层已更改，请先导出完整项目并用底图入口单独发布')
   },
   async commit({draft}){
    if(projection.problem)throw Error(projection.problem);
    const positions=clone(config.markerPos),anchors=clone(config.overlookAnchors||{});
    for(const p of draft.pois){
     if(!site.pois.some(v=>v.id===p.id))throw Error('请先在主表建立稳定编号');
     if(p.flat){
      const rows=positions[Object.hasOwn(config.facilitiesMaster,p.id)?'facs':'shops']
      rows[p.id]=projection.store(p.flat,rows[p.id])
     }
     if(p.xyz?.source==='picked'&&raw(p.xyz)!==raw(site.pois.find(x=>x.id===p.id)?.xyz)){
      if(!can('overlookAnchors'))throw Error('当前服务未开放 3D 标注写入。请保留工程，单独保存 2D 标注。')
      anchors[p.id]={...anchors[p.id],...p.xyz}
     }
    }
    config.markerPos=positions;
    if(raw(anchors)!==raw(config.overlookAnchors||{}))config.overlookAnchors=anchors;
    refresh();msg('点位已带回，请核对并发布。完整工程已归档。')
   }
  })
 });
 refresh()
 try{await watchDraft();state()}catch(e){msg('草稿库未连接 · '+e.message)}
}
/* 游客预览卡（2026-12-21 与游客导览详情卡对齐）：字段与口径同游客端 openShop/openFac——
   状态行 openStatus 优先、缺省「营业中」；时间缺省 09:00–21:00；介绍标题按类别解析
   （美食/商铺→店铺介绍、人文→景点介绍、设施→设施介绍）；故事正文按 storyFormat 取 t；
   朗读与菜单/预订读游客端同一份发布数据（debug2 故事全集、shops.json 叠加层）。 */
let pvStories=null,pvShops=null;
async function previewCard(id){
 const [fac,r]=rowFor(id);
 if(!r)return;
 if(!pvShops){
  const got=await Promise.all([
   pvShops??fetch('/shops.json',{cache:'no-store'}).then(x=>x.ok?x.json():null).catch(()=>null)]);
  if(got[0])pvShops=got[0];
 }
 const ov=(pvShops?.shops||[]).find(x=>String(x.id)===String(id))||{};
 dialog('游客预览 · '+r.name);
 box.classList.add('pvcard');
 const catName=(config.categories||[]).find(c=>c.id===r.category_id)?.name||'';
 const status=fac?(r.status||''):(((r.category_id==='culture'||r.category_id==='service')&&!r.hours&&!r.openStatus)?catName:((r.openStatus||(r.status==='closed'?'临时关闭':'营业中'))+' · '+(r.hours||'09:00–21:00')));
 const head=el('div');head.className='pvstatus';head.textContent=status;box.append(head);
 if(typeof r.img==='string'&&r.img){const im=el('img');im.src=r.img;im.alt='';im.className='pvhero';box.append(im)}
 const row=(k,v)=>{if(v==null||v==='')return;const d=el('div');d.className='pvrow';const kk=el('div',k);kk.className='pvk';const vv=el('div',String(v));vv.className='pvv';d.append(kk,vv);box.append(d)};
 if(fac){row(r.k1||'位置',r.v1);row(r.k2||'怎么走',r.v2)}
 else{
  const pvDeal=(ov.deal!==undefined&&ov.deal!==null&&ov.deal!=='')?ov.deal:r.deal;
  const pvAct=(ov.act!==undefined&&ov.act!==null&&ov.act!=='')?ov.act:r.act;
  if(config.shopCoupon===true&&pvDeal&&String(pvDeal).trim())row('今日优惠',pvDeal);
  if(config.shopActivity===true&&pvAct&&String(pvAct).trim())row('今日活动',pvAct);
  const title=r.category_id==='culture'?'景点介绍':r.category_id==='service'?'设施介绍':'店铺介绍';
  if(r.desc)row(title,r.desc);
  const menu=Array.isArray(ov.menu)&&ov.menu.length?ov.menu:(typeof r.menu==='string'&&r.menu.trim()?r.menu.split(/\n+/).filter(Boolean).map(line=>{const m=line.match(/^(.*?)[\s·…]+(¥?\s*[\d.]+)\s*$/);return m?{name:m[1],price:m[2]}:{name:line,price:''}}):null);
  if(menu){const d=el('div');d.className='pvrow';const kk=el('div','本店菜单');kk.className='pvk';d.append(kk);for(const m of menu){const it=el('div');it.className='pvmenu';const n=el('span',m.name||'');const p=el('span',m.price||'');p.className='pvp';it.append(n,p);d.append(it)}box.append(d)}
  if(Array.isArray(r.photos))for(const p of r.photos){if(typeof p!=='string'||!p)continue;const im=el('img');im.src=p;im.alt='';im.className='pvph';box.append(im)}
 }
 const storyTitle=r.category_id==='culture'?'这个景点的故事':r.category_id==='service'?'这个设施的故事':'这家店的故事';
 const srow=fac?null:(pvStories?.[id]||story?.[id]);
 const schema=session.storyFormat,bodyT=schema==='body-t'||(!schema&&srow&&'t' in srow&&!fac);
 const stBody=fac?(typeof r.story==='string'?r.story:''):(srow?(bodyT?srow.t:(srow.c??srow.t))||'':'');
 const stSrc=fac?'街区方提供':(srow?(bodyT?(srow.c||''):((pvStories?.[id]||story?.[id])?.t||'')):'');
 if(stBody){
  const d=el('div');d.className='pvrow';
  const kk=el('div',(fac?'这里的故事':storyTitle)+(stSrc?' · '+stSrc:''));kk.className='pvk';d.append(kk);
  if(!fac){const au=el('audio');au.controls=true;au.preload='none';au.src='https://static.timedoor.cn/audio/story/'+id+'.mp3';au.className='pvau';d.append(au)}
  const vv=el('div',stBody);vv.className='pvv';d.append(vv);box.append(d);
 }else if(!fac){
  const d=el('div');d.className='pvrow';const kk=el('div',storyTitle);kk.className='pvk';const vv=el('div',storyTitle+'正在收集 — 等店主来讲；暂时没有公开资料，我们不编。');vv.className='pvv';d.append(kk,vv);box.append(d);
 }
 if(!fac&&ov.booking?.enabled){const b=el('button','预订座位 · 到店不用等');b.type='button';b.className='pvbook';b.onclick=()=>msg('预览模式：游客点此填写预订表单');box.append(b)}
 const foot=el('div',fac?'设施位置为样板标注，正式上线前以街区现场核对为准':'演示样板 · 优惠与活动为示例内容，正式上线后由商家实时更新');
 foot.className='pvfoot';box.append(foot);
}
async function enter(v){
 session=v;if(v.version!==version)throw Error('版本已更新，请刷新');
 if(v.role==='owner'){await owner();$('entry').hidden=true;return}
 stage=maps({open:id=>{choose(id);previewCard(id)},group:rows=>{dialog('选择地点');for(const r of rows)box.append(button(r.name,()=>{modal.close();choose(r.id);previewCard(r.id)}))},point:placePoint,msg,guest:false});
 await load()
 if(location.hash==='#editor')$('launchMap').click()
}
$('login').onsubmit=async e=>{
 e.preventDefault();const code=$('code').value;$('code').value='';
 await run(async()=>{await api($('role').value==='admin'?'auth':'portal/auth',{code});await enter((await api('session')).v)})()
};
api('session').then(v=>enter(v.v)).catch(e=>{if(e.message!=='请登录')msg(e.message)});
