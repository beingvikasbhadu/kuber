/**
 * Kuber → Google Sheet auto-save.
 *
 * Paste this whole file into your Google Sheet: Extensions → Apps Script.
 * Change SECRET to your own secret word, then Deploy → New deployment → Web app
 * (Execute as: Me, Who has access: Anyone). Put the web app link and the same
 * secret word into Kuber → Backup & export → Auto-save to Google Sheet.
 *
 * Tabs it keeps:
 *   Visits    one row per visit, updated in place when the visit changes.
 *             You may add your own columns; Kuber never overwrites them.
 *   To-visit  planned shops from every phone, one row each.
 *
 * Several phones (you and friends) can use the same link and secret word.
 * Each visit has a "Visited by" column with the name set on that phone.
 */
const SECRET = 'PUT-YOUR-SECRET-WORD-HERE'

const VISITS = 'Visits'
const PLAN = 'To-visit'
const ID = 'Visit ID'
const PLAN_ID = 'Plan ID'
const VERSION = 2
const STATUS = 'Status'
const SAVED = 'Last saved'
const RAW = 'Raw data (do not edit)'

function doPost(e) {
  let req
  try { req = JSON.parse(e.postData.contents) } catch (err) { return reply({ ok: false, error: 'Bad request' }) }
  if (!req || req.key !== SECRET) return reply({ ok: false, error: 'wrong secret' })

  const lock = LockService.getScriptLock()
  lock.waitLock(25000)
  try {
    const ss = SpreadsheetApp.getActiveSpreadsheet()
    if (req.action === 'ping') return reply({ ok: true, sheet: ss.getName(), version: VERSION })
    if (req.action === 'push') return reply(push(ss, req))
    if (req.action === 'pull') return reply(pull(ss))
    return reply({ ok: false, error: 'Unknown action' })
  } finally {
    lock.releaseLock()
  }
}

function doGet() {
  return ContentService.createTextOutput('Kuber script version ' + VERSION + ' is working. Paste this link into Kuber → Backup & export.')
}

function push(ss, req) {
  upsert(tab(ss, VISITS), ID, req.header || [ID], req.visits || [], req.deleted || [], STATUS, 'deleted on phone')
  if (req.plan) upsert(tab(ss, PLAN), PLAN_ID, req.plan.header, req.plan.items || [], req.plan.deleted || [], STATUS, 'removed')
  return { ok: true, saved: (req.visits || []).length }
}

/**
 * Adds or updates one row per item, matched by its ID column. Several phones can
 * save into the same tab: each only touches its own rows, and columns the user
 * added by hand are kept.
 */
function upsert(sh, idName, header, items, deleted, statusName, mark) {
  const head = ensureHeader(sh, header.concat([SAVED, RAW]))
  const col = {}
  head.forEach(function (h, i) { col[h] = i })

  const last = sh.getLastRow()
  const data = last > 1 ? sh.getRange(2, 1, last - 1, head.length).getValues() : []
  const rowOf = {}
  data.forEach(function (r, i) { if (r[col[idName]] !== '') rowOf[String(r[col[idName]])] = i })

  const now = new Date()
  const fresh = []
  items.forEach(function (v) {
    const i = rowOf[v.id]
    const row = i == null ? head.map(function () { return '' }) : data[i].slice()
    header.forEach(function (h, j) { row[col[h]] = safe(v.row[j]) })
    row[col[SAVED]] = now
    row[col[RAW]] = v.raw
    if (i == null) { rowOf[v.id] = data.length + fresh.length; fresh.push(row) }
    else sh.getRange(i + 2, 1, 1, head.length).setValues([row])
  })
  if (fresh.length) sh.getRange(data.length + 2, 1, fresh.length, head.length).setValues(fresh)

  deleted.forEach(function (id) {
    const i = rowOf[id]
    if (i != null && i < data.length && col[statusName] != null) sh.getRange(i + 2, col[statusName] + 1).setValue(mark)
  })
}

function pull(ss) {
  return { ok: true, visits: readRaw(ss, VISITS, 'deleted on phone'), plan: readRaw(ss, PLAN, 'removed') }
}

function readRaw(ss, name, mark) {
  const out = []
  const sh = ss.getSheetByName(name)
  if (!sh || sh.getLastRow() < 2) return out
  const head = sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(String)
  const c = head.indexOf(RAW)
  const st = head.indexOf(STATUS)
  if (c < 0) return out
  sh.getRange(2, 1, sh.getLastRow() - 1, head.length).getValues().forEach(function (r) {
    if (st >= 0 && r[st] === mark) return
    try { if (r[c]) out.push(JSON.parse(r[c])) } catch (err) {}
  })
  return out
}

function tab(ss, name) {
  return ss.getSheetByName(name) || ss.insertSheet(name)
}

/** Makes sure every column exists; new ones are added at the right end. */
function ensureHeader(sh, names) {
  const n = sh.getLastColumn()
  let head = n ? sh.getRange(1, 1, 1, n).getValues()[0].map(String) : []
  const missing = names.filter(function (h) { return head.indexOf(h) < 0 })
  if (missing.length) {
    sh.getRange(1, head.length + 1, 1, missing.length).setValues([missing])
    head = head.concat(missing)
    sh.setFrozenRows(1)
    sh.getRange(1, 1, 1, head.length).setFontWeight('bold')
  }
  return head
}

/** Text that starts with = + - @ would be read as a formula. */
function safe(x) {
  if (x == null) return ''
  return typeof x === 'string' && /^[=+\-@]/.test(x) ? "'" + x : x
}

function reply(o) {
  return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON)
}
