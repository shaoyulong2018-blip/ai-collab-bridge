// Internal design preview only. No installation. Reads local reference files.
// Inputs: R3.2 public folder, directory containing visit.html and winter.jpg,
// verified trial base URL, new output path outside the project.
'use strict'
const fs=require('node:fs'),path=require('node:path'),crypto=require('node:crypto')
const [source,media,root,dest]=process.argv.slice(2)
const digest=b=>crypto.createHash('sha256').update(b).digest('hex')
function check(value,expected,label){
 if(digest(value)!==expected)throw Error('Source changed. Stop and compare '+label+' ('+digest(value)+')')
 return value
}
function file(dir,f){return fs.readFileSync(path.join(dir,f))}
async function review(){
 if(!source||!media||!root||!dest)throw Error('Usage: node review.cjs PUBLIC MEDIA HTTPS_BASE NEW_OUTPUT.html')
 if(!/^https:\/\/[a-z0-9.-]+\/(?:[a-zA-Z0-9_-]+\/)*$/.test(root))throw Error('Use the verified HTTPS trial origin with a trailing slash, no query or credentials')
 if(fs.existsSync(dest)||!dest.endsWith('.html')||path.resolve(dest).startsWith(path.resolve(source)+path.sep))throw Error('Choose a new local .html file outside the site')
 const src=file(media,'visit.html').toString('utf8')
 const icon=src.indexOf('class="logo logo--header')
 const p=src.indexOf('<svg',icon),q=src.indexOf('</svg>',p)
 if(icon<0||p<0||q<0)throw Error('Check current brand source')
 const b={
  CREST:check(Buffer.from(src.slice(p,q+6)),'fbc9685d3cf706f4b8f131d639a5378ac3c7fa4fdb66acd75746eb2e38177e84','logo'),
  HERO:check(file(media,'winter.jpg'),'18ebb671af51376e3ea5165f1d8bc277ae5fc25db7ecb646e838b920627941e6','winter image')
 }
 const photos=[
  ['CAMP',22,'1fa2a109e57ad712fbd86cce3b982c3802b0b73283ebc485e42a97fb046d9c41'],
  ['SKI',11,'df8958562fa7806df4834372098fda212dfc268ec77e445fa6f05397e2067033'],
  ['TRIP',3,'4b7b9a219c9c0dfaedc7db791030f6cf366bf68af0669fab57c1276b449ade4f']
 ]
 for(const [slot,i,sha] of photos){
  const image=check(file(source,'img/'+i+'.webp'),sha,slot)
  b[slot]=image
  try{
   const sharp=require('sharp')
   b[slot]=await sharp(image).resize(324,228,{fit:'cover'}).webp({quality:86}).toBuffer()
  }catch(err){if(err.code!=='MODULE_NOT_FOUND')throw err}
 }
 let html=file(__dirname,'BigBear-Blue-Home.html.in').toString('utf8')
 for(const [name,buf] of Object.entries(b))html=html.replace('@@'+name+'@@',buf.toString('base64'))
 html=html.replaceAll('@@ORIGIN@@',root)
 if(/@@[A-Z]+@@/.test(html))throw Error('Missing preview resource')
 fs.writeFileSync(dest,html,{flag:'wx',mode:0o600})
 console.log('Local preview SHA-256',digest(html))
}
review().catch(e=>{console.error(e.message);process.exitCode=1})
