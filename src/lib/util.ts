export const pad = (n: number) => String(n).padStart(2, '0')
export const toISO = (d: Date) => `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`
export const fromISO = (s: string) => {
  const [y, m, d] = s.split('-').map(Number)
  return new Date(y, m - 1, d)
}
export const addDays = (d: Date, n: number) => {
  const x = new Date(d)
  x.setDate(x.getDate() + n)
  return x
}
export const todayISO = () => toISO(new Date())
const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']
export const MONTHS_LONG = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
export const dayName = (iso: string) => DAYS[fromISO(iso).getDay()]
export const fmtDate = (iso: string) => {
  const d = fromISO(iso)
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]}`
}
export const fmtDateLong = (iso: string) => {
  const d = fromISO(iso)
  return `${DAYS[d.getDay()]}, ${d.getDate()} ${MONTHS[d.getMonth()]} ${d.getFullYear()}`
}
export const relDate = (iso: string) => {
  const t = todayISO()
  if (iso === t) return 'Today'
  if (iso === toISO(addDays(new Date(), 1))) return 'Tomorrow'
  return fmtDate(iso)
}
export const fmtMin = (m: number) => {
  const mm = ((m % 1440) + 1440) % 1440
  const h = Math.floor(mm / 60)
  const ap = h >= 12 ? 'PM' : 'AM'
  const h12 = h % 12 === 0 ? 12 : h % 12
  return `${h12}:${pad(mm % 60)} ${ap}`
}
export const hm = (s: string) => {
  const [h, m] = s.split(':').map(Number)
  return h * 60 + m
}
export const nowMin = () => {
  const d = new Date()
  return d.getHours() * 60 + d.getMinutes()
}
export const inr = (n: number) => `₹${Math.round(n).toLocaleString('en-IN')}`
export const fmtDur = (m: number) => (m >= 60 ? `${Math.floor(m / 60)} h${m % 60 ? ` ${m % 60} min` : ''}` : `${m} min`)
export const depDate = (iso: string, min: number) => {
  const d = fromISO(iso)
  d.setHours(Math.floor(min / 60), min % 60, 0, 0)
  return d
}
export function hash(s: string) {
  let h = 2166136261
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619)
  return h >>> 0
}
export function rng(seed: number) {
  let s = seed >>> 0
  return () => {
    s = (Math.imul(s, 1664525) + 1013904223) >>> 0
    return s / 4294967296
  }
}
export const uid = (p: string) => `${p}${Math.random().toString(36).slice(2, 8).toUpperCase()}`
export const cx = (...a: (string | false | null | undefined)[]) => a.filter(Boolean).join(' ')
export const initials = (n: string) =>
  n
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((x) => x[0]?.toUpperCase())
    .join('') || 'S'
