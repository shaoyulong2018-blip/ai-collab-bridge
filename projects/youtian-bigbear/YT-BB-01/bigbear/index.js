const c=require('./services/core')
const {maps, routes}=c.data
Page({
 data:{tab:0,filter:0,lang:'zh',t:c.ui.zh,rows:[],pins:[],groups:[],search:'',map:maps.lake,zone:'lake',scale:1,resetId:0,only:false,areaIds:[],filters:[],hotel:null},
 onLoad(q){
  const lang=c.language(q),src=c.entry(q)
  this.src=src
  let width=375
  try{width=(wx.getWindowInfo?wx.getWindowInfo():wx.getSystemInfoSync()).windowWidth||375}catch(e){}
  this.width=width*0.936
  this.setData({tab:[1,2,3].includes(+q.tab)?+q.tab:0})
  this.translate(lang)
  c.note('guide_open',src,0)
 },
 onShow(){if(this.src)this.refresh()},
 translate(lang){
   const t=c.ui[lang]
   wx.setNavigationBarTitle({title:t.title})
   const groups=routes.map((r,n)=>{
     const text=lang==='en'?c.en.routes[n]:r
     return {id:n,name:text.name,intro:text.intro,steps:r.ids.map((id,k)=>({id,name:c.row(c.find(id),lang).title,sub:text.stops[k]}))}
   })
   this.setData({lang,t,groups,hotel:c.hotel(lang)})
   this.refresh()
 },
 language(){
   const lang=this.data.lang==='zh'?'en':'zh'
   try{wx.setStorageSync('yt.bigbear.v1.lang',lang)}catch(e){}
   this.translate(lang)
 },
 refresh(){
  const d=this.data,zone=d.tab===1?'region':'lake'
  const filters=[d.t.cats,d.t.kinds,d.t.types,[]][d.tab]
  this._visible=c.getList(d.tab,d.filter,d.search,d.only)
  const subset=d.areaIds.length?this._visible.filter(p=>d.areaIds.includes(p.i)):this._visible
  const rows=subset.map(p=>c.row(p,d.lang))
  this.setData({zone,map:maps[zone],filters,rows,pins:d.tab<2?c.clusters(this._visible,zone,d.scale,this.width):[],mapHeight:Math.round(702*maps[zone].height/maps[zone].width)})
 },
 tab(e){
  const tab=Number(e.currentTarget.dataset.n)
  if(tab===this.data.tab||!(tab>=0&&tab<=3))return
  this.setData({tab,only:false,filter:0,search:'',areaIds:[],scale:1,resetId:1-this.data.resetId})
  this.refresh()
  wx.pageScrollTo({scrollTop:0,duration:0})
 },
 filter(e){this.setData({filter:Number(e.currentTarget.dataset.n),areaIds:[],only:false});this.refresh()},
 input(e){this.setData({search:e.detail.value,areaIds:[]});this.refresh()},
 clear(){this.setData({search:'',areaIds:[],filter:0,only:false});this.refresh()},
 only(){this.setData({areaIds:[],filter:0,only:!this.data.only});this.refresh()},
 zoom(e){
   const s=Number(e.detail.scale)
   if(s<1||s>6||!Number.isFinite(s)||Math.abs(this.data.scale-s)<0.045)return
   this.setData({scale:s,pins:c.clusters(this._visible,this.data.zone,s,this.width)})
 },
 reset(){this.setData({areaIds:[],scale:1,resetId:1-this.data.resetId});this.refresh()},
 pin(e){
  const pin=this.data.pins.find(p=>p.id===+e.currentTarget.dataset.id)
  if(!pin)return
  if(pin.ids.length===1)return this.go(pin.id)
  this.setData({areaIds:pin.ids});this.refresh()
 },
 all(){this.setData({areaIds:[]});this.refresh()},
 detail(e){this.go(+e.currentTarget.dataset.id)},
 go(id){
  if(!c.find(id))return
  wx.navigateTo({url:'/bigbear/place?id='+id+'&lang='+this.data.lang+'&src='+this.src})
 },
 attribution(){c.copy(this.data.map.creditUrl,this.data.lang)},
 lodge(){c.note('lodging_intent',this.src,0);c.open(this.data.hotel,this.data.lang)},
 leave(){
  const home=()=>wx.redirectTo({url:'/pages/home/home?from=map',fail:()=>wx.switchTab({url:'/pages/me/me'})})
  if(getCurrentPages().length>1)wx.navigateBack({delta:1,fail:home})
  else home()
 },
 onShareAppMessage(){return {title:this.data.t.home,path:'/bigbear/index?tab='+this.data.tab+'&src=share&lang='+this.data.lang}},
 onShareTimeline(){return {title:this.data.t.home,query:'tab='+this.data.tab+'&src=timeline&lang='+this.data.lang}}
})
