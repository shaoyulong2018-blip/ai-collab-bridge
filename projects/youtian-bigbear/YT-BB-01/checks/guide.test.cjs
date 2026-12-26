'use strict'
const assert=require('node:assert/strict'), fs=require('node:fs'),path=require('node:path')
const c=require('../bigbear/services/core'),inv=require('../bigbear/services/inventory'),entry=require('../tools/entry'),qrcode=require('../tools/trial-code.cjs')
const memory=new Map(), events=[], opens=[], clip=[]
global.getApp=()=>({onBigBearEvent:o=>events.push(o)})
global.getCurrentPages=()=>[{}]
global.wx={getWindowInfo:()=>({windowWidth:390}),setNavigationBarTitle(){},pageScrollTo(){},
  getStorageSync:k=>memory.get(k),setStorageSync:(k,v)=>memory.set(k,v),
  showModal(){},showToast(){},setClipboardData(o){clip.push(o.data);o.success&&o.success()},
  redirectTo(o){opens.push(o.url)},openLocation(o){opens.push(o.name)},navigateTo(o){opens.push(o.url);if(o.complete)o.complete()}}
const page=file=>{
  let mod
  global.Page=o=>mod=o
  const name=require.resolve('../bigbear/'+file)
  delete require.cache[name];require(name)
  mod.setData=function(d){Object.assign(this.data,d)}
  return mod
}
function event(i){return {currentTarget:{dataset:{n:i,id:i}},detail:{value:i}}}
async function run(){
 const d=c.data,co=d.places.filter(p=>p.kind)
 assert.equal(d.places.length,72);assert.equal(co.length,49);assert.equal(new Set(d.places.map(p=>p.i)).size,72)
 assert.equal(co.filter(p=>p.facility).length,28)
 assert.equal(c.getList(0,0,'').length,24)
 assert.equal(c.getList(1,0,'',true).length,28)
 assert.equal(c.getList(0,0,'自由小姐号')[0].i,9)
 assert.equal(c.getList(0,0,'Time Bandit')[0].i,4)
 for(const [tab,zone] of [[0,'lake'],[1,'region']]){
   let rows=c.getList(tab,0,'')
   for(let s of [1,2,3,6]){
    const pins=c.clusters(rows,zone,s,360)
    assert.deepEqual(pins.flatMap(i=>i.ids).sort(),rows.map(i=>i.i).sort())
    assert(pins.every(i=>i.x>=0&&i.x<=1&&i.y>=0&&i.y<=1))
   }
 }
 for(let p of d.places){
   for(let lang of ['zh','en']){
    assert(c.details(p,lang).desc)
    assert(c.links(p,lang).length>0,p.cn);assert(c.links(p,lang).every(l=>l.domain&&!l.partner&&!l.web))
   }
 }
 for(const n of ['main','inn01','snow01']){
  const q=qrcode.params(n)
  assert.equal(q.env_version,'trial');assert.equal(q.page,'bigbear/index')
  assert.equal(c.entry({scene:encodeURIComponent(q.scene)}),n)
 }
 assert.throws(()=>qrcode.params('x?=x'))
 assert.equal(c.entry({scene:'%ED%XX'}),'guide');assert.equal(c.entry({scene:'bb=../other'}),'guide')
 assert.equal(c.host('javascript:alert(1)'),'')
 assert.equal(c.host('https://domain.com@other.com'),'')
 assert.equal(entry.catalog([entry.catalog([])[0]]).length,1)
 assert(!entry.go({},'other','en'))
 entry.go({},'bigbear','en');assert.equal(opens.pop(),'/bigbear/index?src=directory&lang=en')
 const home=page('index.js');home.onLoad({scene:'bb%3Dinn01'});home.onShow()
 assert.equal(home.data.rows.length,24);assert.equal(events[0].source,'inn01')
 home.tab(event(1));assert.equal(home.data.rows.length,49)
 home.only();assert.equal(home.data.rows.length,28)
 home.filter(event(5));assert.equal(home.data.rows.length,13)
 home.clear();home.input(event('Serrano'));assert.equal(home.data.rows.length,1)
 home.tab(event(0));let p=home.data.pins.find(p=>p.ids.length>1)
 home.pin(event(p.id));assert.equal(home.data.rows.length,p.ids.length);home.all()
 home.zoom({detail:{scale:4}});home.reset();assert.equal(home.data.scale,1)
 home.go(12);assert.equal(opens.pop(),'/bigbear/place?id=12&lang=zh&src=inn01')
 home.tab(event(2));home.lodge();assert(clip.pop().includes('destinationbigbear.com'))
 home.language();assert.equal(home.data.lang,'en')
 home.tab(event(3));assert.equal(home.data.groups.length,4)
 const detail=page('place.js');detail.onLoad({id:'22',lang:'zh',src:'test'})
 assert(detail.data.canCheck);detail.save();home.onShow();assert.equal(home.data.rows[0].id,22)
 detail.launch(event(0));assert(clip.pop().includes('/232250'))
 let end;const old=inv.query
 inv.query=()=>new Promise(r=>end=r);const started=detail.check()
 detail.date(event('2027-01-22'));end({status:'ok',message:'old answer',sites:[],checkedAt:Date.now()})
 await started;assert.equal(detail.data.result,'')
 inv.query=async()=>({status:'ok',message:'new answer',checkedAt:Date.now(),sites:[{name:'A',url:'https://www.recreation.gov/camping/campsites/12'}]})
 await detail.check();assert.equal(detail.data.result,'new answer');detail.site(event(0));assert(clip.pop().endsWith('/12'))
 detail.onHide();assert.equal(detail.data.sites.length,0);detail.onUnload();inv.query=old
 const yellow=page('place.js');yellow.onLoad({id:69});yellow.address();assert(!yellow.data.canCheck);assert(clip.pop().includes('Yellow Post'))
 const z=page('place.js');z.onLoad({id:12});assert(!z.data.canCheck)
 const web=page('web.js');web.onLoad({target:'https%3A%2F%2Fexample.com'});assert.equal(web.data.url,'')
 const failed=await qrcode.run('main',{token:'test',verified:true,issue:true,send:async()=>({ok:true,arrayBuffer:async()=>Buffer.from('{"errcode":40001}')})}).then(()=>false,e=>e.safeCode==='40001')
 assert(failed)
 for(const file of ['index','place','web']){
   const wxml=fs.readFileSync(path.resolve(__dirname,'../bigbear/'+file+'.wxml'),'utf8')
   const p=page(file+'.js')
   for(const attr of wxml.matchAll(/(?:bind|catch)[a-z]+="([A-Za-z0-9_]+)"/g))assert.equal(typeof p[attr[1]],'function',attr[1])
 }
 console.log('PASS 72 POIs, 24+49 views, 28 date filters, clusters, deep links, both languages, routes, stale queries, favorites, URL guards, QR parameters and WXML event handlers')
}
run().catch(e=>{console.error(e);process.exitCode=1})
