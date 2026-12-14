'use strict';
(() => {
  const root = document.querySelector('#app');
  const sample = document.documentElement.dataset.sample === 'true';
  const zone = 'America/Los_Angeles';
  let cfg, lang = 'en', page, phase, category, chosen, day, minute, photo = 0;
  let slots = null, slotError = '', note = '', record, activeCode, confirming = false;
  let querying = false, checkingFailed = false, locked = false, requestNumber = 0;
  let contact = {name: '', phone: ''};
  const selected = new Map();
  const esc = value => String(value ?? '').replace(/[&<>"']/g, m => ({
    '&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'
  })[m]);
  const t = (key, vars = {}) => (copy[key]?.[lang === 'zh' ? 1 : 0] ?? key)
    .replace(/\{(\w+)\}/g, (_, k) => vars[k] ?? '');
  const localized = (obj, k) => esc(lang === 'zh' && obj[k+'_zh'] || obj[k]);
  const shortName = s => localized(s, 'name').replace(/\s*·\s*\d+\s*(min|分钟)$/i, '');
  const duration = s => `${esc(s.duration_min)} ${t('mins')}`;
  const price = cents => Number.isInteger(cents) ? new Intl.NumberFormat('en-US', {
    style:'currency', currency:'USD', minimumFractionDigits:cents % 100 ? 2 : 0
  }).format(cents / 100) : t('tbc');
  const isDemo = () => cfg.payment_mode !== 'stripe';
  const phone = () => 'tel:' + String(cfg.site.phone_tel).replace(/[^\d+]/g,'');
  const city = () => esc(cfg.site.city).replace(/\s+\d{5}(-\d{4})?$/, '');
  const address = () => esc(cfg.site.address1) + ', ' + esc(cfg.site.city);
  const clock = time => {
    let [h,m] = time.split(':').map(Number);
    return lang === 'zh' ? time : `${h % 12 || 12}:${String(m).padStart(2,'0')} ${h < 12?'AM':'PM'}`;
  };
  const hours = () => lang==='zh' && cfg.hours.days.length===7 ?
    `每天 ${clock(cfg.hours.open)} – ${clock(cfg.hours.close)}` : esc(cfg.site.hours_display);
  const earliest = () => lang==='zh' ? `最早可约 ${clock(cfg.hours.earliest)}` : esc(cfg.site.earliest_note);
  function mapUrl() {
    try {
      const url = new URL(cfg.site.maps_url);
      if(url.protocol === 'https:') return esc(url.href);
    } catch {}
    return '';
  }
  const paths = {
    right:'M4 12h16m-7-7 7 7-7 7', left:'M20 12H4m7-7-7 7 7 7', up:'M5 19 19 5M6 5h13v13',
    prev:'m15 5-7 7 7 7', more:'m9 5 7 7-7 7', menu:'M3 8h18M3 16h18', close:'M5 5l14 14M5 19 19 5',
    phone:'M7.7 3.3 10 8.1c.4.8-.3 1.5-1.8 3a14 14 0 0 0 4.7 4.7c1.5-1.5 2.2-2.2 3-1.8l4.8 2.3c1.1.5.9 2.6-.3 3.8-1.5 1.5-4.6 1.2-7.8-.5A21 21 0 0 1 4.4 11.4c-1.7-3.2-2-6.3-.5-7.8 1.2-1.2 3.3-1.4 3.8-.3Z',
    clock:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM12 6v6l4 2',
    calendar:'M3 8h18M7 2v4m10-4v4M5 4h14q2 0 2 2v13q0 2-2 2H5q-2 0-2-2V6q0-2 2-2Zm2 8h1m3.5 0h1m3.5 0h1M7 16h1m3.5 0h1',
    pin:'M20 10c0 5-6 10-8 12-2-2-8-7-8-12a8 8 0 0 1 16 0ZM15 10a3 3 0 1 1-6 0 3 3 0 1 1 6 0Z',
    chat:'M21 11.5a9.5 8.5 0 0 1-13 8L3 21l1.5-4.8A9.5 8.5 0 1 1 21 11.5ZM7.5 10h9m-9 4H13',
    sun:'M1 18h22M6 15a6 6 0 0 1 12 0M12 3v3M2 7l2.5 2M22 7l-2.5 2M6 21h12',
    check:'M4 12l5 5L20 6', plus:'M4 12h16m-8-8v16', globe:'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0ZM2 12h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z'
  };
  const icon = name => `<svg class="ico" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.65" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[name]}"/></svg>`;
  const logo = () => `<img class="logo" src="assets/ke-logo.png" alt="${t('brandAlt')}" width="900" height="600">`;
  const leaves = `<svg class="sprig" viewBox="0 0 240 352" fill="none" stroke="currentColor" stroke-width="1.3" aria-hidden="true">
    <path d="M50 350C53 280 73 235 112 188Q172 110 180 38M57 305Q80 265 162 245M87 223Q64 190 65 133M118 179Q146 157 193 146M147 124Q125 115 127 64"/>
    <path d="M68 273Q70 230 35 204Q22 199 10 183Q6 244 68 273ZM87 223Q36 196 53 107Q96 154 87 223ZM145 124Q106 105 125 32Q157 83 145 124ZM176 58Q159 30 190 2Q196 39 176 58ZM173 82Q223 68 230 26Q196 31 173 82ZM118 179Q155 122 228 131Q163 180 118 179ZM63 294Q96 229 211 232Q123 297 63 294Z"/>
    <path d="M67 273Q58 240 31 214M87 223Q65 199 58 133M146 124L128 53M176 58L187 14M174 82Q211 59 220 42M118 179L212 136M63 294Q124 253 191 237"/>
  </svg>`;
  const images = ['about','ambience','hero'];
  const img = (key, cls = '') => `<img class="${cls}" src="assets/${key}.jpg" alt="${t(key+'Alt')}" width="1200" height="${key==='hero'?825:900}">`;
  const phoneBtn = (label='call') => `<a class="phone" href="${phone()}">${icon('phone')}${t(label)}</a>`;
  const bookBtn = () => `<a class="btn" href="#book">${t('book')}${icon('up')}</a>`;
  const brand = () => `<a class="brand" href="#home" aria-label="${esc(cfg.business_name)}">${logo()}</a>`;
  const nav = () => ['home','services','about','faq','contact'].map(k=>
    `<a href="#${k}" ${page===k?'aria-current="page"':''}>${t(k)}</a>`).join('');
  function header() {
    return `<a class="skip" href="#main">${t('skip')}</a>
    <header class="${page==='home'?'arrival':'inside'}"><div class="wrap mast">
      ${brand()}
      <nav>${nav()}</nav>
      <div class="tools">${page==='home'?`<a class="book-header" href="#book" aria-label="${t('bookSession')}">${icon('calendar')}</a>`:''}<button class="language" data-act="lang">${icon('globe')}${t('language')}</button>
      ${page==='home'?`<a class="btn call-header" href="${phone()}">${t('callFor')}</a>`:''}
      <a href="#book" class="btn mobile-book">${t('book')}</a><button class="burger" data-act="menu" aria-label="${t('menu')}" aria-expanded="false" aria-controls="dropdown">${icon('menu')}</button></div>
    </div>
    <nav id="dropdown" hidden>${nav()}${phoneBtn('callFor')}</nav>
    </header>${isDemo() && page!=='home'?`<div class="demo-note">${t(sample?'offline':'demo')}</div>`:''}`;
  }
  function footer() {
    const jobs = page==='home' ? `<button type="button" class="jobs-link" data-act="jobs" aria-haspopup="dialog" aria-controls="hiring">${t('jobs')}</button>` : '';
    return `<footer><div class="wrap"><div class="footer-brand">${brand()}<small>${esc(cfg.business_name)}</small>${jobs}</div><nav>${nav()}</nav><a href="${phone()}">${esc(cfg.site.phone_display)}</a></div></footer>
      <div class="dock">${phoneBtn('callFor')}</div>
      <aside id="help" hidden><button data-act="may" aria-label="${t('close')}">${icon('close')}</button>
      <h3>${t('mayTitle')}</h3><p>${t('mayHello')}</p>${phoneBtn()}<small>${t('mayPreview')}</small></aside>
      <button class="may" data-act="may" aria-label="${t('mayTitle')}" aria-controls="help" aria-expanded="false">${icon('chat')}<span>May</span></button>`;
  }
  // Confine the notice to Home. Do not interrupt service links or booking returns.
  const hiringKey = 'ke-spa:hiring:1:' + location.pathname;
  let hiringSeen = false;
  function hiringDialog() {
    return `<dialog id="hiring" autofocus aria-labelledby="hiring-title" aria-describedby="hiring-description">
      <button type="button" class="jobs-close" aria-label="${t('close')}">${icon('close')}</button>
      <div class="jobs-card">
        <img src="assets/ke-hiring.jpg" width="295" height="220" alt="">
        <h2 id="hiring-title"><span aria-hidden="true">🌿</span> ${t('hiringTitle')}</h2>
        <p id="hiring-description"><strong>${t('hiringJoin',{brand:t('brandAlt')})}</strong><br>${t('hiringLead')}<strong>${t('hiringRole')}</strong>${t('hiringEnd')}</p>
        <ul>${['hiringSupport','hiringTeam','hiringGrowth'].map(k=>`<li><span aria-hidden="true">✨</span> ${t(k)}</li>`).join('')}</ul>
        <a class="jobs-contact" href="${phone()}">${t('hiringContact')}</a>
      </div>
    </dialog>`;
  }
  function mountHiring() {
    const dialog = document.querySelector('#hiring');
    if (!dialog?.showModal) return;
    const open = () => {
      if (dialog.open) return;
      dialog.showModal();
      dialog.focus({preventScroll:true});
      dialog.querySelector('.jobs-card').scrollTop = 0;
    };
    document.querySelector('.jobs-link').addEventListener('click',open);
    dialog.querySelector('.jobs-close').addEventListener('click',()=>dialog.close());
    dialog.addEventListener('click',e=>{if(e.target===dialog)dialog.close();});
    if (hiringSeen) return;
    hiringSeen = true;
    // In an offline review, reopening the file starts a fresh first visit.
    if (!sample) {
      try { if (sessionStorage.getItem(hiringKey)==='1') return; } catch {}
    }
    open();
    if (!sample) {
      try { sessionStorage.setItem(hiringKey,'1'); } catch {}
    }
  }
  function contactBlock(full = false) {
    return `<section class="visit wrap"><div>${full ? `<h1>${t('contact')}</h1>` : `<h2>${t('visit')}</h2>`}
      <p>${t('lead')}</p>${bookBtn()}</div>
      <div class="facts"><div>${icon('pin')}<div><strong>${address()}</strong>${mapUrl()?`<a href="${mapUrl()}" target="_blank" rel="noopener noreferrer">${t('map')} ${icon('up')}</a>`:''}</div></div>
      <div>${icon('clock')}<div><strong>${hours()}</strong><span>${earliest()}</span></div></div>
      <div>${icon('phone')}<div><a href="${phone()}">${esc(cfg.site.phone_display)}</a></div></div></div>
    </section>`;
  }
  function photoPanel() {
    return `${img(images[photo])}<div class="slides">
      <button data-act="prevPhoto" aria-label="${t('prevImage')}">${icon('prev')}</button>
      <span aria-live="polite">0${photo+1}<i></i>03</span>
      <button data-act="nextPhoto" aria-label="${t('nextImage')}">${icon('more')}</button></div>`;
  }
  const categories = () => [...new Set(cfg.services.map(s=>s.category))];
  function home() {
    const props = {name:esc(cfg.business_name),city:city()};
    return `<section class="sunrise" aria-labelledby="welcome-title">
      <div class="daylight" aria-hidden="true"></div>
      <div class="welcome">
        <a class="hero-number" href="${phone()}">${esc(cfg.site.phone_display)}</a>
        <h1 id="welcome-title">${t('hero1')} <span>${t('hero2')}</span></h1>
        <p>${t('heroDesc')}</p>
        <div class="actions">
          <a class="main-action" href="#book">${t('bookSession')}</a>
          <a class="call-action" href="${phone()}">${t('call')}</a>
        </div>
      </div>
      ${isDemo()?`<small class="demo-label">${t(sample?'offline':'demo')}</small>`:''}
    </section>
    <section class="wrap original-feature">
      <img src="assets/ke-artwork.webp" alt="${t('brandAlt')}" width="1160" height="773" loading="lazy">
      <div><h2>${t('experience')}</h2>
        <p>${t('lead')}</p>
        <p>${t('forHer')}</p>
        <a href="#services" class="link">${t('seeAll')} ${icon('right')}</a>
      </div>
    </section>
    <section class="couple"><div class="wrap">
      <div class="togetherCopy"><h2>${t('couples')} — ${t('together')}</h2>
      <p>${t('togetherBody')}</p>${phoneBtn('askCouples')}</div>
      <div class="pic">${photoPanel()}</div>
    </div></section>
    <section class="wrap founding"><h2>${t('about')} · ${city()}</h2>
      <div class="founding-pair">${img('hero')}<div><h3>${t('mission')}</h3><p>${t('about1',props)}</p></div></div>
      <div class="founding-pair"><div><h3>${t('vision')}</h3><p>${t('about3',props)}</p></div>${img('ambience')}</div>
    </section>
    <section class="wrap showcase"><div class="sectionHead"><h2>${t('relaxation')}</h2><a class="link" href="#services">${t('seeAll')} ${icon('right')}</a></div>
      <div class="categoryCards">${categories().map((c,i)=>`<a href="#services" data-category="${esc(c)}">${img(['hero','about','ambience'][i%3])}<div>${esc(t(c))}${icon('up')}</div></a>`).join('')}</div>
    </section>
    <section class="wrap book-feature"><div><h2>${t('bookRelax')}</h2><p>${t('intro')}</p>${bookBtn()}</div>${img('about')}</section>
    ${contactBlock()}`;
  }
  function grouped() {
    const all = new Map();
    for (const s of cfg.services.filter(s=>s.category===category)) {
      const key = s.name.replace(/\s*·\s*\d+\s*min$/i,'');
      if (!all.has(key)) all.set(key,[]);
      all.get(key).push(s);
    }
    return [...all.values()];
  }
  function tabs() {
    return `<div class="tabs">${categories().map((c,i)=>`<button aria-pressed="${category===c}" data-act="tab" data-cat="${esc(c)}">
      <span>${esc(t(c))}</span><small>${esc(t(['Massage Therapy','Prenatal Care','Facial & Specialty'].includes(c)?'cat'+['Massage Therapy','Prenatal Care','Facial & Specialty'].indexOf(c):c))}</small>
    </button>`).join('')}</div>`;
  }
  function treatment(group, booking) {
    const key = group[0].id;
    const s = group.find(item=>item.id===selected.get(key)) || group[0];
    const details = group.map(item=>group.length===1?`<span class="length">${icon('clock')}${duration(item)}</span>`:
      `<button data-act="duration" data-key="${esc(key)}" data-id="${esc(item.id)}" aria-pressed="${item.id===s.id}">${duration(item)}</button>`).join('');
    return `<article class="treatment"><div class="rowTitle"><h3>${shortName(s)}</h3>
      <strong class="${s.price_cents==null?'tbc':''}" aria-live="polite">${price(s.price_cents)}</strong></div>
      <p>${localized(s,'desc')}</p><div class="options">
      <div class="lengths" role="group" aria-label="${shortName(s)} · ${t('duration')}">${details}</div>
      <button class="pick" data-act="choose" data-id="${esc(s.id)}" aria-label="${shortName(s)} · ${duration(s)} · ${t('pick')}">${t(booking?'next':'pick')}${icon('right')}</button>
      </div></article>`;
  }
  function treatments(booking = false) {
    return `${tabs()}<div class="treatments">${grouped().map(g=>treatment(g,booking)).join('')}</div>`;
  }
  function menuPage() {
    return `<section class="banner"><div class="wrap"><div><div class="eyebrow">${t('license')} · ${city()}</div>
      <h1>${t('menuTitle')}</h1><p>${t('menuSubtitle')}</p></div>${img('ambience')}</div>${leaves}</section>
    <section class="narrow catalog">${treatments()}
      ${cfg.enhancements?.length?`<div class="extras"><h2>${t('addons')}</h2><p>${t('addonsDesc')}</p>
      ${cfg.enhancements.map(e=>`<div><span>${localized(e,'name')}</span><b>${price(e.price_cents)}</b></div>`).join('')}</div>`:''}
      <section class="invite"><h2>${t('ready')}</h2><p>${t('intro')}</p><p>${t('visitIntro')}</p>
        <div class="actions">${bookBtn()}${phoneBtn()}</div></section>
    </section>`;
  }
  function aboutPage() {
    const props = {name:esc(cfg.business_name),city:city()};
    return `<section class="wrap story"><div><img class="heritage" src="assets/ke-artwork.webp" alt="${t('brandAlt')}" width="1160" height="773">${img('hero')}</div><div><div class="eyebrow">${t('about')} · ${city()}</div>
      <h1>${t('renew')}</h1>${[1,2,3].map(i=>`<p>${t('about'+i,props)}</p>`).join('')}
      <h2>${t('why')}</h2><ul>${[1,2,3,4,5].map(i=>`<li>${icon('check')}${t('why'+i,props)}</li>`).join('')}</ul>
      ${bookBtn()}</div></section>`;
  }
  function faqPage() {
    return `<section class="narrow faq"><div class="eyebrow">${t('faq')}</div><h1>${t('faqTitle')}</h1>
    ${[1,2,3,4,5,6].map(i=>`<details><summary>${t('q'+i)}${icon('plus')}</summary><p>${t('a'+i)}</p></details>`).join('')}
    <p>${t('visitQ')}</p><div class="actions">${bookBtn()}${phoneBtn()}</div></section>`;
  }

  // Dates are Pacific civil days. Increment them in UTC to avoid DST drift.
  function today() {
    const parts = new Intl.DateTimeFormat('en-US',{year:'numeric',month:'2-digit',day:'2-digit',timeZone:zone}).formatToParts(new Date());
    return ['year','month','day'].map(key=>parts.find(p=>p.type===key).value).join('-');
  }
  function shift(d,n) {
    return new Date(Date.parse(d+'T12:00:00Z')+n*86400000).toISOString().slice(0,10);
  }
  function fmt(d, options = {weekday:'short',month:'short',day:'numeric',year:'numeric'}) {
    return new Intl.DateTimeFormat(lang==='zh'?'zh-CN':'en-US',{...options,timeZone:'UTC'}).format(new Date(d+'T12:00:00Z'));
  }
  function weekStart() {
    const first = today();
    const gap = Math.max(0, Math.floor((Date.parse(day)-Date.parse(first))/86400000));
    return shift(first,gap - gap%7);
  }
  const service = () => cfg.services.find(s=>s.id===chosen);
  const selectedTime = () => slots?.find(s=>s.start_min===minute && s.available===true);
  function summary(s, order = false) {
    const date = order ? record.date : day;
    const time = order ? record.time_label : selectedTime()?.time;
    const title = s ? shortName(s) : esc(record.service_name);
    const values = order?record:s;
    return `<section class="summary">
      ${!order?img('about'):''}
      <div class="summaryBody"><div class="split"><h3>${title}</h3>
        ${!order?`<a href="#book">${t('change')}</a>`:''}</div>
      <div class="summaryDate">${icon('clock')}${duration(values)}${date?' · '+fmt(date):''}${time?' · '+esc(time):''}</div>
      <div class="cost"><span>${t('total')}</span><b>${price(values.price_cents)}</b></div>
      <div class="cost"><span>${t(isDemo()?'demoDeposit':'deposit')}</span><b>${price(values.deposit_cents)}</b></div>
      </div></section>`;
  }
  const warning = key => key?`<p class="notice" role="alert">${t(key)}</p>`:'';
  function calendar() {
    const start = weekStart();
    const dates = Array.from({length:7},(_,i)=>shift(start,i));
    const list = slots?.map(s=>`<button data-act="slot" data-min="${s.start_min}" aria-pressed="${minute===s.start_min}" ${s.available===true?'':'disabled'}>${esc(s.time)}</button>`).join('');
    return `<div class="calendar"><div class="dateTitle"><h2>${fmt(day,{month:'long',year:'numeric'})}</h2>
        <label class="picker">${icon('calendar')}${t('other')}<input type="date" aria-label="${t('other')}" value="${day}" min="${today()}" id="date"></label>
        <button data-act="prevWeek" aria-label="${t('prev')}" ${start<=today()?'disabled':''}>${icon('prev')}</button>
        <button data-act="nextWeek" aria-label="${t('more')}">${icon('more')}</button>
      </div>
      <div class="dates">${dates.map(d=>`<button data-act="date" data-date="${d}" aria-label="${fmt(d)}" aria-pressed="${d===day}"><span>${fmt(d,{weekday:'short'})}</span>${Number(d.slice(-2))}</button>`).join('')}</div>
      <div class="timeTitle"><h3>${t('times')}</h3><small>${t('zone')}${sample?`<br>${t('samples')}`:''}</small></div>

      <div aria-live="polite">${slotError?`${warning(slotError)}<button data-act="retrySlots" class="link">${t('retry')}</button>`:
      slots===null?`<p>${t('fetching')}</p>`:`${!slots.some(s=>s.available)?`<p>${t('none')}</p>`:''}<div class="times">${list}</div>`}</div>
      <button class="btn wide" data-act="continue" ${selectedTime()?'':'disabled'}>${t('continue')}${icon('right')}</button>
    </div>`;
  }
  function form() {
    return `<form id="contact" autocomplete="${sample?'off':'on'}">
      ${sample?`<p class="hint">${t('sample')}</p>`:''}
      <label>${t('name')}<input autocomplete="${sample?'off':'name'}" name="name" required maxlength="90" value="${esc(contact.name)}"></label>
      <label>${t('phone')}<input type="tel" inputmode="tel" autocomplete="${sample?'off':'tel'}" name="phone" required maxlength="24" value="${esc(contact.phone)}"></label>
      <p>${t('hold',{minutes:esc(cfg.hold_minutes)})}</p>
      ${warning(note)}
      ${note==='uncertain'?phoneBtn():''}
      <button class="btn wide" type="submit" ${locked||note==='uncertain'?'disabled':''}>${t(locked?'submit':sample?'preview':'confirm')}${icon('right')}</button>
      <a class="link" href="#book/time">${icon('left')}${t('editTime')}</a>
    </form>`;
  }
  function booking() {
    const progress = [1,2,3].map(n=>{
      const inner = `<i>${n<phase?icon('check'):n}</i><strong>${t('s'+n)}</strong><small>${t('compact'+n)}</small>`;
      return n<phase?`<a href="${n===1?'#book':'#book/time'}">${inner}</a>`:`<span ${n===phase?'aria-current="step"':''}>${inner}</span>`;
    }).join('<b></b>');
    return `<section class="reserve"><div class="bookwrap">
      <div class="progress">${progress}</div>
      <h1>${t(['','selection','dayTitle','contactTitle'][phase])}</h1>
      ${phase===1?`<div class="first">${warning(note)}${treatments(true)}</div>`:
        `<div class="columns">${summary(service())}<div class="stage">${phase===2?warning(note)+calendar():form()}</div></div>`}
    </div></section>`;
  }
  // Never synthesize a checkout URL. Accept only the engine's same-origin path
  // for this record, including a pre-prefixed path in subdirectory deployments.
  function paymentHref(b) {
    if (sample || !b.pay_path || typeof b.pay_path!=='string' || !validCode(b.code)) return '';
    const base = new URL('./',location.href);
    const suffix = 'pay/'+encodeURIComponent(b.code);
    const raw = b.pay_path;
    if (![suffix,'./'+suffix,'/'+suffix,base.pathname+suffix].includes(raw)) return '';
    const url = new URL(raw==='/'+suffix?suffix:raw,base);
    return url.origin===base.origin && url.pathname===base.pathname+suffix ? esc(url.pathname):'';
  }
  function secondsLeft() {
    // The browser clock can lag the server. Keep the initial display within the configured hold.
    const remaining = Math.ceil(record.expires_at - Date.now()/1000);
    return Math.max(0, Math.min(remaining, Math.floor(cfg.hold_minutes*60)));
  }
  function timeLeft() {
    const n=secondsLeft();
    return [Math.floor(n/60),n%60].map(x=>String(x).padStart(2,'0')).join(':');
  }
  function statusPage() {
    const check = `<button class="link" data-act="refresh">${t('check')}</button>`;
    if(!record) return `<section class="narrow faq">${checkingFailed?warning('statusError')+check+phoneBtn():`<p role="status">${t('checking')}</p>`}</section>`;
    const pending = record.status==='pending_deposit';
    const pay = paymentHref(record);
    const msg = {pending_deposit:sample?'demoEnd':'pendingNote',confirmed:'paidNote',expired:'expiredNote',cancelled:'cancelledNote'};
    return `<section class="receipt"><div class="eyebrow">${t('reference')} · ${esc(record.code)}</div>
      <h1>${t(record.status)}</h1><p>${t(msg[record.status])}</p>
      ${summary(cfg.services.find(s=>s.id===record.service_id),true)}
      ${checkingFailed?warning('statusError'):''}
      ${pending?`<div class="timer"><span>${t('remaining')}</span><strong id="count">${timeLeft()}</strong></div>
        <div id="handoff">${!secondsLeft()?t('checking'):sample ? `<button class="btn wide" disabled>${t('demoHandoff')}</button>`:
        pay ? `<a class="btn wide" href="${pay}">${t('pay')}${icon('up')}</a>`:warning('payError')+phoneBtn()}</div>
        ${sample?'':check}`:''}
      ${sample||['expired','cancelled'].includes(record.status)?`<button class="link" data-act="restart">${t('restart')}${icon('right')}</button>`:''}
      ${record.status==='confirmed'?phoneBtn():''}
    </section>`;
  }
  function draw(top=false) {
    const focus = document.activeElement;
    const ref = focus && focus.dataset?.act ? { ...focus.dataset } : null;
    document.documentElement.lang = lang==='zh'?'zh-Hans':'en';
    if (!cfg) return;
    document.title = (isDemo()?'Demo · ':'')+t(page==='status'?'review':page)+' | '+cfg.business_name;
    const pages = {home, services:menuPage, about:aboutPage, faq:faqPage, contact:()=>contactBlock(true), book:booking, status:statusPage};
    root.innerHTML = header()+`<main id="main" tabindex="-1" class="page-${page} ${page==='book'?'step-'+phase:''}">${pages[page]()}</main>`+footer()+(page==='home'?hiringDialog():'');
    root.setAttribute('aria-busy','false');
    if (top) {
      window.scrollTo(0,0);
      document.querySelector('main').focus({preventScroll:true});
    } else if (ref && focus!==root) {
      const target = [...root.querySelectorAll('[data-act]')].find(el=>Object.keys(ref).every(k=>el.dataset[k]===ref[k]));
      target?.focus({preventScroll:true});
    }
    if(page==='home') mountHiring();
  }
  async function request(path, body) {
    const controller = new AbortController();
    const timer = setTimeout(()=>controller.abort(),15000);
    try {
      const res = await fetch('api/'+path,{method:body?'POST':'GET',cache:'no-store',
        signal:controller.signal,headers:body?{'Content-Type':'application/json'}:{},
        body:body?JSON.stringify(body):undefined});
      const obj = await res.json().catch(()=>({}));
      if (!res.ok || obj.ok===false) {
        const key = res.status===409?'slot_unavailable':obj.error || obj.code;
        throw Object.assign(new Error('API request failed'),{key});
      }
      return obj;
    } finally { clearTimeout(timer); }
  }
  async function loadSlots(date, keep=false, top=false) {
    const token = ++requestNumber;
    if (!keep) minute=null;
    day=date; slots=null; slotError=''; draw(top);
    try {
      const data=await request(`availability?service=${encodeURIComponent(chosen)}&date=${date}`);
      if(token!==requestNumber || page!=='book'||phase!==2) return;
      if(data.date!==day || !Array.isArray(data.slots) || !data.slots.every(s=>Number.isInteger(s.start_min)&&typeof s.available==='boolean')) throw new Error();
      slots=data.slots;
      if(!selectedTime()) minute=null;
    } catch(e) {
      if(token!==requestNumber || page!=='book'||phase!==2) return;
      slotError=['bad_date','bad_service'].includes(e.key)?e.key:'availabilityError';
    }
    draw();
  }
  function validCode(code) {return typeof code==='string' && /^[A-Za-z0-9_-]{1,160}$/.test(code);}
  function validBooking(b,code) {
    return validCode(b.code) && (!code||code===b.code) && ['pending_deposit','confirmed','expired','cancelled'].includes(b.status)
      && (b.status!=='pending_deposit'||Number.isFinite(b.expires_at)) && /^\d{4}-\d\d-\d\d$/.test(b.date);
  }
  function remember(b) {
    // Keep only the fields needed for a receipt in memory.
    const {customer_name,customer_phone,...publicFields} = b;
    record = publicFields;
    activeCode=b.code;
    checkingFailed=false;
  }
  async function reserve() {
    if (locked || note==='uncertain' || !service() || !selectedTime()) return;
    const name=contact.name.trim(), Phone=contact.phone.trim();
    if (!name || !/^[+()\s\d.-]+$/.test(Phone) || !/^\d{7,15}$/.test(Phone.replace(/\D/g,''))) {
      note='missing_contact';draw();return;
    }
    locked=true;note='';draw();
    try {
      const result = await request('bookings',{service_id:chosen,date:day,start_min:minute,name,phone:Phone,source:'web'});
      if(!validBooking(result) || result.service_id!==chosen) throw new Error();
      remember(result); contact={name:'',phone:''}; slots=null; minute=null;
      locked=false;confirming=false;
      location.replace('#status/'+encodeURIComponent(activeCode));
    } catch(e) {
      locked=false;
      note=['slot_unavailable','bad_date','bad_service','missing_contact'].includes(e.key)?e.key:'uncertain';
      if(['slot_unavailable','bad_date'].includes(note)) {
        minute=null; slots=null; go('#book/time');
      } else if (note==='bad_service') go('#book');
      else draw();
    }
  }
  async function checkStatus() {
    if(querying || page!=='status'|| !validCode(activeCode)) return;
    const code = activeCode;
    querying=true;
    try {
      const b=await request('bookings/'+encodeURIComponent(code));
      if(!validBooking(b,code)) throw new Error();
      if(page!=='status'||activeCode!==code) return;
      const changed = checkingFailed || !record || record.status!==b.status || record.expires_at!==b.expires_at || record.pay_path!==b.pay_path;
      remember(b);
      if(changed) draw();
    } catch {
      if(page==='status'&&activeCode===code) { checkingFailed=true; draw(); }
    } finally { querying=false; }
  }

  function go(hash) {
    if (location.hash===hash) route();
    else location.hash=hash;
  }
  function route() {
    if(!cfg) return;
    if(locked) {history.replaceState(null,'','#book/details');return;}
    const [where,part] = location.hash.slice(1).split('/');
    page=['home','services','book','about','faq','contact','status'].includes(where)?where:'home';
    requestNumber++;
    if(page==='status' && !validCode(part)) page='home';
    if(page==='status') {
      if(activeCode!==part) {record=null;activeCode=part;checkingFailed=false;}
      draw(true);checkStatus();return;
    }
    if(page==='book') {
      phase=part==='details'&&service()&&selectedTime()?3:
        ['details','time'].includes(part)&&service()?2:1;
      if(phase===2) {
        const useDay = day>=today()?day:today();
        loadSlots(useDay,useDay===day,true);return;
      }
      if(phase===3 && sample && !contact.name && !contact.phone) contact={name:'Demo Guest',phone:'202-555-0148'};
    } else note='';
    draw(true);
  }
  function choose(id) {
    chosen=id; day=today(); minute=null; note=''; slots=null;
    category=service().category;
    go('#book/time');
  }
  function toggle(target,trigger,force) {
    const panel=document.querySelector(target);
    if(!panel) return;
    panel.hidden=force===undefined?!panel.hidden:!force;
    const control=document.querySelector(trigger);
    control.setAttribute('aria-expanded',String(!panel.hidden));
    if(target==='#dropdown') control.innerHTML=icon(panel.hidden?'menu':'close');
  }
  const actions = {
    lang(){lang=lang==='en'?'zh':'en'; draw();},
    menu(){toggle('#dropdown','.burger');},
    may(){toggle('#help','.may');},
    tab(el){category=el.dataset.cat;draw();},
    duration(el){selected.set(el.dataset.key,el.dataset.id);draw();},
    choose(el){choose(el.dataset.id);},
    date(el){note='';loadSlots(el.dataset.date);},
    prevWeek(){note='';loadSlots(shift(weekStart(),-7));},
    nextWeek(){note='';loadSlots(shift(weekStart(),7));},
    retrySlots(){loadSlots(day);},
    slot(el){minute=Number(el.dataset.min);note='';draw();},
    continue(){if(selectedTime()) {note='';go('#book/details');}},
    refresh:checkStatus,
    restart(){activeCode=null;record=null;note='';chosen=null;slots=null;minute=null;go('#book');},
    prevPhoto(){changePhoto(-1);},nextPhoto(){changePhoto(1);},
    reload(){init();}
  };
  function changePhoto(direction) {
    photo=(photo+direction+images.length)%images.length;
    document.querySelector('.pic').innerHTML=photoPanel();
    document.querySelector(direction>0?'[data-act="nextPhoto"]':'[data-act="prevPhoto"]').focus({preventScroll:true});
  }
  root.addEventListener('click',e=>{
    const target=e.target.closest('a,button');
    if(!target) return;
    if(locked){e.preventDefault();return;}
    if(target.dataset.act) {e.preventDefault();actions[target.dataset.act]?.(target);return;}
    const href=target.getAttribute('href');
    if(href==='#main') { e.preventDefault();document.querySelector('main').focus();return; }
    if(href?.startsWith('#')) {
      e.preventDefault();
      if(href==='#services') category=target.dataset.category || categories()[0];
      note='';go(href);
    }
  });
  root.addEventListener('change',e=>{
    if(e.target.id==='date' && e.target.value && e.target.validity.valid) {note='';loadSlots(e.target.value);}
  });
  root.addEventListener('input',e=>{
    if(['name','phone'].includes(e.target.name)) contact[e.target.name]=e.target.value;
  });
  root.addEventListener('submit',e=>{
    e.preventDefault();
    if(phase===3 && page==='book'){
      for(const k of ['name','phone']) contact[k]=e.target.elements[k].value;
      reserve();
    }
  });
  document.addEventListener('keydown',e=>{
    if(e.key==='Escape' && !document.querySelector('#hiring[open]')) {toggle('#dropdown','.burger',false); toggle('#help','.may',false);}
  });
  window.addEventListener('hashchange',route);
  window.addEventListener('pageshow',e=>{if(e.persisted)checkStatus();});
  document.addEventListener('visibilitychange',()=>{if(!document.hidden)checkStatus();});
  setInterval(()=>{
    if(page!=='status'||record?.status!=='pending_deposit') return;
    const count = document.querySelector('#count');
    if(count) count.textContent=timeLeft();
    if(!secondsLeft() && !confirming) {confirming=true;draw();checkStatus();}
    else if(secondsLeft()>0) confirming=false;
  },1000);
  setInterval(()=>{if(!document.hidden && record?.status==='pending_deposit')checkStatus();},15000);
  async function init() {
    try {
      const data = await request('config');
      if(!data.site || !data.hours || !data.services?.length || !data.business_name || !Number.isFinite(data.hold_minutes) ||
         !['demo','stripe'].includes(data.payment_mode)) throw new Error();
      cfg=data;category=categories()[0];route();
    } catch {
      cfg=null;
      root.setAttribute('aria-busy','false');
      root.innerHTML=`<div class="receipt">${warning('configError')}<button data-act="reload" class="btn">${t('retry')}</button></div>`;
    }
  }
  init();
})();
