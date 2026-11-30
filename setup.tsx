import { useRef, useState } from 'react'
import { Camera, Check, ChevronDown, Footprints, GraduationCap, Home, Lock, Mail, MapPin, Phone, Search, User, ArrowRight, Bus, IdCard } from 'lucide-react'
import { Button, Chip, Field, Page, SelectField, StepBar, Avatar, Badge, VerifiedBadge, Card, useToast } from '../ui/ui'
import { MapView } from '../ui/map'
import { CollegePicker } from './auth'
import { SuccessArt } from '../ui/shared'
import { useNav } from '../lib/nav'
import { useApp } from '../lib/store'
import { COURSES, LOCALITIES, SEMESTERS, YEARS, collegeById, distKm, localityById, routesAtStop, servedHubs, stopById, walkMin, type Stop, type Locality } from '../lib/data'
import { cx } from '../lib/util'

export function useHome() {
  const { s } = useApp()
  return localityById(s.profile.localityId)
}
export function hubsByDistance(home?: Locality) {
  return servedHubs()
    .map((st) => {
      const km = home ? distKm(home, st) : 0
      return { stop: st, km, walk: walkMin(km), routes: routesAtStop(st.id) }
    })
    .sort((a, b) => a.km - b.km)
}
export function StopRow({ stop, km, walk, routes, active, onClick, right }: { stop: Stop; km?: number; walk?: number; routes: { id: string }[]; active?: boolean; onClick?: () => void; right?: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-pressed={active} className={cx('flex w-full items-center gap-3 rounded-3xl border p-3.5 text-left transition active:scale-[0.99]', active ? 'border-ink bg-lime-soft' : 'border-line bg-white')}>
      <span className={cx('grid size-12 shrink-0 place-items-center rounded-2xl', active ? 'bg-lime' : 'bg-soft')}><MapPin size={22} /></span>
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-bold">{stop.name}</span>
        <span className="block truncate text-[13px] text-mute">{stop.area}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          {km != null && <Badge icon={Footprints}>{walk} min · {km} km</Badge>}
          {routes.slice(0, 3).map((r) => <span key={r.id} className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold text-lime">{r.id}</span>)}
          {routes.length > 3 && <span className="text-[10px] font-semibold text-mute">+{routes.length - 3}</span>}
        </span>
      </span>
      {right ?? (active && <span className="grid size-7 place-items-center rounded-full bg-ink text-lime"><Check size={16} /></span>)}
    </button>
  )
}

/* ------------------------------ 12 Personal -------------------------- */
export function Personal({ edit }: { edit?: boolean }) {
  const nav = useNav()
  const { s, set } = useApp()
  const p = s.profile
  const [f, setF] = useState({ name: p.name, email: p.email })
  const [photo, setPhoto] = useState(p.photo)
  const [e, setE] = useState<Record<string, string>>({})
  const file = useRef<HTMLInputElement>(null)
  const onFile = (fl?: File) => {
    if (!fl || !fl.type.startsWith('image/')) return
    const r = new FileReader()
    r.onload = () => setPhoto(String(r.result))
    r.readAsDataURL(fl)
  }
  const next = () => {
    const x: Record<string, string> = {}
    if (f.name.trim().length < 2) x.name = 'Enter your full name'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email'
    setE(x)
    if (Object.keys(x).length) return
    set({ profile: { ...p, name: f.name.trim(), email: f.email, photo } })
    nav.push('academic')
  }
  return (
    <Page title="Personal details" back={false} footer={<Button iconRight={ArrowRight} onClick={next}>Continue</Button>}>
      <StepBar step={1} total={4} />
      <p className="mb-6 mt-3 text-[15px] text-mute">Prefilled from your sign-up. Add a photo so drivers can recognise you.</p>
      <div className="mb-7 flex justify-center">
        <div className="relative">
          <Avatar name={f.name || 'Student'} photo={photo} size={104} />
          <input ref={file} type="file" accept="image/*" className="hidden" onChange={(ev) => onFile(ev.target.files?.[0])} />
          <button aria-label="Change profile picture" onClick={() => file.current?.click()} className="absolute bottom-0 right-0 grid size-10 place-items-center rounded-full border-4 border-white bg-ink text-lime"><Camera size={17} /></button>
        </div>
      </div>
      <Field label="Full name" icon={User} value={f.name} onChange={(x) => setF({ ...f, name: x.target.value })} error={e.name} />
      <Field label="Phone number" icon={Phone} value={`+91 ${p.phone}`} readOnly right={<Lock size={15} className="text-mute" />} hint="Verified during sign-up" />
      <Field label="Email" icon={Mail} type="email" value={f.email} onChange={(x) => setF({ ...f, email: x.target.value })} error={e.email} />
    </Page>
  )
}

/* ------------------------------ 13 Academic -------------------------- */
export function Academic() {
  const nav = useNav()
  const { s, set } = useApp()
  const p = s.profile
  const [f, setF] = useState({ course: p.course, year: p.year, semester: p.semester })
  const [e, setE] = useState<Record<string, string>>({})
  const next = () => {
    const x: Record<string, string> = {}
    if (!f.course) x.course = 'Select your course'
    if (!f.year) x.year = 'Select your academic year'
    if (!f.semester) x.semester = 'Select your semester'
    setE(x)
    if (Object.keys(x).length) return
    set({ profile: { ...p, ...f } })
    nav.push('homeLocation')
  }
  const c = collegeById(p.collegeId || s.verification.collegeId)
  return (
    <Page title="Academic details" footer={<Button iconRight={ArrowRight} onClick={next}>Continue</Button>}>
      <StepBar step={2} total={4} />
      <div className="mb-4 mt-4">
        <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">College / university</label>
        <div className="flex min-h-14 items-center gap-3 rounded-2xl bg-soft px-4 py-3 opacity-80"><GraduationCap size={19} className="text-mute" /><span className="flex-1 text-base">{c?.name ?? 'Not selected'}</span><Lock size={15} className="text-mute" /></div>
        <p className="mt-1.5 text-xs text-mute">Locked after verification. Contact support to change it.</p>
      </div>
      <SelectField label="Course" value={f.course} onChange={(v) => { setF({ ...f, course: v }); setE({ ...e, course: '' }) }} options={COURSES} placeholder="Select course" error={e.course} />
      <div className="grid grid-cols-2 gap-3">
        <SelectField label="Academic year" value={f.year} onChange={(v) => { setF({ ...f, year: v }); setE({ ...e, year: '' }) }} options={YEARS} placeholder="Year" error={e.year} />
        <SelectField label="Semester" value={f.semester} onChange={(v) => { setF({ ...f, semester: v }); setE({ ...e, semester: '' }) }} options={SEMESTERS} placeholder="Sem" error={e.semester} />
      </div>
      <Field label="Student ID" icon={IdCard} value={p.studentId} readOnly right={<Lock size={15} className="text-mute" />} />
    </Page>
  )
}

/* ---------------------------- 14 Home location ----------------------- */
export function HomeLocation({ edit }: { edit?: boolean }) {
  const nav = useNav()
  const { s, set } = useApp()
  const p = s.profile
  const [city, setCity] = useState<'Gurugram' | 'New Delhi'>(localityById(p.localityId)?.city ?? (p.city as any) ?? 'Gurugram')
  const [q, setQ] = useState('')
  const [sel, setSel] = useState(p.localityId)
  const [addr, setAddr] = useState('')
  const loc = localityById(sel)
  const list = LOCALITIES.filter((l) => l.city === city && l.name.toLowerCase().includes(q.toLowerCase()))
  const near = loc ? hubsByDistance(loc).slice(0, 3) : []
  const save = () => {
    set({ profile: { ...p, city, localityId: sel, pickupStopId: edit ? p.pickupStopId : p.pickupStopId }, search: { ...s.search, fromId: '' } })
    nav.push('pickupPref', { edit, fromHome: true })
  }
  return (
    <Page title={edit ? 'Home location' : 'Home location'} footer={<Button disabled={!sel} iconRight={ArrowRight} onClick={save}>Find pickup points</Button>} back={edit}>
      {!edit && <StepBar step={3} total={4} />}
      <p className="mb-4 mt-3 text-[15px] text-mute">Choose your area to see the closest predefined pickup points. SHOoP never picks up from your doorstep.</p>
      <div className="mb-4 flex gap-2">{(['Gurugram', 'New Delhi'] as const).map((c) => <Chip key={c} active={city === c} onClick={() => { setCity(c); setSel(''); }}>{c}</Chip>)}</div>
      <div className="mb-3 flex h-14 items-center gap-3 rounded-2xl bg-soft px-4 focus-within:bg-white focus-within:ring-2 focus-within:ring-ink"><Search size={19} className="text-mute" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search sector or locality" aria-label="Search locality" className="h-full flex-1 bg-transparent outline-none" /></div>
      <div className="scrollbar-none mb-4 flex max-h-44 flex-col gap-1.5 overflow-y-auto">
        {list.map((l) => (
          <button key={l.id} onClick={() => setSel(l.id)} className={cx('flex items-center gap-3 rounded-2xl px-4 py-3 text-left', sel === l.id ? 'bg-lime-soft font-bold' : 'hover:bg-soft')}>
            <Home size={18} /><span className="flex-1 text-[15px]">{l.name}</span>{sel === l.id && <Check size={18} />}
          </button>
        ))}
        {!list.length && <p className="py-4 text-center text-sm text-mute">No locality found. Try another name.</p>}
      </div>
      {loc && (
        <>
          <Field label="Flat / street (optional)" icon={MapPin} placeholder="e.g. Tower B, Block 4" value={addr} onChange={(e) => setAddr(e.target.value)} />
          <MapView className="h-56 rounded-3xl" home={loc} fit={near.map((n) => n.stop.id)} extraFit={[loc]} stops={near.map((n, i) => ({ id: n.stop.id, tone: i === 0 ? 'pickup' : 'stop' }))} simLabel />
          <p className="mb-2 mt-4 text-sm font-bold">Nearest pickup points</p>
          {near.map((n) => <div key={n.stop.id} className="mb-2"><StopRow stop={n.stop} km={n.km} walk={n.walk} routes={n.routes} /></div>)}
        </>
      )}
    </Page>
  )
}

/* -------------------------- 15 Preferred pickup ---------------------- */
export function PickupPref({ edit }: { edit?: boolean }) {
  const nav = useNav()
  const { s, set } = useApp()
  const toast = useToast()
  const home = useHome()
  const list = hubsByDistance(home)
  const [sel, setSel] = useState(s.profile.pickupStopId || list[0]?.stop.id)
  const save = () => {
    set({ profile: { ...s.profile, pickupStopId: sel, setupDone: edit ? s.profile.setupDone : s.profile.setupDone }, search: { ...s.search, fromId: sel } })
    if (edit) { toast('Preferred pickup saved'); nav.popTo('savedLocations') } else nav.push('setupComplete')
  }
  return (
    <Page title="Preferred pickup" footer={<Button icon={Check} onClick={save}>Save pickup point</Button>}>
      {!edit && <StepBar step={4} total={4} />}
      <p className="mb-4 mt-3 text-[15px] text-mute">{home ? <>Closest hubs to <b className="text-ink">{home.name}</b>. Pick the one you will use most.</> : 'Pick the hub you will use most.'}</p>
      <MapView className="mb-4 h-48 rounded-3xl" home={home} fit={[sel, ...list.slice(0, 4).map((l) => l.stop.id)]} extraFit={home ? [home] : []} stops={list.slice(0, 6).map((l) => ({ id: l.stop.id, tone: l.stop.id === sel ? 'pickup' : 'dim' }))} onStopClick={setSel} showLabels={false} selectedId={sel} zoomControls={false} />
      <div className="space-y-2.5">{list.map((l) => <StopRow key={l.stop.id} stop={l.stop} km={l.km} walk={l.walk} routes={l.routes} active={sel === l.stop.id} onClick={() => setSel(l.stop.id)} />)}</div>
    </Page>
  )
}

/* ------------------------- 16 Setup complete ------------------------- */
export function SetupComplete() {
  const nav = useNav()
  const { s, set } = useApp()
  const p = s.profile
  const stop = p.pickupStopId ? stopById(p.pickupStopId) : null
  const first = p.name.split(' ')[0] || 'there'
  return (
    <Page back={false} hideHeader footer={<Button iconRight={ArrowRight} onClick={() => { set({ profile: { ...p, setupDone: true }, search: { ...s.search, fromId: p.pickupStopId } }); nav.reset('home') }}>Continue to Home</Button>}>
      <div className="flex min-h-full flex-col items-center justify-center py-8 text-center">
        <SuccessArt />
        <h1 className="mt-7 text-[28px] font-extrabold leading-tight tracking-tight">All set, {first}!</h1>
        <p className="mt-2 max-w-[290px] text-[15px] leading-relaxed text-mute">Your profile is ready. Let's get you to campus.</p>
        <Card className="mt-7 w-full text-left">
          <div className="flex items-center gap-3"><Avatar name={p.name} photo={p.photo} size={52} /><div className="min-w-0"><p className="font-bold">{p.name}</p><p className="truncate text-[13px] text-mute">{collegeById(p.collegeId)?.name}</p></div></div>
          <div className="my-3 h-px bg-line" />
          <div className="flex items-center gap-3 text-sm"><MapPin size={18} /><div><p className="text-xs text-mute">Preferred pickup</p><p className="font-semibold">{stop?.name ?? 'Not set'}</p></div></div>
          <div className="mt-3"><VerifiedBadge /></div>
        </Card>
      </div>
    </Page>
  )
}
