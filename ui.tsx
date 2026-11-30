import { createPortal } from 'react-dom'
import { createContext, useCallback, useContext, useEffect, useRef, useState, type ReactNode, type InputHTMLAttributes } from 'react'
import { ArrowLeft, Bell, Check, ChevronDown, ChevronRight, House, Map as MapIcon, ShieldCheck, Ticket, User, X, LoaderCircle, CircleAlert, CircleCheck, Info, type LucideIcon } from 'lucide-react'
import { cx, initials } from '../lib/util'
import { useNav, NAV_SCREENS, TAB_OF } from '../lib/nav'
import { useApp } from '../lib/store'

/* ------------------------------- Logo -------------------------------- */
export function LogoMark({ size = 48 }: { size?: number }) {
  return (
    <div className="grid place-items-center bg-lime" style={{ width: size, height: size, borderRadius: size * 0.32 }}>
      <svg width={size * 0.6} height={size * 0.6} viewBox="0 0 32 32" fill="none" aria-hidden>
        <circle cx="8" cy="24" r="3.5" fill="#171717" />
        <path d="M8 24c0-8 16-4 16-12" stroke="#171717" strokeWidth="3" strokeLinecap="round" strokeDasharray="0.1 5" />
        <path d="M8 24c0-8 16-4 16-12" stroke="#171717" strokeWidth="3" strokeLinecap="round" opacity="0.0" />
        <path d="M24 4a6 6 0 0 1 6 6c0 4.5-6 10-6 10s-6-5.500-6-10a6 6 0 0 1 6-6Z" fill="#171717" />
        <circle cx="24" cy="10" r="2.2" fill="#e7f044" />
      </svg>
    </div>
  )
}
export function Wordmark({ className = 'text-2xl' }: { className?: string }) {
  return (
    <span className={cx('font-extrabold tracking-tight text-ink', className)}>
      SHO<span className="relative">o<span className="absolute -bottom-0.5 left-0 right-0 h-1 rounded-full bg-lime" /></span>P
    </span>
  )
}

/* ------------------------------- Toast ------------------------------- */
const ToastCtx = createContext<(m: string, tone?: 'ok' | 'bad' | 'info') => void>(() => {})
export const useToast = () => useContext(ToastCtx)
export function ToastProvider({ children }: { children: ReactNode }) {
  const [t, setT] = useState<{ m: string; tone: string; k: number } | null>(null)
  const timer = useRef<number>(0)
  const show = useCallback((m: string, tone: 'ok' | 'bad' | 'info' = 'ok') => {
    setT({ m, tone, k: Date.now() })
    window.clearTimeout(timer.current)
    timer.current = window.setTimeout(() => setT(null), 2800)
  }, [])
  const Icon = t?.tone === 'bad' ? CircleAlert : t?.tone === 'info' ? Info : CircleCheck
  return (
    <ToastCtx.Provider value={show}>
      {children}
      {t && (
        <div key={t.k} role="status" aria-live="polite" className="anim-rise pointer-events-none absolute inset-x-4 top-4 z-[90] flex justify-center">
          <div className="flex max-w-full items-center gap-2 rounded-2xl bg-ink px-4 py-3 text-sm font-medium text-white shadow-lg">
            <Icon size={18} className={t.tone === 'bad' ? 'text-bad' : t.tone === 'info' ? 'text-lime' : 'text-lime'} />
            <span>{t.m}</span>
          </div>
        </div>
      )}
    </ToastCtx.Provider>
  )
}

/* ------------------------------- Button ------------------------------ */
type BV = 'primary' | 'dark' | 'outline' | 'soft' | 'danger' | 'ghost'
const BV_CLS: Record<BV, string> = {
  primary: 'bg-lime text-ink hover:bg-lime-2 active:bg-lime-2',
  dark: 'bg-ink text-white hover:bg-neutral-800',
  outline: 'border border-line bg-white text-ink hover:bg-soft',
  soft: 'bg-soft text-ink hover:bg-neutral-100',
  danger: 'bg-bad text-white hover:bg-red-600',
  ghost: 'bg-transparent text-ink hover:bg-soft',
}
export function Button({
  children, variant = 'primary', size = 'lg', icon: Icon, iconRight: IconR, loading, full = true, className, ...p
}: {
  variant?: BV
  size?: 'sm' | 'md' | 'lg'
  icon?: LucideIcon
  iconRight?: LucideIcon
  loading?: boolean
  full?: boolean
} & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return (
    <button
      {...p}
      disabled={p.disabled || loading}
      className={cx(
        'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition active:scale-[0.98] disabled:opacity-45 disabled:active:scale-100',
        size === 'lg' && 'h-14 rounded-2xl px-6 text-base',
        size === 'md' && 'h-12 rounded-2xl px-5 text-[15px]',
        size === 'sm' && 'h-9 rounded-xl px-3.5 text-sm',
        full && 'w-full',
        BV_CLS[variant],
        className,
      )}
    >
      {loading ? <LoaderCircle size={18} className="animate-spin" /> : Icon && <Icon size={size === 'sm' ? 16 : 20} />}
      {children}
      {IconR && !loading && <IconR size={size === 'sm' ? 16 : 20} />}
    </button>
  )
}
export function IconButton({ icon: Icon, label, onClick, className, dark }: { icon: LucideIcon; label: string; onClick?: () => void; className?: string; dark?: boolean }) {
  return (
    <button aria-label={label} onClick={onClick} className={cx('grid size-11 shrink-0 place-items-center rounded-full transition active:scale-95', dark ? 'bg-ink text-white' : 'border border-line bg-white text-ink hover:bg-soft', className)}>
      <Icon size={20} />
    </button>
  )
}

/* -------------------------------- Page ------------------------------- */
export function Page({
  title, subtitle, back = true, onBack, right, footer, children, bg = 'bg-white', pad = true, noScroll, hideHeader,
}: {
  title?: ReactNode
  subtitle?: ReactNode
  back?: boolean
  onBack?: () => void
  right?: ReactNode
  footer?: ReactNode
  children: ReactNode
  bg?: string
  pad?: boolean
  noScroll?: boolean
  hideHeader?: boolean
}) {
  const nav = useNav()
  const showNav = NAV_SCREENS.has(nav.top.name)
  return (
    <div className={cx('relative flex h-full flex-col', bg)}>
      {!hideHeader && (
        <header className="flex shrink-0 items-center gap-3 px-5 pb-3 pt-5">
          {back && nav.canBack && <IconButton icon={ArrowLeft} label="Go back" onClick={onBack ?? nav.back} />}
          <div className="min-w-0 flex-1">
            {title && <h1 className="truncate text-xl font-bold tracking-tight">{title}</h1>}
            {subtitle && <p className="truncate text-[13px] text-mute">{subtitle}</p>}
          </div>
          {right}
        </header>
      )}
      <div className={cx('min-h-0 flex-1', noScroll ? 'overflow-hidden' : 'scrollbar-none overflow-y-auto', pad && 'px-5', !footer && showNav && 'pb-32', !footer && !showNav && pad && 'pb-8')}>{children}</div>
      {footer && <div className="shrink-0 border-t border-line bg-white/95 px-5 pb-6 pt-3 backdrop-blur">{footer}</div>}
    </div>
  )
}

/* ------------------------------ Atoms -------------------------------- */
export function Card({ children, className, onClick, as = 'div' }: { children: ReactNode; className?: string; onClick?: () => void; as?: 'div' | 'button' }) {
  const C = as as any
  return (
    <C onClick={onClick} className={cx('rounded-3xl border border-line bg-white p-4 text-left', onClick && 'w-full transition active:scale-[0.99] hover:bg-soft/60', className)}>
      {children}
    </C>
  )
}
export function Chip({ active, children, onClick, icon: Icon, disabled }: { active?: boolean; children: ReactNode; onClick?: () => void; icon?: LucideIcon; disabled?: boolean }) {
  return (
    <button
      type="button"
      aria-pressed={active}
      disabled={disabled}
      onClick={onClick}
      className={cx('inline-flex h-10 shrink-0 items-center gap-1.5 rounded-full border px-4 text-sm font-semibold transition active:scale-95 disabled:opacity-40', active ? 'border-lime bg-lime text-ink' : 'border-line bg-white text-neutral-600 hover:bg-soft')}
    >
      {Icon && <Icon size={16} />}
      {children}
    </button>
  )
}
type Tone = 'lime' | 'ok' | 'bad' | 'warn' | 'grey' | 'dark'
const TONE: Record<Tone, string> = {
  lime: 'bg-lime-soft text-ink', ok: 'bg-green-50 text-ok', bad: 'bg-red-50 text-bad', warn: 'bg-amber-50 text-amber-700', grey: 'bg-soft text-neutral-600', dark: 'bg-ink text-white',
}
export function Badge({ tone = 'grey', children, icon: Icon }: { tone?: Tone; children: ReactNode; icon?: LucideIcon }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold', TONE[tone])}>
      {Icon && <Icon size={12} />}
      {children}
    </span>
  )
}
export function VerifiedBadge({ small }: { small?: boolean }) {
  return (
    <span className={cx('inline-flex items-center gap-1 rounded-full bg-ink font-semibold text-lime', small ? 'px-2 py-0.5 text-[11px]' : 'px-2.5 py-1 text-xs')}>
      <ShieldCheck size={small ? 11 : 13} /> Verified student
    </span>
  )
}
export function Avatar({ name, photo, size = 44 }: { name: string; photo?: string; size?: number }) {
  return photo ? (
    <img src={photo} alt={name} style={{ width: size, height: size }} className="shrink-0 rounded-full object-cover" />
  ) : (
    <div style={{ width: size, height: size, fontSize: size * 0.36 }} className="grid shrink-0 place-items-center rounded-full bg-lime font-bold text-ink" aria-label={name}>
      {initials(name)}
    </div>
  )
}
export function SectionTitle({ title, action, onAction }: { title: string; action?: string; onAction?: () => void }) {
  return (
    <div className="mb-3 mt-7 flex items-center justify-between">
      <h2 className="text-lg font-bold tracking-tight">{title}</h2>
      {action && (
        <button onClick={onAction} className="flex items-center gap-0.5 text-sm font-semibold text-neutral-600">
          {action} <ChevronRight size={16} />
        </button>
      )}
    </div>
  )
}
export function Divider({ className }: { className?: string }) {
  return <div className={cx('h-px bg-line', className)} />
}
export function Row({ label, value, bold, className }: { label: ReactNode; value: ReactNode; bold?: boolean; className?: string }) {
  return (
    <div className={cx('flex items-start justify-between gap-4 py-2 text-sm', className)}>
      <span className="text-mute">{label}</span>
      <span className={cx('text-right', bold ? 'font-bold' : 'font-semibold')}>{value}</span>
    </div>
  )
}
export function Toggle({ on, onChange, label }: { on: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button role="switch" aria-checked={on} aria-label={label} onClick={() => onChange(!on)} className={cx('relative h-8 w-14 shrink-0 rounded-full transition-colors', on ? 'bg-lime' : 'bg-neutral-200')}>
      <span className={cx('absolute left-1 top-1 size-6 rounded-full bg-white shadow transition-transform', on ? 'translate-x-6' : 'translate-x-0')} />
    </button>
  )
}
export function Segmented<T extends string>({ value, options, onChange }: { value: T; options: { id: T; label: string; badge?: number }[]; onChange: (v: T) => void }) {
  return (
    <div role="tablist" className="flex rounded-full bg-soft p-1">
      {options.map((o) => (
        <button key={o.id} role="tab" aria-selected={value === o.id} onClick={() => onChange(o.id)} className={cx('h-10 flex-1 rounded-full text-sm font-semibold transition', value === o.id ? 'bg-lime text-ink shadow-sm' : 'text-mute')}>
          {o.label}
          {o.badge ? <span className="ml-1.5 rounded-full bg-ink px-1.5 py-0.5 text-[10px] text-white">{o.badge}</span> : null}
        </button>
      ))}
    </div>
  )
}

/* ------------------------------ Fields ------------------------------- */
export function Field({
  label, error, hint, icon: Icon, right, className, ...p
}: { label: string; error?: string; hint?: string; icon?: LucideIcon; right?: ReactNode } & InputHTMLAttributes<HTMLInputElement>) {
  const id = useRef('f' + Math.random().toString(36).slice(2, 7)).current
  return (
    <div className={cx('mb-4', className)}>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-neutral-700">{label}</label>
      <div className={cx('flex h-14 items-center gap-3 rounded-2xl border bg-soft px-4 transition focus-within:border-ink focus-within:bg-white', error ? 'border-bad bg-red-50/40' : 'border-transparent', p.readOnly && 'opacity-70')}>
        {Icon && <Icon size={19} className="shrink-0 text-mute" />}
        <input id={id} aria-invalid={!!error} {...p} className="h-full min-w-0 flex-1 bg-transparent text-base outline-none" />
        {right}
      </div>
      {error ? <p role="alert" className="mt-1.5 flex items-center gap-1 text-[13px] font-medium text-bad"><CircleAlert size={13} />{error}</p> : hint ? <p className="mt-1.5 text-xs text-mute">{hint}</p> : null}
    </div>
  )
}
export function SelectField({ label, value, onChange, options, placeholder, error }: { label: string; value: string; onChange: (v: string) => void; options: string[]; placeholder?: string; error?: string }) {
  const id = useRef('s' + Math.random().toString(36).slice(2, 7)).current
  return (
    <div className="mb-4">
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-semibold text-neutral-700">{label}</label>
      <div className={cx('relative flex h-14 items-center rounded-2xl border bg-soft px-4 focus-within:border-ink focus-within:bg-white', error ? 'border-bad' : 'border-transparent')}>
        <select id={id} value={value} onChange={(e) => onChange(e.target.value)} className={cx('h-full w-full appearance-none bg-transparent pr-6 text-base outline-none', !value && 'text-neutral-400')}>
          <option value="">{placeholder ?? 'Select'}</option>
          {options.map((o) => <option key={o} value={o}>{o}</option>)}
        </select>
        <ChevronDown size={18} className="pointer-events-none absolute right-4 text-mute" />
      </div>
      {error && <p role="alert" className="mt-1.5 text-[13px] font-medium text-bad">{error}</p>}
    </div>
  )
}
export function TextArea({ label, value, onChange, placeholder, rows = 4 }: { label: string; value: string; onChange: (v: string) => void; placeholder?: string; rows?: number }) {
  return (
    <div className="mb-4">
      <label className="mb-1.5 block text-[13px] font-semibold text-neutral-700">{label}</label>
      <textarea rows={rows} value={value} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full resize-none rounded-2xl border border-transparent bg-soft p-4 text-base outline-none focus:border-ink focus:bg-white" />
    </div>
  )
}
export function Checkbox({ checked, onChange, children }: { checked: boolean; onChange: (v: boolean) => void; children: ReactNode }) {
  return (
    <label className="flex cursor-pointer items-start gap-3 text-sm text-neutral-600">
      <button type="button" role="checkbox" aria-checked={checked} onClick={() => onChange(!checked)} className={cx('mt-0.5 grid size-6 shrink-0 place-items-center rounded-lg border-2 transition', checked ? 'border-ink bg-ink text-lime' : 'border-neutral-300 bg-white')}>
        {checked && <Check size={14} strokeWidth={3} />}
      </button>
      <span onClick={() => onChange(!checked)}>{children}</span>
    </label>
  )
}

/* ------------------------------- Sheet ------------------------------- */
export function Sheet({ open, onClose, title, children }: { open: boolean; onClose: () => void; title?: string; children: ReactNode }) {
  useEffect(() => {
    if (!open) return
    const h = (e: KeyboardEvent) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', h)
    return () => window.removeEventListener('keydown', h)
  }, [open, onClose])
  if (!open) return null
  return createPortal(
    <div className="absolute inset-0 z-[70] flex items-end" role="dialog" aria-modal="true" aria-label={title}>
      <div className="anim-bg absolute inset-0 bg-ink/40" onClick={onClose} />
      <div className="anim-sheet scrollbar-none relative max-h-[88%] w-full overflow-y-auto rounded-t-[32px] bg-white px-5 pb-8 pt-3">
        <div className="mx-auto mb-3 h-1.5 w-10 rounded-full bg-neutral-200" />
        {title && (
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-bold">{title}</h2>
            <button aria-label="Close" onClick={onClose} className="grid size-9 place-items-center rounded-full bg-soft"><X size={18} /></button>
          </div>
        )}
        {children}
      </div>
    </div>,
    document.getElementById('phone') ?? document.body,
  )
}

/* ----------------------------- State view ---------------------------- */
export function StateView({
  icon: Icon, tone = 'lime', title, body, action, secondary, compact,
}: {
  icon: LucideIcon
  tone?: 'lime' | 'bad' | 'warn' | 'ok' | 'grey'
  title: string
  body: ReactNode
  action?: { label: string; onClick: () => void; icon?: LucideIcon }
  secondary?: { label: string; onClick: () => void }
  compact?: boolean
}) {
  const bg = { lime: 'bg-lime', bad: 'bg-red-100 text-bad', warn: 'bg-amber-100 text-amber-700', ok: 'bg-green-100 text-ok', grey: 'bg-soft text-mute' }[tone]
  return (
    <div className={cx('anim-rise flex flex-col items-center px-4 text-center', compact ? 'py-8' : 'py-14')}>
      <div className={cx('mb-5 grid size-20 place-items-center rounded-full', bg)}><Icon size={34} /></div>
      <h2 className="text-xl font-bold tracking-tight">{title}</h2>
      <p className="mt-2 max-w-[300px] text-[15px] leading-relaxed text-mute">{body}</p>
      {action && <div className="mt-6 w-full max-w-[280px]"><Button icon={action.icon} onClick={action.onClick}>{action.label}</Button></div>}
      {secondary && <button onClick={secondary.onClick} className="mt-4 text-sm font-semibold text-neutral-600 underline underline-offset-4">{secondary.label}</button>}
    </div>
  )
}
export function Banner({ tone, icon: Icon, children, action }: { tone: 'warn' | 'bad' | 'ok' | 'info'; icon?: LucideIcon; children: ReactNode; action?: { label: string; onClick: () => void } }) {
  const cls = { warn: 'bg-amber-50 text-amber-800', bad: 'bg-red-50 text-bad', ok: 'bg-green-50 text-green-700', info: 'bg-lime-soft text-neutral-700' }[tone]
  const I = Icon ?? (tone === 'ok' ? CircleCheck : tone === 'info' ? Info : CircleAlert)
  return (
    <div role={tone === 'bad' ? 'alert' : undefined} className={cx('flex items-start gap-3 rounded-2xl px-4 py-3 text-[13px] leading-snug', cls)}>
      <I size={18} className="mt-px shrink-0" />
      <div className="flex-1 font-medium">{children}</div>
      {action && <button onClick={action.onClick} className="shrink-0 font-bold underline underline-offset-2">{action.label}</button>}
    </div>
  )
}
export function Spinner({ size = 24 }: { size?: number }) {
  return <LoaderCircle size={size} className="animate-spin" />
}

/* ------------------------------ Bottom nav --------------------------- */
const TABS: { id: string; label: string; icon: LucideIcon }[] = [
  { id: 'home', label: 'Home', icon: House },
  { id: 'routes', label: 'Routes', icon: MapIcon },
  { id: 'rides', label: 'My Rides', icon: Ticket },
  { id: 'notifications', label: 'Alerts', icon: Bell },
  { id: 'profile', label: 'Profile', icon: User },
]
export function BottomNav() {
  const nav = useNav()
  const { s } = useApp()
  const active = TAB_OF[nav.top.name]
  const unread = s.notifications.filter((n) => !n.read).length
  if (!NAV_SCREENS.has(nav.top.name)) return null
  return (
    <nav aria-label="Primary" className="absolute inset-x-0 bottom-0 z-40 rounded-t-[32px] bg-white px-2 pb-4 pt-2 shadow-[0_-8px_30px_rgba(0,0,0,0.06)]">
      <ul className="flex items-end justify-between">
        {TABS.map((t) => {
          const on = active === t.id
          const Icon = t.icon
          return (
            <li key={t.id} className="flex-1">
              <button
                aria-current={on ? 'page' : undefined}
                onClick={() => !on || nav.top.name !== t.id ? nav.reset(t.id) : undefined}
                className="group relative flex h-[68px] w-full flex-col items-center justify-end gap-1 pb-1.5"
              >
                <span
                  className={cx(
                    'absolute grid place-items-center rounded-full transition-all duration-300 ease-out',
                    on ? 'top-[-26px] size-[56px] border-[5px] border-white bg-lime text-ink shadow-[0_8px_16px_rgba(190,200,30,0.45)]' : 'top-3 size-8 text-neutral-400 group-hover:text-neutral-600',
                  )}
                >
                  <Icon size={on ? 24 : 24} strokeWidth={on ? 2.4 : 1.8} />
                  {t.id === 'notifications' && unread > 0 && (
                    <span className="absolute -right-1 -top-1 grid min-w-[18px] place-items-center rounded-full bg-bad px-1 text-[10px] font-bold leading-[18px] text-white">{unread}</span>
                  )}
                </span>
                <span className={cx('text-[11px] transition-all', on ? 'font-bold text-ink' : 'font-medium text-neutral-400')}>{t.label}</span>
              </button>
            </li>
          )
        })}
      </ul>
    </nav>
  )
}

/* --------------------------- Progress / misc ------------------------- */
export function Dots({ n, i }: { n: number; i: number }) {
  return (
    <div className="flex gap-1.5" aria-label={`Step ${i + 1} of ${n}`}>
      {Array.from({ length: n }, (_, k) => <span key={k} className={cx('h-1.5 rounded-full transition-all', k === i ? 'w-6 bg-ink' : 'w-1.5 bg-neutral-300')} />)}
    </div>
  )
}
export function StepBar({ step, total }: { step: number; total: number }) {
  return (
    <div className="flex gap-1.5 px-5 pb-2">
      {Array.from({ length: total }, (_, k) => <span key={k} className={cx('h-1.5 flex-1 rounded-full', k < step ? 'bg-ink' : 'bg-neutral-200')} />)}
    </div>
  )
}
export function Countdown({ target, onDone, className }: { target: number; onDone?: () => void; className?: string }) {
  const [now, setNow] = useState(Date.now())
  useEffect(() => {
    const t = setInterval(() => setNow(Date.now()), 1000)
    return () => clearInterval(t)
  }, [])
  const left = Math.max(0, Math.round((target - now) / 1000))
  const done = useRef(onDone)
  done.current = onDone
  useEffect(() => {
    if (left === 0) done.current?.()
  }, [left])
  return <span className={className}>{Math.floor(left / 60)}:{String(left % 60).padStart(2, '0')}</span>
}
