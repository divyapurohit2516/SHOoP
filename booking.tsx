import { useEffect, useRef, useState } from 'react'
import { Banknote, Building2, Check, ChevronRight, CircleAlert, CreditCard, Landmark, Lock, ShieldCheck, Smartphone, Ticket, Wallet, ArrowRight, Home as HomeIcon, Share2, Navigation, Calendar, CalendarClock, Ban, Undo2, Star, Flag, RefreshCw, Phone, Clock, Info, Armchair, QrCode, ScanLine, Camera, UserRound, X, TriangleAlert, Headphones, LifeBuoy, Bus, Users } from 'lucide-react'
import { Badge, Banner, Button, Card, Chip, Divider, Field, Page, Row, Segmented, Sheet, Spinner, StateView, useToast, Countdown, IconButton } from '../ui/ui'
import { MapView } from '../ui/map'
import { BookingCard, FromTo, SeatMap, StatusBadge, SuccessArt, TicketView } from '../ui/shared'
import { HoldBar, useDraftShuttles } from './search'
import { useNav } from '../lib/nav'
import { hoursToDeparture, isUpcoming, makeBooking, refundQuote, useApp, type Booking, type Payment } from '../lib/store'
import { CONFIG, buildShuttle, dayStatus, dirStops, findShuttles, routeById, stopById, type Dir } from '../lib/data'
import { addDays, cx, depDate, fmtDate, fmtDateLong, fmtDur, fmtMin, inr, relDate, toISO, todayISO, uid } from '../lib/util'

/* ----------------------------- 26 Payment ---------------------------- */
type Method = 'upi' | 'debit' | 'credit' | 'netbanking' | 'wallet'
const BANKS = ['State Bank of India', 'HDFC Bank', 'ICICI Bank', 'Axis Bank', 'Kotak Mahindra', 'Punjab National Bank']
export function Payment() {
  const nav = useNav()
  const { s, set } = useApp()
  const items = useDraftShuttles()
  const [m, setM] = useState<Method>('upi')
  const [f, setF] = useState({ upi: '', num: '', name: '', exp: '', cvv: '', bank: '' })
  const [e, setE] = useState<Record<string, string>>({})
  if (!items.length) return <Page title="Payment"><StateView icon={Ticket} tone="grey" title="No booking to pay for" body="Your booking session has ended." action={{ label: 'Go to Home', onClick: () => nav.reset('home') }} /></Page>
  const total = items.reduce((a, x) => a + x.sh.fare + CONFIG.convenienceFee, 0)
  const up = (k: string, v: string) => { setF({ ...f, [k]: v }); setE({ ...e, [k]: '' }) }
  const methods: { id: Method; label: string; sub: string; icon: any }[] = [
    { id: 'upi', label: 'UPI', sub: 'Google Pay, PhonePe, Paytm and more', icon: Smartphone },
    { id: 'debit', label: 'Debit card', sub: 'Visa, Mastercard, RuPay', icon: CreditCard },
    { id: 'credit', label: 'Credit card', sub: 'Visa, Mastercard, Amex', icon: CreditCard },
    { id: 'netbanking', label: 'Net banking', sub: 'All major Indian banks', icon: Landmark },
    { id: 'wallet', label: 'SHOoP Wallet', sub: `Balance ${inr(s.wallet)}`, icon: Wallet },
  ]
  const pay = () => {
    const x: Record<string, string> = {}
    let label = ''
    if (m === 'upi') { if (!/^[\w.-]{2,}@[a-z]{2,}$/i.test(f.upi)) x.upi = 'Enter a valid UPI ID, e.g. name@okhdfc'; label = `UPI · ${f.upi}` }
    if (m === 'debit' || m === 'credit') {
      if (f.num.replace(/\s/g, '').length !== 16) x.num = 'Enter a valid 16-digit card number'
      if (f.name.trim().length < 2) x.name = 'Enter the name on the card'
      if (!/^(0[1-9]|1[0-2])\/\d{2}$/.test(f.exp)) x.exp = 'Use MM/YY'
      if (!/^\d{3,4}$/.test(f.cvv)) x.cvv = 'Enter CVV'
      label = `${m === 'debit' ? 'Debit' : 'Credit'} card · •••• ${f.num.replace(/\s/g, '').slice(-4)}`
    }
    if (m === 'netbanking') { if (!f.bank) x.bank = 'Select your bank'; label = `Net banking · ${f.bank}` }
    if (m === 'wallet') { if (s.wallet < total) x.wallet = `Insufficient wallet balance. You need ${inr(total - s.wallet)} more.`; label = 'SHOoP Wallet' }
    setE(x)
    if (Object.keys(x).length) return
    nav.push('processing', { method: label, wallet: m === 'wallet' })
  }
  return (
    <Page title="Payment method" footer={<Button icon={Lock} onClick={pay}>Pay {inr(total)} securely</Button>}>
      <HoldBar />
      <div className="mt-3 flex items-center justify-between rounded-3xl bg-lime px-5 py-4"><span className="text-sm font-semibold">Total amount</span><span className="text-3xl font-extrabold tracking-tight">{inr(total)}</span></div>
      <div className="mt-4 space-y-2.5">
        {methods.map((x) => {
          const on = m === x.id
          return (
            <div key={x.id} className={cx('overflow-hidden rounded-3xl border transition', on ? 'border-ink' : 'border-line')}>
              <button onClick={() => { setM(x.id); setE({}) }} role="radio" aria-checked={on} className="flex w-full items-center gap-3 p-4 text-left">
                <span className={cx('grid size-11 place-items-center rounded-2xl', on ? 'bg-lime' : 'bg-soft')}><x.icon size={21} /></span>
                <span className="flex-1"><span className="block font-bold">{x.label}</span><span className="text-[13px] text-mute">{x.sub}</span></span>
                <span className={cx('grid size-6 place-items-center rounded-full border-2', on ? 'border-ink bg-ink text-lime' : 'border-neutral-300')}>{on && <Check size={14} strokeWidth={3} />}</span>
              </button>
              {on && (
                <div className="anim-tab border-t border-line bg-soft/50 p-4 pb-1">
                  {x.id === 'upi' && (<>
                    <div className="mb-3 flex gap-2">{['okhdfcbank', 'ybl', 'paytm'].map((h, i) => <Chip key={h} onClick={() => up('upi', `${(s.profile.name.split(' ')[0] || 'student').toLowerCase()}@${h}`)}>{['Google Pay', 'PhonePe', 'Paytm'][i]}</Chip>)}</div>
                    <Field label="UPI ID" icon={Smartphone} placeholder="name@bank" value={f.upi} onChange={(ev) => up('upi', ev.target.value)} error={e.upi} autoCapitalize="none" />
                  </>)}
                  {(x.id === 'debit' || x.id === 'credit') && (<>
                    <Field label="Card number" icon={CreditCard} inputMode="numeric" placeholder="1234 5678 9012 3456" value={f.num} onChange={(ev) => up('num', ev.target.value.replace(/\D/g, '').slice(0, 16).replace(/(.{4})/g, '$1 ').trim())} error={e.num} />
                    <Field label="Name on card" value={f.name} onChange={(ev) => up('name', ev.target.value)} error={e.name} />
                    <div className="grid grid-cols-2 gap-3">
                      <Field label="Expiry" placeholder="MM/YY" inputMode="numeric" maxLength={5} value={f.exp} onChange={(ev) => up('exp', ev.target.value.replace(/[^\d/]/g, '').replace(/^(\d{2})(\d)/, '$1/$2'))} error={e.exp} />
                      <Field label="CVV" type="password" inputMode="numeric" maxLength={4} placeholder="•••" value={f.cvv} onChange={(ev) => up('cvv', ev.target.value.replace(/\D/g, ''))} error={e.cvv} />
                    </div>
                  </>)}
                  {x.id === 'netbanking' && (<div className="mb-3"><div className="flex flex-wrap gap-2">{BANKS.map((b) => <Chip key={b} active={f.bank === b} onClick={() => up('bank', b)} icon={Building2}>{b}</Chip>)}</div>{e.bank && <p role="alert" className="mt-2 text-[13px] font-medium text-bad">{e.bank}</p>}</div>)}
                  {x.id === 'wallet' && (<div className="mb-3"><p className="text-sm text-neutral-600">Pay {inr(total)} from your wallet balance of <b>{inr(s.wallet)}</b>.</p>{e.wallet && <div className="mt-2"><Banner tone="bad">{e.wallet}</Banner></div>}</div>)}
                </div>
              )}
            </div>
          )
        })}
      </div>
      <div className="mt-4 flex items-start gap-3 rounded-2xl bg-soft p-4 text-[13px] leading-relaxed text-neutral-600"><ShieldCheck size={20} className="mt-0.5 shrink-0" /><p><b className="text-ink">Secure payment.</b> Details are encrypted in transit and SHOoP never stores your card or UPI PIN. This prototype does not charge real money.</p></div>
      <div className="mt-4 rounded-2xl border border-dashed border-neutral-300 p-4">
        <p className="mb-2 text-xs font-bold uppercase tracking-wider text-mute">Prototype: gateway response</p>
        <Segmented value={s.demo.failNext ? 'fail' : 'ok'} onChange={(v) => set({ demo: { ...s.demo, failNext: v === 'fail' } })} options={[{ id: 'ok', label: 'Success' }, { id: 'fail', label: 'Payment fails' }]} />
      </div>
    </Page>
  )
}

/* --------------------------- 27 Processing --------------------------- */
const STEPS = ['Contacting your bank', 'Confirming payment', 'Allocating your seat']
export function Processing({ method, wallet }: { method: string; wallet?: boolean }) {
  const nav = useNav()
  const { s, set, notify } = useApp()
  const items = useDraftShuttles()
  const [step, setStep] = useState(0)
  const [fail, setFail] = useState<string | null>(null)
  const [attempt, setAttempt] = useState(0)
  const locked = useRef(false)
  const total = items.reduce((a, x) => a + x.sh.fare + CONFIG.convenienceFee, 0)
  useEffect(() => {
    if (fail || !items.length) return
    setStep(0)
    const t1 = setTimeout(() => setStep(1), 1100)
    const t2 = setTimeout(() => setStep(2), 2200)
    const t3 = setTimeout(() => {
      if (locked.current) return
      const conflict = items.find((x) => s.bookings.some((b) => b.status !== 'cancelled' && b.shuttleKey === x.sh.key && b.date === x.sh.date && b.seat === x.leg.seat))
      if (s.demo.failNext || conflict) {
        const reason = conflict ? 'That seat was just taken by another student. You were not charged.' : 'Your bank declined the transaction. You were not charged.'
        const payId = uid('PAY')
        set((c) => ({ payments: [{ id: payId, bookingIds: [], amount: total, method, status: 'failed', at: Date.now() }, ...c.payments], demo: { ...c.demo, failNext: false } }))
        return setFail(reason)
      }
      locked.current = true
      const groupId = uid('GRP'), payId = uid('PAY')
      const bookings = items.map((x, i) => makeBooking(x.sh, x.leg.seat, { groupId, payId, leg: items.length > 1 ? (i === 0 ? 'out' : 'ret') : 'single' }))
      const pay: Payment = { id: payId, bookingIds: bookings.map((b) => b.id), amount: total, method, status: 'success', at: Date.now() }
      set((c) => ({ bookings: [...bookings, ...c.bookings], payments: [pay, ...c.payments], draft: { legs: [], holdUntil: null }, wallet: wallet ? c.wallet - total : c.wallet }))
      if (s.settings.bookings) {
        notify({ kind: 'payment', title: `Payment of ${inr(total)} received`, body: `Paid via ${method}. Payment ID ${payId}.`, link: { name: 'paymentHistory', label: 'View payments' } })
        bookings.forEach((b) => notify({ kind: 'booking', title: `Booking confirmed: ${b.routeId}`, body: `${relDate(b.date)} at ${fmtMin(b.dep)} from ${stopById(b.fromId).name}. Seat ${b.seat}. Booking ID ${b.id}.`, link: { name: 'ticket', params: { id: b.id }, label: 'View ticket' } }))
      }
      nav.reset('paySuccess', { groupId })
    }, 3400)
    return () => { clearTimeout(t1); clearTimeout(t2); clearTimeout(t3) }
  }, [attempt, fail === null]) // eslint-disable-line
  if (fail)
    return (
      <Page back={false} title="Payment failed" footer={<div className="space-y-2"><Button icon={RefreshCw} onClick={() => { setFail(null); setAttempt((a) => a + 1) }}>Retry payment</Button><Button variant="outline" onClick={() => nav.back()}>Change payment method</Button></div>}>
        <StateView icon={CircleAlert} tone="bad" title="Payment failed" body={fail} />
        <HoldBar />
      </Page>
    )
  return (
    <Page back={false} hideHeader>
      <div className="flex min-h-full flex-col items-center justify-center py-16 text-center">
        <div className="relative grid size-28 place-items-center"><span className="absolute inset-0 rounded-full bg-lime" style={{ animation: 'pulse-ring 1.5s ease-out infinite' }} /><span className="relative grid size-24 place-items-center rounded-full bg-ink text-lime"><Spinner size={40} /></span></div>
        <h1 className="mt-9 text-2xl font-extrabold tracking-tight">Processing payment</h1>
        <p className="mt-2 text-[15px] text-mute">Please do not press back or close the app.</p>
        <p className="mt-1 text-sm font-semibold">{inr(total)} · {method}</p>
        <ul className="mt-9 w-full max-w-[260px] space-y-3 text-left">
          {STEPS.map((l, i) => (
            <li key={l} className="flex items-center gap-3 text-[15px]">
              <span className={cx('grid size-7 place-items-center rounded-full', i < step ? 'bg-ok text-white' : i === step ? 'bg-lime' : 'bg-soft text-neutral-300')}>{i < step ? <Check size={15} /> : i === step ? <Spinner size={15} /> : <span className="size-1.5 rounded-full bg-neutral-300" />}</span>
              <span className={i <= step ? 'font-semibold' : 'text-mute'}>{l}</span>
            </li>
          ))}
        </ul>
        <p className="mt-8 flex items-center gap-1.5 text-xs text-mute"><Lock size={12} />Duplicate payments are blocked while this is in progress</p>
      </div>
    </Page>
  )
}

/* ---------------------------- 28 Pay success ------------------------- */
export function PaySuccess({ groupId }: { groupId: string }) {
  const nav = useNav()
  const { s } = useApp()
  const list = s.bookings.filter((b) => b.groupId === groupId).sort((a, b) => (a.leg === 'ret' ? 1 : 0) - (b.leg === 'ret' ? 1 : 0))
  const pay = s.payments.find((p) => p.id === list[0]?.payId)
  if (!list.length) return <Page title="Payment"><StateView icon={Ticket} tone="grey" title="Booking not found" body="We could not find this booking." action={{ label: 'My Rides', onClick: () => nav.reset('rides') }} /></Page>
  return (
    <Page back={false} hideHeader footer={<div className="space-y-2"><Button icon={Ticket} onClick={() => nav.push('ticket', { id: list[0].id })}>View Ticket</Button><Button variant="outline" icon={HomeIcon} onClick={() => nav.reset('home')}>Return Home</Button></div>}>
      <div className="flex flex-col items-center pt-10 text-center">
        <SuccessArt />
        <h1 className="mt-6 text-[28px] font-extrabold tracking-tight">Payment successful</h1>
        <p className="mt-1 text-[15px] text-mute">Your seat{list.length > 1 ? 's are' : ' is'} confirmed.</p>
        <p className="mt-4 text-4xl font-extrabold tracking-tight">{inr(pay?.amount ?? 0)}</p>
        <p className="text-xs text-mute">Paid via {pay?.method}</p>
      </div>
      <div className="mt-6 space-y-3 pb-4">
        {list.map((b) => (
          <Card key={b.id} className="!rounded-[28px]">
            <div className="mb-3 flex items-center justify-between"><div><p className="text-[11px] font-bold uppercase tracking-wider text-mute">Booking ID</p><p className="font-mono font-bold">{b.id}</p></div><span className="rounded-lg bg-ink px-2 py-1 text-xs font-bold text-lime">{b.routeId}{b.leg !== 'single' ? ` · ${b.leg === 'out' ? 'Out' : 'Return'}` : ''}</span></div>
            <FromTo from={b.fromId} to={b.toId} compact depTime={fmtMin(b.dep)} />
            <Divider className="my-3" />
            <Row label="Date" value={fmtDate(b.date)} className="!py-1" /><Row label="Seat" value={String(b.seat)} className="!py-1" />
          </Card>
        ))}
      </div>
    </Page>
  )
}

/* ------------------------------ 29 Ticket ---------------------------- */
export function TicketScreen({ id }: { id: string }) {
  const nav = useNav()
  const { s } = useApp()
  const toast = useToast()
  const b0 = s.bookings.find((x) => x.id === id)
  const [cur, setCur] = useState(id)
  const group = b0 ? s.bookings.filter((x) => x.groupId === b0.groupId).sort((a, b) => (a.leg === 'ret' ? 1 : 0) - (b.leg === 'ret' ? 1 : 0)) : []
  const b = s.bookings.find((x) => x.id === cur) ?? b0
  if (!b) return <Page title="Ticket"><StateView icon={Ticket} tone="grey" title="Ticket not found" body="This booking is no longer available." action={{ label: 'My Rides', onClick: () => nav.reset('rides') }} /></Page>
  const share = async () => {
    try { if (navigator.share) await navigator.share({ title: 'SHOoP ticket', text: `SHOoP booking ${b.id}` }); else toast('Ticket link copied (prototype)', 'info') } catch {}
  }
  return (
    <Page title="Digital ticket" bg="bg-[#ecece6]" right={<IconButton icon={Share2} label="Share ticket" onClick={share} />}
      footer={<div className="flex gap-3"><div className="w-28 shrink-0"><Button variant="outline" onClick={() => nav.push('booking', { id: b.id })}>Details</Button></div>{(b.status === 'confirmed' || b.status === 'boarded') ? <Button icon={Navigation} onClick={() => nav.push('tracking', { id: b.id })}>Track Shuttle</Button> : <Button variant="dark" onClick={() => nav.reset('rides')}>My Rides</Button>}</div>}>
      {group.length > 1 && <div className="mb-4"><Segmented value={cur} onChange={setCur} options={group.map((g) => ({ id: g.id, label: g.leg === 'ret' ? 'Return' : 'Outbound' }))} /></div>}
      <div className="pb-4"><TicketView b={b} /></div>
    </Page>
  )
}

/* ------------------------ 30 / 35 Booking details -------------------- */
export function BookingDetails({ id }: { id: string }) {
  const nav = useNav()
  const { s } = useApp()
  const b = s.bookings.find((x) => x.id === id)
  if (!b) return <Page title="Booking"><StateView icon={Ticket} tone="grey" title="Booking not found" body="We could not find this booking." action={{ label: 'My Rides', onClick: () => nav.reset('rides') }} /></Page>
  const up = isUpcoming(b)
  const hrs = hoursToDeparture(b)
  const q = refundQuote(b)
  const dep = depDate(b.date, b.dep).getTime()
  const canChange = b.status === 'confirmed'
  return (
    <Page title={up ? 'Ride details' : 'Booking details'} subtitle={`ID ${b.id}`} right={<StatusBadge status={b.status} />}
      footer={up && b.status !== 'shuttle_cancelled' ? <div className="flex gap-3"><div className="w-32 shrink-0"><Button variant="outline" icon={Ticket} onClick={() => nav.push('ticket', { id: b.id })}>Ticket</Button></div><Button icon={Navigation} onClick={() => nav.push('tracking', { id: b.id })}>Track Shuttle</Button></div> : undefined}>
      {b.status === 'shuttle_cancelled' && (
        <div className="mb-4 space-y-3">
          <Banner tone="bad" icon={Ban}>The operator cancelled this shuttle. You are eligible for a full refund of {inr(b.total)} or a free reschedule.</Banner>
          <div className="flex gap-3"><Button size="md" variant="outline" onClick={() => nav.push('reschedule', { id: b.id })}>Reschedule</Button><Button size="md" variant="danger" onClick={() => nav.push('cancel', { id: b.id })}>Get full refund</Button></div>
        </div>
      )}
      {b.status === 'confirmed' && hrs > 0 && (
        <div className="mb-4 flex items-center justify-between rounded-3xl bg-ink p-5 text-white">
          <div><p className="text-xs font-semibold text-white/60">Departs in</p><Countdown2 target={dep} /></div>
          <div className="text-right"><p className="text-xs font-semibold text-white/60">{relDate(b.date)}</p><p className="text-lg font-bold text-lime">{fmtMin(b.dep)}</p></div>
        </div>
      )}
      <Card className="!rounded-[28px]">
        <div className="mb-3 flex items-center justify-between"><span className="rounded-lg bg-ink px-2 py-1 text-xs font-bold text-lime">{b.routeId} · {routeById(b.routeId).name}</span></div>
        <FromTo from={b.fromId} to={b.toId} depTime={fmtMin(b.dep)} arrTime={fmtMin(b.arr)} />
        <Divider className="my-3" />
        <Row label="Date" value={fmtDateLong(b.date)} /><Row label="Duration" value={fmtDur(b.dur)} /><Row label="Seat" value={String(b.seat)} />
        <Row label="Shuttle" value={`${b.shuttleNo} · ${b.vehicle}`} /><Row label="Driver (sample)" value={b.driverName} />
        <Divider className="my-1" />
        <Row label="Fare" value={inr(b.fare)} /><Row label="Convenience fee" value={inr(b.fee)} /><Row label="Total paid" value={inr(b.total)} bold />
        {b.rescheduled && <p className="mt-1 text-xs text-mute">This booking was rescheduled.</p>}
      </Card>
      {b.status === 'cancelled' && (
        <Card className="mt-3 !rounded-[28px]">
          <Row label="Cancelled on" value={b.cancelledAt ? new Date(b.cancelledAt).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' }) : '-'} /><Row label="Reason" value={b.cancelReason ?? '-'} />
          {b.refund ? <button onClick={() => nav.push('refund', { id: b.id })} className="mt-2 flex w-full items-center justify-between rounded-2xl bg-soft px-4 py-3 text-left text-sm font-bold"><span>Refund {inr(b.refund.amount)} · {b.refund.status}</span><ChevronRight size={18} /></button> : <p className="mt-2 text-sm text-mute">No refund was applicable.</p>}
        </Card>
      )}
      {b.status === 'completed' && (
        <Card className="mt-3 !rounded-[28px]">
          <p className="mb-2 font-bold">Your trip</p>
          <div className="flex items-center gap-1">{[1, 2, 3, 4, 5].map((n) => <Star key={n} size={22} className={n <= (b.rating ?? 0) ? 'fill-lime text-ink' : 'text-neutral-300'} />)}{!b.rating && <span className="ml-2 text-sm text-mute">Not rated yet</span>}</div>
          <div className="mt-3 flex gap-3"><Button size="md" variant="outline" onClick={() => nav.push('report', { id: b.id })}>Report an issue</Button><Button size="md" variant="dark" onClick={() => nav.reset('home')}>Book again</Button></div>
        </Card>
      )}
      <h3 className="mb-3 mt-6 text-lg font-bold">Digital ticket</h3>
      <div className="rounded-[36px] bg-[#ecece6] p-3"><TicketView b={b} /></div>
      {canChange && (
        <div className="mt-5 space-y-3 pb-4">
          <Banner tone="info" icon={Info}>{q.pct === 100 ? `Cancel now for a ${inr(q.amount)} refund.` : q.pct > 0 ? `Cancel now for a partial refund of ${inr(q.amount)} (${q.pct}% of fare).` : 'Cancelling now is not eligible for a refund.'}</Banner>
          <div className="flex gap-3"><Button variant="outline" icon={CalendarClock} onClick={() => nav.push('reschedule', { id: b.id })}>Reschedule</Button><Button variant="outline" icon={X} className="!border-bad !text-bad" onClick={() => nav.push('cancel', { id: b.id })}>Cancel</Button></div>
        </div>
      )}
    </Page>
  )
}
function Countdown2({ target }: { target: number }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => { const t = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(t) }, [])
  const sec = Math.max(0, Math.floor((target - now) / 1000))
  const d = Math.floor(sec / 86400), h = Math.floor((sec % 86400) / 3600), m = Math.floor((sec % 3600) / 60), x = sec % 60
  return <p className="font-mono text-3xl font-extrabold tracking-tight">{d > 0 && <>{d}d </>}{String(h).padStart(2, '0')}:{String(m).padStart(2, '0')}:{String(x).padStart(2, '0')}</p>
}

/* --------------------------- 31 Live tracking ------------------------ */
function posAt(ds: { stop: { x: number; y: number }; off: number }[], m: number) {
  if (m <= ds[0].off) {
    // approaching the first stop from just outside the route
    const a = ds[0].stop, b = ds[1].stop
    const len = Math.hypot(a.x - b.x, a.y - b.y) || 1
    const t = Math.min(1, (ds[0].off - m) / 16) * 9
    return { x: a.x + ((a.x - b.x) / len) * t, y: a.y + ((a.y - b.y) / len) * t }
  }
  for (let i = 0; i < ds.length - 1; i++) {
    if (m <= ds[i + 1].off) {
      const t = (m - ds[i].off) / (ds[i + 1].off - ds[i].off)
      return { x: ds[i].stop.x + (ds[i + 1].stop.x - ds[i].stop.x) * t, y: ds[i].stop.y + (ds[i + 1].stop.y - ds[i].stop.y) * t }
    }
  }
  const l = ds[ds.length - 1]
  return { x: l.stop.x, y: l.stop.y }
}
export function Tracking({ id }: { id: string }) {
  const nav = useNav()
  const { s, set, notify } = useApp()
  const toast = useToast()
  const b = s.bookings.find((x) => x.id === id)
  const route = b ? routeById(b.routeId) : null
  const dir: Dir = b ? (b.shuttleKey.split(':')[1] as Dir) : 'out'
  const ds = route ? dirStops(route, dir) : []
  const a = ds.findIndex((d) => d.stop.id === b?.fromId), z = ds.findIndex((d) => d.stop.id === b?.toId)
  const startM = a >= 0 ? (b!.status === 'boarded' ? ds[a].off : ds[a].off - 16) : 0
  const [m, setM] = useState(startM)
  const [sheet, setSheet] = useState(false)
  const [call, setCall] = useState(false)
  const [open, setOpen] = useState(true)
  const delay = s.demo.delayed ? 8 : 0
  useEffect(() => {
    const t = setInterval(() => setM((x) => Math.min(ds[z]?.off ?? 0, x + 0.5)), 900)
    return () => clearInterval(t)
  }, [z]) // eslint-disable-line
  if (!b || !route) return <Page title="Tracking"><StateView icon={Navigation} tone="grey" title="Nothing to track" body="Book a shuttle to track it here." action={{ label: 'Go Home', onClick: () => nav.reset('home') }} /></Page>
  if (b.status === 'shuttle_cancelled' || b.status === 'cancelled')
    return <Page title="Live tracking"><StateView icon={Ban} tone="bad" title={b.status === 'cancelled' ? 'Booking cancelled' : 'Shuttle cancelled'} body="This shuttle is not running for your booking, so there is nothing to track." action={{ label: 'View booking', onClick: () => nav.replace('booking', { id: b.id }) }} /></Page>
  const pos = posAt(ds, m)
  const atPickup = m >= ds[a].off
  const atDrop = m >= ds[z].off
  const etaMin = Math.max(0, Math.round(ds[a].off - m + delay))
  const dropEta = Math.max(0, Math.round(ds[z].off - m + delay))
  let li = -1
  ds.forEach((d, i) => { if (d.off <= m) li = i })
  const nextStops = ds.filter((d, i) => i > li && i <= z)
  const ids = ds.map((d) => d.stop.id)
  const passedIds = ds.filter((d) => d.off <= m).map((d) => d.stop.id)
  return (
    <div className="relative h-full bg-[#eef0e6]">
      <MapView className="absolute inset-0" fit={ids.slice(Math.max(0, a - 1), z + 1)} extraFit={[posAt(ds, startM)]} lines={[{ ids }, { ids: passedIds.length > 1 ? passedIds : ids.slice(0, 1), tone: 'passed' }]} stops={ds.map((d, i) => ({ id: d.stop.id, tone: i === a ? 'pickup' : i === z ? 'drop' : d.off <= m ? 'passed' : i > a && i < z ? 'stop' : 'dim' }))} shuttle={{ ...pos, delayed: delay > 0 }} zoomControls={false} showLabels={false} inset={{ top: 90, bottom: open ? 470 : 200 }} />
      <div className="absolute inset-x-0 top-0 flex items-start gap-3 p-4">
        <IconButton icon={X} label="Close tracking" onClick={nav.back} />
        <div className="flex-1 rounded-2xl bg-white/95 px-4 py-2.5 shadow-sm"><p className="text-[11px] font-bold uppercase tracking-wider text-amber-700">Simulated tracking</p><p className="text-xs text-neutral-600">Demo movement. Not real GPS data.</p></div>
        <button aria-label="Emergency SOS" onClick={() => nav.push('sos', { bookingId: b.id })} className="grid size-11 place-items-center rounded-full bg-bad text-sm font-extrabold text-white shadow-lg">SOS</button>
      </div>
      <div className={cx('absolute inset-x-0 bottom-0 rounded-t-[32px] bg-white px-5 pb-6 pt-3 shadow-[0_-10px_40px_rgba(0,0,0,0.12)] transition-all', open ? 'max-h-[62%]' : 'max-h-[170px]')}>
        <button onClick={() => setOpen(!open)} aria-label={open ? 'Collapse details' : 'Expand details'} className="mx-auto mb-3 block h-1.5 w-10 rounded-full bg-neutral-200" />
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold text-mute">{b.status === 'boarded' ? (atDrop ? 'Arrived' : 'Arriving at drop-off in') : atPickup ? 'Shuttle is at your stop' : 'Arriving at your stop in'}</p>
            <p className="text-3xl font-extrabold tracking-tight">{b.status === 'boarded' ? (atDrop ? 'Reached' : `${dropEta} min`) : atPickup ? 'Now' : `${etaMin} min`}</p>
          </div>
          <div className="text-right">{delay > 0 ? <Badge tone="warn" icon={Clock}>Delayed {delay} min</Badge> : <Badge tone="ok" icon={Check}>On time</Badge>}<p className="mt-1 text-xs text-mute">{route.id} · {b.shuttleNo}</p></div>
        </div>
        {delay > 0 && open && <div className="mt-3"><Banner tone="warn">Heavy traffic is delaying this shuttle by about {delay} minutes. Your seat is safe.</Banner></div>}
        <div className="mt-4 flex gap-2.5">
          {b.status === 'confirmed' && <Button size="md" disabled={!atPickup} icon={ScanLine} onClick={() => nav.push('boarding', { id: b.id })}>{atPickup ? 'Scan to board' : 'Boarding opens at stop'}</Button>}
          {b.status === 'boarded' && <Button size="md" disabled={!atDrop} icon={Flag} onClick={() => nav.replace('completed', { id: b.id })}>{atDrop ? 'Complete journey' : 'In transit'}</Button>}
          <div className="w-14 shrink-0"><Button size="md" variant="outline" aria-label="Driver details" onClick={() => setCall(true)}><UserRound size={20} /></Button></div>
        </div>
        {open && (
          <>
            <h3 className="mb-2 mt-5 text-sm font-bold">Upcoming stops</h3>
            <ul className="space-y-0.5">
              {nextStops.length ? nextStops.map((d) => (
                <li key={d.stop.id} className="flex items-center justify-between rounded-xl px-1 py-2 text-sm">
                  <span className={cx('flex items-center gap-2.5', d.stop.id === b.fromId || d.stop.id === b.toId ? 'font-extrabold' : 'font-medium')}><span className={cx('size-2.5 rounded-full', d.stop.id === b.fromId ? 'bg-lime ring-2 ring-ink' : d.stop.id === b.toId ? 'bg-ink' : 'bg-neutral-300')} />{d.stop.name}{d.stop.id === b.fromId && <Badge tone="lime">Your pickup</Badge>}{d.stop.id === b.toId && <Badge tone="dark">Drop-off</Badge>}</span>
                  <span className="text-mute">{Math.max(0, Math.round(d.off - m + delay))} min</span>
                </li>
              )) : <li className="py-2 text-sm text-mute">No more stops before your destination.</li>}
            </ul>
            <div className="mt-4 flex items-center justify-between rounded-2xl bg-soft p-3.5 text-sm"><span className="text-mute">Vehicle (sample)</span><span className="font-bold">{b.vehicle}</span></div>
            <button onClick={() => { setM(startM); toast('Simulation restarted', 'info') }} className="mt-3 text-xs font-semibold text-neutral-500 underline underline-offset-4">Restart simulation</button>
          </>
        )}
      </div>
      <Sheet open={call} onClose={() => setCall(false)} title="Driver details">
        <div className="flex items-center gap-4"><span className="grid size-16 place-items-center rounded-full bg-lime text-xl font-extrabold">{b.driverName.split(' ').map((x) => x[0]).join('')}</span><div><p className="text-lg font-bold">{b.driverName}</p><p className="text-sm text-mute">Sample driver profile · {b.vehicle}</p></div></div>
        <div className="mt-5 rounded-2xl bg-soft p-4 text-sm"><Row label="Contact" value={b.driverPhone} /><Row label="Shuttle" value={b.shuttleNo} /></div>
        <p className="mt-3 text-xs text-mute">Calls are routed through a masked SHOoP number to protect privacy.</p>
        <div className="mt-4 flex gap-3"><Button variant="outline" onClick={() => { setCall(false); nav.push('sos', { bookingId: b.id }) }}>Safety</Button><Button icon={Phone} onClick={() => { setCall(false); toast('Prototype: call is simulated', 'info') }}>Call driver</Button></div>
      </Sheet>
    </div>
  )
}

/* ------------------------- 32 Boarding confirmation ------------------ */
export function Boarding({ id }: { id: string }) {
  const nav = useNav()
  const { s, set, notify } = useApp()
  const b = s.bookings.find((x) => x.id === id)
  const [tab, setTab] = useState<'scan' | 'ticket'>('scan')
  const [state, setState] = useState<'idle' | 'scanning' | 'done'>(b?.status === 'boarded' ? 'done' : 'idle')
  if (!b) return null
  const scan = () => {
    setState('scanning')
    setTimeout(() => {
      set((c) => ({ bookings: c.bookings.map((x) => (x.id === b.id ? { ...x, status: 'boarded' } : x)) }))
      notify({ kind: 'arrival', title: 'You have boarded', body: `Seat ${b.seat} on ${b.routeId}. Have a safe journey.`, link: { name: 'tracking', params: { id: b.id }, label: 'Track journey' } })
      setState('done')
    }, 1600)
  }
  if (state === 'done')
    return (
      <Page back={false} hideHeader footer={<div className="space-y-2"><Button icon={Navigation} onClick={() => nav.replace('tracking', { id: b.id })}>Track journey</Button><Button variant="outline" onClick={() => nav.reset('home')}>Back to Home</Button></div>}>
        <div className="flex min-h-full flex-col items-center justify-center py-10 text-center">
          <SuccessArt />
          <h1 className="mt-7 text-[28px] font-extrabold tracking-tight">Boarding confirmed</h1>
          <p className="mt-2 max-w-[280px] text-[15px] text-mute">Seat {b.seat} · {b.routeId} · {b.shuttleNo}</p>
          <div className="mt-5"><Badge tone="lime" icon={Check}>Ride status: Boarded</Badge></div>
        </div>
      </Page>
    )
  return (
    <Page title="Board your shuttle" subtitle={`${b.routeId} · Seat ${b.seat}`} bg="bg-white">
      <Segmented value={tab} onChange={setTab} options={[{ id: 'scan', label: 'Scan shuttle QR' }, { id: 'ticket', label: 'Show my ticket' }]} />
      {tab === 'scan' ? (
        <div className="mt-5">
          <div className="relative mx-auto aspect-square w-full overflow-hidden rounded-[36px] bg-neutral-900">
            <div className="absolute inset-0 opacity-40" style={{ backgroundImage: 'radial-gradient(circle at 30% 20%, #3b3b3b, transparent 60%), radial-gradient(circle at 70% 80%, #2a2a2a, transparent 60%)' }} />
            {['left-8 top-8 border-l-4 border-t-4 rounded-tl-3xl', 'right-8 top-8 border-r-4 border-t-4 rounded-tr-3xl', 'left-8 bottom-8 border-b-4 border-l-4 rounded-bl-3xl', 'right-8 bottom-8 border-b-4 border-r-4 rounded-br-3xl'].map((c) => <span key={c} className={cx('absolute size-12 border-lime', c)} />)}
            <span className="absolute inset-x-10 h-0.5 bg-lime shadow-[0_0_16px_#e7f044]" style={{ animation: 'scan 2.2s ease-in-out infinite' }} />
            <div className="absolute inset-x-0 bottom-5 text-center text-xs font-semibold text-white/70">{state === 'scanning' ? 'Reading code…' : 'Point at the QR on the shuttle door'}</div>
          </div>
          <div className="mt-5"><Button loading={state === 'scanning'} icon={QrCode} onClick={scan}>Simulate scan</Button></div>
          <p className="mt-3 text-center text-xs text-mute">Prototype: no camera is used. The scan is simulated.</p>
        </div>
      ) : (
        <div className="mt-5"><TicketView b={b} /><div className="mt-4"><Button onClick={scan} loading={state === 'scanning'}>Driver has scanned my ticket</Button></div></div>
      )}
    </Page>
  )
}

/* -------------------------- 33 Journey completed --------------------- */
export function Completed({ id }: { id: string }) {
  const nav = useNav()
  const { s, set, notify } = useApp()
  const toast = useToast()
  const b = s.bookings.find((x) => x.id === id)
  const [rating, setRating] = useState(b?.rating ?? 0)
  const [tags, setTags] = useState<string[]>([])
  useEffect(() => {
    if (b && b.status !== 'completed') {
      set((c) => ({ bookings: c.bookings.map((x) => (x.id === b.id ? { ...x, status: 'completed' } : x)) }))
      notify({ kind: 'arrival', title: 'Journey completed', body: `You arrived at ${stopById(b.toId).name}. How was your ride?` })
    }
  }, []) // eslint-disable-line
  if (!b) return null
  const done = () => { set((c) => ({ bookings: c.bookings.map((x) => (x.id === b.id ? { ...x, rating } : x)) })); toast(rating ? 'Thanks for your feedback!' : 'Journey saved'); nav.reset('home') }
  return (
    <Page back={false} hideHeader footer={<Button onClick={done}>{rating ? 'Submit & finish' : 'Skip & finish'}</Button>}>
      <div className="pt-8 text-center"><SuccessArt /><h1 className="mt-5 text-[28px] font-extrabold tracking-tight">Journey completed</h1><p className="mt-1 text-[15px] text-mute">You reached {stopById(b.toId).name}.</p></div>
      <Card className="mt-6 !rounded-[28px]"><Row label="Arrived" value={`${relDate(b.date)}, ${fmtMin(b.arr)}`} /><Row label="Journey time" value={fmtDur(b.dur)} /><Row label="Route" value={`${b.routeId} · Seat ${b.seat}`} /></Card>
      <Card className="mt-3 !rounded-[28px] text-center">
        <p className="font-bold">Rate your experience</p>
        <div className="my-3 flex justify-center gap-2">{[1, 2, 3, 4, 5].map((n) => <button key={n} aria-label={`${n} star${n > 1 ? 's' : ''}`} aria-pressed={rating >= n} onClick={() => setRating(n)} className="p-1 transition active:scale-90"><Star size={36} className={n <= rating ? 'fill-lime text-ink' : 'text-neutral-300'} /></button>)}</div>
        {rating > 0 && <div className="anim-tab flex flex-wrap justify-center gap-2">{(rating >= 4 ? ['On time', 'Clean shuttle', 'Friendly driver', 'Smooth ride'] : ['Late', 'Crowded', 'Driver behaviour', 'Vehicle condition']).map((t) => <Chip key={t} active={tags.includes(t)} onClick={() => setTags(tags.includes(t) ? tags.filter((x) => x !== t) : [...tags, t])}>{t}</Chip>)}</div>}
      </Card>
      <button onClick={() => nav.push('report', { id: b.id })} className="mx-auto mt-5 flex items-center gap-2 text-sm font-bold underline underline-offset-4"><TriangleAlert size={16} />Report an issue with this ride</button>
    </Page>
  )
}

/* ---------------------------- 36 Cancel booking ---------------------- */
const REASONS = ['Class schedule changed', 'Unwell', 'Booked by mistake', 'Found another ride', 'Plans changed', 'Other']
export function Cancel({ id }: { id: string }) {
  const nav = useNav()
  const { s, set, notify } = useApp()
  const b = s.bookings.find((x) => x.id === id)
  const [reason, setReason] = useState('')
  const [busy, setBusy] = useState(false)
  if (!b) return null
  if (b.status !== 'confirmed' && b.status !== 'shuttle_cancelled') return <Page title="Cancel booking"><StateView icon={Ban} tone="grey" title="Cannot cancel" body="This booking is already completed or cancelled." action={{ label: 'My Rides', onClick: () => nav.reset('rides') }} /></Page>
  const q = refundQuote(b)
  const hrs = hoursToDeparture(b)
  const confirm = () => {
    setBusy(true)
    setTimeout(() => {
      const refund = q.amount > 0 ? { amount: q.amount, status: 'initiated' as const, at: Date.now(), method: s.payments.find((p) => p.id === b.payId)?.method ?? 'Original method' } : undefined
      set((c) => ({
        bookings: c.bookings.map((x) => (x.id === b.id ? { ...x, status: 'cancelled', cancelReason: reason, cancelledAt: Date.now(), refund } : x)),
        payments: c.payments.map((p) => (p.id === b.payId ? { ...p, status: refund ? 'refunded' : p.status, refunded: refund?.amount } : p)),
      }))
      notify({ kind: 'cancel', title: `Booking ${b.id} cancelled`, body: refund ? `A refund of ${inr(refund.amount)} has been initiated to ${refund.method}.` : 'No refund was applicable for this cancellation.', link: refund ? { name: 'refund', params: { id: b.id }, label: 'Track refund' } : undefined })
      nav.replace('cancelSuccess', { id: b.id })
    }, 1000)
  }
  return (
    <Page title="Cancel booking" footer={<div><div className="mb-3 flex items-center justify-between"><span className="text-sm text-mute">Refund amount</span><span className="text-2xl font-extrabold">{inr(q.amount)}</span></div><Button variant="danger" loading={busy} disabled={!reason} onClick={confirm}>Confirm Cancellation</Button></div>}>
      <Card className="!rounded-[28px]"><FromTo from={b.fromId} to={b.toId} compact depTime={fmtMin(b.dep)} /><p className="mt-3 text-sm text-mute">{relDate(b.date)} · Seat {b.seat} · {b.routeId}</p></Card>
      <h3 className="mb-3 mt-6 text-lg font-bold">Why are you cancelling?</h3>
      <div className="space-y-2" role="radiogroup" aria-label="Cancellation reason">{REASONS.map((r) => <button key={r} role="radio" aria-checked={reason === r} onClick={() => setReason(r)} className={cx('flex w-full items-center justify-between rounded-2xl border px-4 py-3.5 text-left text-[15px] font-medium', reason === r ? 'border-ink bg-lime-soft' : 'border-line')}>{r}<span className={cx('grid size-6 place-items-center rounded-full border-2', reason === r ? 'border-ink bg-ink text-lime' : 'border-neutral-300')}>{reason === r && <Check size={13} strokeWidth={3} />}</span></button>)}</div>
      <h3 className="mb-3 mt-6 text-lg font-bold">Cancellation policy</h3>
      <Card className="!rounded-[28px]">
        {b.status === 'shuttle_cancelled' ? <p className="text-sm font-semibold text-ok">Shuttle cancelled by operator: full refund of {inr(b.total)}.</p> : CONFIG.refundTiers.map((t) => {
          const on = t.label === q.label
          return <div key={t.label} className={cx('-mx-1 flex items-center justify-between rounded-xl px-3 py-2.5 text-sm', on && 'bg-lime')}><span className={on ? 'font-bold' : 'text-neutral-600'}>{t.label}</span><span className="font-bold">{t.pct}%</span></div>
        })}
        <p className="mt-3 text-xs text-mute">Refunds cover the base fare. The {inr(b.fee)} convenience fee is non-refundable except for operator cancellations. {hrs > 0 ? `Your shuttle departs in ${hrs >= 1 ? `${Math.floor(hrs)} h ${Math.round((hrs % 1) * 60)} min` : `${Math.round(hrs * 60)} min`}.` : ''}</p>
      </Card>
    </Page>
  )
}
export function CancelSuccess({ id }: { id: string }) {
  const nav = useNav()
  const { s } = useApp()
  const b = s.bookings.find((x) => x.id === id)
  if (!b) return null
  return (
    <Page back={false} hideHeader footer={<div className="space-y-2">{b.refund && <Button icon={Undo2} onClick={() => nav.push('refund', { id: b.id })}>Track refund</Button>}<Button variant={b.refund ? 'outline' : 'primary'} onClick={() => nav.reset('rides')}>Back to My Rides</Button></div>}>
      <div className="flex flex-col items-center pt-12 text-center">
        <SuccessArt />
        <h1 className="mt-6 text-[28px] font-extrabold tracking-tight">Booking cancelled</h1>
        <p className="mt-2 max-w-[290px] text-[15px] leading-relaxed text-mute">Booking {b.id} was cancelled and your seat has been released.</p>
      </div>
      <Card className="mt-7 !rounded-[28px]">
        {b.refund ? (<>
          <Row label="Refund amount" value={<span className="text-xl font-extrabold">{inr(b.refund.amount)}</span>} /><Row label="Refund to" value={b.refund.method} /><Row label="Status" value="Initiated" /><Row label="Expected in" value="3 to 5 working days (illustrative)" />
        </>) : <p className="text-sm text-neutral-600">This cancellation was made too close to departure, so no refund applies under the policy.</p>}
      </Card>
    </Page>
  )
}

/* ---------------------------- 38 Reschedule -------------------------- */
export function Reschedule({ id }: { id: string }) {
  const nav = useNav()
  const { s, set, notify, taken } = useApp()
  const toast = useToast()
  const b = s.bookings.find((x) => x.id === id)
  const days = Array.from({ length: 10 }, (_, i) => toISO(addDays(new Date(), i))).filter((d) => dayStatus(d).ok).slice(0, 7)
  const [date, setDate] = useState(b && b.date >= todayISO() ? b.date : days[0])
  const [pick, setPick] = useState<string | null>(null)
  if (!b) return null
  const hrs = hoursToDeparture(b)
  const dir = b.shuttleKey.split(':')[1] as Dir
  if (b.status !== 'confirmed' && b.status !== 'shuttle_cancelled') return <Page title="Reschedule"><StateView icon={CalendarClock} tone="grey" title="Can't reschedule" body="Only upcoming confirmed bookings can be rescheduled." action={{ label: 'My Rides', onClick: () => nav.reset('rides') }} /></Page>
  if (hrs < CONFIG.rescheduleCutoffH && b.status === 'confirmed')
    return <Page title="Reschedule"><StateView icon={CalendarClock} tone="warn" title="Rescheduling closed" body={`Rescheduling is only allowed until ${CONFIG.rescheduleCutoffH} hours before departure. You can still cancel under the refund policy.`} action={{ label: 'Cancel booking', onClick: () => nav.replace('cancel', { id: b.id }) }} /></Page>
  const list = findShuttles(b.fromId, b.toId, date, dir, taken).filter((x) => x.routeId === b.routeId)
  const chosen = list.find((x) => x.key === pick)
  const apply = () => {
    if (!chosen) return
    const seat = Array.from({ length: CONFIG.capacity }, (_, i) => i + 1).find((n) => !chosen.seats.occupied.includes(n))!
    set((c) => ({ bookings: c.bookings.map((x) => (x.id === b.id ? { ...x, shuttleKey: chosen.key, date: chosen.date, dep: chosen.dep, arr: chosen.arr, shuttleNo: chosen.shuttleNo, vehicle: chosen.vehicle, driverName: chosen.driver.name, driverPhone: chosen.driver.phone, seat, status: 'confirmed', rescheduled: true } : x)) }))
    notify({ kind: 'booking', title: 'Ride rescheduled', body: `Now ${relDate(chosen.date)} at ${fmtMin(chosen.dep)}, seat ${seat}. No extra charge.`, link: { name: 'booking', params: { id: b.id }, label: 'View ride' } })
    toast('Ride rescheduled')
    nav.popTo('booking', undefined)
  }
  return (
    <Page title="Reschedule ride" subtitle={`${b.routeId} · ${fmtMin(b.dep)} on ${fmtDate(b.date)}`} footer={<Button disabled={!chosen} icon={CalendarClock} onClick={apply}>{chosen ? `Move to ${fmtMin(chosen.dep)}, ${fmtDate(chosen.date)}` : 'Choose a new departure'}</Button>}>
      <Banner tone="info" icon={Info}>Free rescheduling up to {CONFIG.rescheduleCutoffH} hours before departure, on the same route, subject to seat availability. Fare stays {inr(b.fare)}.</Banner>
      <div className="scrollbar-none -mx-5 my-4 flex gap-2 overflow-x-auto px-5">{days.map((d) => <Chip key={d} active={date === d} onClick={() => { setDate(d); setPick(null) }}>{relDate(d)}{relDate(d) === fmtDate(d) ? '' : ''}</Chip>)}</div>
      <div className="space-y-2.5 pb-6">
        {list.map((x) => {
          const current = x.key === b.shuttleKey && x.date === b.date
          const off = current || x.closed || x.fullyBooked
          return (
            <button key={x.key} disabled={off} onClick={() => setPick(x.key)} className={cx('flex w-full items-center justify-between rounded-3xl border p-4 text-left disabled:opacity-50', pick === x.key ? 'border-ink bg-lime-soft' : 'border-line')}>
              <span><span className="block text-xl font-extrabold">{fmtMin(x.dep)}</span><span className="text-[13px] text-mute">Arrives {fmtMin(x.arr)} · {x.shuttleNo}</span></span>
              <span className="text-right">{current ? <Badge tone="dark">Current</Badge> : x.closed ? <Badge>Closed</Badge> : x.fullyBooked ? <Badge tone="bad">Full</Badge> : <Badge tone="ok" icon={Users}>{x.seats.free} seats</Badge>}</span>
            </button>
          )
        })}
        {!list.length && <StateView compact icon={Bus} tone="warn" title="No departures" body="No other departures on this route that day. Try another date." />}
      </div>
    </Page>
  )
}

/* ------------------------------ 39 Refund ---------------------------- */
export function Refund({ id }: { id: string }) {
  const nav = useNav()
  const { s, set, notify } = useApp()
  const toast = useToast()
  const b = s.bookings.find((x) => x.id === id)
  if (!b?.refund) return <Page title="Refund status"><StateView icon={Undo2} tone="grey" title="No refund for this booking" body="This booking has no refund attached." action={{ label: 'My Rides', onClick: () => nav.reset('rides') }} /></Page>
  const r = b.refund
  const setStatus = (status: typeof r.status) => set((c) => ({ bookings: c.bookings.map((x) => (x.id === b.id ? { ...x, refund: { ...x.refund!, status } } : x)), payments: c.payments.map((p) => (p.id === b.payId ? { ...p, refunded: status === 'completed' ? r.amount : p.refunded } : p)) }))
  const advance = () => {
    if (r.status === 'initiated') setStatus('processing')
    else if (r.status === 'processing') { setStatus('completed'); notify({ kind: 'refund', title: `Refund of ${inr(r.amount)} completed`, body: `Credited to ${r.method}.`, link: { name: 'refund', params: { id: b.id }, label: 'View refund' } }) }
  }
  const steps = [['initiated', 'Refund initiated', 'SHOoP has requested your refund'], ['processing', 'Refund processing', 'Your bank is processing the credit'], ['completed', 'Refund completed', `Credited to ${r.method}`]] as const
  const idx = r.status === 'failed' ? 1 : steps.findIndex((x) => x[0] === r.status)
  return (
    <Page title="Refund status" subtitle={`Booking ${b.id}`}>
      <div className={cx('rounded-3xl p-5', r.status === 'failed' ? 'bg-red-50' : r.status === 'completed' ? 'bg-green-50' : 'bg-lime-soft')}>
        <p className="text-xs font-semibold text-mute">Refund amount</p>
        <p className="text-4xl font-extrabold tracking-tight">{inr(r.amount)}</p>
        <div className="mt-2"><Badge tone={r.status === 'failed' ? 'bad' : r.status === 'completed' ? 'ok' : 'warn'}>{r.status === 'initiated' ? 'Refund pending' : r.status === 'processing' ? 'Processing' : r.status === 'completed' ? 'Completed' : 'Failed'}</Badge></div>
      </div>
      {r.status === 'failed' && <div className="mt-4"><Banner tone="bad">The refund could not be credited to {r.method}. No money has been lost. Retry now or contact support.</Banner></div>}
      <ol className="mt-6">
        {steps.map(([k, t, d], i) => {
          const done = r.status !== 'failed' && i <= idx
          const failedHere = r.status === 'failed' && i === 1
          return (
            <li key={k} className="flex gap-4">
              <div className="flex flex-col items-center"><span className={cx('grid size-8 place-items-center rounded-full', failedHere ? 'bg-bad text-white' : done ? 'bg-ink text-lime' : i <= idx ? 'bg-ink text-lime' : 'bg-soft text-neutral-300')}>{failedHere ? <X size={16} /> : done || i < idx ? <Check size={16} /> : <span className="size-2 rounded-full bg-neutral-300" />}</span>{i < 2 && <span className={cx('w-0.5 flex-1', i < idx ? 'bg-ink' : 'bg-neutral-200')} />}</div>
              <div className="pb-7"><p className={cx('font-bold', !done && !failedHere && 'text-neutral-400')}>{failedHere ? 'Refund failed' : t}</p><p className="text-[13px] text-mute">{failedHere ? 'Bank rejected the credit (demo)' : d}</p></div>
            </li>
          )
        })}
      </ol>
      <Card className="!rounded-[28px]"><Row label="Refund to" value={r.method} /><Row label="Initiated" value={new Date(r.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} /><Row label="Expected" value="3 to 5 working days" /></Card>
      <div className="mt-5 space-y-3 pb-4">
        {r.status === 'failed' && <Button icon={RefreshCw} onClick={() => { setStatus('processing'); toast('Refund retried', 'info') }}>Retry refund</Button>}
        {r.status === 'failed' && <Button variant="outline" icon={Headphones} onClick={() => nav.push('info', { kind: 'contact' })}>Contact support</Button>}
        {(r.status === 'initiated' || r.status === 'processing') && (
          <div className="rounded-2xl border border-dashed border-neutral-300 p-4">
            <p className="mb-3 text-xs font-bold uppercase tracking-wider text-mute">Prototype controls</p>
            <div className="flex gap-3"><Button size="md" variant="soft" onClick={advance}>Advance status</Button><Button size="md" variant="soft" onClick={() => setStatus('failed')}>Simulate failure</Button></div>
          </div>
        )}
      </div>
    </Page>
  )
}
