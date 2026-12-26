'use strict'
// Run on the owner-controlled server AFTER the intended WeChat trial build is active.
// The default is a dry run. This helper has no release mode and never prints credentials.
const fs = require('node:fs')
function params(source){
 if(!/^[a-z0-9_-]{1,20}$/.test(source))throw Error('Use a short campaign identifier without personal data')
 return {page:'bigbear/index',scene:'bb='+source,check_path:false,env_version:'trial',width:860,auto_color:false,line_color:{r:14,g:67,b:67},is_hyaline:false}
}
async function run(source,opts={}){
 const data=params(source)
 if(!opts.issue)return data
 if(!opts.token||!opts.verified)throw Error('Verify the active trial and use the server token manager.')
 const res=await (opts.send||fetch)('https://api.weixin.qq.com/wxa/getwxacodeunlimit?access_token='+encodeURIComponent(opts.token),{
    method:'POST',body:JSON.stringify(data),headers:{'Content-Type':'application/json'},redirect:'error',signal:AbortSignal.timeout(15000)
 })
 const bytes=Buffer.from(await res.arrayBuffer())
 const isPNG=bytes.subarray(0,8).equals(Buffer.from('89504e470d0a1a0a','hex'))
 const isJpeg=bytes[0]===255&&bytes[1]===216&&bytes[2]===255
 if(!res.ok||(!isPNG&&!isJpeg)||bytes.length<500){
   let n='unexpected response'
   try{const obj=JSON.parse(bytes.toString('utf8'));if(Number.isInteger(obj.errcode))n=String(obj.errcode)}catch(_){}
   const e=Error('WeChat response '+n);e.safeCode=n;throw e
 }
 const file='trial-bb-'+source+(isPNG?'.png':'.jpg')
 fs.writeFileSync(file,bytes,{flag:'wx',mode:0o600})
 return {file,scene:data.scene,env:data.env_version}
}
module.exports={params,run}
if(require.main===module){
 run(process.argv[2]||'main',{issue:process.argv[3]==='--issue-trial',verified:process.env.BB_TRIAL_VERIFIED==='yes',token:process.env.WX_ACCESS_TOKEN})
 .then(r=>console.log(JSON.stringify(r))).catch(e=>{console.error('No trial code created. Check parameters, token, trial version and output path.',e.safeCode||'');process.exitCode=1})
}
