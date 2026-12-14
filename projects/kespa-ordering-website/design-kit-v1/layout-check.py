"""Build a local-only layout test. Use the trusted v3.2 sources in the bridge checkout.
Example: python3 -B layout-check.py ./local-review
The output directory must be new. Never deploy the output or confuse it with production.
"""
from pathlib import Path
import argparse
import shutil
import sys

root=Path(__file__).resolve().parent
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument("output",type=Path)
parser.add_argument("--source",type=Path,default=root.parents[2]/"data/kespa-website/frontend-return/v3.2")
args=parser.parse_args()
if not (args.source/"preview.py").is_file():
    parser.error("Run in the bridge repository or pass --source /path/to/v3.2")
sys.path.insert(0,str(args.source.resolve()))
import preview
out=args.output.resolve()
out.mkdir(parents=True,exist_ok=False)
for f in ["specimen.html","components.css","theme.css"]:
    shutil.copyfile(root/f, out/f)
shutil.copytree(root/"assets",out/"assets")
html=preview.offline()
for mode,lang,code in [('pending_deposit','en','HOLD'),('confirmed','en','DONE'),('expired','zh','PAST'),('cancelled','zh','STOP')]:
    data="""const item=config.services.find(s=>s.price_cents===null);
    let draft={ok:true,code:'CODE',date:'2027-01-18',start_min:600,service_id:item.id,service_name:item.name,time_label:'10:00 AM',
      duration_min:item.duration_min,price_cents:item.price_cents,deposit_cents:item.deposit_cents,
      status:'MODE',expires_at:Math.floor(Date.now()/1000)+config.hold_minutes*60};""".replace('MODE',mode).replace('CODE',code)
    (out/(code+'.html')).write_text(html.replace('let draft;',data).replace("path==='api/bookings/DEMO'","path==='api/bookings/"+code+"'").replace("let cfg, lang = 'en'","let cfg, lang = '"+lang+"'"))
(out/'states.html').write_text("""<!doctype html><html lang="en"><meta charset=utf-8><title>Ke Spa · v3.2 status references</title>
<style>body{margin:0;background:#f1e8d9;color:#5a4227;padding:20px 0 0;font:14px Arial;display:flex;justify-content:center;align-items:start;gap:25px}div{width:390px}p{text-transform:uppercase;letter-spacing:.14em;color:#816434;margin:0 0 12px;font:600 12px/1.5 Arial}iframe{width:390px;height:835px;border:0;border-radius:12px;box-shadow:0 8px 20px #6339140c}</style>""" + ''.join(f'<div><p>{i} &nbsp; / &nbsp; {name} &nbsp; · &nbsp; v3.2 &nbsp; / &nbsp; sample</p><iframe title="{name}" src="{code}.html#status/{code}"></iframe></div>' for i,code,name in [('01','HOLD','On hold'),('02','DONE','Confirmed'),('03','PAST','Expired')]))
(out/'qa.html').write_text("""<!doctype html><html lang=en><meta charset=utf-8><title>QA matrix</title>
<style>body{font:18px sans-serif;}iframe{position:absolute;left:0;top:260px;opacity:0;pointer-events:none;border:none}</style>
<h1>Ke · design checks</h1><div id="results">Running</div><script>
let faults=[],count=0,tests=[];
async function check(url,w) {
 const frame=document.createElement('iframe');frame.width=w;frame.height=860;frame.src=url;
 let ready=new Promise(r=>frame.onload=r);document.body.append(frame);await ready;
 const doc=frame.contentDocument, win=frame.contentWindow;
 const sample=url.startsWith('specimen');
 if(sample){
   const card=doc.querySelector('.bf-card');
   let row=doc.querySelector('.bf-row').cloneNode(true);
   row.querySelector('span').textContent='加长型预约信息和多语言时长占位'.repeat(3);
   row.querySelector('.bf-value').textContent='Price to be confirmed · pending';card.append(row);
   const other=doc.createElement('div');other.className='bf-action';other.textContent='Unbranded';
   doc.body.append(other);
   if(win.getComputedStyle(other).backgroundColor!=='rgba(0, 0, 0, 0)'||win.getComputedStyle(other).getPropertyValue('--bf-page'))faults.push([url,w,'scope']);
 }
 await doc.fonts.ready;
 function expect(value,description){count++;if(!value)faults.push([url,w,description]);}
 const image=doc.querySelector(sample?'.bf-logo':'.inside .logo');
 const dims=image.getBoundingClientRect();
 expect(image.naturalWidth===900 && image.naturalHeight===600, 'logo original');
 expect(dims.width===(w>965?148:w>740?134:w>380?113:102)&&Math.abs(dims.width/dims.height-1.5)<.01,'logo sizing');
 expect(dims.left>=0 && dims.right<=w,'logo bounds');
 expect(doc.documentElement.scrollWidth<=w, 'overflow '+doc.documentElement.scrollWidth);
 if(sample) {
   const button=doc.querySelector('.bf-action'), css=win.getComputedStyle(button);
   expect(css.backgroundColor==='rgb(254, 222, 169)'&&css.borderRadius==='7px','action');
   expect(button.offsetHeight>=(w>740?54:50), 'button height');
   expect(win.getComputedStyle(doc.querySelector('.bf-card')).borderRadius===(w>740?'22px':'16px'),'radius');
   expect([...doc.fonts].filter(f=>f.status==='loaded').length===4,'fonts');
   expect([...doc.querySelectorAll('.bf-row,.bf-card,.bf-value,.bf-action')].every(el=>el.scrollWidth<=el.clientWidth+1),'wrap');
   const sampleTitle=doc.querySelector('.bf-subtitle');
   sampleTitle.setAttribute('lang','zh-Hans');sampleTitle.textContent='您的预约明细';
   const size=parseFloat(win.getComputedStyle(sampleTitle).fontSize);
   expect(Math.abs(size-16*(w<=740?1.18:w<=965?1.74:1.45))<.02,'zh type');
   const lang=doc.createElement('div');lang.setAttribute('lang','zh-Hans');
   lang.className='bf-title';lang.textContent='正在核实您的预约信息';doc.querySelector('.bf-card').append(lang);
   expect(lang.scrollWidth<=lang.clientWidth+1 && ['normal','0px'].includes(win.getComputedStyle(lang).letterSpacing),'zh status');
 } else {
   expect(!!doc.querySelector('.receipt h1'), 'state');
   expect(!doc.querySelector('form, .receipt a[href*="pay/"]'), 'no pay');
   expect(doc.querySelector('.receipt .cost b').textContent=== (['STOP','PAST'].includes(url.split('.')[0])?'价格待确认':'Price to be confirmed'),'null');
   expect(!!doc.querySelector('.receipt .timer')===url.startsWith('HOLD'),'timer');
 }
 frame.remove();
}
(async()=>{for(let url of ['specimen.html','HOLD.html#status/HOLD','DONE.html#status/DONE','PAST.html#status/PAST','STOP.html#status/STOP']){
for(let w of [320,380,390,430,740,741,965,966,1280]){await check(url,w);tests.push([w,url]);results.textContent=tests.length+' / 45';}}
results.textContent=tests.length+' cases · '+count+' assertions · '+faults.length+' errors · '+JSON.stringify(faults.slice(0,10));})().catch(err=>results.textContent=String(err)+' '+String(err.stack));
</script>""")

print("Ready in",out,"— serve this output on loopback and open qa.html or states.html")
