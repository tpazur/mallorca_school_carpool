/**
 * In-browser port of the Flask API (backend/app), used only by the standalone demo build
 * (`npm run build:demo` -> demo/demo.html). State lives in localStorage; seed data mirrors backend/seed.py.
 * Keep behaviour in sync with backend/app/routes/*, backend/app/models.py and backend/app/matching.py.
 */

import { DEFAULT_LANG, translate } from './errorMessages.js'

const STORAGE_KEY = 'carpoolDemoState'
const MATCH_TIME_WINDOW_MIN = 15
const DIRECTIONS = ['to_school', 'from_school']
const TABLES = ['zones', 'adjacency', 'schools', 'users', 'memberships', 'children',
  'offers', 'offerSlots', 'requests', 'requestSlots', 'bookings']

let db = null // initialised at the bottom of this module, once all helpers are defined

// ---------------------------------------------------------------- state

function emptyDb() {
  const d = { seq: {} }
  for (const t of TABLES) { d[t] = []; d.seq[t] = 0 }
  return d
}

function insert(table, row) {
  const r = { id: ++db.seq[table], ...row }
  db[table].push(r)
  return r
}

function load() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY))
    if (saved && TABLES.every((t) => Array.isArray(saved[t]))) return saved
  } catch { /* fall through to seed */ }
  return seed()
}

function save() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(db))
}

export function resetDemo() {
  db = seed()
  save()
}

// ---------------------------------------------------------------- seed (= backend/seed.py)

function seed() {
  db = emptyDb()
  const ZONES = ['Palma Centro', 'Santa Catalina', 'Son Armadams', 'Son Espanyolet', 'Portixol', 'Es Molinar',
    'Marratxí', 'Pòrtol', 'Santa Ponça', 'Llucmajor']
  const ADJACENT = [
    ['Palma Centro', 'Santa Catalina'], ['Palma Centro', 'Son Espanyolet'], ['Palma Centro', 'Portixol'],
    ['Santa Catalina', 'Son Armadams'], ['Son Armadams', 'Son Espanyolet'], ['Portixol', 'Es Molinar'],
    ['Es Molinar', 'Llucmajor'], ['Son Espanyolet', 'Marratxí'], ['Marratxí', 'Pòrtol'],
  ]
  const WEEK = [0, 1, 2, 3, 4]
  const z = {}
  for (const name of ZONES) z[name] = insert('zones', { name }).id
  for (const [a, b] of ADJACENT) insert('adjacency', { zone_a_id: z[a], zone_b_id: z[b] })

  const sCat = insert('schools', { name: 'Escola Santa Catalina (demo)', zone_id: z['Santa Catalina'] }).id
  const sMar = insert('schools', { name: 'Col·legi Marratxí (demo)', zone_id: z['Marratxí'] }).id

  const admin = (name, email, school) =>
    insert('users', { name, email, phone: null, role: 'school_admin', admin_school_id: school })
  const parent = (name, email, phone, school, status, kids) => {
    const u = insert('users', { name, email, phone, role: 'parent', admin_school_id: null })
    insert('memberships', { parent_id: u.id, school_id: school, status })
    for (const k of kids) insert('children', { name: k, parent_id: u.id, school_id: school })
    return u.id
  }

  admin('Admin Santa Catalina', 'admin@santacatalina.example', sCat)
  admin('Admin Marratxí', 'admin@marratxi.example', sMar)

  const marta = parent('Marta Ferrer', 'marta@example.com', '+34 600 111 001', sCat, 'approved', ['Pau'])
  const joan = parent('Joan Riera', 'joan@example.com', '+34 600 111 002', sCat, 'approved', ['Aina'])
  const laura = parent('Laura Vidal', 'laura@example.com', '+34 600 111 003', sCat, 'approved', ['Nil'])
  const pedro = parent('Pedro Gómez', 'pedro@example.com', '+34 600 111 004', sCat, 'approved', ['Lucía'])
  const carlos = parent('Carlos Martín', 'carlos@example.com', '+34 600 111 005', sCat, 'approved', ['Leo'])
  parent('Ana Serra', 'ana@example.com', '+34 600 111 006', sCat, 'pending', ['Marc'])
  const sofia = parent('Sofía Pons', 'sofia@example.com', '+34 600 222 001', sMar, 'approved', ['Bruno'])
  const miguel = parent('Miguel Torres', 'miguel@example.com', '+34 600 222 002', sMar, 'approved', ['Clara'])
  parent('Elena Bauzà', 'elena@example.com', '+34 600 222 003', sMar, 'pending', ['Joana'])

  const offer = (parentId, school, zone, seats, slotSpecs) => {
    const o = insert('offers', { parent_id: parentId, school_id: school, home_zone_id: z[zone], seats, active: true })
    for (const [days, direction, time] of slotSpecs)
      for (const weekday of days) insert('offerSlots', { offer_id: o.id, weekday, direction, time })
    return o.id
  }
  const martaOffer = offer(marta, sCat, 'Santa Catalina', 3, [[WEEK, 'to_school', '08:30'], [[0, 2], 'from_school', '16:30']])
  offer(joan, sCat, 'Son Armadams', 2, [[[1, 3], 'to_school', '08:25'], [[1, 2, 3], 'from_school', '16:35']])
  offer(sofia, sMar, 'Marratxí', 4, [[WEEK, 'to_school', '08:40'], [WEEK, 'from_school', '14:00']])

  const req = (parentId, zone, slotSpecs) => {
    const child = db.children.find((c) => c.parent_id === parentId)
    const r = insert('requests', { child_id: child.id, home_zone_id: z[zone], active: true })
    for (const [days, direction, time] of slotSpecs)
      for (const weekday of days) insert('requestSlots', { request_id: r.id, weekday, direction, time })
    return r.id
  }
  const lauraReq = req(laura, 'Santa Catalina', [[WEEK, 'to_school', '08:35'], [WEEK, 'from_school', '16:30']])
  const pedroReq = req(pedro, 'Palma Centro', [[WEEK, 'to_school', '08:20']])
  req(carlos, 'Portixol', [[WEEK, 'to_school', '08:30']]) // neighbours Centro only -> no match
  req(miguel, 'Pòrtol', [[WEEK, 'to_school', '08:45'], [[4], 'from_school', '14:00']])

  const slotOf = (table, fk, ownerId, weekday, direction) =>
    db[table].find((s) => s[fk] === ownerId && s.weekday === weekday && s.direction === direction).id
  const martaMon = slotOf('offerSlots', 'offer_id', martaOffer, 0, 'to_school')
  insert('bookings', { request_slot_id: slotOf('requestSlots', 'request_id', lauraReq, 0, 'to_school'), offer_slot_id: martaMon, status: 'accepted' })
  insert('bookings', { request_slot_id: slotOf('requestSlots', 'request_id', pedroReq, 0, 'to_school'), offer_slot_id: martaMon, status: 'pending' })
  return db
}

// ---------------------------------------------------------------- helpers

/** Route result with a non-200 status. */
const STATUS = Symbol('status')
const withStatus = (status, data) => ({ [STATUS]: status, data })

/** `message` is an English template (also the translation key, see errorMessages.js); params fill its {placeholders}. */
class ApiError extends Error {
  constructor(message, status = 400, params = {}) { super(message); this.status = status; this.params = params }
}

const byId = (table, id) => db[table].find((r) => r.id === id)

function getOr404(table, id) {
  const r = byId(table, Number(id))
  if (!r) throw new ApiError('Not found', 404)
  return r
}

function requireFields(data, ...fields) {
  const missing = fields.filter((f) => data[f] === undefined || data[f] === null || data[f] === '')
  if (missing.length) throw new ApiError('Missing fields: {fields}', 400, { fields: missing.join(', ') })
}

const activeFlag = (data) => (data.active === undefined ? true : Boolean(data.active)) // = bool(data.get("active", True))
const slotSort = (a, b) => a.weekday - b.weekday || DIRECTIONS.indexOf(a.direction) - DIRECTIONS.indexOf(b.direction)
const minutes = (hhmm) => { const [h, m] = hhmm.split(':').map(Number); return h * 60 + m }
const neighbourIds = (zoneId) => db.adjacency
  .filter((r) => r.zone_a_id === zoneId || r.zone_b_id === zoneId)
  .map((r) => (r.zone_a_id === zoneId ? r.zone_b_id : r.zone_a_id))
const isApprovedAt = (userId, schoolId) =>
  db.memberships.some((m) => m.parent_id === userId && m.school_id === schoolId && m.status === 'approved')

const offerSlotsOf = (offerId) => db.offerSlots.filter((s) => s.offer_id === offerId)
const requestSlotsOf = (reqId) => db.requestSlots.filter((s) => s.request_id === reqId)
const seatsTaken = (os) => db.bookings.filter((b) => b.offer_slot_id === os.id && b.status === 'accepted').length
const seatsFree = (os) => byId('offers', os.offer_id).seats - seatsTaken(os)
const requestOf = (rs) => byId('requests', rs.request_id)
const childOf = (req) => byId('children', req.child_id)
const requesterIdOf = (rs) => childOf(requestOf(rs)).parent_id

function bookingStatus(rs) {
  const statuses = new Set(db.bookings.filter((b) => b.request_slot_id === rs.id).map((b) => b.status))
  return ['accepted', 'pending'].find((s) => statuses.has(s)) ?? null
}

function parseSlots(raw) {
  if (!raw || !raw.length) throw new ApiError('At least one weekly slot is required')
  const seen = new Set()
  return raw.map((s) => {
    const weekday = Number(s?.weekday)
    const direction = s?.direction
    const time = s?.time
    const bad = () => new ApiError('Invalid weekly slot')
    if (typeof time !== 'string' || !/^\d{1,2}:\d{2}$/.test(time)) throw bad()
    const [h, m] = time.split(':').map(Number)
    if (h > 23 || m > 59 || !Number.isInteger(weekday) || weekday < 0 || weekday > 4 || !DIRECTIONS.includes(direction)) throw bad()
    const key = `${weekday}|${direction}`
    if (seen.has(key)) throw new ApiError('Duplicate weekly slot')
    seen.add(key)
    return { weekday, direction, time: `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}` }
  })
}

/** Replace a parent's slots, keeping existing slots (and their bookings) whose weekday/direction is unchanged. */
function replaceSlots(table, fk, ownerId, newSlots) {
  const existing = db[table].filter((s) => s[fk] === ownerId)
  const kept = new Set()
  for (const ns of newSlots) {
    const old = existing.find((s) => s.weekday === ns.weekday && s.direction === ns.direction)
    if (old) { old.time = ns.time; kept.add(old.id) } else kept.add(insert(table, { [fk]: ownerId, ...ns }).id)
  }
  const dropped = existing.filter((s) => !kept.has(s.id)).map((s) => s.id)
  removeSlots(table, dropped)
}

function removeSlots(table, ids) {
  const set = new Set(ids)
  const col = table === 'offerSlots' ? 'offer_slot_id' : 'request_slot_id'
  db[table] = db[table].filter((s) => !set.has(s.id))
  db.bookings = db.bookings.filter((b) => !set.has(b[col]))
}

// ---------------------------------------------------------------- serializers (= models.to_dict)

const zoneDict = (z) => ({ id: z.id, name: z.name, neighbours: neighbourIds(z.id).sort((a, b) => a - b) })
const zoneRef = (id) => { const z = byId('zones', id); return { id: z.id, name: z.name } }
const schoolRef = (id) => { const s = byId('schools', id); return { id: s.id, name: s.name } }
const schoolDict = (s) => ({ id: s.id, name: s.name, zone: zoneDict(byId('zones', s.zone_id)) })
const publicDict = (u) => ({ id: u.id, name: u.name, phone: u.phone })

function membershipDict(m, includeParent = true) {
  const d = { id: m.id, school: schoolRef(m.school_id), status: m.status }
  if (includeParent) {
    const p = byId('users', m.parent_id)
    d.parent = { id: p.id, name: p.name, email: p.email, phone: p.phone,
      children: db.children.filter((c) => c.parent_id === p.id && c.school_id === m.school_id).map((c) => c.name) }
  }
  return d
}

function userDict(u) {
  const d = { id: u.id, name: u.name, email: u.email, phone: u.phone, role: u.role }
  if (u.role === 'school_admin') d.admin_school = u.admin_school_id ? schoolDict(byId('schools', u.admin_school_id)) : null
  else d.memberships = db.memberships.filter((m) => m.parent_id === u.id).map((m) => membershipDict(m, false))
  return d
}

const childDict = (c) => ({ id: c.id, name: c.name, school: schoolRef(c.school_id) })
const offerSlotDict = (s) => ({ id: s.id, weekday: s.weekday, direction: s.direction, time: s.time, seats_free: seatsFree(s) })
const requestSlotDict = (s) => ({ id: s.id, weekday: s.weekday, direction: s.direction, time: s.time, booking_status: bookingStatus(s) })

const offerDict = (o) => ({
  id: o.id, parent: publicDict(byId('users', o.parent_id)), school: schoolRef(o.school_id),
  home_zone: zoneRef(o.home_zone_id), seats: o.seats, active: o.active,
  slots: offerSlotsOf(o.id).sort(slotSort).map(offerSlotDict),
})

const requestDict = (r) => ({
  id: r.id, child: childDict(childOf(r)), home_zone: zoneRef(r.home_zone_id), active: r.active,
  slots: requestSlotsOf(r.id).sort(slotSort).map(requestSlotDict),
})

function bookingDict(b) {
  const rs = byId('requestSlots', b.request_slot_id)
  const os = byId('offerSlots', b.offer_slot_id)
  const req = requestOf(rs)
  const offer = byId('offers', os.offer_id)
  const child = childOf(req)
  return {
    id: b.id, status: b.status, weekday: rs.weekday, direction: rs.direction,
    requested_time: rs.time, offered_time: os.time,
    child: { id: child.id, name: child.name },
    requester: publicDict(byId('users', child.parent_id)),
    driver: publicDict(byId('users', offer.parent_id)),
    school: schoolRef(offer.school_id),
    request_zone: byId('zones', req.home_zone_id).name, offer_zone: byId('zones', offer.home_zone_id).name,
    seats_free: seatsFree(os),
  }
}

// ---------------------------------------------------------------- matching (= matching.py)

function findMatches(rs, windowMin = MATCH_TIME_WINDOW_MIN) {
  const req = requestOf(rs)
  const requesterId = childOf(req).parent_id
  const schoolId = childOf(req).school_id
  if (!req.active || !isApprovedAt(requesterId, schoolId)) return []
  const zoneIds = new Set([req.home_zone_id, ...neighbourIds(req.home_zone_id)])
  const matches = []
  for (const slot of db.offerSlots) {
    const offer = byId('offers', slot.offer_id)
    if (!offer.active || offer.school_id !== schoolId || !zoneIds.has(offer.home_zone_id)) continue
    if (offer.parent_id === requesterId || slot.weekday !== rs.weekday || slot.direction !== rs.direction) continue
    const diff = Math.abs(minutes(slot.time) - minutes(rs.time))
    if (diff > windowMin || !isApprovedAt(offer.parent_id, schoolId) || seatsFree(slot) <= 0) continue
    const sameZone = offer.home_zone_id === req.home_zone_id
    matches.push({ slot, offer, sameZone, diff, score: (sameZone ? 100 : 50) - diff })
  }
  return matches.sort((a, b) => b.score - a.score) // stable, like Python's sort
}

const matchDict = (m) => ({
  offer_slot: offerSlotDict(m.slot), offer_id: m.offer.id, driver: publicDict(byId('users', m.offer.parent_id)),
  home_zone: byId('zones', m.offer.home_zone_id).name, same_zone: m.sameZone, time_diff_min: m.diff, score: m.score,
})

// ---------------------------------------------------------------- routes

let me = null // acting user for the current call

function currentUser() {
  if (!me) throw new ApiError('Unknown or missing X-User-Id', 401)
  return me
}
function requireRole(role) {
  if (currentUser().role !== role) throw new ApiError('Requires role {role}', 403, { role })
}
function requireAdminOf(schoolId) {
  const u = currentUser()
  if (u.role !== 'school_admin' || u.admin_school_id !== schoolId) throw new ApiError("Only this school's admin can do that", 403)
}
function ownOffer(id) {
  const o = getOr404('offers', id)
  if (o.parent_id !== currentUser().id) throw new ApiError('Not your offer', 403)
  return o
}
function ownRequest(id) {
  const r = getOr404('requests', id)
  if (childOf(r).parent_id !== currentUser().id) throw new ApiError('Not your request', 403)
  return r
}

function applyOffer(offer, data) {
  requireFields(data, 'school_id', 'home_zone_id', 'seats', 'slots')
  const schoolId = Number(data.school_id)
  getOr404('schools', schoolId)
  getOr404('zones', data.home_zone_id)
  if (!isApprovedAt(currentUser().id, schoolId)) throw new ApiError('You must be approved by the school before offering rides', 403)
  const seats = parseInt(data.seats, 10)
  if (!(seats >= 1 && seats <= 8)) throw new ApiError('Seats must be between 1 and 8')
  const slots = parseSlots(data.slots)
  Object.assign(offer, { school_id: schoolId, home_zone_id: Number(data.home_zone_id), seats, active: activeFlag(data) })
  if (!offer.id) Object.assign(offer, insert('offers', offer))
  replaceSlots('offerSlots', 'offer_id', offer.id, slots)
  return byId('offers', offer.id)
}

function applyRequest(req, data) {
  requireFields(data, 'child_id', 'home_zone_id', 'slots')
  const child = getOr404('children', data.child_id)
  if (child.parent_id !== currentUser().id) throw new ApiError('Not your child', 403)
  if (!isApprovedAt(currentUser().id, child.school_id)) throw new ApiError('You must be approved by the school before requesting rides', 403)
  getOr404('zones', data.home_zone_id)
  const slots = parseSlots(data.slots)
  Object.assign(req, { child_id: child.id, home_zone_id: Number(data.home_zone_id), active: activeFlag(data) })
  if (!req.id) Object.assign(req, insert('requests', req))
  replaceSlots('requestSlots', 'request_id', req.id, slots)
  return byId('requests', req.id)
}

const routes = [
  ['GET', /^\/zones$/, () => [...db.zones].sort((a, b) => a.name.localeCompare(b.name)).map(zoneDict)],
  ['GET', /^\/users$/, () => [...db.users]
    .sort((a, b) => b.role.localeCompare(a.role) || a.name.localeCompare(b.name)).map(userDict)],
  ['GET', /^\/schools$/, () => [...db.schools].sort((a, b) => a.name.localeCompare(b.name)).map(schoolDict)],
  ['GET', /^\/me$/, () => userDict(currentUser())],

  ['POST', /^\/schools\/(\d+)\/join$/, (q, body, [id]) => {
    requireRole('parent')
    const school = getOr404('schools', id)
    const existing = db.memberships.find((m) => m.parent_id === me.id && m.school_id === school.id)
    if (existing) {
      if (existing.status === 'rejected') existing.status = 'pending' // allow re-applying
      return membershipDict(existing)
    }
    return withStatus(201, membershipDict(insert('memberships', { parent_id: me.id, school_id: school.id, status: 'pending' })))
  }],
  ['GET', /^\/schools\/(\d+)\/memberships$/, (q, body, [id]) => {
    requireAdminOf(Number(id))
    const status = q.get('status')
    return db.memberships.filter((m) => m.school_id === Number(id) && (!status || m.status === status)).map((m) => membershipDict(m))
  }],
  ['POST', /^\/memberships\/(\d+)\/(\w+)$/, (q, body, [id, action]) => {
    if (!['approve', 'reject'].includes(action)) throw new ApiError('Unknown action', 404)
    const m = getOr404('memberships', id)
    requireAdminOf(m.school_id)
    m.status = action === 'approve' ? 'approved' : 'rejected'
    return membershipDict(m)
  }],
  ['GET', /^\/schools\/(\d+)\/overview$/, (q, body, [id]) => {
    const schoolId = Number(id)
    requireAdminOf(schoolId)
    const offers = db.offers.filter((o) => o.school_id === schoolId)
    const reqs = db.requests.filter((r) => childOf(r).school_id === schoolId)
    return {
      offers: offers.map(offerDict),
      requests: reqs.map(requestDict),
      stats: {
        seat_trips_offered: offers.filter((o) => o.active).reduce((n, o) => n + o.seats * offerSlotsOf(o.id).length, 0),
        seat_trips_filled: offers.reduce((n, o) => n + offerSlotsOf(o.id).reduce((k, s) => k + seatsTaken(s), 0), 0),
      },
    }
  }],

  ['GET', /^\/children$/, () => { requireRole('parent'); return db.children.filter((c) => c.parent_id === me.id).map(childDict) }],
  ['POST', /^\/children$/, (q, data) => {
    requireRole('parent')
    requireFields(data, 'name', 'school_id')
    const school = getOr404('schools', data.school_id)
    if (!db.memberships.some((m) => m.parent_id === me.id && m.school_id === school.id)) throw new ApiError('Join the school first')
    return withStatus(201, childDict(insert('children', { name: data.name, school_id: school.id, parent_id: me.id })))
  }],

  ['GET', /^\/offers$/, () => { requireRole('parent'); return db.offers.filter((o) => o.parent_id === me.id).map(offerDict) }],
  ['POST', /^\/offers$/, (q, data) => { requireRole('parent'); return withStatus(201, offerDict(applyOffer({ parent_id: me.id }, data))) }],
  ['GET', /^\/offers\/(\d+)$/, (q, b, [id]) => { requireRole('parent'); return offerDict(ownOffer(id)) }],
  ['PUT', /^\/offers\/(\d+)$/, (q, data, [id]) => { requireRole('parent'); return offerDict(applyOffer(ownOffer(id), data)) }],
  ['DELETE', /^\/offers\/(\d+)$/, (q, b, [id]) => {
    requireRole('parent')
    const o = ownOffer(id)
    removeSlots('offerSlots', offerSlotsOf(o.id).map((s) => s.id))
    db.offers = db.offers.filter((x) => x.id !== o.id)
    return withStatus(204, null)
  }],

  ['GET', /^\/requests$/, () => {
    requireRole('parent')
    return db.requests.filter((r) => childOf(r).parent_id === me.id).map(requestDict)
  }],
  ['POST', /^\/requests$/, (q, data) => { requireRole('parent'); return withStatus(201, requestDict(applyRequest({}, data))) }],
  ['GET', /^\/requests\/(\d+)$/, (q, b, [id]) => { requireRole('parent'); return requestDict(ownRequest(id)) }],
  ['PUT', /^\/requests\/(\d+)$/, (q, data, [id]) => { requireRole('parent'); return requestDict(applyRequest(ownRequest(id), data)) }],
  ['DELETE', /^\/requests\/(\d+)$/, (q, b, [id]) => {
    requireRole('parent')
    const r = ownRequest(id)
    removeSlots('requestSlots', requestSlotsOf(r.id).map((s) => s.id))
    db.requests = db.requests.filter((x) => x.id !== r.id)
    return withStatus(204, null)
  }],
  ['GET', /^\/requests\/(\d+)\/matches$/, (q, b, [id]) => {
    requireRole('parent')
    const r = ownRequest(id)
    return {
      request: requestDict(r),
      slots: requestSlotsOf(r.id).sort(slotSort).map((s) => ({ request_slot: requestSlotDict(s), matches: findMatches(s).map(matchDict) })),
    }
  }],

  ['POST', /^\/bookings$/, (q, data) => {
    requireRole('parent')
    requireFields(data, 'request_slot_id', 'offer_slot_id')
    const rs = getOr404('requestSlots', data.request_slot_id)
    const os = getOr404('offerSlots', data.offer_slot_id)
    if (requesterIdOf(rs) !== me.id) throw new ApiError('Not your request', 403)
    if (bookingStatus(rs) !== null) throw new ApiError('This slot already has a pending or accepted booking')
    if (!findMatches(rs).some((m) => m.slot.id === os.id)) throw new ApiError('That offer does not match this request (any more)')
    return withStatus(201, bookingDict(insert('bookings', { request_slot_id: rs.id, offer_slot_id: os.id, status: 'pending' })))
  }],
  ['GET', /^\/bookings$/, (q) => {
    requireRole('parent')
    const role = q.get('role') || 'requester'
    const mine = db.bookings.filter((b) => (role === 'driver'
      ? byId('offers', byId('offerSlots', b.offer_slot_id).offer_id).parent_id === me.id
      : requesterIdOf(byId('requestSlots', b.request_slot_id)) === me.id))
    return mine
      .sort((a, b) => slotSort(byId('requestSlots', a.request_slot_id), byId('requestSlots', b.request_slot_id)) || a.id - b.id)
      .map(bookingDict)
  }],
  ['POST', /^\/bookings\/(\d+)\/(\w+)$/, (q, body, [id, action]) => {
    requireRole('parent')
    const b = getOr404('bookings', id)
    const os = byId('offerSlots', b.offer_slot_id)
    const isDriver = byId('offers', os.offer_id).parent_id === me.id
    const isRequester = requesterIdOf(byId('requestSlots', b.request_slot_id)) === me.id
    if (action === 'accept' || action === 'decline') {
      if (!isDriver) throw new ApiError('Only the driver can do that', 403)
      if (b.status !== 'pending') throw new ApiError('Booking is already {status}', 400, { status: b.status })
      if (action === 'accept' && seatsFree(os) <= 0) throw new ApiError('No free seats left on this ride')
      b.status = action === 'accept' ? 'accepted' : 'declined'
    } else if (action === 'cancel') {
      if (!(isDriver || isRequester)) throw new ApiError('Not your booking', 403)
      if (!['pending', 'accepted'].includes(b.status)) throw new ApiError('Booking is already {status}', 400, { status: b.status })
      b.status = 'cancelled'
    } else {
      throw new ApiError('Unknown action', 404)
    }
    return bookingDict(b)
  }],
]

/** Handle one API call. Returns { status, data } like the Flask app would; errors in `lang` (es | de | en). */
export function handle(method, fullPath, body, userId, lang = DEFAULT_LANG) {
  const [path, query = ''] = fullPath.split('?')
  const snapshot = JSON.stringify(db)
  try {
    me = userId ? byId('users', Number(userId)) ?? null : null
    for (const [m, re, fn] of routes) {
      const match = path.match(re)
      if (!match || m !== method) continue
      const res = fn(new URLSearchParams(query), body ?? {}, match.slice(1))
      const [status, data] = res?.[STATUS] ? [res[STATUS], res.data] : [200, res]
      if (method !== 'GET') save()
      return { status, data: data === null ? null : structuredClone(data) }
    }
    throw new ApiError('Not found', 404)
  } catch (e) {
    db = JSON.parse(snapshot) // roll back partial changes, like a failed DB transaction
    if (e instanceof ApiError) return { status: e.status, data: { error: translate(lang, e.message, e.params) } }
    console.error(e)
    return { status: 500, data: { error: String(e.message || e) } }
  }
}

db = load()
