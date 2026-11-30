import { useEffect, useRef, useState } from 'react'
import { Camera, Check, ChevronDown, Clock, Eye, EyeOff, FileWarning, GraduationCap, IdCard, Lock, Mail, Phone, RefreshCw, Search, ShieldCheck, ShieldX, Trash2, Upload, User, Hourglass, ArrowRight, Sparkles } from 'lucide-react'
import { Banner, Button, Checkbox, Dots, Field, LogoMark, Page, Segmented, Sheet, Spinner, Wordmark, useToast, Chip, Card } from '../ui/ui'
import { Brand, OtpBlock, Scene, SuccessArt } from '../ui/shared'
import { useNav } from '../lib/nav'
import { demoState, useApp, type State } from '../lib/store'
import { COLLEGES, ZONES, collegeById } from '../lib/data'
import { cx } from '../lib/util'

export const resumeRoute = (s: State) => (s.verification.status === 'none' || s.verification.status === 'rejected' ? 'studentVerify' : !s.profile.setupDone ? 'personal' : 'home')

/* -------------------------- 01 Splash -------------------------------- */
export function Splash() {
  const nav = useNav()
  const { s } = useApp()
  useEffect(() => {
    const t = setTimeout(() => {
      if (s.loggedIn) nav.reset(resumeRoute(s))
      else nav.reset(s.seenOnboarding ? 'welcome' : 'onboarding')
    }, 2300)
    return () => clearTimeout(t)
  }, []) // eslint-disable-line
  return (
    <div className="relative flex h-full flex-col items-center justify-center bg-lime">
      <div className="absolute -right-16 -top-16 size-64 rounded-full bg-lime-2" />
      <div className="absolute -bottom-20 -left-16 size-72 rounded-full bg-white/30" />
      <div className="anim-pop relative flex flex-col items-center">
        <div className="grid size-24 place-items-center rounded-[32px] bg-ink"><svg width="58" height="58" viewBox="0 0 32 32" fill="none"><circle cx="8" cy="24" r="3.5" fill="#e7f044" /><path d="M8 24c0-8 16-4 16-12" stroke="#e7f044" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 5" /><path d="M24 4a6 6 0 0 1 6 6c0 4.500-6 10-6 10s-6-5.500-6-10a6 6 0 0 1 6-6Z" fill="#e7f044" /><circle cx="24" cy="10" r="2.200" fill="#171717" /></svg></div>
        <Wordmark className="mt-5 text-5xl" />
        <p className="mt-3 text-[15px] font-semibold text-ink/80">Your College. Your Route. Your Ride.</p>
      </div>
      <div className="absolute bottom-16 h-1.5 w-32 overflow-hidden rounded-full bg-ink/10"><div className="h-full w-full rounded-full bg-ink" style={{ animation: 'load-bar 2.1s ease-out forwards' }} /></div>
    </div>
  )
}

/* ------------------------ 02-05 Onboarding --------------------------- */
const SLIDES = [
  { h: 'Your daily commute, made easier.', p: 'SHOoP connects verified college students with reliable, shared shuttle services across Gurugram and Delhi NCR.' },
  { h: 'Closer stops. Smarter routes.', p: 'Predefined pickup points near residential sectors, PG areas and metro stations keep every journey simple and predictable.' },
  { h: 'Your seat, already reserved.', p: 'Fixed schedules, advance seat reservations and affordable paid rides, so you never fight for a place again.' },
  { h: 'Never wait without knowing.', p: 'Track your shuttle, see arrival estimates and get journey notifications before it reaches your stop.' },
]
export function Onboarding() {
  const nav = useNav()
  const { set } = useApp()
  const [i, setI] = useState(0)
  const done = () => { set({ seenOnboarding: true }); nav.reset('welcome') }
  const touch = useRef(0)
  return (
    <div className="flex h-full flex-col bg-white" onTouchStart={(e) => (touch.current = e.touches[0].clientX)} onTouchEnd={(e) => { const d = e.changedTouches[0].clientX - touch.current; if (d < -50 && i < 3) setI(i + 1); if (d > 50 && i > 0) setI(i - 1) }}>
      <div className="flex items-center justify-between px-5 pt-5"><LogoMark size={36} />{i < 3 ? <button onClick={done} className="h-10 rounded-full px-4 text-sm font-semibold text-neutral-600 hover:bg-soft">Skip</button> : <span className="h-10" />}</div>
      <div key={i} className="anim-tab mx-5 mt-4 min-h-0 flex-1 overflow-hidden rounded-[36px] bg-lime-soft"><Scene n={i} /></div>
      <div className="px-6 pb-8 pt-7">
        <Dots n={4} i={i} />
        <h1 key={'h' + i} className="anim-tab mt-5 text-[28px] font-extrabold leading-tight tracking-tight">{SLIDES[i].h}</h1>
        <p key={'p' + i} className="anim-tab mt-3 min-h-[72px] text-[15px] leading-relaxed text-mute">{SLIDES[i].p}</p>
        <div className="mt-5 flex gap-3">
          {i > 0 && <div className="w-28"><Button variant="outline" onClick={() => setI(i - 1)}>Back</Button></div>}
          <Button iconRight={ArrowRight} onClick={() => (i < 3 ? setI(i + 1) : done())}>{i < 3 ? 'Next' : 'Get Started'}</Button>
        </div>
      </div>
    </div>
  )
}

/* ------------------------- 06 Welcome / Login ------------------------ */
export function Welcome() {
  const nav = useNav()
  const { loadDemo } = useApp()
  return (
    <Page back={false} hideHeader pad={false} bg="bg-white">
      <div className="relative flex h-full flex-col px-6 pb-8 pt-12">
        <div className="absolute -right-24 -top-24 size-72 rounded-full bg-lime" />
        <div className="absolute right-10 top-24 size-16 rounded-full bg-lime-2" />
        <div className="relative"><Brand size={52} /></div>
        <div className="relative mt-auto">
          <h1 className="text-[36px] font-extrabold leading-[1.1] tracking-tight">Welcome to<br />your ride.</h1>
          <p className="mt-3 text-[15px] leading-relaxed text-mute">Student-only shuttles on fixed routes. Log in or create an account to book your seat.</p>
          <div className="mt-8 space-y-3">
            <Button onClick={() => nav.push('login')}>Log In</Button>
            <Button variant="dark" onClick={() => nav.push('createAccount')}>Create Account</Button>
          </div>
          <button onClick={() => { loadDemo(); nav.reset('home') }} className="mx-auto mt-5 flex items-center gap-1.5 text-sm font-semibold text-neutral-600 underline underline-offset-4"><Sparkles size={15} />Explore with a demo student account</button>
          <p className="mt-5 text-center text-xs text-mute">Your College. Your Route. Your Ride.</p>
        </div>
      </div>
    </Page>
  )
}

export function Login() {
  const nav = useNav()
  const { s } = useApp()
  const [mode, setMode] = useState<'phone' | 'email'>('phone')
  const [phone, setPhone] = useState('')
  const [email, setEmail] = useState('')
  const [pw, setPw] = useState('')
  const [show, setShow] = useState(false)
  const [err, setErr] = useState('')
  const [fe, setFe] = useState<Record<string, string>>({})
  const submit = () => {
    const e: Record<string, string> = {}
    setErr('')
    if (mode === 'phone') {
      if (!/^[6-9]\d{9}$/.test(phone)) e.phone = 'Enter a valid 10-digit mobile number'
    } else {
      if (!/^\S+@\S+\.\S+$/.test(email)) e.email = 'Enter a valid email address'
      if (pw.length < 8) e.pw = 'Password must be at least 8 characters'
    }
    setFe(e)
    if (Object.keys(e).length) return
    const a = s.account
    if (mode === 'phone') {
      if (!a || a.phone !== phone) return setErr('No SHOoP account found for this number.')
      nav.push('otp', { purpose: 'login', target: `+91 ${phone}` })
    } else {
      if (!a || (a.email.toLowerCase() !== email.toLowerCase())) return setErr('No SHOoP account found for this email.')
      if (a.password !== pw) return setErr('Incorrect password. Please try again.')
      nav.push('otp', { purpose: 'login', target: email })
    }
  }
  return (
    <Page title="Log in" footer={<Button onClick={submit}>Continue</Button>}>
      <h2 className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight">Welcome back</h2>
      <p className="mb-6 mt-1 text-[15px] text-mute">Log in with your phone number or email.</p>
      <Segmented value={mode} onChange={(v) => { setMode(v); setFe({}); setErr('') }} options={[{ id: 'phone', label: 'Phone OTP' }, { id: 'email', label: 'Email' }]} />
      <div className="mt-6">
        {mode === 'phone' ? (
          <Field label="Mobile number" icon={Phone} inputMode="numeric" maxLength={10} placeholder="98765 43210" value={phone} onChange={(e) => setPhone(e.target.value.replace(/\D/g, ''))} error={fe.phone} right={<span className="text-sm font-semibold text-mute">+91</span>} />
        ) : (
          <>
            <Field label="Email address" icon={Mail} type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} error={fe.email} />
            <Field label="Password" icon={Lock} type={show ? 'text' : 'password'} placeholder="Min. 8 characters" value={pw} onChange={(e) => setPw(e.target.value)} error={fe.pw} right={<button aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="text-mute">{show ? <EyeOff size={19} /> : <Eye size={19} />}</button>} />
          </>
        )}
      </div>
      {err && (
        <Banner tone="bad" action={err.startsWith('No SHOoP') ? { label: 'Sign up', onClick: () => nav.replace('createAccount') } : undefined}>{err}</Banner>
      )}
      <p className="mt-6 text-center text-sm text-mute">New here? <button onClick={() => nav.replace('createAccount')} className="font-bold text-ink underline underline-offset-4">Create an account</button></p>
    </Page>
  )
}

/* --------------------------- 07 Create account ----------------------- */
export function CreateAccount() {
  const nav = useNav()
  const { set } = useApp()
  const [f, setF] = useState({ name: '', phone: '', email: '', pw: '' })
  const [ok, setOk] = useState(false)
  const [show, setShow] = useState(false)
  const [e, setE] = useState<Record<string, string>>({})
  const up = (k: string, v: string) => { setF({ ...f, [k]: v }); setE({ ...e, [k]: '' }) }
  const submit = () => {
    const x: Record<string, string> = {}
    if (f.name.trim().length < 2) x.name = 'Enter your full name'
    if (!/^[6-9]\d{9}$/.test(f.phone)) x.phone = 'Enter a valid 10-digit mobile number'
    if (!/^\S+@\S+\.\S+$/.test(f.email)) x.email = 'Enter a valid email address'
    if (f.pw.length < 8 || !/\d/.test(f.pw)) x.pw = 'Use 8+ characters including a number'
    if (!ok) x.ok = 'Please accept the Terms and Privacy Policy'
    setE(x)
    if (Object.keys(x).length) return
    set({ account: { name: f.name.trim(), phone: f.phone, email: f.email, password: f.pw } })
    nav.push('otp', { purpose: 'signup', target: `+91 ${f.phone}` })
  }
  return (
    <Page title="Create account" footer={<Button onClick={submit}>Send OTP</Button>}>
      <p className="mb-6 mt-1 text-[15px] text-mute">Takes under a minute. Student verification comes next.</p>
      <Field label="Full name" icon={User} placeholder="As on your college ID" value={f.name} onChange={(x) => up('name', x.target.value)} error={e.name} autoComplete="name" />
      <Field label="Mobile number" icon={Phone} inputMode="numeric" maxLength={10} placeholder="98765 43210" value={f.phone} onChange={(x) => up('phone', x.target.value.replace(/\D/g, ''))} error={e.phone} right={<span className="text-sm font-semibold text-mute">+91</span>} />
      <Field label="Email address" icon={Mail} type="email" placeholder="you@example.com" value={f.email} onChange={(x) => up('email', x.target.value)} error={e.email} />
      <Field label="Password" icon={Lock} type={show ? 'text' : 'password'} placeholder="Min. 8 characters" hint="At least 8 characters with a number" value={f.pw} onChange={(x) => up('pw', x.target.value)} error={e.pw} right={<button aria-label={show ? 'Hide password' : 'Show password'} onClick={() => setShow(!show)} className="text-mute">{show ? <EyeOff size={19} /> : <Eye size={19} />}</button>} />
      <Checkbox checked={ok} onChange={(v) => { setOk(v); setE({ ...e, ok: '' }) }}>
        I agree to the <button className="font-bold text-ink underline" onClick={(ev) => { ev.stopPropagation(); nav.push('info', { kind: 'terms' }) }}>Terms</button> and <button className="font-bold text-ink underline" onClick={(ev) => { ev.stopPropagation(); nav.push('info', { kind: 'privacy' }) }}>Privacy Policy</button>.
      </Checkbox>
      {e.ok && <p role="alert" className="mt-2 text-[13px] font-medium text-bad">{e.ok}</p>}
    </Page>
  )
}

/* ------------------------------ 08 OTP ------------------------------- */
export function Otp({ purpose, target }: { purpose: 'signup' | 'login'; target: string }) {
  const nav = useNav()
  const { s, set } = useApp()
  const onVerified = () => {
    if (purpose === 'signup') {
      const a = s.account!
      set((c) => ({ loggedIn: true, profile: { ...c.profile, name: a.name, phone: a.phone, email: a.email }, verification: { ...c.verification, studentName: c.verification.studentName || a.name } }))
      nav.reset('studentVerify')
    } else {
      set({ loggedIn: true })
      nav.reset(resumeRoute({ ...s, loggedIn: true }))
    }
  }
  return (
    <Page title="Verify OTP">
      <h2 className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight">Enter the 6-digit code</h2>
      <div className="mt-2"><OtpBlock target={target} onVerified={onVerified} onChange={nav.back} changeLabel={target.includes('@') ? 'Change email' : 'Change mobile number'} /></div>
    </Page>
  )
}

/* ------------------------ College picker sheet ----------------------- */
export function CollegePicker({ open, onClose, onPick, value }: { open: boolean; onClose: () => void; onPick: (id: string) => void; value?: string }) {
  const [q, setQ] = useState('')
  const list = COLLEGES.filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))
  return (
    <Sheet open={open} onClose={onClose} title="Select your college">
      <div className="mb-4 flex h-12 items-center gap-2 rounded-2xl bg-soft px-4"><Search size={18} className="text-mute" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search college or university" className="h-full flex-1 bg-transparent outline-none" aria-label="Search colleges" /></div>
      {ZONES.map((z) => {
        const items = list.filter((c) => c.zone === z.id)
        if (!items.length) return null
        return (
          <div key={z.id} className="mb-3">
            <p className="mb-1 text-xs font-bold uppercase tracking-wider text-mute">Zone {z.id} · {z.short}</p>
            {items.map((c) => (
              <button key={c.id} onClick={() => { onPick(c.id); onClose(); setQ('') }} className="flex w-full items-center justify-between gap-3 rounded-2xl px-3 py-3 text-left hover:bg-soft">
                <span className="text-[15px] font-medium">{c.name}</span>
                {value === c.id && <Check size={18} />}
              </button>
            ))}
          </div>
        )
      })}
      {!list.length && <p className="py-8 text-center text-sm text-mute">No college matches "{q}".</p>}
    </Sheet>
  )
}

/* -------------------------- 09 Student verification ------------------ */
export function StudentVerify() {
  const nav = useNav()
  const { s, set } = useApp()
  const v = s.verification
  const [f, setF] = useState({ collegeId: v.collegeId, studentName: v.studentName || s.account?.name || '', studentId: v.studentId, collegeEmail: v.collegeEmail })
  const [img, setImg] = useState<string | undefined>(v.idImage)
  const [imgName, setImgName] = useState(v.idName)
  const [open, setOpen] = useState(false)
  const [e, setE] = useState<Record<string, string>>({})
  const [busy, setBusy] = useState(false)
  const file = useRef<HTMLInputElement>(null)
  const up = (k: string, val: string) => { setF({ ...f, [k]: val }); setE({ ...e, [k]: '' }) }
  const onFile = (fl?: File) => {
    if (!fl) return
    if (!fl.type.startsWith('image/')) return setE({ ...e, img: 'Please upload an image (JPG or PNG) of your ID card.' })
    if (fl.size > 5 * 1024 * 1024) return setE({ ...e, img: 'Image is larger than 5 MB. Choose a smaller photo.' })
    const r = new FileReader()
    r.onload = () => { setImg(String(r.result)); setImgName(fl.name); setE((x) => ({ ...x, img: '' })) }
    r.readAsDataURL(fl)
  }
  const submit = () => {
    const x: Record<string, string> = {}
    if (!f.collegeId) x.college = 'Select your college or university'
    if (!img) x.img = 'Upload a clear photo of your college ID card'
    if (f.studentName.trim().length < 2) x.studentName = 'Enter your name as printed on the ID'
    if (!/^[A-Za-z0-9/-]{5,20}$/.test(f.studentId.trim())) x.studentId = 'Invalid student ID. Use 5 to 20 letters or numbers.'
    if (!/^\S+@\S+\.(edu|edu\.in|ac\.in)$/i.test(f.collegeEmail.trim())) x.collegeEmail = 'Use your college email ending in .edu, .edu.in or .ac.in'
    setE(x)
    if (Object.keys(x).length) return
    setBusy(true)
    setTimeout(() => {
      set({ verification: { status: 'pending', ...f, studentId: f.studentId.trim(), collegeEmail: f.collegeEmail.trim(), idImage: img, idName: imgName }, profile: { ...s.profile, collegeId: f.collegeId, studentId: f.studentId.trim() } })
      setBusy(false)
      nav.push('verifyStatus', { step: 'email' })
    }, 700)
  }
  const college = collegeById(f.collegeId)
  return (
    <Page title="Student verification" back={false} footer={<Button loading={busy} onClick={submit}>Submit for verification</Button>}>
      <h2 className="mt-1 text-[26px] font-extrabold leading-tight tracking-tight">Let's verify your student identity.</h2>
      <p className="mb-6 mt-2 text-[15px] text-mute">SHOoP is student-only. Verification is required before you can book any ride.</p>
      {v.status === 'rejected' && <div className="mb-5"><Banner tone="bad">Your last submission was rejected. Please re-upload a clearer ID.</Banner></div>}
      <div className="mb-4">
        <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">College / university</label>
        <button onClick={() => setOpen(true)} className={cx('flex h-14 w-full items-center gap-3 rounded-2xl border bg-soft px-4 text-left', e.college ? 'border-bad' : 'border-transparent')}>
          <GraduationCap size={19} className="text-mute" />
          <span className={cx('flex-1 truncate text-base', !college && 'text-neutral-400')}>{college?.name ?? 'Search and select'}</span>
          <ChevronDown size={18} className="text-mute" />
        </button>
        {e.college && <p role="alert" className="mt-1.5 text-[13px] font-medium text-bad">{e.college}</p>}
      </div>
      <div className="mb-4">
        <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">College ID card</label>
        <input ref={file} type="file" accept="image/*" className="hidden" onChange={(ev) => onFile(ev.target.files?.[0])} />
        {img ? (
          <div className="overflow-hidden rounded-3xl border border-line">
            <img src={img} alt="Uploaded college ID preview" className="h-44 w-full bg-soft object-contain" />
            <div className="flex items-center justify-between gap-2 border-t border-line p-3">
              <span className="min-w-0 truncate text-sm font-medium">{imgName}</span>
              <div className="flex gap-2"><Button size="sm" full={false} variant="soft" icon={RefreshCw} onClick={() => file.current?.click()}>Replace</Button><Button size="sm" full={false} variant="soft" icon={Trash2} aria-label="Remove image" onClick={() => { setImg(undefined); setImgName(undefined) }} /></div>
            </div>
          </div>
        ) : (
          <button onClick={() => file.current?.click()} onDragOver={(ev) => ev.preventDefault()} onDrop={(ev) => { ev.preventDefault(); onFile(ev.dataTransfer.files?.[0]) }} className={cx('flex h-40 w-full flex-col items-center justify-center gap-2 rounded-3xl border-2 border-dashed bg-soft', e.img ? 'border-bad' : 'border-neutral-300')}>
            <span className="grid size-12 place-items-center rounded-full bg-lime"><Upload size={22} /></span>
            <span className="text-[15px] font-bold">Upload ID card photo</span>
            <span className="flex items-center gap-1 text-xs text-mute"><Camera size={13} />Take a photo or choose from gallery</span>
          </button>
        )}
        {e.img && <p role="alert" className="mt-1.5 flex items-center gap-1 text-[13px] font-medium text-bad"><FileWarning size={13} />{e.img}</p>}
      </div>
      <Field label="Student name" icon={User} value={f.studentName} onChange={(x) => up('studentName', x.target.value)} error={e.studentName} />
      <Field label="Student ID / registration number" icon={IdCard} placeholder="e.g. IILM2023045" value={f.studentId} onChange={(x) => up('studentId', x.target.value)} error={e.studentId} />
      <Field label="College email address" icon={Mail} type="email" placeholder="name@college.edu.in" value={f.collegeEmail} onChange={(x) => up('collegeEmail', x.target.value)} error={e.collegeEmail} hint="We will send a one-time code to this address." />
      <p className="rounded-2xl bg-lime-soft px-4 py-3 text-xs leading-relaxed text-neutral-600">Prototype tip: a student ID containing <b>REJ</b> shows the rejected state; one containing <b>PEND</b> shows the pending state.</p>
      <CollegePicker open={open} onClose={() => setOpen(false)} value={f.collegeId} onPick={(id) => up('collegeId', id)} />
    </Page>
  )
}

/* ------------------------ 10 Verification status --------------------- */
export function VerifyStatus({ step: initial = 'email' }: { step?: 'email' | 'status' }) {
  const nav = useNav()
  const { s, set, notify } = useApp()
  const v = s.verification
  const [step, setStep] = useState<'email' | 'checking' | 'result'>(initial === 'email' && v.status === 'pending' ? 'email' : 'result')
  const [state, setState] = useState<'verified' | 'pending' | 'rejected'>(v.status === 'verified' ? 'verified' : v.status === 'rejected' ? 'rejected' : 'pending')
  const [refreshing, setRefreshing] = useState(false)
  const checked = useRef(0)
  const afterEmail = () => {
    setStep('checking')
    setTimeout(() => {
      const id = v.studentId.toUpperCase()
      const st = id.includes('REJ') ? 'rejected' : id.includes('PEND') ? 'pending' : 'verified'
      setState(st)
      set((c) => ({ verification: { ...c.verification, status: st } }))
      setStep('result')
      if (st === 'verified') { notify({ kind: 'announce', title: 'Student verification complete', body: 'You can now book shuttles on SHOoP.' }); setTimeout(() => nav.replace('verifySuccess'), 900) }
    }, 2200)
  }
  const refresh = () => {
    setRefreshing(true)
    setTimeout(() => {
      setRefreshing(false)
      checked.current++
      if (checked.current >= 2) {
        setState('verified')
        set((c) => ({ verification: { ...c.verification, status: 'verified' } }))
        nav.replace('verifySuccess')
      }
    }, 1200)
  }
  if (step === 'email')
    return (
      <Page title="Confirm college email">
        <h2 className="mt-2 text-[26px] font-extrabold leading-tight tracking-tight">Check your college inbox</h2>
        <div className="mt-2"><OtpBlock target={v.collegeEmail} onVerified={afterEmail} onChange={() => nav.back()} changeLabel="Change college email" ctaLabel="Confirm email" /></div>
      </Page>
    )
  if (step === 'checking')
    return (
      <Page back={false} title="Verification">
        <div className="flex flex-col items-center py-20 text-center">
          <div className="relative grid size-24 place-items-center"><span className="absolute inset-0 rounded-full bg-lime" style={{ animation: 'pulse-ring 1.4s ease-out infinite' }} /><span className="relative grid size-20 place-items-center rounded-full bg-ink text-lime"><Spinner size={34} /></span></div>
          <h2 className="mt-8 text-xl font-bold">Checking your details</h2>
          <p className="mt-2 max-w-[260px] text-[15px] text-mute">Matching your ID card with {collegeById(v.collegeId)?.name}.</p>
        </div>
      </Page>
    )
  if (state === 'rejected')
    return (
      <Page title="Verification status" back={false} footer={<div className="space-y-2"><Button onClick={() => { set((c) => ({ verification: { ...c.verification, status: 'rejected' } })); nav.reset('studentVerify') }}>Re-upload ID card</Button><Button variant="ghost" onClick={() => nav.push('info', { kind: 'contact' })}>Contact support</Button></div>}>
        <div className="flex flex-col items-center pt-8 text-center">
          <div className="grid size-20 place-items-center rounded-full bg-red-100 text-bad"><ShieldX size={36} /></div>
          <h2 className="mt-5 text-2xl font-extrabold">Verification rejected</h2>
          <p className="mt-2 max-w-[300px] text-[15px] text-mute">We could not match your submission with college records.</p>
        </div>
        <Card className="mt-6 !bg-red-50/50"><p className="mb-2 text-sm font-bold">Common reasons</p><ul className="space-y-2 text-sm text-neutral-600">{['ID photo is blurry, cropped or has glare', 'Name does not match your ID card', 'Student ID number could not be found', 'ID card is expired'].map((r) => <li key={r} className="flex gap-2"><span className="mt-1.5 size-1.5 shrink-0 rounded-full bg-bad" />{r}</li>)}</ul></Card>
      </Page>
    )
  return (
    <Page title="Verification status" back={false} footer={<div className="space-y-2"><Button loading={refreshing} icon={RefreshCw} onClick={refresh}>Refresh status</Button><Button variant="outline" onClick={() => nav.reset('personal')}>Continue profile setup</Button></div>}>
      <div className="flex flex-col items-center pt-8 text-center">
        <div className="grid size-20 place-items-center rounded-full bg-amber-100 text-amber-700"><Hourglass size={34} /></div>
        <h2 className="mt-5 text-2xl font-extrabold">Verification pending</h2>
        <p className="mt-2 max-w-[310px] text-[15px] text-mute">Our team is reviewing your ID card. This usually takes under 24 hours. You can set up your profile now, but booking unlocks once you are verified.</p>
      </div>
      <Card className="mt-6">
        {[['College email confirmed', true], ['ID card received', true], ['Manual review', false]].map(([l, d], i) => (
          <div key={i} className="flex items-center gap-3 py-2.5"><span className={cx('grid size-7 place-items-center rounded-full', d ? 'bg-ok text-white' : 'bg-amber-100 text-amber-700')}>{d ? <Check size={15} /> : <Clock size={15} />}</span><span className="text-[15px] font-medium">{l as string}</span></div>
        ))}
      </Card>
    </Page>
  )
}

/* ------------------------ 11 Verification success -------------------- */
export function VerifySuccess() {
  const nav = useNav()
  return (
    <Page back={false} hideHeader footer={<Button iconRight={ArrowRight} onClick={() => nav.reset('personal')}>Continue to profile setup</Button>}>
      <div className="flex min-h-full flex-col items-center justify-center py-10 text-center">
        <SuccessArt />
        <h1 className="mt-8 text-[28px] font-extrabold tracking-tight">You're verified!</h1>
        <p className="mt-3 max-w-[280px] text-[16px] leading-relaxed text-mute">Welcome to the SHOoP student community.</p>
        <div className="mt-6"><span className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2 text-sm font-bold text-lime"><ShieldCheck size={16} />Verified student</span></div>
      </div>
    </Page>
  )
}
