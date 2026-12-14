// Local-only preview. This file never ships inside site/.
function offlineApi(config) {
  let draft;
  const stamp = min => {
    const h=Math.floor(min/60);
    return `${h%12||12}:${String(min%60).padStart(2,'0')} ${h<12?'AM':'PM'}`;
  };
  const minutes = str => str.split(':').map(Number).reduce((h,m)=>60*h+m);
  return async function(url, options) {
    const [path, query] = url.split('?');
    const params = new URLSearchParams(query);
    const result = data => ({ok:true,json:async()=>data});
    if(path==='api/config') return result(config);
    if(path==='api/availability') {
      const date = params.get('date');
      const item=config.services.find(s=>s.id===params.get('service'));
      const start=minutes(config.hours.earliest),end=minutes(config.hours.close)-item.duration_min;
      const slots=[];
      // A subset of example times, intentionally independent of any live calendar.
      for(let min=start;min<=end;min+=config.slot_step_min*(slots.length%3===1?1:2)) {
        slots.push({time:stamp(min),start_min:min,available:(slots.length+Number(date.slice(-2)))%4!==0});
      }
      return result({ok:true, date, slots});
    }
    if(path==='api/bookings') {
      const {service_id,date,start_min}=JSON.parse(options.body);
      const item=config.services.find(s=>s.id===service_id);
      draft={ok:true,code:'DEMO',date,start_min,service_id,service_name:item.name,time_label:stamp(start_min),
        duration_min:item.duration_min,price_cents:item.price_cents,deposit_cents:item.deposit_cents,
        status:'pending_deposit',expires_at:Math.floor(Date.now()/1000)+config.hold_minutes*60};
      return result(draft);
    }
    if(path==='api/bookings/DEMO' && draft) {
      if(Date.now()>=draft.expires_at*1000) draft.status='expired';
      return result(draft);
    }
    throw new Error('Offline preview only');
  };
}
