'use strict'
const assert = require('node:assert/strict')
const fs = require('node:fs')
const path = require('node:path')
const pkg = process.env.BIGBEAR_PACKAGE || path.resolve(__dirname, '../bigbear')
const root = process.env.BIGBEAR_FIXTURES || path.resolve(__dirname, '../..')
const { query, todayLA, addDays } = require(path.join(pkg, 'services/inventory.js'))
const { places } = require(path.join(pkg, 'data/places.js'))
const config = {campEnabled:true, zooApi:'https://example.org/api/availability'}
const realNow = Date.now
let now = Date.parse('2026-12-26T05:25:00Z')
Date.now = () => now
const day = '2027-06-01'
const ok = data => ({data, statusCode:200})
const camp = id => ({i:22,facility:String(id)})
const zoo = {i:12}
const calls = []
let respond
global.wx = {
  request(req) {
    assert.equal(req.method, 'GET')
    assert.equal(req.timeout,14000)
    calls.push(req.url)
    try {
      const value = respond(req.url)
      if (value) req.success(value)
      else req.fail({errMsg:'request:fail url not in domain list'})
    } catch (e) {req.fail(e)}
  }
}
function rawSite(id, states) {
  const availabilities = {}, quantities = {}
  for(const [d,state] of Object.entries(states)) {
    availabilities[d+'T00:00:00Z'] = state
    quantities[d+'T00:00:00Z'] = (state === 'Available' ? 1 : 0)
  }
  return {site:String(id),campsite_id:String(id),campsite_type:'RV ELECTRIC',type_of_use:'Overnight',availabilities,quantities}
}
async function tests() {
  assert.equal(todayLA(), '2026-12-25')
  for (const intl of [global.Intl, undefined]) {
    const before = global.Intl
    global.Intl = intl
    try {
      for (const [stamp,expected] of [['2027-03-14T07:59Z','2027-03-13'],['2027-03-14T08:00Z','2027-03-14'],['2027-03-15T07:00Z','2027-03-15'],['2027-11-07T07:00Z','2027-11-07'],['2027-11-08T07:59Z','2027-11-07']]) {
        assert.equal(todayLA(Date.parse(stamp)), expected)
      }
    } finally {global.Intl = before}
  }
  assert.equal(addDays('2028-02-28',1), '2028-02-29')
  assert.equal(addDays('2027-11-07',1), '2027-11-08')
  for (const d of ['2027-02-29','2027-06-50','2026-12-24','2027-12-26','foo',null]) {
    assert.equal((await query(camp(1),d,1,config)).status,'unknown')
  }
  for (const n of [-1,0,2.4,15,'twelve',true,null]) assert.equal((await query(camp(1),day,n,config)).status,'unknown')
  for (const p of [camp(1), zoo, {i:9},{i:11},{i:4}]) assert.equal((await query(p,day)).status,'official')
  assert.equal((await query(camp('../?'),day,1,config)).status,'official')
  assert.equal((await query(zoo,day,1,{zooApi:'http://example.org/test'})).status,'official')
  assert.equal(calls.length,0)

  const d1='2027-06-30',d2='2027-07-01'
  const start={campsites:{1:rawSite(1,{[d1]:'Available'}),2:rawSite(2,{[d1]:'Available'}),3:rawSite(3,{[d1]:'Reserved'})}}
  const next={campsites:{3:rawSite(3,{[d2]:'Available'}),2:rawSite(2,{[d2]:'Reserved'}),1:rawSite(1,{[d2]:'Available'})}}
  respond = url => ok(url.includes('2027-06-01')?start:next)
  const [a,b] = await Promise.all([query(camp(1),d1,2,config),query(camp(1),d1,2,config)])
  assert.deepEqual(a,b)
  assert.equal(a.status,'ok')
  assert.equal(a.sites.length,1)
  assert.equal(a.sites[0].url,'https://www.recreation.gov/camping/campsites/1?arrivalDate=2027-06-30&departureDate=2027-07-02')
  assert.equal(calls.length,2)
  await query(camp(1),d1,1,config)
  assert.equal(calls.length,2)
  now += 45001
  respond = () => null
  assert.equal((await query(camp(1),d1,1,config)).status,'unknown')
  assert.equal(calls.length,3)
  respond = url => url.includes('2027-06-01') ? ok(start) : null
  assert.equal((await query(camp(1),d1,2,config)).status,'unknown')
  for (const payload of [ok({}),ok({campsites:{}}),{statusCode:503,data:start},ok('<html/>')]) {
    respond=()=>payload
    const r=await query(camp(78),d1,1,config)
    assert.equal(r.status,'unknown')
    assert.equal(r.sites.length,0)
  }
  let id=100
  for(const [state,expect] of [['Closed','关闭'],['NYR','开放'],['Open','开放'],['Reserved','未找到'],['TBA','暂无']]) {
    respond=()=>ok({campsites:{1:rawSite(1,{[d1]:state})}})
    const r=await query(camp(id++),d1,1,config)
    assert.ok(r.message.includes(expect),state)
    assert.equal(r.sites.length,0)
  }
  for (const amend of [{quantities:{}},{quantities:{[d1+'T00:00:00Z']:0}},{hide_external:true},{type_of_use:'Day'},{campsite_id:'x'}]) {
    respond=()=>ok({campsites:{1:Object.assign(rawSite(1,{[d1]:'Available'}),amend)}})
    assert.equal((await query(camp(id++),d1,1,config)).status,'unknown')
  }
  const data={spot:'12',start:day,stamp:now,rows:[{date:day,state:'freesale',prices:[12,17],capacity:99}]}
  respond=()=>ok(data)
  const z=await query(zoo,day,1,config)
  assert.equal(z.status,'ok')
  assert.ok(z.message.includes('未公布')&&!/99|17/.test(z.message))
  for (const amend of [{spot:4},{historical:true},{start:d1},{stamp:now-125000},{rows:[]},{rows:[{date:d1,state:'available'}]}]) {
    respond=()=>ok(Object.assign({},data,amend))
    assert.equal((await query(zoo,day,1,config)).status,'unknown')
  }
  respond=()=>ok({mode:'official'})
  assert.equal((await query({i:4},day,1,config)).status,'official')
  respond=()=>ok({spot:'4',start:day,stamp:now,rows:[{date:day,state:'available',slots:[{time:'11:30',left:6,state:'available'},{time:'15:00',left:99,state:'freesale'}]}]})
  const pirate=await query({i:4},day,1,config)
  assert.ok(pirate.message.includes('余 6 张')&&!pirate.message.includes('99'))
  console.log('PASS date (LA & DST), disabled/invalid, same-site multi-month, expiry, concurrent reads, fallback, Peek status and exact numbers')
  const all = places.filter(p => p.facility)
  assert.equal(all.length,28)
  if (!fs.existsSync(path.join(root,'2027-06.json'))) {
    if (process.env.BIGBEAR_FIXTURES) throw Error('Missing fixture directory')
    console.log('SKIP recorded fixtures, set BIGBEAR_FIXTURES to the local snapshot directory.')
    return
  }
  let cases=0, available=0, withSlots=0
  for (const p of all) {
    const snapshot = JSON.parse(fs.readFileSync(path.join(root,p.i===22?'2027-06.json':'inv/'+p.facility+'.json'),'utf8'))
    const c0=calls.length
    respond=url=>{
      assert.equal(url,'https://www.recreation.gov/api/camps/availability/campground/'+p.facility+'/month?start_date=2027-06-01T00%3A00%3A00.000Z')
      return ok(snapshot)
    }
    let hasAny=false
    for(let k=0;k<28;k++) for(let n=1;n<=3;n++) {
      const date=addDays(day,k)
      const actual = await query(p,date,n,config)
      const range=Array.from({length:n},(_,j)=>addDays(day,k+j)+'T00:00:00Z')
      const expected=Object.values(snapshot.campsites).filter(row=>range.every(t=>row.availabilities[t]==='Available'&&row.quantities[t]>0)).map(row=>String(row.campsite_id)).sort()
      assert.deepEqual(actual.sites.map(o=>o.id).sort(),expected,p.cn+' '+date+' / '+n)
      if(expected.length) {hasAny=true;available++}
      cases++
    }
    assert.equal(calls.length-c0,1)
    if(hasAny) withSlots++
  }
  console.log('PASS recorded June 2027 fixtures',JSON.stringify({facilities:all.length,cases,nonemptyCases:available,campsWithAny:withSlots}))
}
tests().catch(e=>{console.error(e);process.exitCode=1}).finally(()=>{ Date.now=realNow;delete global.wx })
