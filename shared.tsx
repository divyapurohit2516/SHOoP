import { useEffect, useRef, useState, type ReactNode } from 'react'
import { QRCodeSVG } from 'qrcode.react'
import { ArrowRight, BadgeCheck, Check, ChevronRight, Clock, Footprints, MapPin, Armchair, Ticket, Users, Flag, CircleAlert, ShieldCheck, Bus } from 'lucide-react'
import { Badge, Button, Divider, VerifiedBadge, Wordmark, LogoMark, useToast } from './ui'
import { MapView } from './map'
import { dirStops, routeById, stopById, collegesAtStop, SLOT_LABEL, type Shuttle, CONFIG, ROUTES } from '../lib/data'
import { cx, fmtDate, fmtMin, fmtDur, inr, relDate, fmtDateLong } from '../lib/util'
import type { Booking } from '../lib/store'
import { useApp } from '../lib/store'
import { useNav } from '../lib/nav'

export const OTP_DEMO = '123456'

/* ----------------------------- OTP block ------------------------------ */
export function OtpBlock({ target, onVerified, onChange, changeLabel, ctaLabel = 'Verify' }: { target: string; onVerified: () => void; onChange: () => void; changeLabel: string; ctaLabel?: string }) {
  const [digits, setDigits] = useState<string[]>(Array(6).fill(''))
  const [left, setLeft] = useState(45)
  const [err, setErr] = useState('')
  const [tries, setTries] = useState(0)
  const [shake, setShake] = useState(0)
  const [busy, setBusy] = useState(false)
  const refs = useRef<(HTMLInputElement | null)[]>([])
  const toast = useToast()
  const expired = left === 0
  const locked = tries >= 3
  useEffect(() => {
    if (left <= 0) return
    const t = setTimeout(() => setLeft((l) => l - 1), 1000)
    return () => clearTimeout(t)
  }, [left])
  const setAt = (i: number, v: string) => {
    const d = [...digits]
    d[i] = v
    setDigits(d)
    setErr('')
    if (v && i < 5) refs.current[i + 1]?.focus()
  }
  const onPaste = (e: React.ClipboardEvent) => {
    const t = e.clipboardData.getData('text').replace(/\D/g, '').slice(0, 6)
    if (!t) return
    e.preventDefault()
    setDigits(Array.from({ length: 6 }, (_, i) => t[i] ?? ''))
    refs.current[Math.min(t.length, 5)]?.focus()
  }
  const code = digits.join('')
  const verify = () => {
    if (expired) return setErr('This OTP has expired. Request a new one.')
    if (locked) return setErr('Too many incorrect attempts. Request a new OTP.')
    if (code.length < 6) return setErr('Enter all 6 digits.')
    setBusy(true)
    setTimeout(() => {
      setBusy(false)
      if (code === OTP_DEMO) return onVerified()
      setTries((t) => t + 1)
      setShake((k) => k + 1)
      setErr(`Invalid OTP. ${Math.max(0, 2 - tries)} attempt${2 - tries === 1 ? '' : 's'} left.`)
      setDigits(Array(6).fill(''))
      refs.current[0]?.focus()
    }, 600)
  }
  const resend = () => {
    setLeft(45)
    setTries(0)
    setErr('')
    setDigits(Array(6).fill(''))
    refs.current[0]?.focus()
    toast('New OTP sent. Prototype code is 123456', 'info')
  }
  return (
    <div>
      <p className="text-[15px] text-mute">We sent a 6-digit code to <span className="font-semibold text-ink">{target}</span>.</p>
      <button onClick={onChange} className="mt-1 text-sm font-semibold underline underline-offset-4">{changeLabel}</button>
      <div key={shake} className={cx('mt-8 flex justify-between gap-2', shake > 0 && 'anim-shake')} onPaste={onPaste}>
        {digits.map((d, i) => (
          <input
            key={i}
            ref={(el) => { refs.current[i] = el }}
            inputMode="numeric"
            autoComplete={i === 0 ? 'one-time-code' : 'off'}
            maxLength={1}
            aria-label={`Digit ${i + 1}`}
            value={d}
            disabled={expired || locked}
            onChange={(e) => setAt(i, e.target.value.replace(/\D/g, '').slice(-1))}
            onKeyDown={(e) => e.key === 'Backspace' && !d && i > 0 && refs.current[i - 1]?.focus()}
            className={cx('h-16 w-full min-w-0 rounded-2xl border-2 bg-soft text-center text-2xl font-bold outline-none transition focus:border-ink focus:bg-white disabled:opacity-40', err ? 'border-bad' : d ? 'border-ink bg-white' : 'border-transparent')}
          />
        ))}
      </div>
      {err && <p role="alert" className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-bad"><CircleAlert size={15} />{err}</p>}
      {expired && !err && <p role="alert" className="mt-3 flex items-center gap-1.5 text-sm font-semibold text-bad"><Clock size={15} />OTP expired. Request a new code to continue.</p>}
      <div className="mt-6 flex items-center justify-between text-sm">
        <span className="text-mute">{expired ? 'Code expired' : <>Code valid for <b className="text-ink">0:{String(left).padStart(2, '0')}</b></>}</span>
        <button onClick={resend} disabled={left > 30 && !expired && !locked} className="font-bold underline underline-offset-4 disabled:text-neutral-400 disabled:no-underline">
          {left > 30 && !expired && !locked ? `Resend in ${left - 30}s` : 'Resend OTP'}
        </button>
      </div>
      <div className="mt-8"><Button onClick={verify} loading={busy} disabled={expired || locked || code.length < 6}>{ctaLabel}</Button></div>
      <p className="mt-5 rounded-2xl bg-lime-soft px-4 py-3 text-xs leading-relaxed text-neutral-600">Prototype: use <b>123456</b> to succeed. Any other code shows the invalid state; wait out the timer to see the expired state.</p>
    </div>
  )
}

/* ------------------------------- Seat map ----------------------------- */
export function SeatMap({ occupied, selected, onSelect, readOnly }: { occupied: number[]; selected: number | null; onSelect?: (n: number) => void; readOnly?: boolean }) {
  const rows = CONFIG.capacity / 4
  return (
    <div className="mx-auto w-full max-w-[300px] rounded-[36px] border-2 border-line bg-white px-5 pb-5 pt-4">
      <div className="mb-4 flex items-center justify-between border-b border-dashed border-line pb-3">
        <span className="rounded-lg bg-soft px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide text-mute">Door</span>
        <span className="text-[11px] font-semibold text-mute">Front</span>
        <span className="flex items-center gap-1.5 rounded-lg bg-ink px-2.5 py-1 text-[11px] font-bold text-lime"><Bus size={13} />Driver</span>
      </div>
      <div className="flex flex-col gap-2.5">
        {Array.from({ length: rows }, (_, r) => (
          <div key={r} className="flex items-center justify-between">
            {[1, 2].map((n) => <Seat key={n} n={r * 4 + n} occupied={occupied} selected={selected} onSelect={onSelect} readOnly={readOnly} />)}
            <span className="w-4 text-center text-[10px] font-semibold text-neutral-300">{r + 1}</span>
            {[3, 4].map((n) => <Seat key={n} n={r * 4 + n} occupied={occupied} selected={selected} onSelect={onSelect} readOnly={readOnly} />)}
          </div>
        ))}
      </div>
    </div>
  )
}
function Seat({ n, occupied, selected, onSelect, readOnly }: { n: number; occupied: number[]; selected: number | null; onSelect?: (n: number) => void; readOnly?: boolean }) {
  const taken = occupied.includes(n)
  const sel = selected === n
  return (
    <button
      disabled={taken || readOnly}
      onClick={() => onSelect?.(n)}
      aria-label={`Seat ${n}, ${taken ? 'occupied' : sel ? 'selected' : 'available'}`}
      aria-pressed={sel}
      className={cx(
        'grid size-[46px] place-items-center rounded-xl border-2 text-sm font-bold transition active:scale-90',
        taken && 'border-transparent bg-neutral-200 text-neutral-400',
        !taken && !sel && 'border-line bg-white text-ink hover:border-ink',
        sel && 'scale-105 border-ink bg-lime text-ink shadow-md',
      )}
    >
      {taken ? <Armchair size={18} className="opacity-60" /> : n}
    </button>
  )
}
export function SeatLegend() {
  return (
    <div className="flex justify-center gap-5 text-xs font-semibold text-neutral-600">
      <span className="flex items-center gap-1.5"><i className="size-4 rounded-md border-2 border-line bg-white" />Available</span>
      <span className="flex items-center gap-1.5"><i className="size-4 rounded-md bg-neutral-200" />Occupied</span>
      <span className="flex items-center gap-1.5"><i className="size-4 rounded-md border-2 border-ink bg-lime" />Selected</span>
    </div>
  )
}

/* ---------------------------- Route glyphs --------------------------- */
export function FromTo({ from, to, compact, depTime, arrTime }: { from: string; to: string; compact?: boolean; depTime?: string; arrTime?: string }) {
  return (
    <div className="flex gap-3">
      <div className="flex flex-col items-center pt-1.5">
        <span className="size-3 rounded-full border-[3px] border-ink bg-lime" />
        <span className="my-1 w-0.5 flex-1 border-l-2 border-dashed border-neutral-300" />
        <span className="grid size-3 place-items-center rounded-[4px] bg-ink" />
      </div>
      <div className={cx('flex flex-1 flex-col justify-between', compact ? 'gap-2.5' : 'gap-4')}>
        <div className="flex justify-between gap-2"><p className="text-[15px] font-semibold leading-tight">{stopById(from)?.name ?? from}</p>{depTime && <span className="text-sm font-bold">{depTime}</span>}</div>
        <div className="flex justify-between gap-2"><p className="text-[15px] font-semibold leading-tight">{stopById(to)?.name ?? to}</p>{arrTime && <span className="text-sm font-bold">{arrTime}</span>}</div>
      </div>
    </div>
  )
}

/* ---------------------------- Shuttle card --------------------------- */
export function ShuttleCard({ sh, onSelect, label = 'Select Shuttle', note }: { sh: Shuttle; onSelect?: () => void; label?: string; note?: string }) {
  const disabled = sh.closed || sh.fullyBooked
  const low = sh.seats.free > 0 && sh.seats.free <= 5
  return (
    <div className={cx('rounded-3xl border bg-white p-4', disabled ? 'border-line opacity-80' : 'border-line')}>
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-ink px-2 py-1 text-xs font-bold text-lime">{sh.routeId}</span>
          <span className="text-xs font-semibold text-mute">Shuttle {sh.shuttleNo}</span>
        </div>
        <Badge tone={sh.closed ? 'grey' : sh.fullyBooked ? 'bad' : low ? 'warn' : 'ok'} icon={Users}>
          {sh.closed ? 'Booking closed' : sh.fullyBooked ? 'Fully booked' : `${sh.seats.free} seats left`}
        </Badge>
      </div>
      <div className="flex items-center justify-between">
        <div>
          <p className="text-2xl font-bold tracking-tight">{fmtMin(sh.dep)}</p>
          <p className="text-xs text-mute">Departure</p>
        </div>
        <div className="flex flex-1 flex-col items-center px-3">
          <span className="rounded-full bg-soft px-2.5 py-1 text-xs font-semibold">{fmtDur(sh.dur)}</span>
          <div className="mt-1.5 flex w-full items-center"><span className="size-1.5 rounded-full bg-ink" /><span className="h-px flex-1 border-t-2 border-dashed border-neutral-300" /><ArrowRight size={14} className="text-neutral-400" /></div>
        </div>
        <div className="text-right">
          <p className="text-2xl font-bold tracking-tight">{fmtMin(sh.arr)}</p>
          <p className="text-xs text-mute">Arrival (est.)</p>
        </div>
      </div>
      <div className="my-4"><FromTo from={sh.fromId} to={sh.toId} compact /></div>
      <Divider />
      <div className="mt-3 flex items-center justify-between">
        <div>
          <p className="text-xl font-extrabold">{inr(sh.fare)}</p>
          <p className="text-[11px] text-mute">{note ?? 'Illustrative fare'}</p>
        </div>
        <div className="w-44"><Button size="md" disabled={disabled} onClick={onSelect}>{sh.closed ? 'Closed' : sh.fullyBooked ? 'Full' : label}</Button></div>
      </div>
    </div>
  )
}

/* ------------------------- Booking status badge ----------------------- */
export function StatusBadge({ status }: { status: Booking['status'] }) {
  const m = {
    confirmed: ['ok', 'Confirmed'], boarded: ['lime', 'Boarded'], completed: ['grey', 'Completed'], cancelled: ['bad', 'Cancelled'], shuttle_cancelled: ['bad', 'Shuttle cancelled'],
  } as const
  const [tone, label] = m[status]
  return <Badge tone={tone as any}>{label}</Badge>
}

/* ----------------------------- Booking card -------------------------- */
export function BookingCard({ b, onOpen, primary }: { b: Booking; onOpen: () => void; primary?: ReactNode }) {
  return (
    <div className="rounded-3xl border border-line bg-white p-4">
      <div className="mb-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="rounded-lg bg-ink px-2 py-1 text-xs font-bold text-lime">{b.routeId}</span>
          {b.leg !== 'single' && <span className="text-xs font-semibold text-mute">{b.leg === 'out' ? 'Outbound' : 'Return'}</span>}
        </div>
        <StatusBadge status={b.status} />
      </div>
      <p className="mb-3 text-sm font-semibold text-neutral-600">
        {relDate(b.date)} · {fmtMin(b.dep)} · Seat {b.seat}
      </p>
      <FromTo from={b.fromId} to={b.toId} compact />
      <div className="mt-4 flex gap-2">
        {primary}
        <div className="flex-1"><Button size="md" variant={primary ? 'outline' : 'dark'} onClick={onOpen} iconRight={ChevronRight}>View Details</Button></div>
      </div>
    </div>
  )
}

/* ------------------------------- Ticket ------------------------------ */
export function TicketView({ b }: { b: Booking }) {
  const { s } = useApp()
  const inactive = b.status === 'cancelled' || b.status === 'completed'
  const route = routeById(b.routeId)
  return (
    <div className={cx('overflow-hidden rounded-[32px] bg-white shadow-[0_10px_40px_rgba(0,0,0,0.08)]', b.status === 'cancelled' && 'opacity-80')}>
      <div className="flex items-center justify-between bg-lime px-5 py-4">
        <Wordmark className="text-xl" />
        <span className="text-[11px] font-bold uppercase tracking-wider">Student shuttle pass</span>
      </div>
      <div className="px-5 pt-5">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-wider text-mute">Booking ID</p>
            <p className="font-mono text-lg font-bold tracking-wide">{b.id}</p>
          </div>
          <VerifiedBadge small />
        </div>
        <div className="my-5"><FromTo from={b.fromId} to={b.toId} depTime={fmtMin(b.dep)} arrTime={fmtMin(b.arr)} /></div>
        <div className="grid grid-cols-3 gap-y-4 rounded-2xl bg-soft p-4 text-sm">
          <Cell k="Passenger" v={s.profile.name || s.account?.name || 'Student'} span />
          <Cell k="Date" v={fmtDate(b.date)} />
          <Cell k="Route" v={`${b.routeId}`} />
          <Cell k="Shuttle" v={b.shuttleNo} />
          <Cell k="Seat" v={String(b.seat)} big />
          <Cell k="Payment" v="Paid" ok />
          <Cell k="Vehicle" v={b.vehicle} />
        </div>
        <p className="mt-3 text-[11px] text-mute">{route.name} · {route.type} · {b.leg === 'ret' ? 'Return journey' : b.leg === 'out' ? 'Outbound journey' : 'One-way'}</p>
      </div>
      <div className="relative my-5 flex items-center">
        <span className="absolute -left-3 size-6 rounded-full bg-[#ecece6]" />
        <span className="mx-5 flex-1 border-t-2 border-dashed border-line" />
        <span className="absolute -right-3 size-6 rounded-full bg-[#ecece6]" />
      </div>
      <div className="flex flex-col items-center px-5 pb-6">
        <div className={cx('relative rounded-2xl border border-line bg-white p-3', inactive && 'opacity-30')}>
          <QRCodeSVG value={`SHOOP|${b.id}|${b.shuttleKey}|${b.date}|S${b.seat}`} size={168} level="M" />
        </div>
        <p className="mt-3 text-center text-xs font-semibold text-mute">{b.status === 'cancelled' ? 'Ticket cancelled, not valid for boarding' : b.status === 'completed' ? 'Journey completed' : b.status === 'boarded' ? 'Boarded. Enjoy your ride' : 'Show this QR to the driver while boarding'}</p>
        <div className="mt-4 w-full rounded-2xl bg-lime-soft p-4 text-[13px] leading-relaxed text-neutral-700">
          <p className="mb-1 font-bold text-ink">Boarding instructions</p>
          Reach {stopById(b.fromId).name} 5 minutes early. Show your QR and student ID to the driver. Board only from the marked bay and keep your seat number {b.seat}.
        </div>
      </div>
    </div>
  )
}
function Cell({ k, v, span, big, ok }: { k: string; v: string; span?: boolean; big?: boolean; ok?: boolean }) {
  return (
    <div className={span ? 'col-span-3' : ''}>
      <p className="text-[11px] font-semibold uppercase tracking-wider text-mute">{k}</p>
      <p className={cx('mt-0.5 font-bold', big && 'text-xl leading-none', ok && 'text-ok')}>{v}</p>
    </div>
  )
}

/* ----------------------------- Illustrations ------------------------- */
export function SuccessArt({ tone = 'ok' }: { tone?: 'ok' | 'bad' }) {
  const dots = [[8, 18, 6], [88, 10, 4], [94, 60, 7], [4, 70, 5], [20, 92, 4], [78, 92, 6]]
  return (
    <div className="relative mx-auto size-40">
      <svg viewBox="0 0 100 100" className="absolute inset-0 size-full" aria-hidden>
        {dots.map(([x, y, r], i) => <circle key={i} cx={x} cy={y} r={r / 2} fill={i % 2 ? '#171717' : '#e7f044'} className="anim-pop" style={{ animationDelay: `${i * 80}ms` }} />)}
      </svg>
      <div className={cx('anim-pop absolute inset-5 grid place-items-center rounded-full', tone === 'ok' ? 'bg-lime' : 'bg-red-100')}>
        <div className={cx('grid size-20 place-items-center rounded-full', tone === 'ok' ? 'bg-ink text-lime' : 'bg-bad text-white')}>
          {tone === 'ok' ? <Check size={44} strokeWidth={3.2} /> : <CircleAlert size={42} />}
        </div>
      </div>
    </div>
  )
}

export function Scene({ n }: { n: number }) {
  if (n === 0)
    return (
      <div className="relative grid h-full place-items-center">
        <div className="absolute size-64 rounded-full bg-lime/50" />
        <div className="relative w-64 -rotate-3 rounded-3xl bg-white p-5 shadow-xl">
          <div className="flex items-center gap-3">
            <div className="grid size-14 place-items-center rounded-2xl bg-lime text-xl font-extrabold">AS</div>
            <div><p className="font-bold">Aarav Sharma</p><p className="text-xs text-mute">BBA · 2nd Year</p></div>
          </div>
          <div className="mt-4 space-y-2"><div className="h-2.5 w-4/5 rounded-full bg-soft" /><div className="h-2.5 w-3/5 rounded-full bg-soft" /></div>
          <div className="mt-4"><VerifiedBadge /></div>
        </div>
        <div className="absolute bottom-6 right-6 grid size-16 rotate-6 place-items-center rounded-2xl bg-ink text-lime shadow-lg"><ShieldCheck size={30} /></div>
      </div>
    )
  if (n === 1)
    return (
      <div className="relative h-full p-6">
        <MapView className="h-full rounded-[32px]" zoomControls={false} fit={['sikander', 'hcc', 'c_iilm']} lines={[{ ids: ['sikander', 'mgroad', 'iffco', 'hcc', 's56', 'c_sushant', 'c_iilm'] }]} stops={[{ id: 'sikander', tone: 'pickup' }, { id: 'iffco', tone: 'stop' }, { id: 'hcc', tone: 'stop' }, { id: 'c_iilm', tone: 'drop' }]} />
        <div className="absolute inset-x-10 bottom-10 flex items-center gap-3 rounded-2xl bg-white p-3 shadow-lg"><span className="grid size-10 place-items-center rounded-xl bg-lime"><Footprints size={20} /></span><div><p className="text-sm font-bold">Sikanderpur Metro</p><p className="text-xs text-mute">4 min walk · 2 routes</p></div></div>
      </div>
    )
  if (n === 2)
    return (
      <div className="relative grid h-full place-items-center">
        <div className="absolute size-64 rounded-full bg-lime/50" />
        <div className="relative w-64 rounded-3xl bg-white p-5 shadow-xl">
          <div className="mb-3 flex items-center justify-between"><span className="rounded-lg bg-ink px-2 py-1 text-xs font-bold text-lime">SH-01</span><span className="text-lg font-extrabold">₹80</span></div>
          <div className="grid grid-cols-5 gap-1.5">{Array.from({ length: 20 }, (_, i) => <span key={i} className={cx('h-7 rounded-lg', i === 6 ? 'border-2 border-ink bg-lime' : [2, 3, 8, 11, 14, 15, 17].includes(i) ? 'bg-neutral-200' : 'border border-line bg-white')} />)}</div>
          <p className="mt-3 flex items-center gap-1.5 text-sm font-bold"><Ticket size={16} />Seat 7 reserved</p>
        </div>
      </div>
    )
  return (
    <div className="relative h-full p-6">
      <MapView className="h-full rounded-[32px]" zoomControls={false} fit={['sikander', 'iffco', 'hcc']} lines={[{ ids: ['sikander', 'mgroad', 'iffco', 'hcc'] }]} stops={[{ id: 'hcc', tone: 'drop' }, { id: 'sikander', tone: 'passed' }]} shuttle={{ x: 54, y: 43.5 }} />
      <div className="absolute left-10 right-10 top-10 flex items-center justify-between rounded-2xl bg-ink p-3 text-white shadow-lg"><div><p className="text-xs text-white/60">Arriving in</p><p className="text-xl font-extrabold text-lime">6 min</p></div><span className="rounded-full bg-lime px-3 py-1 text-xs font-bold text-ink">On time</span></div>
    </div>
  )
}

export function Brand({ size = 56 }: { size?: number }) {
  return <div className="flex items-center gap-3"><LogoMark size={size} /><Wordmark className="text-3xl" /></div>
}
