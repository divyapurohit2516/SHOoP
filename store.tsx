import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react'
import { CONFIG, buildShuttle, type Occupant, type Shuttle, type Slot } from './data'
import { addDays, depDate, toISO, uid } from './util'

export type BookingStatus = 'confirmed' | 'boarded' | 'completed' | 'cancelled' | 'shuttle_cancelled'
export interface Refund {
  amount: number
  status: 'initiated' | 'processing' | 'completed' | 'failed'
  at: number
  method: string
}
export interface Booking {
  id: string
  groupId: string
  leg: 'single' | 'out' | 'ret'
  shuttleKey: string
  routeId: string
  fromId: string
  toId: string
  date: string
  dep: number
  arr: number
  dur: number
  shuttleNo: string
  vehicle: string
  driverName: string
  driverPhone: string
  seat: number
  fare: number
  fee: number
  total: number
  status: BookingStatus
  payId: string
  createdAt: number
  cancelReason?: string
  cancelledAt?: number
  refund?: Refund
  rating?: number
  rescheduled?: boolean
}
export interface Payment {
  id: string
  bookingIds: string[]
  amount: number
  method: string
  status: 'success' | 'failed' | 'refunded'
  at: number
  refunded?: number
}
export type NotifKind = 'booking' | 'payment' | 'arrival' | 'reminder' | 'delay' | 'route' | 'cancel' | 'announce' | 'refund'
export interface Notif {
  id: string
  kind: NotifKind
  title: string
  body: string
  at: number
  read: boolean
  link?: { name: string; params?: any; label: string }
}
export interface DraftLeg {
  shuttleKey: string
  fromId: string
  toId: string
  date: string
  seat: number
  auto?: boolean
}
export interface State {
  seenOnboarding: boolean
  loggedIn: boolean
  account: { name: string; phone: string; email: string; password: string } | null
  verification: {
    status: 'none' | 'pending' | 'rejected' | 'verified'
    collegeId: string
    studentName: string
    studentId: string
    collegeEmail: string
    idImage?: string
    idName?: string
  }
  profile: {
    setupDone: boolean
    name: string
    phone: string
    email: string
    photo?: string
    collegeId: string
    course: string
    year: string
    semester: string
    studentId: string
    city: string
    localityId: string
    pickupStopId: string
    savedColleges: string[]
    emergency: { name: string; phone: string }
  }
  search: { fromId: string; collegeId: string; date: string; journey: 'oneway' | 'return'; slot: Slot | 'all'; time: number | null }
  draft: { legs: DraftLeg[]; holdUntil: number | null }
  bookings: Booking[]
  payments: Payment[]
  notifications: Notif[]
  wallet: number
  settings: { bookings: boolean; reminders: boolean; delays: boolean; announcements: boolean; offers: boolean }
  demo: { failNext: boolean; offline: boolean; delayed: boolean; shuttleCancelled: boolean }
  sharing: boolean
}

export const emptyState = (): State => ({
  seenOnboarding: false,
  loggedIn: false,
  account: null,
  verification: { status: 'none', collegeId: '', studentName: '', studentId: '', collegeEmail: '' },
  profile: {
    setupDone: false, name: '', phone: '', email: '', collegeId: '', course: '', year: '', semester: '', studentId: '',
    city: 'Gurugram', localityId: '', pickupStopId: '', savedColleges: [], emergency: { name: '', phone: '' },
  },
  search: { fromId: '', collegeId: '', date: '', journey: 'oneway', slot: 'all', time: null },
  draft: { legs: [], holdUntil: null },
  bookings: [],
  payments: [],
  notifications: [],
  wallet: 250,
  settings: { bookings: true, reminders: true, delays: true, announcements: true, offers: false },
  demo: { failNext: false, offline: false, delayed: false, shuttleCancelled: false },
  sharing: false,
})

export function makeBooking(sh: Shuttle, seat: number, o: Partial<Booking> & { groupId: string; payId: string; leg: Booking['leg'] }): Booking {
  const fee = CONFIG.convenienceFee
  return {
    id: uid('SHP'),
    shuttleKey: sh.key, routeId: sh.routeId, fromId: sh.fromId, toId: sh.toId, date: sh.date,
    dep: sh.dep, arr: sh.arr, dur: sh.dur, shuttleNo: sh.shuttleNo, vehicle: sh.vehicle,
    driverName: sh.driver.name, driverPhone: sh.driver.phone,
    seat, fare: sh.fare, fee, total: sh.fare + fee, status: 'confirmed', createdAt: Date.now(),
    ...o,
  }
}

export function demoState(): State {
  const base = emptyState()
  const today = new Date()
  const d1 = toISO(addDays(today, -2))
  const d2 = toISO(addDays(today, -4))
  const d3 = toISO(addDays(today, -1))
  const mk = (key: string, from: string, to: string, date: string, seat: number, status: BookingStatus, extra: Partial<Booking> = {}) => {
    const sh = buildShuttle(key.split(':')[0], key.split(':')[1] as any, Number(key.split(':')[2]), from, to, date)!
    return makeBooking(sh, seat, { groupId: uid('GRP'), payId: uid('PAY'), leg: 'single', status, createdAt: depDate(date, sh.dep).getTime() - 864e5, ...extra })
  }
  const b1 = mk('SH-01:out:435', 'sikander', 'c_iilm', d1, 9, 'completed', { rating: 5 })
  const b2 = mk('SH-01:in:1020', 'c_iilm', 'sikander', d1, 14, 'completed')
  const b3 = mk('SH-05:out:405', 'hcc', 'c_krm', d2, 6, 'cancelled', {
    cancelReason: 'Class schedule changed', cancelledAt: Date.now() - 4 * 864e5,
    refund: { amount: 55, status: 'completed', at: Date.now() - 4 * 864e5, method: 'UPI' },
  })
  const b4 = mk('SH-01:out:465', 'sikander', 'c_iilm', d3, 20, 'cancelled', {
    cancelReason: 'Unwell', cancelledAt: Date.now() - 864e5,
    refund: { amount: 40, status: 'failed', at: Date.now() - 864e5, method: 'UPI' },
  })
  const pays: Payment[] = [b1, b2, b3, b4].map((b) => ({
    id: b.payId, bookingIds: [b.id], amount: b.total, method: 'UPI', status: b.status === 'cancelled' ? 'refunded' : 'success', at: b.createdAt,
    refunded: b.refund?.status === 'completed' ? b.refund.amount : undefined,
  }))
  const now = Date.now()
  return {
    ...base,
    seenOnboarding: true, loggedIn: true,
    account: { name: 'Aarav Sharma', phone: '9876543210', email: 'aarav.sharma@krmangalam.edu.in', password: 'shoop1234' },
    verification: { status: 'verified', collegeId: 'iilm', studentName: 'Aarav Sharma', studentId: 'IILM2023045', collegeEmail: 'aarav.sharma@iilm.edu' },
    profile: {
      setupDone: true, name: 'Aarav Sharma', phone: '9876543210', email: 'aarav.sharma@gmail.com', collegeId: 'iilm',
      course: 'BBA', year: '2nd Year', semester: '4', studentId: 'IILM2023045', city: 'Gurugram', localityId: 'sikanderpur',
      pickupStopId: 'sikander', savedColleges: ['iilm'], emergency: { name: 'Meera Sharma', phone: '9812345678' },
    },
    bookings: [b1, b2, b3, b4], payments: pays,
    notifications: [
      { id: 'n1', kind: 'delay', title: 'SH-07 running about 10 min late', body: 'Sample alert: NH48 Manesar Express may be late due to highway congestion.', at: now - 36e5, read: false, link: { name: 'routeMap', params: { routeId: 'SH-07' }, label: 'View route' } },
      { id: 'n2', kind: 'refund', title: 'Refund could not be processed', body: 'Your refund of ₹40 failed at the bank. You can retry it from the refund status page.', at: now - 8 * 36e5, read: false, link: { name: 'refund', params: { id: b4.id }, label: 'View refund' } },
      { id: 'n3', kind: 'route', title: 'Pickup shifted on SH-05', body: 'Sample update: the Nirvana Country pickup moves to the main gate bay from next Monday.', at: now - 26 * 36e5, read: true, link: { name: 'routeMap', params: { routeId: 'SH-05' }, label: 'View route' } },
      { id: 'n4', kind: 'announce', title: 'Welcome to SHOoP', body: 'Your student verification is complete. Book your first shuttle from the Home tab.', at: now - 3 * 864e5, read: true },
    ],
  }
}

const KEY = 'shoop-v1'
function load(): State {
  try {
    const raw = localStorage.getItem(KEY)
    if (raw) {
      const p = JSON.parse(raw)
      const e = emptyState()
      return { ...e, ...p, profile: { ...e.profile, ...p.profile }, verification: { ...e.verification, ...p.verification }, settings: { ...e.settings, ...p.settings }, demo: { ...e.demo, ...p.demo } }
    }
  } catch {}
  return emptyState()
}

interface Ctx {
  s: State
  set: (p: Partial<State> | ((s: State) => Partial<State>)) => void
  notify: (n: Omit<Notif, 'id' | 'at' | 'read'>) => void
  taken: Occupant[]
  loadDemo: () => void
  resetAll: () => void
  logout: () => void
}
const AppCtx = createContext<Ctx>(null as any)
export const useApp = () => useContext(AppCtx)

export function AppProvider({ children }: { children: ReactNode }) {
  const [s, setS] = useState<State>(load)
  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(s))
    } catch {
      try {
        localStorage.setItem(KEY, JSON.stringify({ ...s, verification: { ...s.verification, idImage: undefined }, profile: { ...s.profile, photo: undefined } }))
      } catch {}
    }
  }, [s])
  const set = useCallback<Ctx['set']>((p) => setS((cur) => ({ ...cur, ...(typeof p === 'function' ? p(cur) : p) })), [])
  const notify = useCallback<Ctx['notify']>(
    (n) => setS((cur) => ({ ...cur, notifications: [{ ...n, id: uid('N'), at: Date.now(), read: false }, ...cur.notifications] })),
    [],
  )
  const taken = useMemo<Occupant[]>(() => s.bookings.map((b) => ({ shuttleKey: b.shuttleKey, date: b.date, seat: b.seat, status: b.status })), [s.bookings])
  const value: Ctx = {
    s, set, notify, taken,
    loadDemo: () => setS(demoState()),
    resetAll: () => setS(emptyState()),
    logout: () => setS((c) => ({ ...c, loggedIn: false, draft: { legs: [], holdUntil: null } })),
  }
  return <AppCtx.Provider value={value}>{children}</AppCtx.Provider>
}

/* ------------------------------ policies ----------------------------- */
export function refundQuote(b: Booking, now = Date.now()) {
  if (b.status === 'shuttle_cancelled') return { pct: 100, amount: b.total, label: 'Shuttle cancelled by operator', note: 'Full refund including fee' }
  const hrs = (depDate(b.date, b.dep).getTime() - now) / 36e5
  const tier = CONFIG.refundTiers.find((t) => hrs >= t.minHours) ?? CONFIG.refundTiers[2]
  return { pct: tier.pct, amount: Math.round((b.fare * tier.pct) / 100), label: tier.label, note: tier.note }
}
export const hoursToDeparture = (b: Booking) => (depDate(b.date, b.dep).getTime() - Date.now()) / 36e5
export const isUpcoming = (b: Booking) => b.status === 'confirmed' || b.status === 'boarded' || b.status === 'shuttle_cancelled'
