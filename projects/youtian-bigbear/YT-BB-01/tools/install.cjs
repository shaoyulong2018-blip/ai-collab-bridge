'use strict'
// Build a new, isolated candidate only. Never writes to the selected source directory.
const fs=require('node:fs'),p=require('node:path'),assert=require('node:assert/strict')
const [source,output]=process.argv.slice(2)
if(!source||!output)throw Error('Usage: node tools/install.cjs <unmodified-mini-root> <NEW-trial-directory>')
const root=fs.realpathSync(source),out=p.join(fs.realpathSync(p.dirname(p.resolve(output))),p.basename(p.resolve(output)))
assert(!fs.existsSync(out)&&!out.startsWith(root+p.sep)&&out!==root,'Choose a new, separate trial directory')
function checkTree(dir){
 for(const d of fs.readdirSync(dir,{withFileTypes:true})){
   if(d.name==='.git')continue
   if(d.isSymbolicLink())throw Error('Symlink not allowed in candidate tree: '+d.name)
   if(d.isDirectory())checkTree(p.join(dir,d.name))
 }
}
checkTree(root)
const read=f=>fs.readFileSync(p.join(root,f),'utf8')
const app=JSON.parse(read('app.json'))
const key=app.subpackages?'subpackages':'subPackages'
assert(!(app.subpackages&&app.subPackages),'Ambiguous package declaration')
assert(app.pages.includes('pages/home/home')&&app.pages.includes('pages/me/me'),'Directory route differs. Review current host manually.')
const subs=app[key]||(app[key]=[])
assert(!subs.some(s=>s.root.replace(/\/$/,'')==='bigbear')&&!fs.existsSync(p.join(root,'bigbear'))&&!fs.existsSync(p.join(root,'utils/bigbear-entry.js')),'Already installed or package name in use')
subs.push({root:'bigbear',pages:['index','place','web'],independent:true})
const edits={'app.json':JSON.stringify(app,null,2)+'\n'}
function once(src,regex,fn,reason){
 if((src.match(regex)||[]).length!==1)throw Error('Host changed, check '+reason+' manually. No files written.')
 return src.replace(regex,fn)
}
const home='pages/home/home.js',view='pages/home/home.wxml',me='pages/me/me.js'
let h=read(home)
if(!/\b_stayList\b/.test(h)||!/\.from\s*===?\s*['"]map['"]/.test(h)) throw Error('Review current manual-switch flow')
h=once(h,/function\s+searchSites\s*\(\s*(\w+)\s*,\s*\w+\s*\)\s*\{/g,(match,list)=>match+"\n  "+list+" = bbEntry.catalog("+list+");",'site search')
h=once(h,/\benter\s*:\s*function\s*\(\s*(\w+)\s*,\s*\w+\s*\)\s*\{/g,(match,id)=>match+"\n  if (bbEntry.go(this, "+id+", this.data.lang)) return;",'selection')
h=once(h,/\bPage\s*\(\s*\{/g,match=>"var bbEntry = require('../../utils/bigbear-entry.js');\n"+match,'entry registration')
edits[home]=h
let v=read(view)
edits[view]=once(v,/<view\b[^>]*\bclass="offline"[^>]*>/g,match=>match+'\n    <navigator class="siterow" url="/bigbear/index?src=directory&amp;lang={{lang}}"><view class="rowname">大熊湖 · Big Bear Lake</view><view class="rowgo">›</view></navigator>','offline fallback')
let m=read(me)
if(!m.includes('/pages/home/home?from=map'))m=once(m,/(\bopenSites\s*:\s*function\s*\([^)]*\)\s*\{[^}]*?)(['"])\/pages\/home\/home\2/g,(_,prefix,quote)=>prefix+quote+'/pages/home/home?from=map'+quote,'manual switch button')
if(m!==read(me))edits[me]=m
for(const [k,v] of Object.entries(edits))if(k.endsWith('.js'))new (require('node:vm').Script)(v,{filename:k})
const pkg=p.resolve(__dirname,'../bigbear')
checkTree(pkg)
fs.mkdirSync(out)
fs.cpSync(root,out,{recursive:true,filter:f=>p.basename(f)!=='.git'})
for(const [name,v] of Object.entries(edits))fs.writeFileSync(p.join(out,name),v)
fs.copyFileSync(p.join(__dirname,'entry.js'),p.join(out,'utils/bigbear-entry.js'))
fs.cpSync(pkg,p.join(out,'bigbear'),{recursive:true})
console.log('Isolated trial only. Review changes before WeChat build:',Object.keys(edits).join(', '),'+ utils/bigbear-entry.js + bigbear/')
