import { hash, hm, rng, toISO, fromISO, nowMin, todayISO, depDate } from './util'

/* ------------------------------------------------------------------ */
/* Illustrative configuration. Every fare below is a placeholder that  */
/* an operator would edit — NOT a verified SHOoP price.                */
/* ------------------------------------------------------------------ */
export const CONFIG = {
  baseFare: 30,
  perMinute: 0.9,
  convenienceFee: 5,
  cutoffMin: 60,
  capacity: 28,
  seatHoldMin: 10,
  rescheduleCutoffH: 2,
  walkMPerMin: 75,
  kmPerUnit: 0.12,
  refundTiers: [
    { minHours: 12, pct: 100, label: 'More than 12 hours before departure', note: '100% of fare' },
    { minHours: 2, pct: 50, label: '2 to 12 hours before departure', note: '50% of fare' },
    { minHours: 0, pct: 0, label: 'Less than 2 hours before departure', note: 'No refund' },
  ],
}

export interface Zone {
  id: string
  name: string
  short: string
  blurb: string
}
export const ZONES: Zone[] = [
  { id: 'A', name: 'Cyber City / Golf Course / Central', short: 'Central Gurgaon', blurb: 'Golf Course Road and Cyber City corridor' },
  { id: 'B', name: 'Old Gurgaon / North Gurgaon', short: 'Old Gurgaon', blurb: 'Sectors 14, 23 and the northern belt' },
  { id: 'C', name: 'Sohna Road Education Corridor', short: 'Sohna Road', blurb: 'Universities along Sohna Road' },
  { id: 'D', name: 'NH48 / Manesar / Highway', short: 'NH48 Corridor', blurb: 'Highway express towards Manesar' },
  { id: 'E', name: 'Creative / Design / Specialised', short: 'Specialised', blurb: 'Design, culinary and aviation institutes' },
]

export type StopKind = 'metro' | 'sector' | 'pg' | 'hub' | 'campus'
export interface Stop {
  id: string
  name: string
  kind: StopKind
  area: string
  x: number
  y: number
  note?: string
}
const S = (id: string, name: string, kind: StopKind, area: string, x: number, y: number, note?: string): Stop => ({ id, name, kind, area, x, y, note })

export const STOPS: Stop[] = [
  S('dwarka21', 'Dwarka Sector 21 Metro', 'metro', 'Dwarka, New Delhi', 14, 14),
  S('ghitorni', 'Ghitorni Metro', 'metro', 'Ghitorni, New Delhi', 44, 18),
  S('gdm', 'Guru Dronacharya Metro', 'metro', 'Sector 56 Border, Gurugram', 46, 28),
  S('sikander', 'Sikanderpur Metro', 'metro', 'Sikanderpur, Gurugram', 50, 36, 'Interchange: Yellow Line and Rapid Metro'),
  S('mgroad', 'MG Road Metro', 'metro', 'MG Road, Gurugram', 53, 41),
  S('iffco', 'IFFCO Chowk Metro', 'metro', 'IFFCO Chowk, Gurugram', 55, 46),
  S('hcc', 'HUDA City Centre Metro', 'metro', 'Sector 29, Gurugram', 58, 52, 'Yellow Line terminus'),
  S('cybercity', 'Cyber City / DLF Phase 2', 'hub', 'DLF Cyber City, Gurugram', 61, 38),
  S('phase3', 'Moulsari Avenue / DLF Phase 3', 'metro', 'DLF Phase 3, Gurugram', 65, 42),
  S('sushantlok', 'Sushant Lok Phase 1 PG Hub', 'pg', 'Sushant Lok 1, Gurugram', 64, 48),
  S('s56', 'Sector 55-56 Metro', 'metro', 'Sector 56, Gurugram', 70, 52),
  S('southcity', 'South City 1 Gate', 'pg', 'South City 1, Gurugram', 60, 58),
  S('nirvana', 'Nirvana Country Gate', 'sector', 'Sector 50, Gurugram', 62, 64),
  S('sohna', 'Badshahpur Sohna Road Chowk', 'hub', 'Sohna Road, Gurugram', 58, 70),
  S('palam', 'Palam Vihar Main Market', 'pg', 'Palam Vihar, Gurugram', 30, 44),
  S('sector14', 'Sector 14 Market', 'sector', 'Sector 14, Gurugram', 40, 47),
  S('kherki', 'Kherki Daula Toll Plaza', 'hub', 'NH48, Gurugram', 30, 62),
  /* campus stops */
  S('c_mdi', 'MDI Campus Stop', 'campus', 'Mehrauli Road, Sukhrali', 55, 39),
  S('c_iilm', 'IILM Campus Stop', 'campus', 'Sector 53, Golf Course Ext.', 73, 60),
  S('c_sushant', 'Sushant University Stop', 'campus', 'Sector 55, Golf Course Ext.', 72, 55),
  S('c_northcap', 'NorthCap University Stop', 'campus', 'Sector 23A, Gurugram', 40, 40),
  S('c_gcg14', 'Govt. College for Girls Stop', 'campus', 'Sector 14, Gurugram', 37, 45),
  S('c_gu', 'Gurugram University Stop', 'campus', 'Sector 51, Gurugram', 65, 57),
  S('c_kiit', 'KIIT College Stop', 'campus', 'Sohna Road, Gurugram', 57, 76),
  S('c_krm', 'K.R. Mangalam University Stop', 'campus', 'Sohna Road, Gurugram', 60, 82),
  S('c_gdg', 'GD Goenka University Stop', 'campus', 'Sohna Road, Gurugram', 64, 88),
  S('c_dce', 'Dronacharya College Stop', 'campus', 'Khentawas, Gurugram', 36, 74),
  S('c_bml', 'BML Munjal University Stop', 'campus', 'NH48, Sidhrawali', 18, 84),
  S('c_spec', 'Specialised Institutes Hub', 'campus', 'Udyog Vihar, Gurugram', 68, 33, 'Campus address to be confirmed with operator'),
]
export const stopById = (id: string) => STOPS.find((s) => s.id === id)!

export interface College {
  id: string
  name: string
  zone: string
  stopId?: string
}
const C = (id: string, name: string, zone: string, stopId?: string): College => ({ id, name, zone, stopId })
export const COLLEGES: College[] = [
  C('iilm', 'IILM University', 'A', 'c_iilm'),
  C('sushant', 'Sushant University', 'A', 'c_sushant'),
  C('mdi', 'Management Development Institute', 'A', 'c_mdi'),
  C('soil', 'SOIL Institute of Management', 'A'),
  C('apeejay_m', 'Apeejay Institute of Management', 'A'),
  C('uilms', 'University Institute of Law and Management Studies', 'A'),
  C('northcap', 'The NorthCap University', 'B', 'c_northcap'),
  C('gcg14', 'Government College for Girls, Sector 14', 'B', 'c_gcg14'),
  C('gu', 'Gurugram University', 'B', 'c_gu'),
  C('dpg_deg', 'DPG Degree College', 'B'),
  C('dpg_itm', 'DPG Institute of Technology and Management', 'B'),
  C('jkbs', 'JK Business School', 'B'),
  C('krm', 'K.R. Mangalam University', 'C', 'c_krm'),
  C('gdg', 'GD Goenka University', 'C', 'c_gdg'),
  C('amity', 'Amity University Haryana', 'C'),
  C('wctm', 'World College of Technology and Management', 'C'),
  C('kiit', 'KIIT College of Engineering', 'C', 'c_kiit'),
  C('standrews', "St. Andrews Institute of Technology and Management", 'C'),
  C('gitm', 'Global Institute of Technology and Management', 'C'),
  C('apeejay_s', 'Apeejay Stya University', 'C'),
  C('bmgroup', 'BM Group of Institutions', 'C'),
  C('bml', 'BML Munjal University', 'D', 'c_bml'),
  C('dce', 'Dronacharya College of Engineering', 'D', 'c_dce'),
  C('sgt', 'SGT University', 'D'),
  C('dutm', 'Delhi University of Technology and Management', 'D'),
  C('starex', 'Starex University', 'D'),
  C('bmim', 'Brij Mohan Institute of Management and Technology', 'D'),
  C('pastry', 'Academy of Pastry and Culinary Arts', 'E', 'c_spec'),
  C('seamedu', 'Seamedu School of Pro-Expressionism', 'E', 'c_spec'),
  C('vedatya', 'Vedatya Institute', 'E'),
  C('indraprasth', 'Indraprasth Institute of Aeronautics', 'E'),
  C('altera', 'Altera Institute', 'E'),
]
export const collegeById = (id?: string) => COLLEGES.find((c) => c.id === id)
export const collegesAtStop = (stopId: string) => COLLEGES.filter((c) => c.stopId === stopId)

/* ---------------- Routes (illustrative, not verified operator routes) --------------- */
export interface Route {
  id: string
  name: string
  zone: string
  type: 'Express' | 'Feeder'
  stops: { id: string; off: number }[]
  shift: number // minutes added to the department template
}
const R = (id: string, name: string, zone: string, type: Route['type'], stops: [string, number][], shift = 0): Route => ({
  id,
  name,
  zone,
  type,
  stops: stops.map(([id, off]) => ({ id, off })),
  shift,
})
export const ROUTES: Route[] = [
  R('SH-01', 'Golf Course Express', 'A', 'Express', [['sikander', 0], ['mgroad', 8], ['iffco', 15], ['hcc', 22], ['s56', 32], ['c_sushant', 42], ['c_iilm', 55]]),
  R('SH-02', 'MG Road Connector', 'A', 'Feeder', [['ghitorni', 0], ['gdm', 9], ['sikander', 17], ['c_mdi', 26]], 15),
  R('SH-10', 'Delhi-Golf Course Express', 'A', 'Express', [['dwarka21', 0], ['sikander', 25], ['cybercity', 33], ['s56', 45], ['c_sushant', 52], ['c_iilm', 62]], -15),
  R('SH-03', 'Old Gurgaon North Shuttle', 'B', 'Feeder', [['dwarka21', 0], ['palam', 22], ['sector14', 34], ['c_gcg14', 40], ['c_northcap', 50]], 0),
  R('SH-04', 'Metro to Sector 51 Link', 'B', 'Feeder', [['palam', 0], ['sector14', 12], ['iffco', 24], ['hcc', 32], ['c_gu', 44]], 30),
  R('SH-05', 'Sohna Road Corridor', 'C', 'Express', [['hcc', 0], ['southcity', 10], ['nirvana', 18], ['sohna', 28], ['c_kiit', 36], ['c_krm', 44], ['c_gdg', 52]], 0),
  R('SH-06', 'Sushant Lok to Sohna Road', 'C', 'Feeder', [['sushantlok', 0], ['nirvana', 14], ['sohna', 24], ['c_kiit', 32], ['c_krm', 40], ['c_gdg', 48]], 15),
  R('SH-07', 'NH48 Manesar Express', 'D', 'Express', [['iffco', 0], ['hcc', 8], ['kherki', 28], ['c_dce', 38], ['c_bml', 55]], 0),
  R('SH-08', 'Delhi-NH48 Express', 'D', 'Express', [['dwarka21', 0], ['kherki', 30], ['c_dce', 42], ['c_bml', 60]], -30),
  R('SH-09', 'Specialised Institutes Pilot', 'E', 'Feeder', [['hcc', 0], ['cybercity', 14], ['c_spec', 25]], 15),
]
export const routeById = (id: string) => ROUTES.find((r) => r.id === id)!
export type Dir = 'out' | 'in'
export const routeTotal = (r: Route) => r.stops[r.stops.length - 1].off
export function dirStops(r: Route, dir: Dir) {
  if (dir === 'out') return r.stops.map((s) => ({ stop: stopById(s.id), off: s.off }))
  const t = routeTotal(r)
  return [...r.stops].reverse().map((s) => ({ stop: stopById(s.id), off: t - s.off }))
}
/** Scheduled departures from the first stop of the direction, by slot. */
export type Slot = 'morning' | 'afternoon' | 'evening'
export const SLOT_LABEL: Record<Slot, string> = { morning: 'Morning', afternoon: 'Afternoon', evening: 'Evening' }
export const SLOT_RANGE: Record<Slot, string> = { morning: 'Before 12:00 PM', afternoon: '12:00 – 4:30 PM', evening: 'After 4:30 PM' }
export function schedule(r: Route, dir: Dir): Record<Slot, number[]> {
  const base =
    dir === 'out'
      ? { morning: ['06:15', '06:45', '07:15', '07:45'], afternoon: ['12:30'], evening: [] as string[] }
      : { morning: [], afternoon: ['13:30', '15:30'], evening: ['17:00', '17:45', '18:30'] }
  const sh = (a: string[]) => a.map((t) => hm(t) + r.shift)
  return { morning: sh(base.morning), afternoon: sh(base.afternoon), evening: sh(base.evening) }
}
export const slotOf = (m: number): Slot => (m < 720 ? 'morning' : m < 990 ? 'afternoon' : 'evening')

export interface Shuttle {
  key: string
  routeId: string
  route: Route
  dir: Dir
  start: number
  fromId: string
  toId: string
  date: string
  dep: number
  arr: number
  dur: number
  fare: number
  shuttleNo: string
  vehicle: string
  driver: { name: string; phone: string }
  slot: Slot
  seats: { capacity: number; occupied: number[]; free: number }
  closed: boolean
  fullyBooked: boolean
}
const DRIVERS = ['Ramesh Kumar', 'Sunil Yadav', 'Mahesh Singh', 'Deepak Chauhan', 'Vikram Rawat', 'Pawan Kumar']
const LETTERS = 'ABCDEFGHJKLMNPRSTUVWXY'
export function fareFor(min: number) {
  return Math.round((CONFIG.baseFare + min * CONFIG.perMinute) / 5) * 5
}
export interface Occupant {
  shuttleKey: string
  date: string
  seat: number
  status: string
}
function baseOccupied(key: string, date: string): number[] {
  const r = rng(hash(key + date))
  const p = r()
  const n = p < 0.1 ? CONFIG.capacity : p < 0.28 ? 22 + Math.floor(r() * 5) : 3 + Math.floor(r() * 17)
  const seats = Array.from({ length: CONFIG.capacity }, (_, i) => i + 1)
  for (let i = seats.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[seats[i], seats[j]] = [seats[j], seats[i]]
  }
  return seats.slice(0, n)
}
export function buildShuttle(routeId: string, dir: Dir, start: number, fromId: string, toId: string, date: string, taken: Occupant[] = []): Shuttle | null {
  const route = routeById(routeId)
  const ds = dirStops(route, dir)
  const a = ds.find((s) => s.stop.id === fromId)
  const b = ds.find((s) => s.stop.id === toId)
  if (!a || !b || a.off >= b.off) return null
  const key = `${routeId}:${dir}:${start}`
  const occ = new Set(baseOccupied(key, date))
  taken.forEach((t) => t.shuttleKey === key && t.date === date && !['cancelled'].includes(t.status) && occ.add(t.seat))
  const dep = start + a.off
  const dur = b.off - a.off
  const h = hash(key)
  const closed = date < todayISO() || (date === todayISO() && dep - CONFIG.cutoffMin <= nowMin())
  return {
    key, routeId, route, dir, start, fromId, toId, date, dep,
    arr: start + b.off, dur, fare: fareFor(dur),
    shuttleNo: `SHP-${100 + (h % 90)}`,
    vehicle: `HR 55 ${LETTERS[h % 22]}${LETTERS[(h >>> 5) % 22]} ${1000 + (h % 8999)}`,
    driver: { name: DRIVERS[h % DRIVERS.length], phone: `+91 98${(h % 90) + 10}•• •${(h >>> 3) % 10}${(h >>> 7) % 10}${(h >>> 11) % 10}${(h >>> 13) % 10}` },
    slot: slotOf(dep),
    seats: { capacity: CONFIG.capacity, occupied: [...occ], free: CONFIG.capacity - occ.size },
    closed,
    fullyBooked: occ.size >= CONFIG.capacity,
  }
}
export function findShuttles(fromId: string, toId: string, date: string, dir: Dir, taken: Occupant[]): Shuttle[] {
  const out: Shuttle[] = []
  ROUTES.forEach((r) => {
    const sch = schedule(r, dir)
    ;(Object.keys(sch) as Slot[]).forEach((slot) =>
      sch[slot].forEach((t) => {
        const s = buildShuttle(r.id, dir, t, fromId, toId, date, taken)
        if (s) out.push(s)
      }),
    )
  })
  return out.sort((a, b) => a.dep - b.dep)
}
export function shuttleFromKey(key: string, fromId: string, toId: string, date: string, taken: Occupant[] = []) {
  const [rid, dir, st] = key.split(':')
  return buildShuttle(rid, dir as Dir, Number(st), fromId, toId, date, taken)
}
/** Which routes connect two stops in a direction? */
export function routesBetween(fromId: string, toId: string, dir: Dir = 'out') {
  return ROUTES.filter((r) => {
    const ds = dirStops(r, dir)
    const a = ds.findIndex((s) => s.stop.id === fromId)
    const b = ds.findIndex((s) => s.stop.id === toId)
    return a >= 0 && b > a
  })
}
export const routesAtStop = (id: string) => ROUTES.filter((r) => r.stops.some((s) => s.id === id))
export const servedHubs = () => STOPS.filter((s) => s.kind !== 'campus' && routesAtStop(s.id).length > 0)
export const servedColleges = () => COLLEGES.filter((c) => c.stopId && routesAtStop(c.stopId).length > 0)

/** Operating days: Monday to Saturday, with one illustrative operator closure. */
export function dayStatus(iso: string): { ok: boolean; reason?: string } {
  const d = fromISO(iso)
  const t = todayISO()
  if (iso < t) return { ok: false, reason: 'Past date' }
  if (iso > toISO(new Date(Date.now() + 29 * 864e5))) return { ok: false, reason: 'Bookings open 30 days ahead' }
  if (d.getDay() === 0) return { ok: false, reason: 'No service on Sundays' }
  const closure = toISO(new Date(Date.now() + 9 * 864e5))
  if (iso === closure) return { ok: false, reason: 'Operator holiday (sample)' }
  return { ok: true }
}
export function nextOperatingDay(from = new Date()) {
  for (let i = 0; i < 14; i++) {
    const iso = toISO(new Date(from.getTime() + i * 864e5))
    if (dayStatus(iso).ok) {
      // skip today if everything has closed
      if (iso === todayISO() && nowMin() > 18 * 60 - 60) continue
      return iso
    }
  }
  return todayISO()
}

/* ------------------------------ Localities --------------------------------- */
export interface Locality {
  id: string
  name: string
  city: 'Gurugram' | 'New Delhi'
  x: number
  y: number
}
export const LOCALITIES: Locality[] = [
  { id: 'sushantlok1', name: 'Sushant Lok Phase 1', city: 'Gurugram', x: 64, y: 50 },
  { id: 's56', name: 'Sector 56', city: 'Gurugram', x: 71, y: 50 },
  { id: 'dlf3', name: 'DLF Phase 3', city: 'Gurugram', x: 66, y: 44 },
  { id: 'dlf2', name: 'DLF Phase 2', city: 'Gurugram', x: 62, y: 40 },
  { id: 's29', name: 'Sector 29', city: 'Gurugram', x: 58, y: 49 },
  { id: 'southcity', name: 'South City 1', city: 'Gurugram', x: 59, y: 60 },
  { id: 's49', name: 'Sector 49', city: 'Gurugram', x: 61, y: 66 },
  { id: 's47', name: 'Sector 47, Sohna Road', city: 'Gurugram', x: 59, y: 68 },
  { id: 'nirvana', name: 'Nirvana Country', city: 'Gurugram', x: 63, y: 63 },
  { id: 'palam', name: 'Palam Vihar', city: 'Gurugram', x: 31, y: 46 },
  { id: 's14', name: 'Sector 14', city: 'Gurugram', x: 40, y: 49 },
  { id: 'sikanderpur', name: 'Sikanderpur Village (PG belt)', city: 'Gurugram', x: 51, y: 38 },
  { id: 'kherki', name: 'Kherki Daula', city: 'Gurugram', x: 31, y: 64 },
  { id: 'dwarka21', name: 'Dwarka Sector 21', city: 'New Delhi', x: 15, y: 16 },
  { id: 'dwarka12', name: 'Dwarka Sector 12', city: 'New Delhi', x: 19, y: 20 },
  { id: 'mahipalpur', name: 'Mahipalpur', city: 'New Delhi', x: 42, y: 14 },
  { id: 'vasantkunj', name: 'Vasant Kunj', city: 'New Delhi', x: 47, y: 12 },
]
export const localityById = (id?: string) => LOCALITIES.find((l) => l.id === id)
export function distKm(a: { x: number; y: number }, b: { x: number; y: number }) {
  const d = Math.hypot(a.x - b.x, a.y - b.y) * CONFIG.kmPerUnit
  return Math.max(0.2, Math.round(d * 10) / 10)
}
export const walkMin = (km: number) => Math.max(2, Math.round((km * 1000) / CONFIG.walkMPerMin))

export const COURSES = ['B.Tech', 'BBA', 'B.Com (Hons)', 'BA (Hons)', 'B.Des', 'BCA', 'LLB', 'MBA', 'M.Tech', 'B.Sc', 'Hotel Management']
export const YEARS = ['1st Year', '2nd Year', '3rd Year', '4th Year', 'Postgraduate']
export const SEMESTERS = ['1', '2', '3', '4', '5', '6', '7', '8']

export interface Announcement {
  id: string
  kind: 'route' | 'schedule' | 'delay'
  title: string
  body: string
  routeId: string
}
export const ANNOUNCEMENTS: Announcement[] = [
  { id: 'an1', kind: 'delay', title: 'SH-07 running about 10 min late', body: 'Sample alert: NH48 Manesar Express may run late this morning because of highway congestion near Kherki Daula. Seats and tickets remain valid.', routeId: 'SH-07' },
  { id: 'an2', kind: 'schedule', title: 'Extra 6:30 PM return on SH-01', body: 'Sample update: an additional evening return from IILM and Sushant University is proposed on the Golf Course Express, subject to operator confirmation.', routeId: 'SH-01' },
  { id: 'an3', kind: 'route', title: 'Pickup shifted on SH-05', body: 'Sample update: the Nirvana Country pickup moves to the main gate bay from next Monday. Your ticket and seat do not change.', routeId: 'SH-05' },
]

export const FAQS = [
  { q: 'Who can ride SHOoP?', a: 'Only verified college students. Upload your college ID and confirm your college email once; you can then book any scheduled shuttle.' },
  { q: 'Are all rides paid?', a: 'Yes. Every seat is a paid, confirmed reservation. Fares shown in this prototype are illustrative and editable by the operator.' },
  { q: 'Can I get picked up from my door?', a: 'No. SHOoP runs fixed routes between predefined stops such as metro stations, PG hubs and campus gates.' },
  { q: 'How do I cancel or reschedule?', a: 'Open My Rides, pick the booking and choose Cancel or Reschedule. Refunds depend on how early you cancel, see the policy for the tiers.' },
  { q: 'Is the tracking live?', a: 'This prototype uses clearly labelled simulated tracking. With a connected operator GPS feed it would show real vehicle positions.' },
  { q: 'What if my shuttle is cancelled?', a: 'You will get a notification and a full refund of the fare to your original payment method, or you can reschedule free of charge.' },
]
