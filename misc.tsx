import { useState } from 'react'
import { Bell, BellRing, Bus, Camera, Check, ChevronRight, CircleHelp, CreditCard, FileText, Headphones, Home as HomeIcon, LifeBuoy, Lock, LogOut, Mail, MapPin, MessageSquare, Phone, Plus, Receipt, Share2, ShieldAlert, ShieldCheck, Siren, Trash2, Undo2, User, WifiOff, X, Settings as SettingsIcon, Pencil, GraduationCap, Wallet, MapPinned, RefreshCw, CircleAlert, TriangleAlert, ChevronDown } from 'lucide-react'
import { Avatar, Badge, Banner, Button, Card, Chip, Field, Page, SectionTitle, SelectField, Sheet, StateView, TextArea, Toggle, VerifiedBadge, useToast, Divider, Row } from '../ui/ui'
import { SuccessArt } from '../ui/shared'
import { useNav } from '../lib/nav'
import { isUpcoming, useApp } from '../lib/store'
import { CONFIG, COURSES, FAQS, SEMESTERS, YEARS, collegeById, localityById, servedColleges, stopById } from '../lib/data'
import { cx, fmtDate, fmtMin, inr, uid } from '../lib/util'
import { depDate } from '../lib/util'
import { nextRide } from './home'

/* -------------------------------- 44 SOS ----------------------------- */
export function Sos({ bookingId }: { bookingId?: string }) {
  const nav = useNav()
  const { s, set, notify } = useApp()
  const toast = useToast()
  const [confirm, setConfirm] = useState(false)
  const [sent, setSent] = useState(false)
  const [consent, setConsent] = useState(false)
  const [add, setAdd] = useState(false)
  const [c, setC] = useState({ name: '', phone: '' })
  const [err, setErr] = useState('')
  const em = s.profile.emergency
  const ride = (bookingId && s.bookings.find((b) => b.id === bookingId)) || nextRide(s.bookings)
  const send = () => {
    setConfirm(false)
    setSent(true)
    notify({ kind: 'announce', title: 'SOS alert sent (simulated)', body: `SHOoP safety team${em.name ? ` and ${em.name}` : ''} would be alerted. Emergency services were not contacted automatically.` })
  }
  const saveC = () => {
    if (c.name.trim().length < 2 || !/^[6-9]\d{9}$/.test(c.phone)) return setErr('Enter a name and a valid 10-digit number')
    set({ profile: { ...s.profile, emergency: { name: c.name.trim(), phone: c.phone } } })
    setAdd(false)
    setErr('')
    toast('Emergency contact saved')
  }
  const toggleShare = (v: boolean) => { if (v) setConsent(true); else { set({ sharing: false }); toast('Location sharing stopped', 'info') } }
  return (
    <Page title="Help & Safety" subtitle="Emergency tools, always one tap away">
      <div className="flex flex-col items-center pt-2">
        <button onClick={() => setConfirm(true)} aria-label="Emergency SOS. Opens confirmation" className="relative grid size-44 place-items-center rounded-full bg-bad text-white shadow-[0_16px_40px_rgba(231,76,60,0.4)] transition active:scale-95">
          <span className="absolute inset-0 rounded-full bg-bad" style={{ animation: 'pulse-ring 2s ease-out infinite' }} />
          <span className="relative flex flex-col items-center"><Siren size={42} /><span className="mt-1 text-4xl font-black tracking-wider">SOS</span><span className="text-xs font-semibold opacity-90">Tap to alert</span></span>
        </button>
        <p className="mt-5 max-w-[300px] text-center text-[13px] leading-relaxed text-mute">SOS alerts the SHOoP safety team and your emergency contact. <b className="text-ink">It does not call police or ambulance automatically.</b> For immediate danger, call 112 yourself.</p>
      </div>
      {sent && <div className="mt-5"><Banner tone="ok">Alert sent (simulated in this prototype). Stay where it is safe and call 112 if in danger.</Banner></div>}

      <SectionTitle title="Call for help" />
      <div className="grid grid-cols-2 gap-2.5">
        {[['112', 'Emergency', 'All services'], ['100', 'Police', 'Haryana / Delhi'], ['1091', 'Women helpline', '24 x 7'], ['102', 'Ambulance', 'Medical']].map(([n, t, d]) => (
          <a key={n} href={`tel:${n}`} className="flex items-center gap-3 rounded-3xl border border-line bg-white p-3.5 active:scale-[0.98]">
            <span className="grid size-11 shrink-0 place-items-center rounded-2xl bg-ink text-lime"><Phone size={19} /></span>
            <span><span className="block text-lg font-extrabold leading-tight">{n}</span><span className="text-xs font-semibold">{t}</span></span>
          </a>
        ))}
      </div>

      <SectionTitle title="Your emergency contact" />
      <Card className="!rounded-[28px]">
        {em.name ? (
          <div className="flex items-center gap-3"><Avatar name={em.name} size={46} /><div className="min-w-0 flex-1"><p className="font-bold">{em.name}</p><p className="text-sm text-mute">+91 {em.phone}</p></div><a href={`tel:+91${em.phone}`} aria-label={`Call ${em.name}`} className="grid size-11 place-items-center rounded-full bg-lime"><Phone size={19} /></a><button aria-label="Edit contact" onClick={() => { setC(em); setAdd(true) }} className="grid size-11 place-items-center rounded-full border border-line"><Pencil size={17} /></button></div>
        ) : <div className="flex items-center justify-between gap-3"><p className="text-sm text-mute">Add someone we should alert in an emergency.</p><Button full={false} size="sm" icon={Plus} onClick={() => setAdd(true)}>Add</Button></div>}
      </Card>

      <SectionTitle title="Share live journey" />
      <Card className="!rounded-[28px]">
        <div className="flex items-center justify-between gap-4"><div><p className="font-bold">Share live location</p><p className="mt-0.5 text-[13px] leading-snug text-mute">{ride ? `Your ${ride.routeId} journey on ${fmtDate(ride.date)} (simulated)` : 'Needs an upcoming ride'}</p></div><Toggle on={s.sharing} onChange={(v) => (ride ? toggleShare(v) : toast('Book a ride to share its live location', 'info'))} label="Share live journey location" /></div>
        {s.sharing && <p className="mt-3 flex items-center gap-2 rounded-2xl bg-lime-soft px-3 py-2.5 text-[13px] font-medium"><Share2 size={15} />Sharing with {em.name || 'your contact'} until the journey ends</p>}
      </Card>
      <div className="mt-4 pb-4"><Button variant="outline" icon={ShieldAlert} onClick={() => nav.push('report', { category: 'Safety concerns' })}>Report a safety concern</Button></div>

      <Sheet open={confirm} onClose={() => setConfirm(false)} title="Send SOS alert?">
        <p className="text-[15px] leading-relaxed text-neutral-600">We will notify the SHOoP safety team{em.name ? ` and ${em.name}` : ''}{s.sharing ? ' with your shared location' : ''}.</p>
        <div className="mt-3"><Banner tone="warn">Emergency services are not contacted automatically. In immediate danger, call 112.</Banner></div>
        <div className="mt-5 space-y-2.5"><Button variant="danger" onClick={send}>Send alert</Button><a href="tel:112" className="flex h-14 items-center justify-center gap-2 rounded-2xl border border-line font-semibold"><Phone size={18} />Call 112 now</a><Button variant="ghost" onClick={() => setConfirm(false)}>Cancel</Button></div>
      </Sheet>
      <Sheet open={consent} onClose={() => setConsent(false)} title="Share your live location?">
        <p className="text-[15px] leading-relaxed text-neutral-600">{em.name ? `${em.name} will` : 'Your emergency contact will'} be able to see your shuttle's position and ETA until this journey ends. You can stop sharing any time.</p>
        <div className="mt-5 space-y-2.5"><Button onClick={() => { set({ sharing: true }); setConsent(false); toast('Live location sharing on') }}>I consent, start sharing</Button><Button variant="ghost" onClick={() => setConsent(false)}>Not now</Button></div>
      </Sheet>
      <Sheet open={add} onClose={() => setAdd(false)} title="Emergency contact">
        <Field label="Name" icon={User} value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} />
        <Field label="Mobile number" icon={Phone} inputMode="numeric" maxLength={10} value={c.phone} onChange={(e) => setC({ ...c, phone: e.target.value.replace(/\D/g, '') })} error={err} />
        <Button onClick={saveC}>Save contact</Button>
      </Sheet>
    </Page>
  )
}

/* ----------------------------- 45 Report issue ----------------------- */
const CATS = ['Driver behaviour', 'Vehicle condition', 'Safety concerns', 'Delay', 'Pickup problems', 'Other']
export function Report({ id, category }: { id?: string; category?: string }) {
  const nav = useNav()
  const { s, notify } = useApp()
  const [cat, setCat] = useState(category ?? '')
  const [ride, setRide] = useState(id ?? '')
  const [txt, setTxt] = useState('')
  const [e, setE] = useState('')
  const [done, setDone] = useState<string | null>(null)
  const rides = s.bookings.filter((b) => b.status !== 'cancelled').slice(0, 6)
  const submit = () => {
    if (!cat) return setE('Choose what you want to report')
    if (txt.trim().length < 10) return setE('Please describe the issue in at least 10 characters')
    const ref = uid('RPT')
    notify({ kind: 'announce', title: `Report ${ref} received`, body: `${cat}${cat === 'Safety concerns' ? '. Our safety team will contact you shortly.' : '. We usually respond within 24 hours.'}` })
    setDone(ref)
  }
  if (done)
    return (
      <Page back={false} hideHeader footer={<Button onClick={() => nav.reset('home')}>Back to Home</Button>}>
        <div className="flex min-h-full flex-col items-center justify-center py-10 text-center"><SuccessArt /><h1 className="mt-7 text-[26px] font-extrabold tracking-tight">Report submitted</h1><p className="mt-2 max-w-[280px] text-[15px] leading-relaxed text-mute">Thanks for telling us. Your reference is <b className="font-mono text-ink">{done}</b>.</p></div>
      </Page>
    )
  return (
    <Page title="Report an issue" footer={<Button onClick={submit}>Submit report</Button>}>
      <h3 className="mb-3 mt-1 text-sm font-bold">What happened?</h3>
      <div className="flex flex-wrap gap-2">{CATS.map((c) => <Chip key={c} active={cat === c} onClick={() => { setCat(c); setE('') }}>{c}</Chip>)}</div>
      {cat === 'Safety concerns' && <div className="mt-4"><Banner tone="warn" action={{ label: 'SOS', onClick: () => nav.push('sos') }}>In immediate danger? Use SOS or call 112.</Banner></div>}
      {rides.length > 0 && <div className="mt-5"><SelectField label="Related ride (optional)" value={ride} onChange={setRide} options={rides.map((b) => b.id)} placeholder="Select a ride" /></div>}
      <div className="mt-4"><TextArea label="Describe the issue" value={txt} onChange={(v) => { setTxt(v); setE('') }} placeholder="Tell us what went wrong. Avoid sharing personal passwords or card details." /></div>
      {e && <p role="alert" className="-mt-2 flex items-center gap-1 text-[13px] font-medium text-bad"><CircleAlert size={13} />{e}</p>}
    </Page>
  )
}

/* ------------------------------ 46 Profile --------------------------- */
export function Profile() {
  const nav = useNav()
  const { s } = useApp()
  const p = s.profile
  const c = collegeById(p.collegeId)
  const items = [
    { i: Pencil, l: 'Edit profile', f: () => nav.push('editProfile') },
    { i: MapPinned, l: 'Saved locations', f: () => nav.push('savedLocations') },
    { i: Receipt, l: 'Payment history', f: () => nav.push('paymentHistory') },
    { i: LifeBuoy, l: 'Help & Safety', f: () => nav.push('sos') },
    { i: SettingsIcon, l: 'Settings & help', f: () => nav.push('settings') },
  ]
  return (
    <Page back={false} title="Profile" bg="bg-soft">
      <div className="rounded-[32px] bg-white p-5 text-center">
        <div className="mx-auto w-fit"><Avatar name={p.name} photo={p.photo} size={96} /></div>
        <h2 className="mt-3 text-xl font-extrabold tracking-tight">{p.name}</h2>
        <div className="mt-2"><VerifiedBadge /></div>
        <div className="mt-5 grid grid-cols-3 gap-2 text-left">
          <Info2 k="Course" v={p.course || '-'} /><Info2 k="Year" v={p.year || '-'} /><Info2 k="Semester" v={p.semester || '-'} />
        </div>
        <div className="mt-2 flex items-center gap-3 rounded-2xl bg-soft p-3.5 text-left"><GraduationCap size={20} /><div className="min-w-0"><p className="truncate text-sm font-bold">{c?.name ?? 'College not set'}</p><p className="text-xs text-mute">ID {p.studentId || '-'}</p></div></div>
      </div>
      <div className="mt-4 overflow-hidden rounded-[28px] bg-white">
        {items.map((x, i) => (
          <button key={x.l} onClick={x.f} className={cx('flex w-full items-center gap-3.5 px-5 py-4 text-left active:bg-soft', i > 0 && 'border-t border-line')}>
            <span className={cx('grid size-10 place-items-center rounded-xl', x.l === 'Help & Safety' ? 'bg-ink text-lime' : 'bg-lime')}><x.i size={19} /></span>
            <span className="flex-1 font-semibold">{x.l}</span><ChevronRight size={18} className="text-mute" />
          </button>
        ))}
      </div>
    </Page>
  )
}
function Info2({ k, v }: { k: string; v: string }) {
  return <div className="rounded-2xl bg-soft p-3"><p className="text-[11px] font-semibold text-mute">{k}</p><p className="truncate text-sm font-bold">{v}</p></div>
}

/* ----------------------------- 47 Edit profile ----------------------- */
export function EditProfile() {
  const nav = useNav()
  const { s, set } = useApp()
  const toast = useToast()
  const p = s.profile
  const [f, setF] = useState({ name: p.name, email: p.email, course: p.course, year: p.year, semester: p.semester, ename: p.emergency.name, ephone: p.emergency.phone })
  const [photo, setPhoto] = useState(p.photo)
  const [e, setE] = useState<Record<string, string>>({})
  const save = () => {
    const x: Record<string, string> = {}
    if (f.name.trim().length < 2) x.name = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email'
    if (f.ephone && !/^[6-9]\d{9}$/.test(f.ephone)) x.ephone = 'Enter a valid 10-digit number'
    setE(x)
    if (Object.keys(x).length) return
    set({ profile: { ...p, name: f.name.trim(), email: f.email, course: f.course, year: f.year, semester: f.semester, photo, emergency: { name: f.ename, phone: f.ephone } } })
    toast('Profile updated')
    nav.back()
  }
  const onFile = (fl?: File) => { if (!fl?.type.startsWith('image/')) return; const r = new FileReader(); r.onload = () => setPhoto(String(r.result)); r.readAsDataURL(fl) }
  return (
    <Page title="Edit profile" footer={<Button icon={Check} onClick={save}>Save changes</Button>}>
      <div className="mb-6 flex justify-center"><label className="relative cursor-pointer"><Avatar name={f.name || 'S'} photo={photo} size={96} /><input type="file" accept="image/*" className="hidden" onChange={(ev) => onFile(ev.target.files?.[0])} /><span className="absolute bottom-0 right-0 grid size-10 place-items-center rounded-full border-4 border-white bg-ink text-lime"><Camera size={16} /></span></label></div>
      <Field label="Full name" icon={User} value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} error={e.name} />
      <Field label="Email" icon={Mail} value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} error={e.email} />
      <SelectField label="Course" value={f.course} onChange={(v) => setF({ ...f, course: v })} options={COURSES} />
      <div className="grid grid-cols-2 gap-3"><SelectField label="Academic year" value={f.year} onChange={(v) => setF({ ...f, year: v })} options={YEARS} /><SelectField label="Semester" value={f.semester} onChange={(v) => setF({ ...f, semester: v })} options={SEMESTERS} /></div>
      <p className="mb-2 mt-2 text-xs font-bold uppercase tracking-wider text-mute">Locked after verification</p>
      <Field label="Mobile number" icon={Phone} value={`+91 ${p.phone}`} readOnly right={<Lock size={15} className="text-mute" />} />
      <Field label="College and student ID" icon={GraduationCap} value={`${collegeById(p.collegeId)?.name ?? ''} · ${p.studentId}`} readOnly right={<Lock size={15} className="text-mute" />} hint="Contact support to change verified details." />
      <p className="mb-2 mt-2 text-xs font-bold uppercase tracking-wider text-mute">Emergency contact</p>
      <Field label="Contact name" icon={User} value={f.ename} onChange={(x) => setF({ ...f, ename: x.target.value })} />
      <Field label="Contact number" icon={Phone} inputMode="numeric" maxLength={10} value={f.ephone} onChange={(x) => setF({ ...f, ephone: x.target.value.replace(/\D/g, '') })} error={e.ephone} />
    </Page>
  )
}

/* --------------------------- 48 Saved locations ---------------------- */
export function SavedLocations() {
  const nav = useNav()
  const { s, set } = useApp()
  const toast = useToast()
  const p = s.profile
  const home = localityById(p.localityId)
  const pickup = p.pickupStopId ? stopById(p.pickupStopId) : null
  const [add, setAdd] = useState(false)
  return (
    <Page title="Saved locations" bg="bg-soft">
      <div className="space-y-3">
        <Card className="!rounded-[28px]"><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-lime"><HomeIcon size={22} /></span><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-mute">Home</p><p className="font-bold leading-snug">{home?.name ?? 'Not set'}</p><p className="text-[13px] text-mute">{home?.city ?? p.city}</p></div><Button full={false} size="sm" variant="outline" onClick={() => nav.push('homeLocation', { edit: true })}>Change</Button></div></Card>
        <Card className="!rounded-[28px]"><div className="flex items-center gap-3"><span className="grid size-12 place-items-center rounded-2xl bg-lime"><MapPin size={22} /></span><div className="min-w-0 flex-1"><p className="text-xs font-semibold text-mute">Preferred pickup point</p><p className="font-bold leading-snug">{pickup?.name ?? 'Not set'}</p><p className="text-[13px] text-mute">{pickup?.area}</p></div><Button full={false} size="sm" variant="outline" onClick={() => nav.push('pickupPref', { edit: true })}>Change</Button></div></Card>
      </div>
      <SectionTitle title="Saved college stops" />
      <div className="space-y-2.5">
        {p.savedColleges.map((id) => {
          const c = collegeById(id)
          return c ? (
            <Card key={id} className="flex items-center gap-3"><span className="grid size-11 place-items-center rounded-2xl bg-ink text-lime"><Bus size={19} /></span><div className="min-w-0 flex-1"><p className="font-bold leading-snug">{c.name}</p><p className="truncate text-[13px] text-mute">{c.stopId ? stopById(c.stopId).name : 'Not served yet'}</p></div><button aria-label={`Remove ${c.name}`} onClick={() => set({ profile: { ...p, savedColleges: p.savedColleges.filter((x) => x !== id) } })} className="grid size-10 place-items-center rounded-full text-mute hover:bg-soft"><Trash2 size={18} /></button></Card>
          ) : null
        })}
        {!p.savedColleges.length && <StateView compact icon={Bus} tone="grey" title="No saved colleges" body="Save the campus stops you travel to most." />}
        <Button variant="outline" icon={Plus} onClick={() => setAdd(true)}>Add college stop</Button>
      </div>
      <Sheet open={add} onClose={() => setAdd(false)} title="Add college stop">
        <div className="space-y-1">{servedColleges().filter((c) => !p.savedColleges.includes(c.id)).map((c) => <button key={c.id} onClick={() => { set({ profile: { ...p, savedColleges: [...p.savedColleges, c.id] } }); setAdd(false); toast('College stop saved') }} className="flex w-full items-center justify-between rounded-2xl px-3 py-3.5 text-left hover:bg-soft"><span className="text-[15px] font-medium">{c.name}</span><Plus size={18} /></button>)}</div>
      </Sheet>
    </Page>
  )
}

/* --------------------------- 49 Payment history ---------------------- */
export function PaymentHistory() {
  const nav = useNav()
  const { s } = useApp()
  const [f, setF] = useState<'all' | 'success' | 'refunded' | 'failed'>('all')
  const list = s.payments.filter((p) => f === 'all' || p.status === f)
  const spent = s.payments.filter((p) => p.status !== 'failed').reduce((a, p) => a + p.amount - (p.refunded ?? 0), 0)
  return (
    <Page title="Payment history" bg="bg-soft">
      {s.payments.length > 0 && <div className="mb-4 flex items-center justify-between rounded-3xl bg-ink p-5 text-white"><span className="text-sm font-semibold text-white/70">Net spent on rides</span><span className="text-2xl font-extrabold text-lime">{inr(spent)}</span></div>}
      {s.payments.length > 0 && <div className="scrollbar-none -mx-5 mb-4 flex gap-2 overflow-x-auto px-5">{([['all', 'All'], ['success', 'Paid'], ['refunded', 'Refunded'], ['failed', 'Failed']] as const).map(([k, l]) => <Chip key={k} active={f === k} onClick={() => setF(k)}>{l}</Chip>)}</div>}
      <div className="space-y-2.5">
        {list.map((p) => {
          const b = s.bookings.find((x) => x.id === p.bookingIds[0])
          return (
            <Card key={p.id} as="button" onClick={() => b && nav.push('booking', { id: b.id })} className="flex items-center gap-3">
              <span className={cx('grid size-11 shrink-0 place-items-center rounded-2xl', p.status === 'failed' ? 'bg-red-50 text-bad' : p.status === 'refunded' ? 'bg-soft' : 'bg-lime')}>{p.status === 'refunded' ? <Undo2 size={19} /> : <Receipt size={19} />}</span>
              <span className="min-w-0 flex-1"><span className="block truncate text-[15px] font-bold">{b ? `${b.routeId} · ${stopById(b.fromId).name.replace(' Metro', '')}` : 'Payment attempt'}</span><span className="block text-xs text-mute">{new Date(p.at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })} · {p.method}</span></span>
              <span className="text-right"><span className="block font-extrabold">{inr(p.amount)}</span><Badge tone={p.status === 'success' ? 'ok' : p.status === 'failed' ? 'bad' : 'grey'}>{p.status === 'success' ? 'Paid' : p.status === 'failed' ? 'Failed' : 'Refunded'}</Badge></span>
            </Card>
          )
        })}
        {!s.payments.length && <StateView icon={Receipt} tone="grey" title="No payments yet" body="Your ticket payments and refunds will be listed here once you book a ride." action={{ label: 'Book a Shuttle', onClick: () => nav.reset('home') }} />}
        {s.payments.length > 0 && !list.length && <StateView compact icon={Receipt} tone="grey" title="No matching payments" body="Try another filter." action={{ label: 'Show all', onClick: () => setF('all') }} />}
      </div>
    </Page>
  )
}

/* ----------------------------- 50 Settings --------------------------- */
export function Settings() {
  const nav = useNav()
  const { s, set, logout, resetAll, loadDemo, notify } = useApp()
  const toast = useToast()
  const [out, setOut] = useState(false)
  const st = s.settings
  const tg = (k: keyof typeof st) => set({ settings: { ...st, [k]: !st[k] } })
  const rows = (items: { i: any; l: string; f: () => void }[]) => (
    <div className="overflow-hidden rounded-[28px] bg-white">{items.map((x, i) => <button key={x.l} onClick={x.f} className={cx('flex w-full items-center gap-3.5 px-5 py-4 text-left active:bg-soft', i > 0 && 'border-t border-line')}><x.i size={20} /><span className="flex-1 font-semibold">{x.l}</span><ChevronRight size={18} className="text-mute" /></button>)}</div>
  )
  const cancelNext = () => {
    const b = s.bookings.filter((x) => x.status === 'confirmed').sort((a, c) => depDate(a.date, a.dep).getTime() - depDate(c.date, c.dep).getTime())[0]
    if (!b) return toast('Book a ride first to simulate a cancellation', 'info')
    set({ bookings: s.bookings.map((x) => (x.id === b.id ? { ...x, status: 'shuttle_cancelled' } : x)) })
    notify({ kind: 'cancel', title: `Shuttle ${b.routeId} cancelled`, body: 'The operator cancelled your shuttle (simulated). You can get a full refund or reschedule for free.', link: { name: 'booking', params: { id: b.id }, label: 'View booking' } })
    toast('Next ride marked as shuttle cancelled')
  }
  return (
    <Page title="Settings & help" bg="bg-soft">
      <p className="mb-2 px-1 text-xs font-bold uppercase tracking-wider text-mute">Notifications</p>
      <div className="overflow-hidden rounded-[28px] bg-white">
        {([['bookings', 'Booking & payment updates', 'Confirmations and receipts'], ['reminders', 'Departure reminders', 'Before your shuttle leaves'], ['delays', 'Delay & cancellation alerts', 'Important for your rides'], ['announcements', 'Route announcements', 'Schedule and stop changes'], ['offers', 'Offers & news', 'Occasional, never spam']] as const).map(([k, l, d], i) => (
          <div key={k} className={cx('flex items-center gap-4 px-5 py-4', i > 0 && 'border-t border-line')}><div className="flex-1"><p className="font-semibold">{l}</p><p className="text-xs text-mute">{d}</p></div><Toggle on={st[k]} onChange={() => tg(k)} label={l} /></div>
        ))}
      </div>
      <p className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wider text-mute">Help & support</p>
      {rows([{ i: CircleHelp, l: 'FAQs', f: () => nav.push('info', { kind: 'faq' }) }, { i: Headphones, l: 'Contact us', f: () => nav.push('info', { kind: 'contact' }) }, { i: LifeBuoy, l: 'Help & Safety', f: () => nav.push('sos') }])}
      <p className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wider text-mute">Legal</p>
      {rows([{ i: FileText, l: 'Terms and conditions', f: () => nav.push('info', { kind: 'terms' }) }, { i: ShieldCheck, l: 'Privacy policy', f: () => nav.push('info', { kind: 'privacy' }) }, { i: Undo2, l: 'Cancellation and refund policy', f: () => nav.push('info', { kind: 'refund' }) }])}
      <p className="mb-2 mt-6 px-1 text-xs font-bold uppercase tracking-wider text-mute">Prototype controls</p>
      <div className="rounded-[28px] border border-dashed border-neutral-300 bg-white p-5">
        <div className="flex items-center justify-between gap-4"><div><p className="font-semibold">Simulate shuttle delay</p><p className="text-xs text-mute">Adds 8 min delay to live tracking</p></div><Toggle on={s.demo.delayed} onChange={(v) => { set({ demo: { ...s.demo, delayed: v } }); if (v) notify({ kind: 'delay', title: 'Shuttle delayed by about 8 min', body: 'Sample alert: traffic is slowing your shuttle. Your seat is safe.' }) }} label="Simulate delay" /></div>
        <Divider className="my-4" />
        <div className="flex items-center justify-between gap-4"><div><p className="font-semibold">Simulate offline mode</p><p className="text-xs text-mute">Shows the no-internet state</p></div><Toggle on={s.demo.offline} onChange={(v) => set({ demo: { ...s.demo, offline: v } })} label="Simulate offline" /></div>
        <Divider className="my-4" />
        <div className="grid grid-cols-2 gap-2.5"><Button size="md" variant="soft" onClick={cancelNext}>Cancel next shuttle</Button><Button size="md" variant="soft" onClick={() => { loadDemo(); toast('Demo student loaded'); nav.reset('home') }}>Load demo data</Button></div>
        <button onClick={() => { resetAll(); nav.reset('welcome') }} className="mt-4 text-sm font-semibold text-bad underline underline-offset-4">Erase all data and start over</button>
      </div>
      <div className="mt-6 pb-4"><Button variant="outline" icon={LogOut} className="!text-bad" onClick={() => setOut(true)}>Log out</Button><p className="mt-4 text-center text-xs text-mute">SHOoP v1.0 · Prototype · Your College. Your Route. Your Ride.</p></div>
      <Sheet open={out} onClose={() => setOut(false)} title="Log out of SHOoP?">
        <p className="text-[15px] text-mute">Your bookings stay saved. You can log back in with your phone number.</p>
        <div className="mt-5 space-y-2.5"><Button variant="danger" onClick={() => { logout(); setOut(false); nav.reset('welcome') }}>Log out</Button><Button variant="ghost" onClick={() => setOut(false)}>Stay logged in</Button></div>
      </Sheet>
    </Page>
  )
}

/* ------------------------- FAQ / contact / legal --------------------- */
const LEGAL: Record<string, { t: string; p: string[] }> = {
  terms: { t: 'Terms and conditions', p: ['SHOoP is a student-only shuttle booking platform. You must verify your student status before booking.', 'Seats are reserved on fixed routes and schedules between predefined stops. Door-to-door pickups are not offered.', 'Fares displayed in this prototype are illustrative and may be changed by the operating partner.', 'You agree to carry a valid ticket and college ID, and to follow the driver and operator safety instructions.'] },
  privacy: { t: 'Privacy policy', p: ['We collect the minimum data needed to run your account: name, contact details, college details, ID image for verification and booking history.', 'Live location is shared only with your explicit consent and only for the duration of a journey.', 'Your ID image is used solely for student verification and is not shown to other students.', 'You can request deletion of your data by contacting support.'] },
  refund: { t: 'Cancellation and refund policy', p: ['More than 12 hours before departure: 100% of the base fare is refunded.', '2 to 12 hours before departure: 50% of the base fare is refunded.', 'Less than 2 hours before departure: no refund is applicable.', 'The convenience fee is non-refundable, except when the operator cancels a shuttle, in which case you receive a full refund.', 'Rescheduling to another departure on the same route is free up to 2 hours before departure, subject to seat availability.', 'Refunds are returned to the original payment method within 3 to 5 working days (illustrative).'] },
}
export function Info({ kind }: { kind: 'faq' | 'contact' | 'terms' | 'privacy' | 'refund' }) {
  const nav = useNav()
  const toast = useToast()
  const [open, setOpen] = useState<number | null>(0)
  const [m, setM] = useState({ topic: '', msg: '' })
  const [e, setE] = useState('')
  const [sent, setSent] = useState(false)
  if (kind === 'faq')
    return (
      <Page title="FAQs" bg="bg-soft">
        <div className="space-y-2.5">{FAQS.map((f, i) => (
          <div key={f.q} className="overflow-hidden rounded-3xl bg-white"><button aria-expanded={open === i} onClick={() => setOpen(open === i ? null : i)} className="flex w-full items-center justify-between gap-3 p-4 text-left"><span className="font-bold leading-snug">{f.q}</span><ChevronDown size={18} className={cx('shrink-0 transition', open === i && 'rotate-180')} /></button>{open === i && <p className="anim-tab px-4 pb-4 text-[15px] leading-relaxed text-mute">{f.a}</p>}</div>
        ))}</div>
        <div className="mt-6"><Button variant="outline" icon={Headphones} onClick={() => nav.push('info', { kind: 'contact' })}>Still need help? Contact us</Button></div>
      </Page>
    )
  if (kind === 'contact')
    return sent ? (
      <Page title="Contact us"><StateView icon={Check} tone="ok" title="Message sent" body="Thanks. Our support team usually replies within one working day." action={{ label: 'Done', onClick: () => nav.back() }} /></Page>
    ) : (
      <Page title="Contact us" footer={<Button onClick={() => { if (!m.topic) return setE('Choose a topic'); if (m.msg.trim().length < 10) return setE('Please write at least 10 characters'); setSent(true) }}>Send message</Button>}>
        <p className="mb-5 mt-1 text-[15px] text-mute">We typically reply within one working day. For emergencies use Help & Safety.</p>
        <div className="mb-5 flex flex-wrap gap-2">{['Booking', 'Payment', 'Refund', 'Verification', 'Other'].map((t) => <Chip key={t} active={m.topic === t} onClick={() => { setM({ ...m, topic: t }); setE('') }}>{t}</Chip>)}</div>
        <TextArea label="Your message" value={m.msg} onChange={(v) => { setM({ ...m, msg: v }); setE('') }} placeholder="How can we help?" rows={6} />
        {e && <p role="alert" className="-mt-2 text-[13px] font-medium text-bad">{e}</p>}
        <Card className="mt-4"><Row label="Email" value="support@shoop.example" /><Row label="Hours" value="Mon–Sat, 8 AM – 8 PM" /></Card>
        <button onClick={() => nav.push('sos')} className="mt-4 flex items-center gap-2 text-sm font-bold underline underline-offset-4"><LifeBuoy size={16} />Emergency help</button>
      </Page>
    )
  const l = LEGAL[kind]
  return (
    <Page title={l.t} subtitle="Prototype copy">
      <div className="space-y-4 pb-6 pt-2">{l.p.map((x, i) => <p key={i} className="text-[15px] leading-relaxed text-neutral-600">{x}</p>)}</div>
      {kind === 'refund' && (
        <Card className="!rounded-[28px]">{CONFIG.refundTiers.map((t) => <Row key={t.label} label={t.label} value={`${t.pct}%`} />)}</Card>
      )}
    </Page>
  )
}

/* ------------------------------- Offline ----------------------------- */
export function Offline({ onRetry }: { onRetry: () => void }) {
  const nav = useNav()
  return (
    <Page back={false} title="No connection">
      <StateView icon={WifiOff} tone="grey" title="You're offline" body="Check your internet connection and try again. Your saved tickets are still available." action={{ label: 'Try again', onClick: onRetry, icon: RefreshCw }} secondary={{ label: 'View my tickets', onClick: () => nav.reset('rides') }} />
    </Page>
  )
}
