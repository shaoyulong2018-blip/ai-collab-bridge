// Optional live diagnostic only; keep the original 118 audit window and byte metric for acceptance.
// Run only against staged pages, one named step per cold browser.
const {chromium}=require('playwright');
const name=process.argv[2];
if(!['sl-slim2','s1','s2','s3','s4','sl-slim3'].includes(name))throw Error('invalid stage');
(async()=>{
 const b=await chromium.launch(process.env.CHROME?{executablePath:process.env.CHROME}:{});
 try{
 const page=await b.newPage({viewport:{width:390,height:820}});
 const c=await page.context().newCDPSession(page), rows=new Map(),counts={page:0,console:0};
 page.on('pageerror',()=>counts.page++);page.on('console',m=>{if(m.type()==='error')counts.console++});
 await c.send('Network.enable');await c.send('Network.setCacheDisabled',{cacheDisabled:true});
 c.on('Network.requestWillBeSent',e=>{
  const u=new URL(e.request.url);
  if(!/^https?:$/.test(u.protocol))return;
  const group=u.hostname==='shengli.timedoor.cn'?'origin':u.hostname==='static.timedoor.cn'?'oss':'other';
  rows.set(e.requestId,{group,file:group==='other'?'external':u.pathname.split('/').pop(),status:null,encoded:null,partial:0});
 });
 for(const [event,update] of Object.entries({
  responseReceived:(r,e)=>r.status=e.response.status,
  dataReceived:(r,e)=>r.partial+=e.encodedDataLength,
  loadingFinished:(r,e)=>r.encoded=e.encodedDataLength,
  loadingFailed:(r,e)=>r.failure=e.errorText
 }))c.on('Network.'+event,e=>{const r=rows.get(e.requestId);if(r)update(r,e)});
 await page.goto('https://shengli.timedoor.cn/debug2/'+name+'.html',{waitUntil:'load',timeout:90000});
 await page.waitForTimeout(Number(process.env.SETTLE_MS||5000));
 const ui=await page.evaluate(()=>({markers:document.querySelectorAll('.leaflet-marker-icon').length,
 map:!!window.map,baseLoaded:!!window.baseOverlay?.getElement()?.naturalWidth,
 modules:!!window.SLModules,employee:!!window.ShengliEmployee}));
 const logs=Array.from(rows.values()),completed={origin:0,oss:0,other:0};
 for(const r of logs)if(r.encoded!==null)completed[r.group]+=r.encoded;
 console.log(JSON.stringify({name,counts,ui,completed,logs},null,2));
 if(counts.page||counts.console||!ui.baseLoaded||logs.some(r=>r.status>=400||r.encoded===null))process.exitCode=2;
 }finally{await b.close()}
})().catch(e=>{console.error(e.name);process.exitCode=1});
