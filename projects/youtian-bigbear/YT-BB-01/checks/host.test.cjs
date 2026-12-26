'use strict'
const assert=require('node:assert/strict'),path=require('node:path'),fs=require('node:fs'),vm=require('node:vm')
const base=path.resolve(process.argv[2]),out=path.resolve(process.argv[3])
const load=(root,f)=>fs.readFileSync(path.join(root,f),'utf8')
const first=JSON.parse(load(base,'app.json')),now=JSON.parse(load(out,'app.json'))
let key=now.subpackages?'subpackages':'subPackages'
assert.deepEqual(now[key].pop(),{root:'bigbear',pages:['index','place','web'],independent:true})
if(!first[key])delete now[key]
assert.deepEqual(first,now)
const files=fs.readdirSync(base,{recursive:true}).filter(f=>fs.statSync(path.join(base,f)).isFile())
const changed=files.filter(f=>!fs.readFileSync(path.join(base,f)).equals(fs.readFileSync(path.join(out,f))))
assert(changed.every(f=>['pages/home/home.js','pages/home/home.wxml','pages/me/me.js','app.json'].includes(f)))
assert(changed.includes('app.json'))
const newFiles=fs.readdirSync(out,{recursive:true}).filter(f=>fs.statSync(path.join(out,f)).isFile()&&!files.includes(f))
assert(newFiles.every(f=>f==='utils/bigbear-entry.js'||f.startsWith('bigbear/')))
const calls=[]
const wx={navigateTo({url,complete}){calls.push(url);complete&&complete()},switchTab(o){calls.push(o.url)}}
const stubs={
 'bigbear-entry':require(path.join(out,'utils/bigbear-entry.js')),
 content:{setSite(id){calls.push(id)}},geo:{distMeters(){return 20}},
 track:{track(){}}
}
global.wx=wx
const boot=file=>{
 let instance
 vm.runInNewContext(load(out,file),{require:id=>stubs[path.basename(id,'.js')]||{},Page:o=>instance=o,wx,getApp:()=>({globalData:{}}),console})
 instance.setData=function(v){Object.assign(this.data,v)}
 return instance
}
const me=boot('pages/me/me.js');me.openSites();assert.equal(calls.pop(),'/pages/home/home?from=map')
const h=boot('pages/home/home.js')
h._rawSites=[{id:'original',name_zh:'其他景区',name_en:'Another destination'}]
for(const q of ['大熊湖','Big Bear','bigbear','美国加州']){
 h.data.query=q;h.renderList();assert.equal(h.data.shown.length,1)
 h.openCard({currentTarget:{dataset:{id:h.data.shown[0].id}}})
 assert.equal(calls.pop(),'/bigbear/index?src=directory&lang=zh')
 assert.equal(calls.length,0)
}
h.data.query='其他景区';h.renderList();assert.equal(h.data.shown.length,1)
h.enter('original',false);assert.deepEqual(calls,['original','/pages/map/map'])
const size=newFiles.filter(f=>f.startsWith('bigbear/')).reduce((s,f)=>s+fs.statSync(path.join(out,f)).size,0)
assert(size<2*1024*1024)
console.log('PASS host integration, search and return, original site route, base files',files.length,'changed',changed,'package bytes',size)
