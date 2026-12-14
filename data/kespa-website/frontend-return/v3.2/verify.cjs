// Offline contract checks. No server, browser storage or network access.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const {test} = require('node:test');
const read = p => fs.readFileSync(path.join(__dirname,p),'utf8');
const source = JSON.parse(read('../../services-and-prices.json'));
const config = {
  business_name:source.business_name, services:source.services, hours:source.hours,
  enhancements:source.enhancements_display_only, payment_mode:'demo', hold_minutes:source.hold_minutes,
  site:{address1:'Street',city:'City',hours_display:'Hours',phone_tel:'+12025550100',phone_display:'Test',earliest_note:'Early'}
};
const inlineSource = read('site/app.js');
const exposure = `
  globalThis.app = {init,go,route,choose,loadSlots,reserve,actions,draw,checkStatus,paymentHref,shift,
    get state(){return {page,phase,day,minute,note,lang,record,slots};},
    enter(){contact={name:'Guest',phone:'202-555-0148'};},
    select(id){chosen=id;category=service().category;}, grouped,treatment};
})();`;
const flush = () => new Promise(resolve=>setImmediate(resolve));
async function setup(configData=config) {
  const root={innerHTML:'',addEventListener(){},setAttribute(){},focus(){},querySelectorAll(){return []}};
  const events={},calls=[];
  const document={documentElement:{dataset:{}},addEventListener(){},querySelector(){return root;}};
  const location={href:'https://example.invalid/show/ke-spa/',hash:'#home',replace(hash){this.hash=hash;}};
  const api={};
  const fetch=async (url,opt)=>{
    const [key,qs]=url.split('?');
    calls.push([url,opt]);
    const params=new URLSearchParams(qs);
    if(api[key]) return api[key](params,opt);
    if(key==='api/config') return reply(configData);
    if(key==='api/availability')return reply(times(params.get('date')));
    throw new Error('No mock');
  };
  const ctx={fetch,document,location,window:{addEventListener(k,fn){events[k]=fn},scrollTo(){}},
    setInterval(){},setTimeout,clearTimeout,AbortController,URL};
  vm.runInNewContext(read('site/i18n.js')+'\n'+inlineSource.replace(/  init\(\);\s*\}\)\(\);\s*$/,exposure),ctx);
  const app=ctx.app;
  await app.init();
  const sync=async()=>{events.hashchange();await flush();};
  async function details(){
    app.choose('swedish-90');await sync();
    app.actions.slot({dataset:{min:'570'}});app.actions.continue();await sync();
    app.enter();
  }
  return {app,calls,api,location,root,sync,details};
}
const times = (date,start=570)=>({ok:true,date,slots:[{start_min:start,time:'9:30 AM',available:true},{start_min:620,time:'10:20 AM',available:false}]});
const reply = (json,status=200)=>({ok:status<400,status,json:async()=>json});
const booking = (date,status='pending_deposit')=>({ok:true,code:'DEMO_7',date,service_id:'swedish-90',
  start_min:570,duration_min:90,time_label:'9:30 AM',price_cents:12000,deposit_cents:2000,
  expires_at:Math.floor(Date.now()/1000)+1800,status,pay_path:'/pay/DEMO_7',customer_phone:'private'});
test('All six routes render in both languages and use the injected business data',async()=>{
  const {app,location,sync,root} = await setup();
  for(const lang of ['en','zh']){
    for(const page of ['home','services','about','faq','contact','book']){
      location.hash='#'+page; await sync();
      assert.equal(app.state.lang,lang);
      assert.match(root.innerHTML,/<h1(?: |>)/);
      assert.match(root.innerHTML,/tel:\+12025550100/);
      assert.doesNotMatch(root.innerHTML,/undefined|NaN|XX years|Riverside/);
      if(page==='faq')assert.equal(root.innerHTML.split('<details>').length-1,6);
    }
    app.actions.lang();
  }
});
test('Exactly 19 unchanged IDs, 2 unknown prices, 4 read-only add-ons',async()=>{
  const {app,location,root,sync}=await setup();
  location.hash='#services';await sync();
  assert.equal(source.services.length,19);assert.equal(config.enhancements.length,4);
  assert.equal(source.services.filter(s=>s.price_cents===null).length,2);
  for(const item of config.services) {
    app.select(item.id);
    const group = app.grouped().find(g=>g.some(s=>s.id===item.id));
    app.actions.duration({dataset:{key:group[0].id,id:item.id}});
    const html = app.treatment(group,false);
    assert.ok(html.includes('data-act="choose" data-id="'+item.id+'"'));
    assert.ok(html.includes(item.price_cents===null?'Price to be confirmed':'$'+item.price_cents/100));
    assert.ok(html.includes(item.duration_min+' min'));
  }
  const extras=root.innerHTML.split('class="extras"')[1].split('<section')[0];
  for(const e of config.enhancements)assert.ok(extras.includes(e.name));
  assert.doesNotMatch(extras,/data-act="choose"/);
});
test('Older availability responses cannot overwrite a new date, blocked slots cannot continue',async()=>{
  const {app,api,sync}=await setup();
  app.choose('swedish-60');await sync();
  let finish;
  const d=app.state.day, next=app.shift(d,1);
  api['api/availability']=params=>params.get('date')===d?new Promise(r=>finish=r):reply(times(next,650));
  const pending=app.loadSlots(d);
  await app.loadSlots(next);finish(reply(times(d)));await pending;
  assert.equal(app.state.slots[0].start_min,650);
  app.actions.slot({dataset:{min:'620'}});app.actions.continue();
  await sync();assert.equal(app.state.phase,2);
  assert.equal(app.shift('2027-03-14',1),'2027-03-15');
  assert.equal(app.shift('2027-11-07',1),'2027-11-08');
});
test('One POST only, exact web payload, code lookup and isolated deposit handoff',async()=>{
  const {app,api,details,root,sync,calls}=await setup();
  await details();
  const date=app.state.day;
  api['api/bookings']=()=>reply(booking(date));
  api['api/bookings/DEMO_7']=()=>reply(booking(date));
  await Promise.all([app.reserve(),app.reserve()]);await sync();
  const posts=calls.filter(([,o])=>o.method==='POST');
  assert.equal(posts.length,1);
  assert.deepEqual(JSON.parse(posts[0][1].body),{service_id:'swedish-90',date,start_min:570,source:'web',name:'Guest',phone:'202-555-0148'});
  assert.ok(!('customer_phone' in app.state.record));
  assert.ok(root.innerHTML.includes('href="/show/ke-spa/pay/DEMO_7"'));
  assert.ok(root.innerHTML.includes('id="count"'));
  for (const status of ['confirmed','cancelled','expired']) {
    api['api/bookings/DEMO_7']=()=>reply(booking(date,status));await app.checkStatus();
    assert.equal(app.state.record.status,status);assert.doesNotMatch(root.innerHTML,/href="[^"]*\/pay\//);
  }
  assert.ok(calls.every(([p])=>/^api\/(config|availability\?|bookings)/.test(p)&&!p.includes('pay-demo')));
});
test('Payment destinations must match the current order and path',async()=>{
  const {app}=await setup();
  const link=pay_path=>app.paymentHref({code:'TEST-7',pay_path});
  for(const p of ['/pay/TEST-7','pay/TEST-7','./pay/TEST-7','/show/ke-spa/pay/TEST-7'])
    assert.equal(link(p),'/show/ke-spa/pay/TEST-7');
  for(const p of ['//example.invalid/pay/TEST-7','https://example.invalid/pay/TEST-7','/pay/OTHER','/pay/TEST-7?next=elsewhere',''])
    assert.equal(link(p),'');
});
test('Conflict refreshes times, keeps duration and clears previous choice',async()=>{
  const {app,api,details,sync,root,calls}=await setup();
  await details();api['api/bookings']=()=>reply({ok:false},409);
  await app.reserve();await sync();
  assert.equal(app.state.phase,2);assert.equal(app.state.minute,null);
  assert.match(root.innerHTML,/just taken/);assert.match(root.innerHTML,/90 min/);
  assert.equal(calls.filter(([url])=>url.startsWith('api/availability?service=swedish-90')).length,2);
});
test('No time, network failure, bad service, bad date, contact error and unknown POST result',async()=>{
  const e=await setup();
  e.app.choose('swedish-60');await e.sync();
  e.api['api/availability']=p=>reply({date:p.get('date'),slots:[]});
  await e.app.loadSlots(e.app.state.day);assert.match(e.root.innerHTML,/No openings/);
  e.api['api/availability']=()=>{throw Error()};await e.app.loadSlots(e.app.state.day);
  assert.match(e.root.innerHTML,/Times could not be loaded/);
  for(const [key,phase] of [['bad_service',1],['bad_date',2],['missing_contact',3],['uncertain',3]]) {
    const {app,api,details,sync}=await setup();await details();
    api['api/bookings']=()=>reply({error:key},400);await app.reserve();
    if(phase!==3)await sync();
    assert.equal(app.state.note,key);assert.equal(app.state.phase,phase);
  }
});
test('Original KE artwork bytes and website colors stay intact',async()=>{
  const crypto=require('node:crypto');
  const logo=fs.readFileSync(path.join(__dirname,'site/assets/ke-logo.png'));
  assert.equal(crypto.createHash('sha256').update(logo).digest('hex'),'63359390a3d9d3c1f5597570654fd7cd13328dd022b30fded9f280d6b094db4a');
  const css=read('site/site.css').toLowerCase();
  for(const color of ['#fedea9','#ffebcd','#1b1b1b'])assert.ok(css.includes(color));
  for(const name of ['ke-banner.jpg','ke-artwork.webp','cabin.woff','poppins.woff'])assert.ok(fs.existsSync(path.join(__dirname,'site/assets',name)));
  const {app,root,location,sync}=await setup();
  for(const view of ['home','services','book','about','faq','contact']){
    location.hash='#'+view;await sync();
    assert.ok(root.innerHTML.includes('assets/ke-logo.png'));
    assert.doesNotMatch(root.innerHTML,/class="flower"|mark\.svg/);
  }
});

test('Hero keeps the original background, two direct actions and the configured phone',async()=>{
  const {root,app,calls}=await setup();
  const wide=fs.readFileSync(path.join(__dirname,'site/assets/ke-banner.jpg'));
  assert.equal(require('node:crypto').createHash('sha256').update(wide).digest('hex'),'c2649f47f584b0ef5ce151119d2d7c9435d1de8f6082d9404a4ad9eefa2e324d');
  const hero=()=>root.innerHTML.match(/<section class="sunrise"[^]*?<\/section>/)[0];
  const css=read('site/site.css');
  assert.match(css,/\.daylight\{[^}]+ke-banner\.jpg[^}]+filter:blur\(/);
  assert.doesNotMatch(css,/\.welcome[^{]*\{[^}]*filter:/);
  assert.match(hero(),/class="hero-number" href="tel:\+12025550100">Test<\/a>/);
  assert.match(hero(),/class="main-action" href="#book">Book Your Session Now<\/a>/);
  assert.match(hero(),/class="call-action" href="tel:\+12025550100">Call Us<\/a>/);
  assert.equal((hero().match(/class="(?:main|call)-action"/g)||[]).length,2);
  app.actions.lang();
  assert.match(hero(),/立即预约护理/);
  assert.match(hero(),/href="tel:\+12025550100">致电门店/);
  assert.equal(calls.filter(([,opt])=>opt?.method==='POST').length,0);
});

test('A server ahead of the browser cannot show 30:01 or exceed a custom hold', async()=>{
  for (const minutes of [30,8]) {
    const {app,api,details,root,sync}=await setup({...config,hold_minutes:minutes});
    await details();
    const b=booking(app.state.day);
    b.expires_at=Math.ceil(Date.now()/1000)+60*minutes+1;
    api['api/bookings']=api['api/bookings/DEMO_7']=()=>reply({...b});
    await app.reserve(); await sync();
    assert.ok(root.innerHTML.includes('id="count">'+String(minutes).padStart(2,'0')+':00<'));
    b.expires_at=Math.floor(Date.now()/1000)-2;
    await app.checkStatus();
    assert.match(root.innerHTML,/id="count">00:00</);
    assert.doesNotMatch(root.innerHTML,/href="[^"]*\/pay\//);
  }
});

test('Hiring notice is on Home only, bilingual and linked to the configured phone', async()=>{
  const {app,root,location,sync,calls}=await setup();
  assert.match(root.innerHTML,/<dialog id="hiring"[^>]*aria-labelledby="hiring-title"/);
  assert.match(root.innerHTML,/WE’RE HIRING!/);
  assert.match(root.innerHTML,/class="jobs-contact" href="tel:\+12025550100">Contact Us<\/a>/);
  assert.ok(fs.existsSync(path.join(__dirname,'site/assets/ke-hiring.jpg')));
  app.actions.lang();
  assert.match(root.innerHTML,/我们正在招聘！/);
  assert.match(root.innerHTML,/class="jobs-contact" href="tel:\+12025550100">联系我们<\/a>/);
  for (const dest of ['services','book','about','faq','contact','status/DEMO_7']){
    location.hash='#'+dest; await sync();
    assert.doesNotMatch(root.innerHTML,/id="hiring"|class="jobs-link"/);
  }
  assert.equal(calls.filter(([,o])=>o?.method==='POST').length,0);
});
