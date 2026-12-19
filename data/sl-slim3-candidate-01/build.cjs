/* Node 18+, offline. Run from a scratch copy containing the exact debug inputs. */
const fs=require('node:fs'),crypto=require('node:crypto'),vm=require('node:vm'),z=require('node:zlib');
const hash=(s,a='sha256',fmt='hex')=>crypto.createHash(a).update(s).digest(fmt);
function read(f,h){const s=fs.readFileSync(f,'utf8');if(hash(s)!==h)throw Error('input changed: '+f);return s}
read('index.html','7cdcbba121d08a4d018a919e715466e68a6daa271f4158a33b0444e1c1f1fd59');
const base=read('sl-slim2.html','2d938c947f7b331f151a336fa9997e1ed0c68d36c4a69f2e25753124a3b95436');
const main='guide-f54d3d424a2e191264b51871.js';
let src=read(main,'f54d3d424a2e191264b51871b398abc3f1032ee89fa6deadc66c1fbe3358bbb7');
const mods={'module-core.js':'52a5528fcec808d0173c78c4075e44c1cf29374205721eb197328cf85b4205ab','scene-audio-director.js':'f688e3ba7ce5ee4d2d3fd03d43d6ea0d65f3797e796fe59ae8b542db85f55d64'};
read('employee.js','e1c025557defa22c27d0f5075d1c3c893f6691957052443c082088adf5e26114');
const out='candidate',oss='https://static.timedoor.cn/sl-slim3/';
fs.mkdirSync(out);fs.mkdirSync(out+'/sl-slim3');
function tag(s,ext='js'){
 if(ext==='js')new vm.Script(s);else if(/url\(|@import/i.test(s))throw Error('relative CSS');
 const name=hash(s).slice(0,24)+'.'+ext;
 fs.writeFileSync(out+'/sl-slim3/'+name,s);
 const attr='"'+oss+name+'" crossorigin="anonymous" integrity="sha384-'+hash(s,'sha384','base64')+'"';
 return ext==='js'?'<script src='+attr+'></script>':'<link rel="stylesheet" href='+attr+'>';
}
function one(s,a,b){if(s.split(a).length!==2)throw Error('anchor: '+a);return s.replace(a,()=>b)}
function save(n,s){fs.writeFileSync(out+'/'+n+'.html',s);console.log(n,Buffer.byteLength(s),z.gzipSync(s).length)}
let h=one(base,'<script src="employee/employee.js" defer></script>',tag(fs.readFileSync(__dirname+'/intent.js','utf8')));
save('s1',h);
for(const [f,d] of Object.entries(mods))h=one(h,'<script src="/debug2/'+f+'"></script>',tag(read(f,d)));
save('s2',h);
h=h.replace(/<(style|script)>([\s\S]*?)<\/\1>/gi,(all,t,s,i)=>{
 if(Buffer.byteLength(s)<760||i<base.indexOf('</head>')&&t==='script')return all;
 return tag(s,t==='style'?'css':'js');
});
save('s3',h);
const orig=h.match(/<script src="https:\/\/static\.timedoor\.cn\/sl-100r\/guide-f54d[^>]+><\/script>/g);
if(orig?.length!==1)throw Error('main tag');
// Keep the existing overlay and bounds. Add only after the first config URL
// or after a short timeout. Failure and late server updates retain setUrl.
src=one(src,'if(!window.__slDetailId)baseOverlay.addTo(map);',`
if(!window.__slDetailId)(function(layer){
 var set=layer.setUrl, timer=setTimeout(show,1400), shown=false;
 function show(){
  if(shown)return;
  shown=true;clearTimeout(timer);delete layer.setUrl;layer.addTo(map);
 }
 layer.setUrl=function(url){set.call(layer,url);show();return layer;};
 slDetailConfig.then(function(s){if(!s||(!s.baseMap&&!s.baseMaps))show();},show);
})(baseOverlay);`);
save('s4',one(h,orig[0],tag(src)));
const start=src.indexOf('var simg=new Image();'),end=src.indexOf('refreshLocIcon();',start);
if(start<0||end<start||end-start>240)throw Error('stride');
src=src.slice(0,start)+'slStridePending=null;\n'+src.slice(end);
src=one(src,'function setLocChar(key){',`
var slStridePending=null;
function slLoadStride(key){
 if(!key||locStrideUrl||slStridePending===key)return;
 slStridePending=key;
 var im=new Image();
 im.onload=function(){if(key===locCharKey&&locCharUrl)locStrideUrl=im.src;};
 im.src=CHAR_BASE+key+'-stride.png';
}
function setLocChar(key){`);
src=one(src,'if(moving){WALK.stillSince=ts;}','if(moving){slLoadStride(locCharKey);WALK.stillSince=ts;}');
save('sl-slim3',one(h,orig[0],tag(src)));
