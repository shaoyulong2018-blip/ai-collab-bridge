'use strict'

// Read-only. No credentials, persistent caches, timers that poll, or booking writes.
const REC = 'https://www.recreation.gov'
const ZONES = {
  'STANDARD NONELECTRIC': '标准无电', 'TENT ONLY NONELECTRIC': '仅帐篷',
  'RV ELECTRIC': '房车带电', 'RV NONELECTRIC': '房车无电',
  'GROUP EQUESTRIAN': '团体马术', 'GROUP WALK TO': '步入式团体',
  'GROUP STANDARD NONELECTRIC': '团体无电', 'GROUP TENT ONLY AREA NONELECTRIC': '团体帐篷'
}
const pending = new Map()
const hot = new Map()
const TTL = 45000
const dayMs = 86400000
const asDate = t => new Date(t).toISOString().slice(0, 10)
const validDate = d => {
  if (typeof d !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(d)) return false
  const time = Date.parse(d + 'T00:00:00Z')
  return Number.isFinite(time) && asDate(time) === d
}
function addDays(date, n) {
  if (!validDate(date) || !Number.isInteger(n) || Math.abs(n) > 365000) return ''
  return asDate(Date.parse(date + 'T00:00:00Z') + n * dayMs)
}
function todayLA(now = Date.now()) {
  // Prefer the OS tzdb. Older JSCore versions lack Intl or ignore timeZone.
  try {
    const fmt = new Intl.DateTimeFormat('en-US', {timeZone:'America/Los_Angeles',year:'numeric',month:'2-digit',day:'2-digit'})
    if (fmt.resolvedOptions().timeZone === 'America/Los_Angeles') {
      const parts = {}
      fmt.formatToParts(new Date(now)).forEach(p => { parts[p.type] = p.value })
      const day = parts.year + '-' + parts.month + '-' + parts.day
      if (validDate(day)) return day
    }
  } catch (_) {}
  // US Pacific DST since 2007, from the second March Sunday to the first November Sunday.
  const y = new Date(now).getUTCFullYear()
  const sunday = month => 1 + (7 - new Date(Date.UTC(y, month, 1)).getUTCDay()) % 7
  const start = Date.UTC(y, 2, sunday(2) + 7, 10), end = Date.UTC(y, 10, sunday(10), 9)
  return asDate(now - (now >= start && now < end ? 7 : 8) * 3600000)
}
function result(status, message, source = '', checkedAt = 0, sites = []) {
  return { status, message, source, checkedAt, sites }
}
const official = () => result('official', '请到官方预订页或联系运营方确认当日安排。')
const unknown = () => result('unknown', '暂时无法核实余量，请稍后重试或到官网确认。')

function read(url, transform, cacheable) {
  if (pending.has(url)) return pending.get(url)
  const cached = hot.get(url)
  if (cached && Date.now() >= cached.time && Date.now() - cached.time < TTL) return Promise.resolve(cached)
  hot.delete(url)
  const request = new Promise((resolve, reject) => {
    wx.request({
      url, method: 'GET', timeout: 14000, dataType: 'json',
      success: r => r.statusCode === 200 && r.data && typeof r.data === 'object' ?
        resolve(r.data) : reject(new Error('Unexpected upstream response')),
      fail: reject
    })
  }).then(raw => {
    const entry = { time: Date.now(), data: transform(raw) }
    if (cacheable) {
      if (hot.size >= 4) hot.delete(hot.keys().next().value)
      hot.set(url, entry)
    }
    return entry
  })
  pending.set(url, request)
  const done = () => pending.delete(url)
  request.then(done, done)
  return request
}

function monthSnapshot(body, month) {
  const records = body.campsites
  if (!records || typeof records !== 'object' || Array.isArray(records)) throw Error('Missing calendar')
  const sites = new Map()
  Object.keys(records).forEach(k => {
    const row = records[k]
    if (!row || row.type_of_use !== 'Overnight' || row.hide_external ||
        !Object.prototype.hasOwnProperty.call(ZONES, row.campsite_type) ||
        !/^(?:\d+(?:\/\d+)?|[A-Z]|GR\d+|C\d+)$/i.test(row.site) ||
        !row.availabilities || typeof row.availabilities !== 'object') return
    const id = String(row.campsite_id == null ? k : row.campsite_id)
    if (!/^\d+$/.test(id)) return
    if (sites.has(id)) throw Error('Ambiguous site')
    const days = {}
    Object.keys(row.availabilities).forEach(key => {
      if (key.slice(0, 7) !== month || !/^\d{4}-\d\d-\d\d(?:T00:00:00(?:\.000)?Z)?$/.test(key)) return
      const state = row.availabilities[key]
      const qty = row.quantities && row.quantities[key]
      const available = state === 'Available' && (typeof qty === 'number' || typeof qty === 'string') &&
        Number.isInteger(Number(qty)) && Number(qty) > 0
      days[key.slice(0, 10)] = available ? 'yes' :
        state === 'Reserved' ? 'taken' : state === 'Closed' ? 'closed' :
        state === 'Open' || state === 'NYR' ? 'future' : 'unknown'
    })
    const zone = String(row.loop || '').replace(/ (SNGL|DBL|RV HK)$/, '').replace(/[^a-zA-Z -]/g, '').slice(0, 45)
    sites.set(id, { id, zone, number:String(row.site), type:ZONES[row.campsite_type], days })
  })
  if (!sites.size) throw Error('No supported sites')
  return sites
}

async function campQuery(place, date, nights) {
  const dates = Array.from({ length:nights }, (_, i) => addDays(date, i))
  const months = Array.from(new Set(dates.map(d => d.slice(0, 7))))
  const batches = await Promise.all(months.map(m => {
    const url = REC + '/api/camps/availability/campground/' + place.facility +
      '/month?start_date=' + encodeURIComponent(m + '-01T00:00:00.000Z')
    return read(url, raw => monthSnapshot(raw, m), true)
  }))
  const stamp = Math.min.apply(null, batches.map(b => b.time))
  const departure = addDays(date, nights), list = []
  let unconfirmed = 0, notYet = 0, closed = 0
  const first = batches[0].data
  first.forEach(site => {
    const states = dates.map(d => {
      const row = batches[months.indexOf(d.slice(0, 7))].data.get(site.id)
      return row && row.days[d]
    })
    if (states.every(v => v === 'yes')) {
      const url = REC + '/camping/campsites/' + site.id + '?arrivalDate=' + date + '&departureDate=' + departure
      list.push({id:site.id, number:site.number, type:site.type, zone:site.zone, name:site.number + ' · ' + site.type, url})
    } else if (states.indexOf('taken') >= 0) {
      // A reserved night alone precludes a continuous stay.
    } else if (states.indexOf('closed') >= 0) closed++
    else if (states.indexOf('future') >= 0) notYet++
    else unconfirmed++
  })
  list.sort((a, b) => (parseInt(a.number, 10) - parseInt(b.number, 10)) || a.number.localeCompare(b.number))
  const source = 'Recreation.gov'
  if (list.length) {
    const units = place.group ? ' 个团体营区' : ' 个营位'
    const message = '查到 ' + list.length + units + '可连住 ' + nights + ' 晚。' +
      (unconfirmed || notYet ? '部分营位待确认。' : '') + '未锁位，以官网为准。'
    return result('ok', message, source, stamp, list)
  }
  if (unconfirmed) return result('unknown', '部分日期暂无可核实的余量，请查看官网营位表。', source, stamp)
  if (notYet) return result('unknown', '部分日期可能尚未开放预订，请在官网核对放位时间。', source, stamp)
  return result('ok', closed === first.size ? '所选时段的营位均标为关闭，请查看营地公告。' :
    '未找到可连住 ' + nights + ' 晚的同一营位，请尝试其他日期。', source, stamp)
}

async function ticketQuery(id, date, api) {
  // Only accept an HTTPS endpoint fixed in the app's configuration.
  if (typeof api !== 'string' || !/^https:\/\/[a-z0-9.-]+\/[a-z0-9_./-]+$/i.test(api)) return official()
  const reply = await read(api + '?spot=' + id + '&date=' + date, data => data, false)
  const body = reply.data
  if (body.mode === 'official') return official()
  if (body.historical || String(body.spot) !== String(id) || body.start !== date ||
      !Number.isFinite(body.stamp) || body.stamp <= 0 || body.stamp > Date.now() + 30000 ||
      Date.now() - body.stamp > 120000 || !Array.isArray(body.rows)) return unknown()
  const row = body.rows.find(r => r && r.date === date)
  if (!row) return unknown()
  const source = id === 12 ? '高山动物园 · Peek' : '海盗船 · Peek'
  if (row.state === 'unavailable') return result('ok', '所选日期暂未显示可订场次，请向运营方核实。', source, body.stamp)
  if (row.state !== 'available' && row.state !== 'freesale') return unknown()
  const slots = (Array.isArray(row.slots) ? row.slots : []).filter(s => s &&
    /^(?:[01]\d|2[0-3]):[0-5]\d$/.test(s.time) && (s.state === 'available' || s.state === 'freesale'))
  const hint = slots.map(s => s.time + (s.state === 'available' && Number.isSafeInteger(s.left) &&
    s.left > 0 ? ' 余 ' + s.left + ' 张' : ' 可订')).join('、')
  return result('ok', (hint || '该日可购票，未公布具体余量') + '。以运营方当天公告和结账页为准。', source, body.stamp)
}

async function query(place, date, nights = 1, config = {}) {
  try {
    const today = todayLA()
    if (!validDate(date) || date < today || date > addDays(today, 365)) {
      return result('unknown', '请选择从洛杉矶今天起 365 天内的有效日期。')
    }
    if (!place || !config) return official()
    if (place.facility) {
      if (config.campEnabled !== true || !/^\d{1,12}$/.test(String(place.facility))) return official()
      const count = typeof nights === 'number' || typeof nights === 'string' ? Number(nights) : NaN
      if (!Number.isInteger(count) || count < 1 || count > 14) return result('unknown', '请选择 1 到 14 晚。')
      return await campQuery(place, date, count)
    }
    const id = Number(place.i)
    if (id === 12 || id === 4) return await ticketQuery(id, date, config.zooApi)
    return official()
  } catch (_) {
    return unknown()
  }
}

module.exports = { query, todayLA, addDays }
