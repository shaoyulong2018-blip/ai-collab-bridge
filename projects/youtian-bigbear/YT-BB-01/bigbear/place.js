const c=require('./services/core')
const inventory=require('./services/inventory')
Page({
 data:{lang:'zh',t:c.ui.zh,p:null,saved:false,playing:false,voice:false,links:[],canCheck:false,date:'',today:'',end:'',nights:1,options:[1,2,3,4,5,6,7,8,9,10,11,12,13,14],checking:false,result:'',sites:[],stamp:'',expand:false},
 onLoad(q){
   const p=c.find(q.id),lang=c.language(q),t=c.ui[lang]
   if(!p){wx.redirectTo({url:'/bigbear/index'});return}
   this.point=p;this.src=c.entry(q);this.seq=0
   const today=inventory.todayLA()
   const voice=c.cfg.voice[p.i]
   this.setData({p:c.details(p,lang),lang,t,saved:c.favorite().includes(p.i),links:c.links(p,lang),
     voice:!!voice&&c.cfg.voiceHosts.includes(c.host(voice)),date:today,today,end:inventory.addDays(today,365),
     canCheck:p.facility?!!c.cfg.campEnabled:!!(c.cfg.zooApi&&[12,4].includes(p.i))})
   wx.setNavigationBarTitle({title:c.row(p,lang).title})
   c.note('place_view',this.src,p.i)
 },
 onShow(){
   if(!this.point)return
   const today=inventory.todayLA()
   if(today!==this.data.today)this.setData({today,end:inventory.addDays(today,365),date:this.data.date<today?today:this.data.date})
 },
 save(){try{this.setData({saved:c.toggle(this.point.i)})}catch(e){wx.showToast({title:this.data.t.savedError,icon:'none'})}},
 address(){
  const p=this.point
  if(p.approximate){return wx.setClipboardData({data:p.cn+' · '+p.en+' · '+p.addr})}
  wx.openLocation({latitude:p.la,longitude:p.lo,name:this.data.p.title,address:p.addr,scale:15,
   fail:()=>wx.showModal({title:this.data.t.mapFail,content:p.en+' · '+p.addr,showCancel:false})})
 },
 dial(){
  const phone=this.data.p.phone
  if(/^\d{3}-\d{3}-\d{4}$/.test(phone))wx.makePhoneCall({phoneNumber:'+1'+phone.replace(/-/g,'')})
 },
 launch(e){
   const link=this.data.links[Number(e.currentTarget.dataset.n)]
   if(!link)return
   this.stop()
   c.note('provider_intent',this.src,this.point.i)
   c.open(link,this.data.lang)
 },
 site(e){
   if(!this.expireAt||Date.now()>=this.expireAt){this.clear(true);return}
   const item=this.data.sites[Number(e.currentTarget.dataset.n)]
   if(!item||c.host(item.url)!=='www.recreation.gov')return
   c.note('campsite_intent',this.src,this.point.i)
   c.open(c.action(item.name,item.url),this.data.lang)
 },
 expand(){this.setData({expand:true})},
 clear(expired){
   this.seq++
   if(this.timer)clearTimeout(this.timer)
   this.timer=null;this.expireAt=0
   this.setData({sites:[],checking:false,result:expired?this.data.t.expire:'',stamp:'',expand:false})
 },
 date(e){this.clear();this.setData({date:e.detail.value})},
 nights(e){this.clear();this.setData({nights:Number(e.detail.value)+1})},
 async check(){
   if(!this.point||!this.data.canCheck||this.data.checking)return
   this.clear()
   const seq=this.seq
   this.setData({checking:true})
   let r
   try{r=await inventory.query(this.point,this.data.date,this.data.nights,c.cfg)}catch(e){r={status:'unknown'}}
   if(this.seq!==seq)return
   const ok=r.status==='ok',stamp=r.checkedAt
   this.expireAt=ok&&stamp?stamp+120000:0
   if(this.expireAt&&this.expireAt<=Date.now()){this.clear(true);return}
   const t=this.data.t
   let result=r.message||t.noAccess
   if(this.data.lang==='en'){
     const n=(r.sites||[]).length
     result=ok?(this.point.facility?(n?n+' sites match the full stay. Check the operator before booking.':'No confirmed sites for this stay. Verify with the operator.'):'Check the operator’s calendar for this date.') :t.noAccess
   }
   this.setData({result,checking:false,sites:ok?r.sites||[]:[],stamp:stamp?new Date(stamp).toISOString().slice(0,19).replace('T',' ')+' UTC':''})
   if(this.expireAt)this.timer=setTimeout(()=>{if(this.seq===seq)this.clear(true)},Math.max(1,this.expireAt-Date.now()))
 },
 listen(){
   if(this.audio)return this.stop()
   if(!this.data.voice)return
   try{
    const a=wx.createInnerAudioContext()
    this.audio=a
    a.onEnded(()=>{if(a===this.audio)this.stop()})
    a.onError(()=>{if(a===this.audio){this.stop();wx.showToast({title:this.data.t.voiceError,icon:'none'})}})
    a.src=c.cfg.voice[this.point.i]
    this.setData({playing:true});a.play()
   }catch(e){this.stop();wx.showToast({title:this.data.t.voiceError,icon:'none'})}
 },
 stop(){const a=this.audio;this.audio=null;if(a){try{a.stop();a.destroy()}catch(e){}this.setData({playing:false})}},
 back(){
  if(getCurrentPages().length>1)wx.navigateBack({delta:1})
  else wx.redirectTo({url:'/bigbear/index?tab='+(this.point.kind?1:0)+'&lang='+this.data.lang+'&src='+this.src})
 },
 onHide(){this.stop();this.clear()},
 onUnload(){this.stop();this.seq++;clearTimeout(this.timer)},
 onShareAppMessage(){return {title:this.data.p.title+' · '+this.data.t.title,path:'/bigbear/place?id='+this.point.i+'&lang='+this.data.lang+'&src=share'}}
})
