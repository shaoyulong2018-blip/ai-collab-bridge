'use strict'
const data = require('../data/places')
const en = require('../data/english')
const ui = require('../data/ui')
const cfg = require('../config')
const KEY='yt.bigbear.v1.saved'
const kinds=['','family','group','private','walk','yellow']
function find(id){return data.places.find(p=>p.i===Number(id))}
function entry(q) {
  q=q||{}
  let v=''
  try {v=decodeURIComponent(String(q.scene||''))} catch (_) {}
  const m=/^bb=([a-z0-9_-]{1,20})$/.exec(v)
  return m?m[1]:/^[a-z0-9_-]{1,20}$/.test(q.src||'')?q.src:'guide'
}
function language(q){
  if(q && (q.lang==='zh'||q.lang==='en'))return q.lang
  try{return wx.getStorageSync('yt.bigbear.v1.lang')==='en'?'en':'zh'}catch(e){return 'zh'}
}
function favorite(){
  try{const a=wx.getStorageSync(KEY);return Array.isArray(a)?a.filter(id=>Number.isInteger(id)&&find(id)):[]}catch(e){return []}
}
function toggle(id){
  let a=favorite()
  a=a.includes(id)?a.filter(i=>i!==id):a.concat(id)
  wx.setStorageSync(KEY,a)
  return a.includes(id)
}
function getList(tab,filter,search,datesOnly){
  const text=String(search||'').trim().toLowerCase()
  let list=tab===1?data.places.filter(p=>p.kind&&(!filter||p.kind===kinds[filter])&&(!datesOnly||p.facility)):
     tab===2?data.ticketTabs[filter][1].map(find):
     tab===3?favorite().map(find):data.places.filter(p=>p.i<=24&&(!filter||p.cat===filter))
  return list.filter(p=>!text||[p.i,p.cn,p.name,p.en,p.tag,p.area,p.addr,p.desc,p.operator,p.i===9?'自由小姐号 Miss Liberty':p.i===4?'Time Bandit 海盗船':'',p.i===11?'雪峰滑雪场':p.i===14?'熊山滑雪场':'',p.types.join(' ')].join(' ').toLowerCase().includes(text))
}
function row(p,lang){
  const english=lang==='en'
  const title=english?p.en:p.i===4?'海盗船 · 霍洛威码头':p.i===9?'自由小姐号 · 松结码头':p.cn
  const label=english?(p.kind?ui.en.kinds[kinds.indexOf(p.kind)]:ui.en.cats[p.cat]):p.tag
  return {id:p.i,title,sub:english?p.cn:p.en,label,facility:!!p.facility,num:p.i<10?'0'+p.i:String(p.i)}
}
function details(p,lang){
  const english=lang==='en'
  const desc=english?en.descriptions[p.i]||en.campNotes[p.kind]||p.en:p.desc
  const tip=english?en.tips[p.i]||'':p.hint
  return Object.assign(row(p,lang),{desc,tip,story:p.story,approx:p.approximate,addr:p.addr,phone:cfg.publicPhones[p.i]||p.phone,info:english?'':p.ticketInfo})
}
// Cluster at display resolution. Never modify source coordinates.
function clusters(places,map,zoom,width){
  const img=data.maps[map], w=width*zoom, h=w*img.height/img.width, pins=[]
  places.forEach(p=>{
    const pos=p[map]
    if(!pos)return
    const m=pins.find(t=>Math.hypot((pos.x-t.x)*w,(pos.y-t.y)*h)<27)
    if(m){m.ids.push(p.i);m.text='+'+m.ids.length;return}
    pins.push({id:p.i,ids:[p.i],x:pos.x,y:pos.y,left:(pos.x*100).toFixed(5),top:(pos.y*100).toFixed(5),text:String(p.i)})
  })
  return pins
}
function host(u){
  const m=typeof u==='string'&&/^https:\/\/([a-z0-9.-]+)(?:[/?#][^\s]*)?$/i.exec(u)
  return m?m[1].toLowerCase():''
}
function action(label,url,partner){
  const h=host(url);if(!h)return null
  return {label,url,domain:h,partner:!!partner,web:cfg.webHosts.includes(h)}
}
function primary(p,lang){
  const u=ui[lang],english=lang==='en'
  const agreed=cfg.partners[p.i]
  const label=[11,14].includes(p.i)?u.ski:english?(p.facility?'Campsite calendar':p.i===12?'Admission tickets':[4,9].includes(p.i)?'Cruise calendar':u.fallback):p.cta||u.fallback
  return (agreed&&action(label,agreed,true))||action(label,p.book||p.url,false)
}
function links(p,lang){
  const first=primary(p,lang),a=[first]
  for(const e of p.extra||[])a.push(action(lang==='en'?en.extras[e.name]||ui.en.other:e.name,e.url))
  if(p.url)a.push(action(ui[lang].source,p.url))
  return a.filter((v,i)=>v&&a.findIndex(t=>t&&t.url===v.url)===i)
}
function hotel(lang){return (cfg.partners.lodging&&action(ui[lang].hotelAction,cfg.partners.lodging,true))||action(ui[lang].hotelAction,cfg.lodging)}
function copy(url,lang){
  const t=ui[lang]
  if(!host(url))return
  wx.setClipboardData({data:url,success:()=>wx.showModal({title:t.copied,content:t.copiedMsg,showCancel:false}),fail:()=>wx.showModal({title:t.clipboardFail,content:url,showCancel:false})})
}
function open(link,lang){
  if(!link||!host(link.url))return
  if(link.web && cfg.webHosts.includes(host(link.url))){
    wx.navigateTo({url:'/bigbear/web?target='+encodeURIComponent(link.url),fail:()=>copy(link.url,lang)})
  }else copy(link.url,lang)
}
function note(event,src,id){
  // Optional consent-aware host callback. Only allowlisted scene tags, no raw queries or PII.
  try{
    const app=getApp()
    if(app && typeof app.onBigBearEvent==='function')app.onBigBearEvent({event,site:'bigbear',source:src,poi:Number(id)||0})
  }catch(e){}
}
module.exports={data,en,ui,cfg,find,entry,language,favorite,toggle,getList,row,details,clusters,host,action,links,hotel,copy,open,note}
