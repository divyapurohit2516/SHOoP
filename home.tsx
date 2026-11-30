import { useEffect } from 'react'
import { ArrowUpDown, Bell, Calendar, ChevronRight, CircleHelp, Footprints, LifeBuoy, MapPin, Navigation, Route, School, Search, ShieldAlert, Ticket, Bus, Megaphone, Clock, ShieldCheck, TriangleAlert, CalendarClock, ArrowRight } from 'lucide-react'
import { Avatar, Badge, Banner, Button, Card, Page, SectionTitle, Segmented, StateView, VerifiedBadge } from '../ui/ui'
import { FromTo, StatusBadge } from '../ui/shared'
import { useNav } from '../lib/nav'
import { isUpcoming, useApp, type Booking } from '../lib/store'
import { ANNOUNCEMENTS, collegeById, distKm, localityById, nextOperatingDay, routesAtStop, servedHubs, stopById, walkMin } from '../lib/data'
import { cx, depDate, fmtDate, fmtMin, relDate } from '../lib/util'
import { hubsByDistance } from './setup'

export function useSearch() {
  const { s, set } = useApp()
  const sr = s.search
  const eff = {
    fromId: sr.fromId || s.profile.pickupStopId,
    collegeId: sr.collegeId || s.profile.collegeId,
    date: sr.date && sr.date >= new Date().toISOString().slice(0, 10) ? sr.date : nextOperatingDay(),
    journey: sr.journey,
  }
  const collegeStop = collegeById(eff.collegeId)?.stopId
  return { eff, collegeStop, update: (p: Partial<typeof sr>) => set((c) => ({ search: { ...c.search, ...p } })) }
}

export function nextRide(bookings: Booking[]) {
  return bookings.filter(isUpcoming).filter((b) => b.status === 'boarded' || depDate(b.date, b.dep).getTime() > Date.now() - 2 * 36e5).sort((a, b) => depDate(a.date, a.dep).getTime() - depDate(b.date, b.dep).getTime())[0]
}

export function startSearch(nav: ReturnType<typeof useNav>, verified: string, eff: { fromId: string; collegeId: string; date: string }, collegeStop?: string, setErr?: (m: string) => void) {
  if (verified !== 'verified') return nav.push('verifyRequired')
  if (!eff.fromId) return setErr?.('Choose a pickup point')
  if (!eff.collegeId || !collegeStop) return setErr?.(eff.collegeId ? 'This college has no configured route yet. Choose another destination.' : 'Choose your college stop')
  nav.push('timeSelect')
}

export function Home() {
  const nav = useNav()
  const { s } = useApp()
  const { eff, collegeStop, update } = useSearch()
  const p = s.profile
  const hr = new Date().getHours()
  const greet = hr < 12 ? 'Good morning' : hr < 17 ? 'Good afternoon' : 'Good evening'
  const unread = s.notifications.filter((n) => !n.read).length
  const ride = nextRide(s.bookings)
  const home = localityById(p.localityId)
  const near = hubsByDistance(home).slice(0, 4)
  const from = eff.fromId ? stopById(eff.fromId) : null
  const college = collegeById(eff.collegeId)
  const verified = s.verification.status
  useEffect(() => {
    if (!s.search.fromId || !s.search.collegeId || !s.search.date) update({ fromId: eff.fromId, collegeId: eff.collegeId, date: eff.date })
  }, []) // eslint-disable-line
  const go = () => startSearch(nav, verified, eff, collegeStop, undefined)
  const err = !eff.fromId ? 'Choose a pickup point to continue.' : eff.collegeId && !collegeStop ? `${college?.name} is not connected to an active route yet. Pick another destination.` : ''
  return (
    <Page back={false} hideHeader bg="bg-soft" pad={false}>
      <div className="px-5 pb-6 pt-5">
        <div className="flex items-center gap-3">
          <button onClick={() => nav.reset('profile')} aria-label="Open profile"><Avatar name={p.name} photo={p.photo} size={48} /></button>
          <div className="min-w-0 flex-1">
            <p className="truncate text-[17px] font-bold leading-tight">{greet}, {p.name.split(' ')[0]}!</p>
            <div className="mt-1">{verified === 'verified' ? <VerifiedBadge small /> : <Badge tone="warn" icon={Clock}>Verification {verified}</Badge>}</div>
          </div>
          <button aria-label={`Notifications${unread ? `, ${unread} unread` : ''}`} onClick={() => nav.reset('notifications')} className="relative grid size-12 place-items-center rounded-full bg-white shadow-sm">
            <Bell size={22} />
            {unread > 0 && <span className="absolute right-2.5 top-2.5 size-3 rounded-full border-2 border-white bg-bad" />}
          </button>
        </div>

        {verified !== 'verified' && <div className="mt-5"><Banner tone="warn" action={{ label: 'Verify', onClick: () => nav.push(verified === 'pending' ? 'verifyStatus' : 'studentVerify', verified === 'pending' ? { step: 'status' } : undefined) }}>Student verification is required before you can book.</Banner></div>}

        <h1 className="mt-7 text-[30px] font-extrabold leading-[1.12] tracking-tight">Where are you<br />heading today?</h1>

        <div className="mt-5 rounded-[32px] bg-white p-4 shadow-[0_6px_24px_rgba(0,0,0,0.05)]">
          <div className="relative">
            <SearchRow icon={<span className="size-3.5 rounded-full border-[3.5px] border-ink bg-lime" />} label="From" value={from?.name} placeholder="Select pickup point" onClick={() => nav.push('pickupSelect')} />
            <SearchRow icon={<span className="size-3.5 rounded-[4px] bg-ink" />} label="To" value={college?.name} placeholder="Select college / destination" onClick={() => nav.push('dropSelect')} />
          </div>
          <SearchRow icon={<Calendar size={18} />} label="Travel date" value={relDate(eff.date) + ' · ' + fmtDate(eff.date)} placeholder="Select date" onClick={() => nav.push('dateSelect')} />
          <div className="mt-3">
            <p className="mb-1.5 px-1 text-[11px] font-bold uppercase tracking-wider text-mute">Journey type</p>
            <Segmented value={eff.journey} onChange={(v) => update({ journey: v })} options={[{ id: 'oneway', label: 'One-way' }, { id: 'return', label: 'Return' }]} />
          </div>
          {err && <p role="alert" className="mt-3 px-1 text-[13px] font-medium text-bad">{err}</p>}
          <div className="mt-4"><Button icon={Search} onClick={go} disabled={!!err}>Search Shuttles</Button></div>
        </div>

        <SectionTitle title="Upcoming ride" action={s.bookings.some(isUpcoming) ? 'All rides' : undefined} onAction={() => nav.reset('rides')} />
        {ride ? <UpcomingCard b={ride} /> : (
          <Card className="!rounded-[28px]">
            <StateView compact icon={Ticket} tone="grey" title="No upcoming rides" body="Book a seat on a fixed-route shuttle and your ticket will show up here." action={{ label: 'Book a Shuttle', onClick: go, icon: Bus }} />
          </Card>
        )}

        <SectionTitle title="Nearby pickup points" action="Routes" onAction={() => nav.reset('routes')} />
        <div className="scrollbar-none -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
          {near.map((n) => (
            <button key={n.stop.id} onClick={() => { update({ fromId: n.stop.id }) }} className={cx('w-56 shrink-0 rounded-3xl border bg-white p-4 text-left transition active:scale-[0.98]', eff.fromId === n.stop.id ? 'border-ink' : 'border-line')}>
              <div className="mb-3 flex items-center justify-between"><span className="grid size-10 place-items-center rounded-2xl bg-lime"><MapPin size={20} /></span>{eff.fromId === n.stop.id && <Badge tone="dark">Selected</Badge>}</div>
              <p className="truncate font-bold">{n.stop.name}</p>
              <p className="mt-1 flex items-center gap-1 text-[13px] text-mute"><Footprints size={14} />{n.walk} min walk · {n.km} km</p>
              <div className="mt-2 flex gap-1.5">{n.routes.slice(0, 3).map((r) => <span key={r.id} className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold text-lime">{r.id}</span>)}</div>
            </button>
          ))}
        </div>

        <SectionTitle title="Quick actions" />
        <div className="grid grid-cols-4 gap-2.5">
          {[
            { l: 'Book a Shuttle', i: Bus, f: go },
            { l: 'Explore Routes', i: Route, f: () => nav.reset('routes') },
            { l: 'My Rides', i: Ticket, f: () => nav.reset('rides') },
            { l: 'Help & Safety', i: LifeBuoy, f: () => nav.push('sos') },
          ].map((a) => (
            <button key={a.l} onClick={a.f} className="flex flex-col items-center gap-2 rounded-3xl bg-white px-1 py-3.5 transition active:scale-95">
              <span className={cx('grid size-12 place-items-center rounded-2xl', a.l === 'Help & Safety' ? 'bg-ink text-lime' : 'bg-lime')}><a.i size={22} /></span>
              <span className="text-center text-[11px] font-semibold leading-tight">{a.l}</span>
            </button>
          ))}
        </div>

        <SectionTitle title="Service announcements" />
        <div className="space-y-2.5">
          {ANNOUNCEMENTS.map((a) => {
            const I = a.kind === 'delay' ? TriangleAlert : a.kind === 'schedule' ? CalendarClock : Megaphone
            return (
              <Card key={a.id} as="button" onClick={() => nav.push('notifDetail', { announcementId: a.id })} className="flex items-center gap-3">
                <span className={cx('grid size-11 shrink-0 place-items-center rounded-2xl', a.kind === 'delay' ? 'bg-amber-100 text-amber-700' : 'bg-lime-soft')}><I size={20} /></span>
                <span className="min-w-0 flex-1"><span className="block text-sm font-bold leading-snug">{a.title}</span><span className="text-xs text-mute">{a.kind === 'delay' ? 'Delay' : a.kind === 'schedule' ? 'Schedule update' : 'Route change'} · {a.routeId} · sample</span></span>
                <ChevronRight size={18} className="text-mute" />
              </Card>
            )
          })}
        </div>
      </div>
    </Page>
  )
}

function SearchRow({ icon, label, value, placeholder, onClick }: { icon: React.ReactNode; label: string; value?: string; placeholder: string; onClick: () => void }) {
  return (
    <button onClick={onClick} className="mb-2 flex w-full items-center gap-3.5 rounded-2xl bg-soft px-4 py-3 text-left transition active:scale-[0.99]">
      <span className="grid size-6 shrink-0 place-items-center">{icon}</span>
      <span className="min-w-0 flex-1">
        <span className="block text-[11px] font-bold uppercase tracking-wider text-mute">{label}</span>
        <span className={cx('block truncate text-[15px] font-semibold', !value && 'text-neutral-400')}>{value ?? placeholder}</span>
      </span>
      <ChevronRight size={18} className="text-mute" />
    </button>
  )
}

export function UpcomingCard({ b }: { b: Booking }) {
  const nav = useNav()
  const { s } = useApp()
  const mins = (depDate(b.date, b.dep).getTime() - Date.now()) / 6e4
  const trackable = (b.status === 'confirmed' || b.status === 'boarded') && mins < 24 * 60
  return (
    <div className="overflow-hidden rounded-[28px] bg-ink p-5 text-white">
      <div className="mb-4 flex items-center justify-between">
        <div className="flex items-center gap-2"><span className="rounded-lg bg-lime px-2 py-1 text-xs font-bold text-ink">{b.routeId}</span><span className="text-xs font-semibold text-white/60">Seat {b.seat}</span></div>
        <span className={cx('rounded-full px-2.5 py-1 text-xs font-bold', b.status === 'shuttle_cancelled' ? 'bg-bad text-white' : 'bg-white/15 text-lime')}>{b.status === 'shuttle_cancelled' ? 'Shuttle cancelled' : b.status === 'boarded' ? 'Boarded' : 'Confirmed'}</span>
      </div>
      <p className="text-[22px] font-bold tracking-tight">{relDate(b.date)}, {fmtMin(b.dep)}</p>
      <div className="mt-4 flex gap-3">
        <div className="flex flex-col items-center pt-1.5"><span className="size-3 rounded-full border-[3px] border-lime" /><span className="my-1 w-px flex-1 border-l-2 border-dashed border-white/30" /><span className="size-3 rounded-[4px] bg-lime" /></div>
        <div className="flex flex-col gap-3.5 text-[15px] font-semibold"><p>{stopById(b.fromId).name}</p><p>{stopById(b.toId).name}</p></div>
      </div>
      <div className="mt-5 flex gap-2.5">
        <button onClick={() => nav.push('ticket', { id: b.id })} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-lime text-[15px] font-bold text-ink active:scale-[0.98]"><Ticket size={18} />View Ticket</button>
        {trackable && <button onClick={() => nav.push('tracking', { id: b.id })} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white/15 text-[15px] font-bold active:scale-[0.98]"><Navigation size={18} />Track Shuttle</button>}
        {!trackable && <button onClick={() => nav.push('booking', { id: b.id })} className="flex h-12 flex-1 items-center justify-center gap-2 rounded-2xl bg-white/15 text-[15px] font-bold">Details<ArrowRight size={16} /></button>}
      </div>
    </div>
  )
}
