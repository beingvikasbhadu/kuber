import { QUESTIONS, SECTIONS, SHOP_TYPES, RESPONDENTS, LANGS, SKIPS, LATER, RATE_ITEMS, PROBLEMS, scoreVisit } from './questions.js'

// ---------------------------------------------------------------- storage
const KEY = 'kuber.v1'
const app = document.getElementById('app')
const toastEl = document.getElementById('toast')
const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c])
const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7)

function load() {
  try {
    const d = JSON.parse(localStorage.getItem(KEY))
    if (d && Array.isArray(d.visits)) return { plan: [], prefs: { primary: 'hi' }, ...d }
  } catch {}
  return { visits: [], plan: [], prefs: { primary: 'hi' } }
}
let db = load()
const SYNC_KEY = 'kuber.sync'
const SYNC0 = { url: '', key: '', name: '', sent: {}, deleted: [], planSent: {}, planDeleted: [], last: 0, err: '' }
let sync = { ...SYNC0 }
function save() {
  try { localStorage.setItem(KEY, JSON.stringify(db)) } catch { toast('⚠️ Could not save — please export a backup now') }
  scheduleSync()
}
navigator.storage?.persist?.().catch(() => {})
try { sync = { ...SYNC0, ...JSON.parse(localStorage.getItem(SYNC_KEY)) } } catch {}
if (typeof sync.planSent !== 'object' || !sync.planSent) sync.planSent = {}

const ui = {
  screen: 'home', vid: null, sheet: null, noteOpen: false, advancing: false,
  setup: null, planForm: null, query: '',
  near: { status: 'idle', list: [], radius: 1000, filter: 'all', pos: null, err: '' },
}

// ---------------------------------------------------------------- helpers
const typeOf = (v) => SHOP_TYPES.find((t) => t.v === v) ?? SHOP_TYPES.at(-1)
const qById = Object.fromEntries(QUESTIONS.map((q) => [q.id, q]))
const getV = () => db.visits.find((v) => v.id === ui.vid)
const val = (v, id) => (v.answers[id]?.s === 'ok' ? v.answers[id].v : undefined)
const primary = () => getV()?.primary ?? db.prefs.primary

function ctxOf(v) {
  const a = (id) => val(v, id)
  return {
    type: v.shop.type,
    mode: { quick: 'quick', deep: 'deep' }[a('open_time')] ?? 'standard',
    a,
    has: (id, x) => { const r = a(id); return Array.isArray(r) && r.includes(x) },
  }
}
function visibleQs(v) {
  const c = ctxOf(v)
  const max = { quick: 1, standard: 2, deep: 3 }[c.mode]
  return QUESTIONS.filter((q) => (!q.when || q.when(c)) && (q.core ? 1 : q.deep ? 3 : 2) <= max)
}
function currentQ(v) {
  const list = visibleQs(v)
  let q = list.find((x) => x.id === v.cur)
  if (!q) {
    const gi = QUESTIONS.findIndex((x) => x.id === v.cur)
    q = list.find((x) => QUESTIONS.indexOf(x) >= gi) ?? list.at(-1)
  }
  return { q, list, i: list.indexOf(q) }
}

/** Bilingual label: chosen language big, the other one small underneath. */
function bi(o, cls = '') {
  const [a, b] = primary() === 'en' ? [o.en, o.hi] : [o.hi, o.en]
  return `<span class="bi ${cls}"><span class="p">${esc(a)}</span>${b && b !== a ? `<span class="s">${esc(b)}</span>` : ''}</span>`
}

const pad = (n) => String(n).padStart(2, '0')
const toLocal = (d) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`
const fmtDT = (s) => {
  const d = new Date(s)
  return isNaN(d) ? s : d.toLocaleString('en-IN', { weekday: 'short', day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
}
const fmtTS = (ts) => new Date(ts).toLocaleString('en-IN', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })
const isToday = (ts) => new Date(ts).toDateString() === new Date().toDateString()
const endOfToday = () => { const d = new Date(); d.setHours(23, 59, 59, 999); return d.getTime() }

const STATUS_TXT = { declined: 'Didn’t answer', dontknow: 'Doesn’t know', na: 'Not relevant', later: 'Ask owner later', noted: 'Note only' }
function answerText(q, x) {
  if (!x) return ''
  if (x.s !== 'ok') return STATUS_TXT[x.s] ?? x.s
  const v = x.v
  const other = x.other ? ` — ${x.other}` : ''
  switch (q.type) {
    case 'single': return (q.options.find((o) => o.v === v)?.en ?? v) + other
    case 'multi': return v.map((k) => q.options.find((o) => o.v === k)?.en ?? k).join('; ') + other
    case 'grid': return q.items.filter((it) => v[it.v] != null).map((it) => `${it.en}: ${q.levels.find((l) => l.v === v[it.v])?.en}`).join('; ')
    case 'datetime': return fmtDT(v)
    default: return String(v)
  }
}

const optsFor = (q, c) => (q.optFilter ? q.options.filter((op) => q.optFilter(c, op)) : q.options)
const itemsFor = (q, c) => (q.itemFilter ? q.items.filter((it) => q.itemFilter(c, it)) : q.items)
const scoreOf = (v) => scoreVisit(ctxOf(v), v.respondent)
const PRIORITY = { high: 'High priority', medium: 'Medium priority', low: 'Low priority' }

function followUpOf(v) {
  const s = val(v, 'c_followup') ?? val(v, 'comeback_when')
  return s ? new Date(s).getTime() : null
}
const outcomeOf = (v) => {
  const s = val(v, 'open_status')
  return { yes_now: null, busy_later: 'Come back', owner_away: 'Owner away', refused: 'Refused' }[s] ?? null
}

function toast(msg) {
  toastEl.textContent = msg
  toastEl.classList.add('show')
  clearTimeout(toast.t)
  toast.t = setTimeout(() => toastEl.classList.remove('show'), 2600)
}

function go(screen, extra = {}) {
  Object.assign(ui, { screen, sheet: null, noteOpen: false }, extra)
  render()
  window.scrollTo(0, 0)
}

function setAns(id, patch) {
  const v = getV()
  v.answers[id] = { ...(v.answers[id] ?? {}), ...patch, t: Date.now() }
  v.updatedAt = Date.now()
  save()
}

// ---------------------------------------------------------------- screens
function render() {
  const keep = ui.keepScroll ? window.scrollY : 0
  const screens = { home, setup, ask, summary, nearby, plan, insights, data }
  app.innerHTML = (screens[ui.screen] ?? home)() + sheet()
  if (ui.keepScroll) { window.scrollTo(0, keep); ui.keepScroll = false }
  const af = app.querySelector('[data-autofocus]')
  if (af && !('ontouchstart' in window)) af.focus()
}

const topbar = (title, back = 'home', right = '') => `
  <header class="bar">
    <button class="icon-btn" data-act="go" data-to="${back}" aria-label="Back">‹</button>
    <h1>${title}</h1>
    <div class="bar-right">${right}</div>
  </header>`

function home() {
  const vs = [...db.visits].sort((a, b) => b.updatedAt - a.updatedAt)
  const due = vs.filter((v) => !v.followDone && followUpOf(v) && followUpOf(v) <= endOfToday() + 86_400_000)
  const open = vs.filter((v) => v.status !== 'done')
  const done = vs.filter((v) => v.status === 'done')
  const hot = vs.filter((v) => val(v, 'c_lead') === 'hot').length
  const q = ui.query.trim().toLowerCase()
  const shown = q ? done.filter((v) => (v.shop.name + ' ' + (v.shop.area ?? '')).toLowerCase().includes(q)) : done
  return `
  <header class="hero">
    <div class="hero-top">
      <div class="logo" aria-hidden="true">कु</div>
      <div><h1>Kuber <span>कुबेर</span></h1><p>Shop visit assistant${db.prefs.city ? ' · ' + esc(db.prefs.city) : ''}</p></div>
    </div>
    <div class="stats">
      <div><b>${vs.filter((v) => isToday(v.createdAt)).length}</b><span>Today</span></div>
      <div><b>${vs.length}</b><span>Total visits</span></div>
      <div><b>${hot}</b><span>Hot leads</span></div>
      <div><b>${due.length}</b><span>Follow-ups</span></div>
    </div>
    ${syncBadge()}
    <button class="cta" data-act="newvisit">＋ Start a visit <small>नई विज़िट शुरू करें</small></button>
  </header>
  <main class="wrap">
    <div class="tiles">
      <button data-act="go" data-to="nearby"><i>📍</i><b>Nearby shops</b><small>पास की दुकानें</small></button>
      <button data-act="go" data-to="plan"><i>🗒️</i><b>To-visit list</b><small>${db.plan.filter((p) => !p.done).length} planned</small></button>
      <button data-act="go" data-to="insights"><i>📊</i><b>Insights</b><small>What shops told you</small></button>
      <button data-act="go" data-to="data"><i>💾</i><b>Backup & export</b><small>Excel / WhatsApp</small></button>
    </div>
    ${due.length ? `<h2 class="sec">Follow-ups due</h2>${due.map(visitCard).join('')}` : ''}
    ${open.length ? `<h2 class="sec">Unfinished</h2>${open.map(visitCard).join('')}` : ''}
    <div class="sec-row"><h2 class="sec">Visits</h2>${done.length > 4 ? `<input class="search" placeholder="Search" value="${esc(ui.query)}" data-in="query">` : ''}</div>
    ${shown.length ? shown.map(visitCard).join('') : `<div class="empty">${done.length ? 'No match.' : 'No visits yet. Tap <b>Start a visit</b> when you enter a shop.'}</div>`}
  </main>`
}

function visitCard(v) {
  const t = typeOf(v.shop.type)
  const lead = val(v, 'c_lead')
  const out = outcomeOf(v)
  const fu = followUpOf(v)
  const pills = [
    v.status === 'in_progress' ? '<span class="pill amber">In progress</span>' : '',
    v.status === 'ended' ? '<span class="pill amber">Ended early</span>' : '',
    out ? `<span class="pill">${out}</span>` : '',
    (() => { const sc = scoreOf(v); return sc ? `<span class="pill pr-${sc.label}">${sc.total} · ${sc.label}</span>` : '' })(),
    lead ? `<span class="pill ${lead}">${{ hot: '🔥 Hot', warm: 'Warm', cold: 'Cold' }[lead]}</span>` : '',
    fu && !v.followDone ? `<span class="pill ${fu < Date.now() ? 'red' : ''}">↻ ${fmtDT(new Date(fu))}</span>` : '',
  ].join('')
  return `<button class="vcard" data-act="openvisit" data-id="${v.id}">
    <span class="vicon">${t.icon}</span>
    <span class="vbody"><b>${esc(v.shop.name)}</b><small>${esc(t.en)}${v.shop.area ? ' · ' + esc(v.shop.area) : ''} · ${fmtTS(v.createdAt)}</small><span class="pills">${pills}</span></span>
    <span class="chev">›</span>
  </button>`
}

// ---------- setup
const INDORE_AREAS = ['Vijay Nagar', 'Palasia', 'Old Palasia', 'New Palasia', 'Rajwada', 'Sarafa', 'Chappan Dukan', 'Bhawarkua', 'Sapna Sangeeta', 'MG Road', 'AB Road', 'Annapurna', 'Sudama Nagar', 'Khajrana', 'Bengali Square', 'Scheme 54', 'Scheme 78', 'Nipania', 'Rajendra Nagar', 'Malharganj', 'Sindhi Colony', 'Saket', 'Geeta Bhawan', 'Tilak Nagar', 'Mhow Naka', 'Navlakha', 'LIG Square', 'Rau', 'Bicholi Mardana', 'Super Corridor', 'Silicon City', 'Kanadia Road', 'Musakhedi', 'Pardesipura', 'Jawahar Marg', 'Sneh Nagar']
const cityKey = (c) => (c ?? '').trim().toLowerCase()
function areasFor(city) {
  const k = cityKey(city)
  const used = [...db.visits.map((v) => [v.shop.city, v.shop.area]), ...db.plan.map((p) => [p.city, p.area])]
    .filter(([c, a]) => a && (!k || cityKey(c) === k)).map(([, a]) => a)
  return [...new Set([...used, ...(k === 'indore' ? INDORE_AREAS : [])])]
}
const knownCities = () => [...new Set([...db.visits.map((v) => v.shop.city), ...db.plan.map((p) => p.city)].filter(Boolean))]

// ---------- city: typed once, then the default; found from location when possible
const cityCache = {}
async function cityFrom(lat, lon) {
  const k = lat.toFixed(2) + ',' + lon.toFixed(2)
  if (cityCache[k]) return cityCache[k]
  const get = (u) => { const c = new AbortController(); const t = setTimeout(() => c.abort(), 8000); return fetch(u, { signal: c.signal }).then((r) => r.json()).finally(() => clearTimeout(t)) }
  let city = ''
  try { const d = await get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${lat}&longitude=${lon}&localityLanguage=en`); city = d.city || d.locality || '' } catch {}
  if (!city) {
    try {
      const a = (await get(`https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${lat}&lon=${lon}&zoom=10&accept-language=en`)).address ?? {}
      city = (a.city || a.town || a.village || a.state_district || '').replace(/\s+(Municipal Corporation|Nagar Nigam)$/i, '')
    } catch {}
  }
  if (!city.trim()) throw new Error('City not found')
  return (cityCache[k] = city.trim())
}
/**
 * Finds the city from the phone's location. The first time (no city saved yet) this
 * may show the location prompt; after that it only runs if location is already allowed,
 * and it never replaces a city that is already in the box: it only offers it.
 */
async function autoCity(pos = null) {
  const s = ui.setup
  if (!s || !navigator.geolocation) return
  if (!pos) {
    let state = 'prompt'
    try { state = (await navigator.permissions.query({ name: 'geolocation' })).state } catch {}
    if (state === 'denied' || (state !== 'granted' && db.prefs.city)) return
  }
  s.geo = { finding: true }; refreshCityHint()
  try {
    const p = pos ?? (await getPos(true))
    const city = await cityFrom(p.lat, p.lon)
    if (ui.setup !== s) return
    s.geo = { city }
    if (!s.city.trim()) {
      s.city = city; s.cityAuto = true
      const el = document.getElementById('scity'); if (el) el.value = city
    }
  } catch { if (ui.setup === s) s.geo = null }
  refreshCityHint()
}
function cityHint() {
  const s = ui.setup
  if (!s) return ''
  const g = s.geo
  const typed = s.city.trim()
  if (g?.finding) return '📍 Finding your city…'
  const lines = []
  if (g?.city && typed && cityKey(g.city) !== cityKey(typed)) lines.push(`📍 You seem to be in <b>${esc(g.city)}</b> · <button class="link" data-act="usecity">Use ${esc(g.city)}</button>`)
  else if (s.cityAuto && g?.city) lines.push('📍 Found from your location — change it if wrong')
  if (typed && db.prefs.city && cityKey(typed) !== cityKey(db.prefs.city)) lines.push(`Default city: ${esc(db.prefs.city)} · <button class="link" data-act="defcity">Make ${esc(typed)} my default</button>`)
  return lines.join('<br>')
}
function refreshCityHint() { const h = document.getElementById('city-hint'); if (h) h.innerHTML = cityHint() }

function setup() {
  const s = ui.setup
  const chips = (list, key) => list.map((o) => `<button class="chip ${s[key] === o.v ? 'on' : ''}" data-act="setpick" data-k="${key}" data-v="${o.v}">${esc(o.en)} <small>${esc(o.hi)}</small></button>`).join('')
  return `${topbar('New visit')}
  <main class="wrap form">
    <label class="lbl">Shop type <small>दुकान का प्रकार</small></label>
    <div class="types">
      ${SHOP_TYPES.map((t) => `<button class="type ${s.type === t.v ? 'on' : ''}" data-act="setpick" data-k="type" data-v="${t.v}"><i>${t.icon}</i><b>${esc(t.en)}</b><small>${esc(t.hi)}</small></button>`).join('')}
    </div>
    <label class="lbl" for="sname">Shop name <small>दुकान का नाम</small></label>
    <input id="sname" class="inp" value="${esc(s.name)}" data-in="setup" data-k="name" placeholder="e.g. Shree Ganesh Mishthan" autocomplete="off" ${s.name ? '' : 'data-autofocus'}>
    <div class="two">
      <div><label class="lbl" for="scity">City <small>शहर</small></label>
      <input id="scity" class="inp" value="${esc(s.city)}" data-in="setup" data-k="city" list="cities" placeholder="e.g. Jaipur" autocomplete="off">
      <datalist id="cities">${knownCities().map((c) => `<option value="${esc(c)}">`).join('')}</datalist></div>
      <div><label class="lbl" for="sarea">Area <small>इलाका</small></label>
      <input id="sarea" class="inp" value="${esc(s.area)}" data-in="setup" data-k="area" list="areas" placeholder="optional" autocomplete="off">
      <datalist id="areas">${areasFor(s.city).map((a) => `<option value="${esc(a)}">`).join('')}</datalist></div>
    </div>
    <div id="city-hint" class="cityhint">${cityHint()}</div>
    <label class="lbl">Talking to <small>किससे बात · optional</small></label>
    <div class="chips">${chips(RESPONDENTS, 'respondent')}</div>
    <label class="lbl">Owner’s language <small>भाषा · optional</small></label>
    <div class="chips">${chips(LANGS, 'language')}</div>
    <label class="lbl">Shop location <small>optional</small></label>
    ${s.lat ? `<div class="loc ok">📍 Location saved <button class="link" data-act="clearloc">Remove</button></div>` : `<button class="ghost-btn" data-act="setloc">📍 Save this shop’s location</button>`}
    <p class="err" id="setup-err"></p>
    <button class="primary big" data-act="startvisit">Start questions →</button>
  </main>`
}

// ---------- ask
function ask() {
  const v = getV()
  const { q, list, i } = currentQ(v)
  v.cur = q.id
  const x = v.answers[q.id]
  const sec = SECTIONS.find((s) => s.v === q.section)
  const ownerAsk = q.owner && v.respondent && v.respondent !== 'owner' && !q.you
  const pct = Math.round(((i + 1) / list.length) * 100)
  const last = i === list.length - 1
  return `
  <header class="bar ask-bar">
    <button class="icon-btn" data-act="pause" aria-label="Pause and go home">‹</button>
    <div class="ask-title"><b>${esc(v.shop.name)}</b><small>${esc(sec.en)} · ${i + 1} of ${list.length}</small></div>
    <button class="lang" data-act="lang" aria-label="Switch main language">${primary() === 'en' ? 'हिं' : 'EN'}</button>
    <button class="icon-btn" data-act="sheet" data-s="menu" aria-label="Menu">⋯</button>
  </header>
  <div class="progress"><i style="width:${pct}%"></i></div>
  <main class="wrap ask">
    <div class="badges">
      <span class="badge sec-${q.section}">${esc(sec.en)} · ${esc(sec.hi)}</span>
      ${q.you ? '<span class="badge you">For you — don’t ask</span>' : ''}
      ${ownerAsk ? '<span class="badge owner">Staff may not know</span>' : ''}
    </div>
    <h2 class="question">${bi(q, 'q')}</h2>
    ${q.tip ? `<div class="tip">💡 ${esc(q.tip)}</div>` : ''}
    ${ownerAsk ? `<div class="tip owner">If they don’t know, tap <b>Ask owner later</b>.</div>` : ''}
    <div class="answer">${answerUI(q, x)}</div>
    <div class="skips">
      ${(q.you ? [] : SKIPS).concat(ownerAsk ? [LATER] : []).map((s) => `<button class="skip ${x?.s === s.v ? 'on' : ''}" data-act="skip" data-v="${s.v}">${esc(s.en)}<small>${esc(s.hi)}</small></button>`).join('')}
    </div>
    ${ui.noteOpen || x?.note ? `<textarea class="inp note" rows="2" placeholder="Note — exact words, story, numbers…" data-in="note">${esc(x?.note ?? '')}</textarea>` : `<button class="link add-note" data-act="note">＋ Add note</button>`}
  </main>
  <footer class="foot">
    <button class="ghost-btn" data-act="back" ${i === 0 ? 'disabled' : ''}>← Back</button>
    <button class="primary" data-act="next">${last ? 'Finish visit ✓' : (x ? 'Next →' : 'Skip →')}</button>
  </footer>`
}

function answerUI(q, x) {
  const v = x?.s === 'ok' ? x.v : undefined
  switch (q.type) {
    case 'single':
      return `<div class="opts">${optsFor(q, ctxOf(getV())).map((o) => `<button class="opt ${v === o.v ? 'on' : ''}" data-act="pick" data-v="${o.v}">${bi(o)}<span class="tick">✓</span></button>`).join('')}</div>
        ${q.options.find((o) => o.v === v)?.other ? otherInput(x) : ''}`
    case 'multi':
      return `<p class="hint">Tap all that apply · जितने लागू हों</p>
        <div class="opts">${optsFor(q, ctxOf(getV())).map((o) => `<button class="opt ${v?.includes(o.v) ? 'on' : ''}" data-act="toggle" data-v="${o.v}">${bi(o)}<span class="tick">✓</span></button>`).join('')}</div>
        ${q.options.some((o) => o.other && v?.includes(o.v)) ? otherInput(x) : ''}`
    case 'text':
      return `<textarea class="inp big-text" rows="4" data-in="text" placeholder="Type here, or use the 🎤 on your keyboard" data-autofocus>${esc(v ?? '')}</textarea>`
    case 'number':
      return `<input class="inp num" inputmode="numeric" data-in="num" value="${esc(v ?? '')}" placeholder="Number" data-autofocus>
        <div class="chips">${(q.quick ?? []).map((n) => `<button class="chip ${v === n ? 'on' : ''}" data-act="numq" data-v="${n}">${n}</button>`).join('')}</div>`
    case 'phone': {
      const okNum = !v || /^[6-9]\d{9}$/.test(v)
      return `<input class="inp num" type="tel" inputmode="tel" maxlength="10" data-in="phone" value="${esc(v ?? '')}" placeholder="10-digit mobile" data-autofocus>
        <p class="hint ${okNum ? '' : 'warn'}" id="phone-hint">${okNum ? 'Saved only on this phone.' : 'Check the number — should be 10 digits starting 6–9.'}</p>`
    }
    case 'datetime': {
      const now = new Date()
      const at = (days, h) => { const d = new Date(now); d.setDate(d.getDate() + days); d.setHours(h, 0, 0, 0); return d }
      const nextDow = (dow) => { const d = new Date(now); d.setDate(d.getDate() + ((dow - d.getDay() + 7) % 7 || 7)); d.setHours(16, 0, 0, 0); return d }
      const picks = [
        ['In 2 hours', new Date(now.getTime() + 2 * 3_600_000)],
        now.getHours() < 16 ? ['Today 5 pm', at(0, 17)] : null,
        ['Tomorrow 4 pm', at(1, 16)],
        ['Saturday 4 pm', nextDow(6)],
        ['Sunday 4 pm', nextDow(0)],
        ['In 1 week', at(7, 16)],
        ['In 3 weeks', at(21, 16)],
      ].filter(Boolean)
      return `<div class="chips">${picks.map(([l, d]) => `<button class="chip ${v === toLocal(d) ? 'on' : ''}" data-act="dtq" data-v="${toLocal(d)}">${l}</button>`).join('')}</div>
        <input class="inp" type="datetime-local" data-in="dt" value="${esc(v ?? '')}">
        ${v ? `<p class="hint">→ ${fmtDT(v)}</p>` : ''}`
    }
    case 'grid': {
      const r = v ?? {}
      return `<div class="rates">${itemsFor(q, ctxOf(getV())).map((it) => `
        <div class="rate"><div class="rate-name">${bi(it)}</div>
          <div class="seg" style="--n:${q.levels.length}">${q.levels.map((l) => `<button class="${r[it.v] === l.v ? 'on lv' + l.tone : ''}" data-act="rate" data-item="${it.v}" data-v="${l.v}">${esc(primary() === 'en' ? l.en : l.hi)}</button>`).join('')}</div>
        </div>`).join('')}</div>`
    }
  }
  return ''
}
const otherInput = (x) => `<input class="inp" data-in="other" value="${esc(x?.other ?? '')}" placeholder="Write details · विवरण लिखें" data-autofocus>`

// ---------- summary
function summary() {
  const v = getV()
  if (!v) return home()
  const t = typeOf(v.shop.type)
  const phone = val(v, 'c_phone')
  const name = val(v, 'c_name')
  const fu = followUpOf(v)
  const qs = visibleQs(v)
  const unasked = qs.filter((q) => !v.answers[q.id]).length
  const groups = SECTIONS.map((s) => {
    const rows = QUESTIONS.filter((q) => q.section === s.v && v.answers[q.id])
    if (!rows.length) return ''
    return `<section class="card"><h3>${esc(s.en)} <small>${esc(s.hi)}</small></h3>
      ${rows.map((q) => { const x = v.answers[q.id]; return `<button class="ans" data-act="editq" data-id="${q.id}">
        <small>${esc(q.en)}</small><b class="${x.s !== 'ok' ? 'muted' : ''}">${esc(answerText(q, x))}</b>${x.note ? `<em>“${esc(x.note)}”</em>` : ''}</button>` }).join('')}
    </section>`
  }).join('')
  const sc = scoreOf(v)
  const meter = (k, n) => `<div class="meter"><span>${k}</span><i><b style="width:${n}%"></b></i><em>${n}</em></div>`
  const scoreCard = sc ? `<section class="card score ${sc.label}">
      <div class="score-top"><div><small>Does this shop need us?</small><h3>${PRIORITY[sc.label]}</h3></div><div class="score-num">${sc.total}<small>/100</small></div></div>
      ${meter('Need', sc.need)}${meter('Fit', sc.fit)}${meter('Ready', sc.ready)}
      ${sc.why.length ? `<ul class="why">${sc.why.map((w) => `<li>${esc(w)}</li>`).join('')}</ul>` : '<p class="hint">Ask more questions to improve this score.</p>'}
      <p class="hint">Need = how much their problems hurt · Fit = how well our POS suits them · Ready = how soon they could start</p>
    </section>` : ''
  const msg = `नमस्ते${name ? ' ' + name + ' जी' : ''}, आज ${v.shop.name} पर समय देने के लिए बहुत धन्यवाद 🙏 जैसे ही बिलिंग सॉफ़्टवेयर का डेमो तैयार होगा, हम आपको दिखाने ज़रूर आएँगे।`
  return `${topbar('Visit')}
  <main class="wrap">
    <section class="card head-card">
      <div class="hc-top"><span class="vicon big">${t.icon}</span><div><h2>${esc(v.shop.name)}</h2><small>${esc(t.en)}${v.shop.area ? ' · ' + esc(v.shop.area) : ''} · ${fmtTS(v.createdAt)}</small></div></div>
      <div class="pills">${v.status === 'done' ? '<span class="pill green">Completed</span>' : `<span class="pill amber">${v.status === 'ended' ? 'Ended early' + (v.endReason ? ' — ' + esc(v.endReason) : '') : 'In progress'}</span>`}
        ${outcomeOf(v) ? `<span class="pill">${outcomeOf(v)}</span>` : ''}
        ${val(v, 'c_lead') ? `<span class="pill ${val(v, 'c_lead')}">${{ hot: '🔥 Hot', warm: 'Warm', cold: 'Cold' }[val(v, 'c_lead')]}</span>` : ''}
        ${v.respondent ? `<span class="pill">Talked to ${esc(RESPONDENTS.find((r) => r.v === v.respondent)?.en)}</span>` : ''}</div>
      <div class="actions">
        <button class="primary" data-act="resume">${v.status === 'done' ? 'Edit answers' : 'Continue visit →'}</button>
        ${phone ? `<a class="ghost-btn" href="https://wa.me/91${phone}?text=${encodeURIComponent(msg)}" target="_blank" rel="noopener">WhatsApp thanks</a><a class="ghost-btn" href="tel:${phone}">Call</a>` : ''}
        ${v.shop.lat ? `<a class="ghost-btn" href="https://www.google.com/maps/dir/?api=1&destination=${v.shop.lat},${v.shop.lon}" target="_blank" rel="noopener">Directions</a>` : ''}
      </div>
      ${fu ? `<div class="fu ${v.followDone ? 'done' : ''}">↻ Follow up: <b>${fmtDT(new Date(fu))}</b> ${v.followDone ? '· done ✓' : `<button class="link" data-act="fudone">Mark done</button>`}</div>` : ''}
      ${unasked ? `<p class="hint">${unasked} question${unasked > 1 ? 's' : ''} not asked yet.</p>` : ''}
    </section>
    ${scoreCard}
    ${groups || '<div class="empty">No answers yet.</div>'}
    <button class="link danger del" data-act="delvisit">Delete this visit</button>
  </main>`
}

// ---------- nearby (OpenStreetMap)
const OSM_TYPE = { confectionery: 'sweets', sweets: 'sweets', bakery: 'bakery', pastry: 'bakery', deli: 'namkeen', dairy: 'sweets', beverages: 'juice', cafe: 'cafe', restaurant: 'restaurant', fast_food: 'qsr', ice_cream: 'juice', food_court: 'qsr' }
const NEAR_FILTERS = [['all', 'All'], ['sweet', 'Sweets & bakery'], ['cafe', 'Cafes'], ['rest', 'Restaurants'], ['fast', 'Fast food & juice']]
const inFilter = (f, t) => f === 'all' || (f === 'sweet' && ['sweets', 'bakery', 'namkeen'].includes(t)) || (f === 'cafe' && t === 'cafe') || (f === 'rest' && ['restaurant', 'dhaba'].includes(t)) || (f === 'fast' && ['qsr', 'juice'].includes(t))
const dist = (a, b) => {
  const R = 6371e3, r = Math.PI / 180
  const x = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2
  return 2 * R * Math.asin(Math.sqrt(x))
}
const fmtDist = (m) => (m < 1000 ? `${Math.round(m / 10) * 10} m` : `${(m / 1000).toFixed(1)} km`)

const GM_CATS = [['🍬', 'Sweet shops', 'मिठाई', 'sweet shop'], ['🥨', 'Namkeen', 'नमकीन', 'namkeen shop'], ['🥐', 'Bakeries', 'बेकरी', 'bakery'], ['☕', 'Cafes', 'कैफ़े', 'cafe'], ['🍽️', 'Restaurants', 'रेस्टोरेंट', 'restaurant'], ['🍔', 'Fast food', 'फ़ास्ट फ़ूड', 'fast food']]

function nearby() {
  const n = ui.near
  const visited = new Set(db.visits.map((v) => v.shop.osm).filter(Boolean))
  const planned = new Set(db.plan.map((p) => p.osm).filter(Boolean))
  const list = n.list.filter((p) => inFilter(n.filter, p.type))
  const gm = (term) => n.pos
    ? `https://www.google.com/maps/search/${encodeURIComponent(term)}/@${n.pos.lat},${n.pos.lon},16z`
    : `https://www.google.com/maps/search/${encodeURIComponent(term + ' near me')}`
  let osm = ''
  if (n.status === 'locating') osm = `<div class="empty"><span class="spin"></span> Getting your location…</div>`
  if (n.status === 'loading') osm = `<div class="empty"><span class="spin"></span> Looking for shops on OpenStreetMap…</div>`
  if (n.status === 'error') osm = `<div class="empty err">${esc(n.err)}</div>`
  if (n.status === 'done') {
    osm = !n.list.length
      ? `<p class="hint">${n.osmFailed ? 'The free map list is not responding right now — use the Google Maps buttons above.' : 'No shops listed here on OpenStreetMap — use the Google Maps buttons above.'}</p>`
      : `<div class="chips filt">${NEAR_FILTERS.map(([k, l]) => `<button class="chip ${n.filter === k ? 'on' : ''}" data-act="nfilter" data-v="${k}">${l}</button>`).join('')}</div>
    <p class="hint">${list.length} places within ${fmtDist(n.radius)}. Small shops are often missing here.</p>
    ${list.map((p) => `<div class="place">
      <span class="vicon">${typeOf(p.type).icon}</span>
      <div class="pbody"><b>${esc(p.name)}</b><small>${esc(typeOf(p.type).en)} · ${fmtDist(p.d)}${visited.has(p.osm) ? ' · <span class="ok">visited ✓</span>' : ''}</small></div>
      <div class="pact">
        <button class="mini primary" data-act="nstart" data-osm="${p.osm}">Visit</button>
        <button class="mini" data-act="nplan" data-osm="${p.osm}" ${planned.has(p.osm) ? 'disabled' : ''}>${planned.has(p.osm) ? 'Planned' : '+ Plan'}</button>
        <a class="mini" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">Go</a>
      </div></div>`).join('') || '<div class="empty">Nothing in this filter. Try a bigger distance.</div>'}`
  }
  return `${topbar('Nearby shops')}
  <main class="wrap">
    <p class="hint">Tap a type — Google Maps opens with those shops around you. When you enter one, come back and tap <b>Start a visit</b>.</p>
    <div class="gm-grid">${GM_CATS.map(([i, en, hi, term]) => `<a class="gm" href="${gm(term)}" target="_blank" rel="noopener"><i>${i}</i><b>${en}</b><small>${hi}</small><span>Google Maps ↗</span></a>`).join('')}</div>
    <h2 class="sec">List them here (OpenStreetMap · beta)</h2>
    <div class="chips">${[500, 1000, 2000, 3000].map((r) => `<button class="chip ${n.radius === r ? 'on' : ''}" data-act="nradius" data-v="${r}">${fmtDist(r)}</button>`).join('')}</div>
    <button class="ghost-btn big" data-act="nfind">${n.status === 'done' ? '↻ Search again here' : '📍 Use my location'}</button>
    ${osm}
  </main>`
}

function getPos(quick = false) {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('This phone/browser cannot share location.'))
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: +p.coords.latitude.toFixed(6), lon: +p.coords.longitude.toFixed(6) }),
      (e) => rej(new Error(e.code === 1 ? 'Location permission denied. Allow location for this site in your browser settings.' : 'Could not get location. Turn on GPS and try again.')),
      quick ? { enableHighAccuracy: false, timeout: 12000, maximumAge: 60000 } : { enableHighAccuracy: true, timeout: 15000, maximumAge: 60000 },
    )
  })
}

async function findNearby() {
  const n = ui.near
  try {
    n.status = 'locating'; render()
    n.pos = await getPos()
    n.status = 'loading'; render()
    const { lat, lon } = n.pos
    const around = `(around:${n.radius},${lat},${lon})`
    const query = `[out:json][timeout:25];(nwr${around}["amenity"~"^(restaurant|cafe|fast_food|ice_cream|food_court)$"];nwr${around}["shop"~"^(confectionery|sweets|bakery|pastry|deli|dairy|beverages)$"];);out center tags 200;`
    let json = null
    for (const url of ['https://overpass-api.de/api/interpreter', 'https://overpass.private.coffee/api/interpreter', 'https://maps.mail.ru/osm/tools/overpass/api/interpreter']) {
      try {
        const r = await fetch(url, { method: 'POST', body: new URLSearchParams({ data: query }) })
        if (r.ok) { json = await r.json(); if (Array.isArray(json?.elements)) break; json = null }
      } catch {}
    }
    n.osmFailed = !json
    n.list = (json?.elements ?? [])
      .map((e) => {
        const t = e.tags ?? {}
        const p = { lat: e.lat ?? e.center?.lat, lon: e.lon ?? e.center?.lon }
        return { osm: `${e.type}/${e.id}`, name: t.name || t['name:en'] || t['name:hi'], type: OSM_TYPE[t.shop] ?? OSM_TYPE[t.amenity] ?? 'other', ...p, d: dist(n.pos, p) }
      })
      .filter((p) => p.name && p.lat)
      .sort((a, b) => a.d - b.d)
    n.status = 'done'
  } catch (e) {
    n.status = 'error'; n.err = e.message
  }
  render()
}

// ---------- plan
function plan() {
  const f = ui.planForm
  const items = [...db.plan].sort((a, b) => a.done - b.done || (a.area ?? '').localeCompare(b.area ?? ''))
  const areas = [...new Set(items.filter((p) => !p.done).map((p) => p.area || 'No area'))]
  return `${topbar('To-visit list', 'home', `<button class="lang" data-act="planadd">＋ Add</button>`)}
  <main class="wrap">
    ${f ? `<section class="card form">
      <label class="lbl">Shop name</label><input class="inp" data-in="plan" data-k="name" value="${esc(f.name)}" data-autofocus>
      <label class="lbl">Type</label><div class="chips">${SHOP_TYPES.map((t) => `<button class="chip ${f.type === t.v ? 'on' : ''}" data-act="planpick" data-v="${t.v}">${t.icon} ${esc(t.en)}</button>`).join('')}</div>
      <label class="lbl">City</label><input class="inp" data-in="plan" data-k="city" value="${esc(f.city)}" list="cities2" placeholder="e.g. Jaipur"><datalist id="cities2">${knownCities().map((c) => `<option value="${esc(c)}">`).join('')}</datalist>
      <label class="lbl">Area</label><input class="inp" data-in="plan" data-k="area" value="${esc(f.area)}" list="areas2"><datalist id="areas2">${areasFor(db.prefs.city).map((a) => `<option value="${esc(a)}">`).join('')}</datalist>
      <label class="lbl">Note (who you know there, timing…)</label><input class="inp" data-in="plan" data-k="note" value="${esc(f.note)}">
      <div class="actions"><button class="ghost-btn" data-act="plancancel">Cancel</button><button class="primary" data-act="plansave">Add to list</button></div>
    </section>` : ''}
    ${!items.length && !f ? '<div class="empty">Add the shops from your list here, or tap <b>+ Plan</b> on Nearby shops. Group them by area to plan your route.</div>' : ''}
    ${areas.map((a) => `<h2 class="sec">${esc(a)}</h2>${items.filter((p) => !p.done && (p.area || 'No area') === a).map(planRow).join('')}`).join('')}
    ${items.some((p) => p.done) ? `<h2 class="sec">Visited</h2>${items.filter((p) => p.done).map(planRow).join('')}` : ''}
  </main>`
}
const planRow = (p) => `<div class="place ${p.done ? 'faded' : ''}">
  <span class="vicon">${typeOf(p.type).icon}</span>
  <div class="pbody"><b>${esc(p.name)}</b><small>${esc(typeOf(p.type).en)}${p.note ? ' · ' + esc(p.note) : ''}</small></div>
  <div class="pact">
    ${p.done ? '<span class="ok">✓</span>' : `<button class="mini primary" data-act="pstart" data-id="${p.id}">Visit</button>`}
    ${p.lat ? `<a class="mini" href="https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}" target="_blank" rel="noopener">Go</a>` : `<a class="mini" href="https://www.google.com/maps/search/${encodeURIComponent([p.name, p.area, p.city || db.prefs.city].filter(Boolean).join(' '))}" target="_blank" rel="noopener">Map</a>`}
    <button class="mini" data-act="pdel" data-id="${p.id}" aria-label="Remove">×</button>
  </div></div>`

// ---------- insights
function insights() {
  const vs = db.visits
  const talked = vs.filter((v) => val(v, 'open_status') === 'yes_now')
  const count = (id, pool = talked) => {
    const q = qById[id]
    const m = new Map()
    let n = 0
    for (const v of pool) {
      const x = val(v, id)
      if (x == null) continue
      n++
      for (const k of Array.isArray(x) ? x : [x]) m.set(k, (m.get(k) ?? 0) + 1)
    }
    const opts = q.options ?? []
    return { n, rows: [...m].map(([k, c]) => ({ label: opts.find((o) => o.v === k)?.en ?? k, n: c })).sort((a, b) => b.n - a.n) }
  }
  const typeRows = { n: vs.length, rows: SHOP_TYPES.map((t) => ({ label: `${t.icon} ${t.en}`, n: vs.filter((v) => v.shop.type === t.v).length })).filter((r) => r.n).sort((a, b) => b.n - a.n) }
  const must = { n: talked.filter((v) => val(v, 'w_rate')).length, rows: RATE_ITEMS.map((it) => ({ label: it.en, n: talked.filter((v) => val(v, 'w_rate')?.[it.v] === 2).length })).filter((r) => r.n).sort((a, b) => b.n - a.n) }
  const probRows = (() => {
    const pool = talked.filter((v) => val(v, 'p_problems'))
    const rows = PROBLEMS.filter((p) => p.v !== 'none').map((p) => {
      const n = pool.filter((v) => val(v, 'p_problems').includes(p.v)).length
      const daily = pool.filter((v) => val(v, 'p_freq')?.[p.v] === 3).length
      return { label: p.en + (daily ? ` · ${daily} daily` : ''), n }
    }).filter((r) => r.n).sort((a, b) => b.n - a.n)
    return { n: pool.length, rows }
  })()
  const ranked = talked.map((v) => ({ v, sc: scoreOf(v) })).filter((x) => x.sc).sort((a, b) => b.sc.total - a.sc.total)
  const quotes = talked.flatMap((v) => ['w_one', 'cur_pain_story', 'p_story', 'w_dealbreaker'].map((id) => val(v, id) && { shop: v.shop.name, id, text: val(v, id) }).filter(Boolean))
  const leads = vs.filter((v) => ['hot', 'warm'].includes(val(v, 'c_lead')) || ['yes', 'maybe'].includes(val(v, 'c_pilot')))
  const pilotYes = talked.filter((v) => ['yes', 'maybe'].includes(val(v, 'c_pilot'))).length

  const bars = (title, hi, d, note = '') => {
    if (!d.rows.length) return ''
    const max = Math.max(...d.rows.map((r) => r.n))
    return `<section class="card chart"><h3>${title} <small>${hi}</small></h3>
      <table class="bars"><tbody>${d.rows.map((r) => `<tr title="${esc(r.label)}: ${r.n} of ${d.n}">
        <th scope="row">${esc(r.label)}</th>
        <td><span class="bar" style="width:${Math.max(4, (r.n / max) * 100)}%"></span></td>
        <td class="num">${r.n}</td></tr>`).join('')}</tbody></table>
      <p class="hint">${note || `Out of ${d.n} shop${d.n === 1 ? '' : 's'} that answered`}</p></section>`
  }
  if (!vs.length) return `${topbar('Insights')}<main class="wrap"><div class="empty">Insights appear after your first visits.</div></main>`
  return `${topbar('Insights')}
  <main class="wrap">
    <div class="kpis">
      <div><b>${vs.length}</b><span>Visits</span></div>
      <div><b>${talked.length}</b><span>Talked</span></div>
      <div><b>${pilotYes}</b><span>Want a demo</span></div>
      <div><b>${vs.filter((v) => val(v, 'c_lead') === 'hot').length}</b><span>Hot leads</span></div>
    </div>
    ${ranked.length ? `<section class="card"><h3>Shops that need us most <small>किसे सबसे ज़्यादा ज़रूरत</small></h3>
      ${ranked.slice(0, 10).map(({ v, sc }, i) => `<button class="rank" data-act="openvisit" data-id="${v.id}">
        <span class="rk">${i + 1}</span><span class="rbody"><b>${esc(v.shop.name)}</b><small>${esc(typeOf(v.shop.type).en)} · Need ${sc.need} · Fit ${sc.fit} · Ready ${sc.ready}</small></span>
        <span class="pill pr-${sc.label}">${sc.total}</span></button>`).join('')}
      <p class="hint">Score = 40% need + 30% fit + 30% ready. Tap a shop to see why.</p>
    </section>` : ''}
    ${leads.length ? `<section class="card"><h3>Your leads <small>पायलट के लिए</small></h3>
      ${leads.map((v) => { const ph = val(v, 'c_phone'); const fu = followUpOf(v); return `<div class="lead">
        <button class="link" data-act="openvisit" data-id="${v.id}"><b>${esc(v.shop.name)}</b></button>
        <small>${esc(typeOf(v.shop.type).en)} · ${{ hot: '🔥 Hot', warm: 'Warm', cold: 'Cold' }[val(v, 'c_lead')] ?? ''} ${fu ? '· ↻ ' + fmtDT(new Date(fu)) : ''}</small>
        ${ph ? `<a class="mini" href="https://wa.me/91${ph}" target="_blank" rel="noopener">WhatsApp</a>` : ''}</div>` }).join('')}
    </section>` : ''}
    ${bars('Shops visited', 'दुकानें', typeRows, `${vs.length} visits in total`)}
    ${bars('Billing system now', 'अभी का सिस्टम', count('cur_system'))}
    ${bars('Problems shops face', 'दुकानों की परेशानियाँ', probRows)}
    ${bars('Problem that hurts most', 'सबसे बड़ी तकलीफ़', count('p_worst'))}
    ${bars('What it costs them', 'नुकसान', count('p_cost'))}
    ${bars('Complaints about current software', 'अभी के सॉफ़्टवेयर से शिकायत', count('cur_pain'))}
    ${bars('Must-have features', 'बहुत ज़रूरी', must, `Shops that rated it “Must have”, out of ${must.n}`)}
    ${bars('Paying per year now', 'अभी सालाना ख़र्च', count('cur_cost'))}
    ${bars('Renewal due', 'रिन्यूअल कब', count('cur_renewal'))}
    ${bars('Fair monthly price', 'महीने का सही दाम', count('b_price'))}
    ${bars('What builds trust', 'भरोसा कैसे', count('b_trust'))}
    ${bars('When they could start', 'कब शुरू', count('b_when'))}
    ${bars('Who advises them', 'किसकी सलाह', count('b_influencer'))}
    ${bars('Evening report wanted', 'शाम की रिपोर्ट', count('d_report_want'))}
    ${bars('Support they want', 'मदद कैसे', count('w_support'))}
    ${bars('Internet at the shop', 'इंटरनेट', count('t_internet'))}
    ${bars('Internet goes off', 'इंटरनेट बंद', count('t_net_down'))}
    ${bars('Devices at the counter', 'मशीनें', count('t_device'))}
    ${bars('Owner at the shop', 'मालिक दुकान पर', count('pf_owner_present'))}
    ${bars('Staff size', 'स्टाफ़', count('pf_staff'))}
    ${bars('Why no software', 'सॉफ़्टवेयर क्यों नहीं', count('man_why'))}
    ${bars('Bills per day', 'रोज़ के बिल', count('d_bills'))}
    ${bars('Language wanted', 'भाषा', count('d_lang_pref'))}
    ${bars('Sell by weight', 'वज़न से बिक्री', count('sw_weight'))}
    ${quotes.length ? `<section class="card"><h3>In their words <small>उनके शब्दों में</small></h3>
      ${quotes.map((q) => `<blockquote>“${esc(q.text)}”<cite>${esc(q.shop)} · ${{ w_one: 'one thing to change', w_dealbreaker: 'would stop them' }[q.id] ?? 'their story'}</cite></blockquote>`).join('')}</section>` : ''}
  </main>`
}

// ---------- data
function data() {
  return `${topbar('Backup & export')}
  <main class="wrap">
    ${syncCard()}
    <section class="card">
      <h3>Files & backup</h3>
      <p class="hint">${db.visits.length} visits · ${db.plan.length} planned shops. Export after every visit day, so nothing is lost if the phone is reset.</p>
      <div class="stack">
        <button class="primary big" data-act="csv">📄 Export for Excel / Google Sheets</button>
        <button class="ghost-btn" data-act="sharecsv">📤 Share the sheet (WhatsApp, Drive…)</button>
        <button class="ghost-btn" data-act="json">💾 Download full backup</button>
        <button class="ghost-btn" data-act="import">♻️ Restore / merge a backup</button>
        <input type="file" id="importfile" accept="application/json,.json" hidden>
      </div>
    </section>
    <section class="card">
      <h3>Danger zone</h3>
      <button class="link danger" data-act="wipe">Delete all data on this phone</button>
      ${sync.url ? '<p class="hint">Your Google Sheet copy is not touched.</p>' : ''}
    </section>
  </main>`
}

function csvHeader() {
  const cols = ['Visit ID', 'Date', 'Visited by', 'Status', 'Ended because', 'Shop', 'Type', 'City', 'Area', 'Latitude', 'Longitude', 'Talked to', 'Language', 'Mode', 'Priority', 'Score', 'Need', 'Fit', 'Ready', 'Why']
  for (const q of QUESTIONS) {
    if (q.type === 'grid') q.items.filter((it) => it.v !== 'none').forEach((it) => cols.push(`${q.id}.${it.v} — ${it.en}`))
    else cols.push(`${q.id} — ${q.en}`)
  }
  cols.push('Question notes')
  return cols
}
const sheetDate = (ts) => { const d = new Date(ts); return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())} ${pad(d.getHours())}:${pad(d.getMinutes())}` }
function csvRow(v, dateFmt = (ts) => new Date(ts).toLocaleString('en-IN')) {
  const c = ctxOf(v)
  const r = [v.id, dateFmt(v.createdAt), v.by || db.prefs.by || '', v.status, v.endReason ?? '', v.shop.name, typeOf(v.shop.type).en, v.shop.city ?? '', v.shop.area ?? '', v.shop.lat ?? '', v.shop.lon ?? '',
    RESPONDENTS.find((x) => x.v === v.respondent)?.en ?? '', LANGS.find((x) => x.v === v.language)?.en ?? '', c.mode]
  const sc = scoreOf(v)
  r.push(sc ? sc.label : '', sc?.total ?? '', sc?.need ?? '', sc?.fit ?? '', sc?.ready ?? '', sc?.why.join('; ') ?? '')
  for (const q of QUESTIONS) {
    const x = v.answers[q.id]
    if (q.type === 'grid') q.items.filter((it) => it.v !== 'none').forEach((it) => r.push(x?.s === 'ok' && x.v[it.v] != null ? q.levels.find((l) => l.v === x.v[it.v])?.en : x && x.s !== 'ok' ? STATUS_TXT[x.s] : ''))
    else r.push(answerText(q, x))
  }
  r.push(QUESTIONS.filter((q) => v.answers[q.id]?.note).map((q) => `${q.id}: ${v.answers[q.id].note}`).join(' | '))
  return r
}
function csvText() {
  const cell = (s) => `"${String(s ?? '').replace(/"/g, '""')}"`
  const rows = db.visits.map((v) => csvRow(v).map(cell).join(','))
  return '\ufeff' + [csvHeader().map(cell).join(','), ...rows].join('\r\n')
}
const stamp = () => new Date().toISOString().slice(0, 10)
function download(blob, name) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(blob)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 2000)
}

// ---------------------------------------------------------------- sheets
function sheet() {
  if (!ui.sheet) return ''
  const v = getV()
  let inner = ''
  if (ui.sheet === 'menu' && v) {
    const list = visibleQs(v)
    const talking = val(v, 'open_status') === 'yes_now'
    const mode = ctxOf(v).mode
    inner = `<h3>Jump to</h3>
      ${SECTIONS.map((s) => { const qs = list.filter((q) => q.section === s.v); if (!qs.length) return ''; const done = qs.filter((q) => v.answers[q.id]).length
        return `<button class="sheet-row" data-act="jump" data-s="${s.v}"><span>${esc(s.en)} <small>${esc(s.hi)}</small></span><span class="cnt ${done === qs.length ? 'full' : ''}">${done}/${qs.length}</span></button>` }).join('')}
      ${talking ? `<h3 class="sheet-sub">Visit length</h3><div class="seg modes" style="--n:3">${[['quick', '5–7 min'], ['standard', '15–20 min'], ['deep', '25–30 min']].map(([k, l]) => `<button class="${mode === k ? 'on lv2' : ''}" data-act="mode" data-v="${k}">${l}</button>`).join('')}</div>` : ''}
      <button class="sheet-row" data-act="pause"><span>Pause — continue later</span><span>⏸</span></button>
      <button class="sheet-row danger" data-act="sheet" data-s="end"><span>End visit early</span><span>■</span></button>`
  }
  if (ui.sheet === 'end') {
    const reasons = [['Customer rush — owner got busy', 'ग्राहक आ गए'], ['Owner had to leave', 'मालिक को जाना पड़ा'], ['Owner didn’t want to continue', 'आगे बात नहीं करनी थी'], ['I had to leave', 'मुझे जाना पड़ा']]
    inner = `<h3>Why is the visit ending?</h3><p class="hint">Answers so far are saved. You can continue later.</p>
      ${reasons.map(([en, hi]) => `<button class="sheet-row" data-act="endvisit" data-v="${esc(en)}"><span>${esc(en)} <small>${esc(hi)}</small></span></button>`).join('')}`
  }
  return `<div class="overlay" data-act="closesheet"><div class="sheet" role="dialog" aria-modal="true">${inner}<button class="ghost-btn full" data-act="closesheet">Close</button></div></div>`
}

// ---------------------------------------------------------------- actions
function next() {
  const v = getV()
  const { i, q } = currentQ(v)
  const x = v.answers[q.id]
  if (x?.s === 'ok' && typeof x.v === 'string' && ['text', 'phone'].includes(q.type)) {
    if (!x.v.trim()) delete v.answers[q.id]
    else x.v = x.v.trim()
  }
  ui.noteOpen = false
  const list2 = visibleQs(v)
  const idx = list2.indexOf(q)
  if ((idx >= 0 ? idx : i) >= list2.length - 1) return finish()
  v.cur = list2[(idx >= 0 ? idx : i) + 1].id
  save()
  render()
  window.scrollTo(0, 0)
}
function finish() {
  const v = getV()
  v.status = 'done'
  v.finishedAt = v.finishedAt ?? Date.now()
  v.updatedAt = Date.now()
  if (v.planId) { const p = db.plan.find((p) => p.id === v.planId); if (p) p.done = true }
  save()
  toast('Visit saved ✓ धन्यवाद!')
  go('summary')
}

function newVisit(prefill = {}) {
  ui.setup = { type: '', name: '', city: db.prefs.city ?? '', area: '', respondent: '', language: '', lat: null, lon: null, osm: null, planId: null, ...prefill }
  go('setup')
  autoCity()
}

const actions = {
  go: (d) => go(d.to),
  newvisit: () => newVisit(),
  openvisit: (d) => go('summary', { vid: d.id }),
  setpick: (d) => { ui.setup[d.k] = ui.setup[d.k] === d.v ? '' : d.v; ui.keepScroll = true; render() },
  setloc: async () => {
    try { const p = await getPos(); Object.assign(ui.setup, p); ui.keepScroll = true; render(); autoCity(p) } catch (e) { toast(e.message) }
  },
  usecity: () => {
    const s = ui.setup; s.city = s.geo.city; s.cityAuto = true
    const el = document.getElementById('scity'); if (el) el.value = s.city
    refreshCityHint()
  },
  defcity: () => { db.prefs.city = ui.setup.city.trim(); save(); refreshCityHint(); toast(`${db.prefs.city} is now your default city`) },
  clearloc: () => { ui.setup.lat = ui.setup.lon = null; ui.keepScroll = true; render() },
  startvisit: () => {
    const s = ui.setup
    const err = !s.type ? 'Choose the shop type.' : !s.name.trim() ? 'Enter the shop name.' : ''
    if (err) { document.getElementById('setup-err').textContent = err; return }
    if (s.city.trim() && !db.prefs.city) db.prefs.city = s.city.trim()
    const v = {
      id: uid(), createdAt: Date.now(), updatedAt: Date.now(), status: 'in_progress',
      shop: { name: s.name.trim(), type: s.type, city: s.city.trim(), area: s.area.trim(), lat: s.lat, lon: s.lon, osm: s.osm },
      respondent: s.respondent, language: s.language, primary: s.language === 'english' ? 'en' : 'hi',
      answers: {}, cur: 'open_status', planId: s.planId, by: db.prefs.by ?? '',
    }
    db.visits.push(v)
    save()
    go('ask', { vid: v.id })
  },
  pick: (d) => {
    if (ui.advancing) return
    const v = getV(); const { q } = currentQ(v)
    const opt = q.options.find((o) => o.v === d.v)
    setAns(q.id, { v: d.v, s: 'ok', ...(opt.other ? {} : { other: undefined }) })
    ui.keepScroll = true
    render()
    if (!opt.other) { ui.advancing = true; setTimeout(() => { ui.advancing = false; next() }, 220) }
  },
  toggle: (d) => {
    const v = getV(); const { q } = currentQ(v)
    let cur = val(v, q.id) ?? []
    cur = cur.includes(d.v) ? cur.filter((k) => k !== d.v) : d.v === 'none' ? ['none'] : [...cur.filter((k) => k !== 'none'), d.v]
    if (cur.length) setAns(q.id, { v: cur, s: 'ok' })
    else { delete v.answers[q.id]; save() }
    ui.keepScroll = true
    render()
  },
  rate: (d) => {
    const v = getV(); const { q } = currentQ(v)
    const r = { ...(val(v, q.id) ?? {}) }
    const lvl = Number(d.v)
    if (r[d.item] === lvl) delete r[d.item]; else r[d.item] = lvl
    setAns(q.id, { v: r, s: 'ok' })
    ui.keepScroll = true
    render()
  },
  numq: (d) => { const { q } = currentQ(getV()); setAns(q.id, { v: Number(d.v), s: 'ok' }); next() },
  dtq: (d) => { const { q } = currentQ(getV()); setAns(q.id, { v: d.v, s: 'ok' }); ui.keepScroll = true; render() },
  skip: (d) => { const { q } = currentQ(getV()); setAns(q.id, { v: undefined, s: d.v, other: undefined }); next() },
  note: () => { ui.noteOpen = true; ui.keepScroll = true; render(); app.querySelector('.note')?.focus() },
  next,
  back: () => {
    const v = getV(); const { list, i } = currentQ(v)
    if (i > 0) { v.cur = list[i - 1].id; save(); ui.noteOpen = false; render(); window.scrollTo(0, 0) }
  },
  lang: () => { const v = getV(); v.primary = primary() === 'en' ? 'hi' : 'en'; db.prefs.primary = v.primary; save(); ui.keepScroll = true; render() },
  sheet: (d) => { ui.sheet = d.s; ui.keepScroll = true; render() },
  closesheet: (d, el, e) => { if (e.target === el) { ui.sheet = null; ui.keepScroll = true; render() } },
  jump: (d) => {
    const v = getV(); const qs = visibleQs(v).filter((q) => q.section === d.s)
    v.cur = (qs.find((q) => !v.answers[q.id]) ?? qs[0]).id
    save(); go('ask')
  },
  mode: (d) => { setAns('open_time', { v: d.v === 'standard' ? 'full' : d.v, s: 'ok' }); go('ask'); toast({ quick: 'Short visit — key questions only', standard: 'Normal visit', deep: 'Deep visit — all questions' }[d.v]) },
  pause: () => { const v = getV(); v.updatedAt = Date.now(); save(); toast('Paused — continue anytime from home'); go('home') },
  endvisit: (d) => { const v = getV(); v.status = 'ended'; v.endReason = d.v; v.updatedAt = Date.now(); save(); toast('Saved. You can continue later.'); go('summary') },
  resume: () => { const v = getV(); if (v.status === 'done') { v.cur = 'open_status' } else { v.status = 'in_progress' } save(); go('ask') },
  editq: (d) => { const v = getV(); v.cur = d.id; save(); go('ask') },
  fudone: () => { const v = getV(); v.followDone = true; save(); ui.keepScroll = true; render() },
  delvisit: () => {
    const v = getV()
    if (!confirm(`Delete the visit to ${v.shop.name}? This cannot be undone.`)) return
    db.visits = db.visits.filter((x) => x.id !== v.id)
    if (sync.sent[v.id]) { sync.deleted.push(v.id); delete sync.sent[v.id]; saveSync() }
    save(); go('home')
  },
  nradius: (d) => { ui.near.radius = Number(d.v); ui.keepScroll = true; render() },
  nfilter: (d) => { ui.near.filter = d.v; ui.keepScroll = true; render() },
  nfind: () => findNearby(),
  nstart: (d) => { const p = ui.near.list.find((x) => x.osm === d.osm); newVisit({ name: p.name, type: p.type === 'other' ? '' : p.type, lat: p.lat, lon: p.lon, osm: p.osm }) },
  nplan: (d) => {
    const p = ui.near.list.find((x) => x.osm === d.osm)
    db.plan.push({ id: uid(), name: p.name, type: p.type, city: db.prefs.city ?? '', area: '', note: '', lat: p.lat, lon: p.lon, osm: p.osm, done: false, createdAt: Date.now(), by: db.prefs.by ?? '' })
    save(); toast('Added to your to-visit list'); ui.keepScroll = true; render()
  },
  planadd: () => { ui.planForm = { name: '', type: '', city: db.prefs.city ?? '', area: '', note: '' }; render() },
  planpick: (d) => { ui.planForm.type = d.v; ui.keepScroll = true; render() },
  plancancel: () => { ui.planForm = null; render() },
  plansave: () => {
    const f = ui.planForm
    if (!f.name.trim()) return toast('Enter the shop name')
    if (f.city.trim() && !db.prefs.city) db.prefs.city = f.city.trim()
    db.plan.push({ id: uid(), name: f.name.trim(), type: f.type || 'other', city: f.city.trim(), area: f.area.trim(), note: f.note.trim(), lat: null, lon: null, osm: null, done: false, createdAt: Date.now(), by: db.prefs.by ?? '' })
    save(); ui.planForm = { name: '', type: f.type, city: f.city, area: f.area, note: '' }; toast('Added ✓ Add the next one'); render()
  },
  pstart: (d) => { const p = db.plan.find((x) => x.id === d.id); newVisit({ name: p.name, type: p.type === 'other' ? '' : p.type, city: p.city || db.prefs.city || '', area: p.area, lat: p.lat, lon: p.lon, osm: p.osm, planId: p.id }) },
  pdel: (d) => {
    db.plan = db.plan.filter((x) => x.id !== d.id)
    if (sync.planSent[d.id]) { sync.planDeleted.push(d.id); delete sync.planSent[d.id]; saveSync() }
    save(); ui.keepScroll = true; render()
  },
  csv: () => download(new Blob([csvText()], { type: 'text/csv;charset=utf-8' }), `kuber-visits-${stamp()}.csv`),
  sharecsv: async () => {
    const file = new File([csvText()], `kuber-visits-${stamp()}.csv`, { type: 'text/csv' })
    if (navigator.canShare?.({ files: [file] })) { try { await navigator.share({ files: [file], title: 'Kuber visits' }) } catch {} }
    else { download(file, file.name); toast('Sharing not supported here — downloaded instead') }
  },
  json: () => download(new Blob([JSON.stringify({ app: 'kuber', version: 1, exportedAt: new Date().toISOString(), ...db })], { type: 'application/json' }), `kuber-backup-${stamp()}.json`),
  import: () => document.getElementById('importfile').click(),
  syncconnect: async () => {
    const f = ui.syncForm
    const url = f.url.trim(), key = f.key.trim(), by = f.by.trim()
    const err = !by ? 'Enter your name — it shows who visited each shop' : !/^https?:\/\/\S+\/exec(\?.*)?$/.test(url) ? 'Paste the Web app link — it ends with /exec' : !key ? 'Enter the secret word from the script' : ''
    if (err) { f.err = err; ui.keepScroll = true; return render() }
    f.err = ''; f.busy = true; ui.keepScroll = true; render()
    try {
      const r = await sheetCall({ action: 'ping' }, { url, key })
      if (!(r.version >= 2)) throw new Error('The sheet has an old Kuber script. Paste the new script and deploy a new version.')
      db.prefs.by = by
      for (const v of db.visits) v.by ||= by
      for (const p of db.plan) p.by ||= by
      save()
      Object.assign(sync, { url, key, sent: {}, planSent: {}, deleted: [], planDeleted: [], err: '', last: 0, name: r.sheet ?? '' })
      saveSync(); ui.syncForm = null
      toast(`Connected to “${r.sheet}” ✓ Saving your visits…`)
      go('data'); syncNow(true)
    } catch (e) { f.err = e.message; f.busy = false; ui.keepScroll = true; render() }
  },
  syncnow: () => syncNow(true),
  syncpull: async () => {
    if (!confirm('Bring visits from your Google Sheet into this phone? Newer copies win; nothing is deleted.')) return
    toast('Restoring from Google Sheet…')
    try {
      const d = await sheetCall({ action: 'pull' })
      toast(mergedMsg(mergeIn(d))); go('home')
    } catch (e) { toast('Restore failed: ' + e.message) }
  },
  syncoff: () => {
    if (!confirm('Turn off auto-save? Visits already in the sheet stay there.')) return
    sync = { ...SYNC0 }; saveSync(); ui.keepScroll = true; render()
  },
  syncname: () => {
    const n = prompt('Your name (shows in the “Visited by” column)', db.prefs.by ?? '')
    if (n == null || !n.trim()) return
    db.prefs.by = n.trim(); save(); ui.keepScroll = true; render()
  },
  synchelp: () => { ui.syncHelp = !ui.syncHelp; ui.keepScroll = true; render() },
  wipe: () => {
    if (!confirm('Delete ALL visits and plans on this phone?')) return
    if (prompt('Type DELETE to confirm') !== 'DELETE') return
    db = { visits: [], plan: [], prefs: db.prefs }; save(); go('home'); toast('All data deleted')
  },
}

app.addEventListener('click', (e) => {
  const el = e.target.closest('[data-act]')
  if (!el || el.disabled) return
  const fn = actions[el.dataset.act]
  if (fn) fn(el.dataset, el, e)
})

app.addEventListener('input', (e) => {
  const el = e.target
  const k = el.dataset.in
  if (!k) return
  if (k === 'query') { ui.query = el.value; const pos = el.selectionStart; render(); const s = app.querySelector('.search'); s?.focus(); s?.setSelectionRange(pos, pos); return }
  if (k === 'setup') { ui.setup[el.dataset.k] = el.value; if (el.dataset.k === 'city') { ui.setup.cityAuto = false; refreshCityHint() } return }
  if (k === 'plan') { ui.planForm[el.dataset.k] = el.value; return }
  if (k === 'sync') { ui.syncForm[el.dataset.k] = el.value; return }
  const v = getV(); const { q } = currentQ(v)
  if (k === 'note') { setAns(q.id, { note: el.value, s: v.answers[q.id]?.s ?? 'noted' }); return }
  if (k === 'other') { setAns(q.id, { other: el.value }); return }
  if (k === 'text') { el.value ? setAns(q.id, { v: el.value, s: 'ok' }) : (delete v.answers[q.id], save()); syncNextLabel(); return }
  if (k === 'num') { const n = parseFloat(el.value); Number.isFinite(n) ? setAns(q.id, { v: n, s: 'ok' }) : (delete v.answers[q.id], save()); syncNextLabel(); return }
  if (k === 'phone') {
    const digits = el.value.replace(/\D/g, '').slice(-10)
    if (el.value !== digits) el.value = digits
    digits ? setAns(q.id, { v: digits, s: 'ok' }) : (delete v.answers[q.id], save())
    const okNum = !digits || /^[6-9]\d{9}$/.test(digits)
    const h = document.getElementById('phone-hint')
    if (h) { h.className = 'hint' + (okNum ? '' : ' warn'); h.textContent = okNum ? 'Saved only on this phone.' : 'Check the number — should be 10 digits starting 6–9.' }
    syncNextLabel(); return
  }
  if (k === 'dt') { el.value ? setAns(q.id, { v: el.value, s: 'ok' }) : (delete v.answers[q.id], save()); return }
})
function syncNextLabel() {
  const v = getV(); const { q, i, list } = currentQ(v)
  const b = app.querySelector('[data-act="next"]')
  if (b && i < list.length - 1) b.textContent = v.answers[q.id] ? 'Next →' : 'Skip →'
}

app.addEventListener('change', async (e) => {
  if (e.target.id !== 'importfile' || !e.target.files[0]) return
  try {
    const d = JSON.parse(await e.target.files[0].text())
    if (!['kuber', 'khushi'].includes(d.app) || !Array.isArray(d.visits)) throw new Error('Not a Kuber backup file')
    toast(mergedMsg(mergeIn(d))); go('home')
  } catch (err) { toast('Restore failed: ' + err.message) }
})

// Enter on a single-line input moves to the next question.
app.addEventListener('keydown', (e) => {
  if (e.key === 'Enter' && ui.screen === 'ask' && e.target.tagName === 'INPUT' && e.target.type !== 'datetime-local') { e.preventDefault(); next() }
})

// Every change is saved immediately. If another tab changes the data, reload it here
// so an old copy never overwrites newer visits.
window.addEventListener('storage', (e) => {
  if (e.key === KEY) { db = load(); render() }
  if (e.key === SYNC_KEY) { sync = loadSync(); updateBadge() }
})

// ---------------------------------------------------------------- google sheet auto-save
// Every visit is first saved on the phone. When there is internet, changed visits are
// copied to the user's own Google Sheet (see sheet-script.gs). A visit counts as
// "waiting" until the sheet has the exact version that is on the phone.
function loadSync() {
  let s
  try { s = { ...SYNC0, ...JSON.parse(localStorage.getItem(SYNC_KEY)) } } catch { s = { ...SYNC0 } }
  if (typeof s.planSent !== 'object' || !s.planSent) s.planSent = {}
  return s
}
function saveSync() { try { localStorage.setItem(SYNC_KEY, JSON.stringify(sync)) } catch {} }

const hashOf = (s) => { let h = 2166136261; for (let i = 0; i < s.length; i++) { h ^= s.charCodeAt(i); h = Math.imul(h, 16777619) } return (h >>> 0).toString(36) }
const visitHash = (v) => hashOf(JSON.stringify(v))
const PLAN_HEAD = ['Plan ID', 'Shop', 'Type', 'City', 'Area', 'Note', 'Status', 'Added by', 'Added on', 'Latitude', 'Longitude']
const planSheetRow = (p) => [p.id, p.name, typeOf(p.type).en, p.city ?? '', p.area ?? '', p.note ?? '', p.done ? 'Visited' : '', p.by || db.prefs.by || '', sheetDate(p.createdAt), p.lat ?? '', p.lon ?? '']
const plansToSend = () => db.plan.filter((p) => sync.planSent[p.id] !== visitHash(p))
const waiting = () => db.visits.filter((v) => sync.sent[v.id] !== visitHash(v)).length + sync.deleted.length + plansToSend().length + sync.planDeleted.length

async function sheetCall(body, to = sync) {
  const ctrl = new AbortController()
  const t = setTimeout(() => ctrl.abort(), 45_000)
  let r
  try {
    r = await fetch(to.url, { method: 'POST', body: JSON.stringify({ ...body, key: to.key }), signal: ctrl.signal })
  } catch (e) {
    throw new Error(e.name === 'AbortError' ? 'Google took too long — will retry' : navigator.onLine ? 'Could not reach the sheet — check the link and that access is “Anyone”' : 'No internet')
  } finally { clearTimeout(t) }
  const j = await r.json().catch(() => null)
  if (!j) throw new Error('Unexpected reply — check the link and that access is “Anyone”')
  if (!j.ok) throw new Error(j.error === 'wrong secret' ? 'Secret word does not match the script' : j.error || 'Sheet error')
  return j
}

let syncing = false
let syncTimer = null
function scheduleSync() {
  if (!sync.url) return
  clearTimeout(syncTimer)
  syncTimer = setTimeout(() => syncNow(), 4000)
}
async function syncNow(manual = false) {
  clearTimeout(syncTimer)
  if (!sync.url || syncing) return
  if (!navigator.onLine) { if (manual) toast('No internet — visits will save when you are back online'); updateBadge(); return }
  syncing = true; updateBadge()
  try {
    for (let round = 0; round < 50; round++) {
      const todo = db.visits.filter((v) => sync.sent[v.id] !== visitHash(v))
      const plans = plansToSend().slice(0, 40).map((p) => ({ p, h: visitHash(p) }))
      const planDeleted = [...sync.planDeleted]
      if (!todo.length && !sync.deleted.length && !plans.length && !planDeleted.length) break
      const batch = todo.slice(0, 15).map((v) => ({ v, h: visitHash(v) }))
      const deleted = [...sync.deleted]
      await sheetCall({
        action: 'push',
        header: csvHeader(),
        visits: batch.map(({ v }) => ({ id: v.id, row: csvRow(v, sheetDate), raw: JSON.stringify(v) })),
        deleted,
        plan: plans.length || planDeleted.length ? { header: PLAN_HEAD, items: plans.map(({ p }) => ({ id: p.id, row: planSheetRow(p), raw: JSON.stringify(p) })), deleted: planDeleted } : null,
      })
      for (const { v, h } of batch) sync.sent[v.id] = h
      sync.deleted = sync.deleted.filter((id) => !deleted.includes(id))
      for (const { p, h } of plans) sync.planSent[p.id] = h
      sync.planDeleted = sync.planDeleted.filter((id) => !planDeleted.includes(id))
      sync.last = Date.now(); sync.err = ''
      saveSync()
    }
    if (manual) toast('Saved to Google Sheet ✓')
  } catch (e) {
    sync.err = e.message; saveSync()
    if (manual) toast('Not saved: ' + e.message)
  } finally {
    syncing = false
    updateBadge()
    if (ui.screen === 'data' && !ui.syncForm) { ui.keepScroll = true; render() }
  }
}

function ago(ts) {
  const m = Math.round((Date.now() - ts) / 60_000)
  return m < 1 ? 'just now' : m < 60 ? `${m} min ago` : m < 1440 ? `${Math.round(m / 60)} hr ago` : fmtTS(ts)
}
function syncStatus() {
  if (!sync.url) return { cls: 'off', text: 'Auto-save to Google Sheet is off · Turn on ›' }
  const n = waiting()
  if (syncing) return { cls: 'busy', text: '☁️ Saving to Google Sheet…' }
  if (!n) return { cls: 'ok', text: `✓ All saved to Google Sheet${sync.last ? ' · ' + ago(sync.last) : ''}` }
  if (!navigator.onLine) return { cls: 'wait', text: `☁️ ${n} waiting — will save when online` }
  if (sync.err) return { cls: 'err', text: `⚠️ ${n} not saved to sheet · tap to see why` }
  return { cls: 'wait', text: `☁️ ${n} waiting to save…` }
}
function syncBadge() {
  const s = syncStatus()
  return `<button class="syncbadge ${s.cls}" id="syncbadge" data-act="go" data-to="data">${esc(s.text)}</button>`
}
function updateBadge() {
  const el = document.getElementById('syncbadge')
  if (el) el.outerHTML = syncBadge()
}

function syncCard() {
  if (sync.url) {
    const s = syncStatus()
    return `<section class="card">
      <h3>☁️ Auto-save to Google Sheet <span class="pill green">On</span></h3>
      <p class="hint">Saving to “${esc(sync.name || 'your sheet')}”. Every change is copied a few seconds after you make it, whenever there is internet.</p>
      <p class="hint">Visits from this phone are marked <b>${esc(db.prefs.by || '—')}</b> · <button class="link" data-act="syncname">change</button></p>
      <p class="syncline ${s.cls}">${esc(s.text.replace(' · tap to see why', ''))}</p>
      ${sync.err && waiting() ? `<p class="hint warn">Last try: ${esc(sync.err)}</p>` : ''}
      <div class="stack">
        <button class="primary big" data-act="syncnow" ${syncing ? 'disabled' : ''}>${syncing ? 'Saving…' : '☁️ Save now'}</button>
        <button class="ghost-btn" data-act="syncpull">⤵️ Restore visits from the sheet</button>
      </div>
      <button class="link" data-act="syncoff">Turn off auto-save</button>
    </section>`
  }
  const f = (ui.syncForm ??= { url: '', key: '', by: db.prefs.by ?? '', err: '', busy: false })
  return `<section class="card">
    <h3>☁️ Auto-save to Google Sheet</h3>
    <p class="hint">Every visit gets copied to your own Google Sheet whenever there is internet. If you lose the phone, your data is safe.</p>
    <label class="lbl">Your name <small>shows who visited each shop</small></label>
    <input class="inp" type="text" placeholder="e.g. Vikas" value="${esc(f.by)}" data-in="sync" data-k="by" autocomplete="name">
    <label class="lbl">Web app link</label>
    <input class="inp" type="url" inputmode="url" placeholder="https://script.google.com/macros/s/…/exec" value="${esc(f.url)}" data-in="sync" data-k="url" autocomplete="off">
    <label class="lbl">Secret word</label>
    <input class="inp" type="text" placeholder="Same word as in the script" value="${esc(f.key)}" data-in="sync" data-k="key" autocomplete="off" autocapitalize="off" spellcheck="false">
    ${f.err ? `<p class="hint warn">${esc(f.err)}</p>` : ''}
    <button class="primary big" data-act="syncconnect" ${f.busy ? 'disabled' : ''}>${f.busy ? 'Checking…' : 'Connect & test'}</button>
    <button class="link" data-act="synchelp">${ui.syncHelp ? 'Hide steps' : 'How do I get the link?'}</button>
    ${ui.syncHelp ? `<ol class="steps">
      <li>On a laptop, create a new Google Sheet.</li>
      <li><b>Extensions → Apps Script</b>. Delete what is there and paste the Kuber script.</li>
      <li>Change <code>PUT-YOUR-SECRET-WORD-HERE</code> to your own secret word. Click 💾 Save.</li>
      <li><b>Deploy → New deployment</b> → ⚙️ <b>Web app</b>. Execute as: <b>Me</b>. Who has access: <b>Anyone</b>. Deploy, then allow access.</li>
      <li>Copy the <b>Web app</b> link (ends in /exec), send it to your phone, paste it above with the secret word.</li>
      <li>Friends helping you use the <b>same link and secret word</b> on their phones, each with their own name.</li>
    </ol>` : ''}
  </section>`
}

function mergeIn(d) {
  const byId = new Map(db.visits.map((v) => [v.id, v]))
  let added = 0
  for (const v of d.visits ?? []) {
    if (!v?.id) continue
    const cur = byId.get(v.id)
    if (!cur || v.updatedAt > cur.updatedAt) { byId.set(v.id, v); added++ }
  }
  db.visits = [...byId.values()]
  const pIds = new Set(db.plan.map((p) => p.id))
  let plans = 0
  for (const p of d.plan ?? []) if (p?.id && !pIds.has(p.id)) { db.plan.push(p); plans++ }
  save()
  return { added, plans }
}
const mergedMsg = ({ added, plans }) => `Restored ✓ ${added} visit${added === 1 ? '' : 's'}${plans ? ` + ${plans} planned shop${plans === 1 ? '' : 's'}` : ''}`

window.addEventListener('online', () => syncNow())
window.addEventListener('offline', updateBadge)
document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') syncNow() })
setInterval(() => { if (sync.url && !syncing && waiting()) syncNow() }, 60_000)
setTimeout(() => syncNow(), 1500)
if ('serviceWorker' in navigator && location.protocol !== 'file:') navigator.serviceWorker.register('./sw.js').catch(() => {})
render()
