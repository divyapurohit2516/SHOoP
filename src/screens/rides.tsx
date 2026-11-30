import { useState } from 'react'
import { Bell, BellRing, Bus, CircleCheck, Megaphone, Navigation, Receipt, Route as RouteIcon, TriangleAlert, Undo2, Ticket, Ban, CalendarClock, Trash2, CheckCheck, Footprints, Clock, MapPin, ArrowRight, Search } from 'lucide-react'
import { Badge, Banner, Button, Card, Chip, Page, Segmented, StateView, Sheet, useToast } from '../ui/ui'
import { MapView, type MapStop } from '../ui/map'
import { BookingCard } from '../ui/shared'
import { useNav } from '../lib/nav'
import { isUpcoming, useApp, type Notif } from '../lib/store'
import { ANNOUNCEMENTS, COLLEGES, LOCALITIES, ROUTES, ZONES, collegesAtStop, collegeById, dirStops, distKm, localityById, routeById, routesAtStop, routeTotal, schedule, stopById, walkMin, servedHubs, type Dir, type Stop } from '../lib/data'
import { cx, depDate, fmtDur, fmtMin } from '../lib/util'
import { useSearch } from './home'

/* ----------------------------- 34 My rides --------------------------- */
export function Rides() {
  const nav = useNav()
  const { s } = useApp()
  const [tab, setTab] = useState<'up' | 'done' | 'cancel'>('up')
  const t = (b: any) => depDate(b.date, b.dep).getTime()
  const up = s.bookings.filter(isUpcoming).sort((a, b) => t(a) - t(b))
  const done = s.bookings.filter((b) => b.status === 'completed').sort((a, b) => t(b) - t(a))
  const cancel = s.bookings.filter((b) => b.status === 'cancelled').sort((a, b) => t(b) - t(a))
  const list = tab === 'up' ? up : tab === 'done' ? done : cancel
  return (
    <Page back={false} title="My Rides" bg="bg-soft">
      <Segmented value={tab} onChange={setTab} options={[{ id: 'up', label: 'Upcoming', badge: up.length }, { id: 'done', label: 'Completed' }, { id: 'cancel', label: 'Cancelled' }]} />
      <div className="mt-5 space-y-3">
        {list.map((b) => (
          <BookingCard key={b.id} b={b} onOpen={() => nav.push('booking', { id: b.id })} primary={tab === 'up' && b.status !== 'shuttle_cancelled' ? <button aria-label="Track shuttle" onClick={() => nav.push('tracking', { id: b.id })} className="grid h-12 w-14 shrink-0 place-items-center rounded-2xl bg-lime"><Navigation size={20} /></button> : undefined} />
        ))}
        {!list.length && tab === 'up' && <StateView icon={Ticket} tone="grey" title="No upcoming rides" body="You have nothing booked. Reserve a seat on a fixed-route shuttle in a few taps." action={{ label: 'Book a Shuttle', onClick: () => nav.reset('home'), icon: Bus }} />}
        {!list.length && tab === 'done' && <StateView icon={CircleCheck} tone="grey" title="No completed rides yet" body="Rides you finish will be listed here with their tickets and ratings." action={{ label: 'Explore routes', onClick: () => nav.reset('routes') }} />}
        {!list.length && tab === 'cancel' && <StateView icon={Ban} tone="grey" title="No cancelled rides" body="Great, you have not cancelled any bookings." />}
      </div>
    </Page>
  )
}

/* --------------------------- 43 Notifications ------------------------ */
const NOTIF_ICON: Record<Notif['kind'], any> = { booking: Ticket, payment: Receipt, arrival: Navigation, reminder: BellRing, delay: TriangleAlert, route: RouteIcon, cancel: Ban, announce: Megaphone, refund: Undo2 }
const GROUPS = { all: 'All', booking: 'Bookings', alert: 'Alerts', info: 'Updates' } as const
const groupOf = (k: Notif['kind']) => (['booking', 'payment', 'cancel', 'refund', 'arrival'].includes(k) ? 'booking' : ['delay', 'reminder'].includes(k) ? 'alert' : 'info')
function ago(t: number) {
  const m = Math.round((Date.now() - t) / 60000)
  if (m < 1) return 'Just now'
  if (m < 60) return `${m} min ago`
  if (m < 1440) return `${Math.round(m / 60)} h ago`
  return `${Math.round(m / 1440)} d ago`
}
export function Notifications() {
  const nav = useNav()
  const { s, set } = useApp()
  const [g, setG] = useState<keyof typeof GROUPS>('all')
  const all = s.notifications
  const list = all.filter((n) => g === 'all' || groupOf(n.kind) === g)
  const unread = all.filter((n) => !n.read).length
  return (
    <Page back={false} title="Notifications" subtitle={unread ? `${unread} unread` : 'All caught up'} bg="bg-soft" right={all.length ? <button onClick={() => set({ notifications: all.map((n) => ({ ...n, read: true })) })} className="flex h-10 items-center gap-1.5 rounded-full bg-white px-3.5 text-sm font-semibold"><CheckCheck size={16} />Read all</button> : undefined}>
      {all.length > 0 && <div className="scrollbar-none -mx-5 mb-4 flex gap-2 overflow-x-auto px-5">{(Object.keys(GROUPS) as (keyof typeof GROUPS)[]).map((k) => <Chip key={k} active={g === k} onClick={() => setG(k)}>{GROUPS[k]}</Chip>)}</div>}
      <div className="space-y-2.5">
        {list.map((n) => {
          const I = NOTIF_ICON[n.kind]
          return (
            <button key={n.id} onClick={() => { set({ notifications: s.notifications.map((x) => (x.id === n.id ? { ...x, read: true } : x)) }); nav.push('notifDetail', { id: n.id }) }} className={cx('flex w-full items-start gap-3 rounded-3xl p-4 text-left transition active:scale-[0.99]', n.read ? 'bg-white' : 'bg-white ring-2 ring-lime')}>
              <span className={cx('grid size-11 shrink-0 place-items-center rounded-2xl', n.kind === 'delay' ? 'bg-amber-100 text-amber-700' : n.kind === 'cancel' ? 'bg-red-50 text-bad' : n.kind === 'refund' && n.title.includes('not') ? 'bg-red-50 text-bad' : 'bg-lime')}><I size={20} /></span>
              <span className="min-w-0 flex-1">
                <span className="flex items-start justify-between gap-2"><span className={cx('text-[15px] leading-snug', n.read ? 'font-semibold' : 'font-bold')}>{n.title}</span>{!n.read && <span className="mt-1.5 size-2.5 shrink-0 rounded-full bg-ink" />}</span>
                <span className="mt-0.5 line-clamp-2 block text-[13px] leading-snug text-mute">{n.body}</span>
                <span className="mt-1.5 block text-xs font-medium text-neutral-400">{ago(n.at)}</span>
              </span>
            </button>
          )
        })}
        {!all.length && <StateView icon={Bell} tone="grey" title="No notifications" body="Booking confirmations, delay alerts and announcements will appear here." action={{ label: 'Book a Shuttle', onClick: () => nav.reset('home') }} />}
        {all.length > 0 && !list.length && <StateView compact icon={Bell} tone="grey" title="Nothing here" body="No notifications in this category." action={{ label: 'Show all', onClick: () => setG('all') }} />}
        {all.length > 0 && <button onClick={() => set({ notifications: [] })} className="mx-auto mt-4 flex items-center gap-1.5 text-sm font-semibold text-neutral-500"><Trash2 size={15} />Clear all</button>}
      </div>
    </Page>
  )
}
export function NotifDetail({ id, announcementId }: { id?: string; announcementId?: string }) {
  const nav = useNav()
  const { s, set } = useApp()
  const n = s.notifications.find((x) => x.id === id)
  const a = ANNOUNCEMENTS.find((x) => x.id === announcementId)
  if (!n && !a) return <Page title="Notification"><StateView icon={Bell} tone="grey" title="Notification not found" body="It may have been cleared." action={{ label: 'Back to notifications', onClick: () => nav.reset('notifications') }} /></Page>
  const title = n?.title ?? a!.title
  const body = n?.body ?? a!.body
  const kind = n?.kind ?? (a!.kind === 'delay' ? 'delay' : a!.kind === 'route' ? 'route' : 'announce')
  const I = NOTIF_ICON[kind]
  const link = n?.link ?? (a ? { name: 'routeMap', params: { routeId: a.routeId }, label: `View ${a.routeId}` } : undefined)
  return (
    <Page title="Details" bg="bg-white" footer={<div className="space-y-2">{link && <Button iconRight={ArrowRight} onClick={() => nav.push(link.name, link.params)}>{link.label}</Button>}{n && <Button variant="outline" icon={Trash2} onClick={() => { set({ notifications: s.notifications.filter((x) => x.id !== n.id) }); nav.back() }}>Delete</Button>}</div>}>
      <div className="mt-2 flex items-center gap-3"><span className={cx('grid size-14 place-items-center rounded-2xl', kind === 'delay' ? 'bg-amber-100 text-amber-700' : 'bg-lime')}><I size={26} /></span><div><Badge>{kind === 'announce' ? 'Announcement' : kind[0].toUpperCase() + kind.slice(1)}</Badge><p className="mt-1 text-xs text-mute">{n ? ago(n.at) : 'Service announcement (sample)'}</p></div></div>
      <h1 className="mt-5 text-2xl font-extrabold leading-tight tracking-tight">{title}</h1>
      <p className="mt-3 text-[16px] leading-relaxed text-neutral-600">{body}</p>
      {kind === 'delay' && <div className="mt-5"><Banner tone="warn">Delay alerts are advisory. Open live tracking on your ride for the latest simulated estimate.</Banner></div>}
    </Page>
  )
}

/* ------------------------------ 40 Routes ---------------------------- */
export function Routes() {
  const nav = useNav()
  const [zone, setZone] = useState<string>('all')
  const rs = ROUTES.filter((r) => zone === 'all' || r.zone === zone)
  const allIds = rs.flatMap((r) => r.stops.map((s) => s.id))
  return (
    <Page back={false} title="Routes" subtitle="Fixed corridors across Gurugram and Delhi NCR" bg="bg-soft" pad={false}>
      <div className="px-5">
        <MapView className="h-64 rounded-[28px]" fit={allIds} showLabels={false} lines={ROUTES.map((r) => ({ ids: r.stops.map((s) => s.id), tone: zone === 'all' || r.zone === zone ? 'active' as const : 'muted' as const })).sort((a) => (a.tone === 'muted' ? -1 : 1))} stops={(servedHubs().map((h) => ({ id: h.id, tone: rs.some((r) => r.stops.some((x) => x.id === h.id)) ? 'stop' as const : 'dim' as const })) as MapStop[]).concat(rs.flatMap((r) => r.stops.filter((x) => stopById(x.id).kind === 'campus').map((x) => ({ id: x.id, tone: 'drop' as const }))))} onStopClick={(id) => { const r = routesAtStop(id)[0]; if (r) nav.push('routeMap', { routeId: r.id, stopId: id }) }} simLabel />
        <div className="scrollbar-none -mx-5 my-4 flex gap-2 overflow-x-auto px-5">
          <Chip active={zone === 'all'} onClick={() => setZone('all')}>All zones</Chip>
          {ZONES.map((z) => <Chip key={z.id} active={zone === z.id} onClick={() => setZone(z.id)}>Zone {z.id}</Chip>)}
        </div>
        <div className="space-y-3 pb-6">
          {ZONES.filter((z) => zone === 'all' || z.id === zone).map((z) => {
            const zr = ROUTES.filter((r) => r.zone === z.id)
            const served = COLLEGES.filter((c) => c.zone === z.id && c.stopId)
            return (
              <Card key={z.id} as="button" onClick={() => nav.push('routeExplore', { zone: z.id })} className="!rounded-[28px]">
                <div className="flex items-center gap-3">
                  <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-lg font-extrabold text-lime">{z.id}</span>
                  <span className="min-w-0 flex-1"><span className="block font-bold leading-snug">{z.name}</span><span className="text-[13px] text-mute">{z.blurb}</span></span>
                  <ArrowRight size={18} className="text-mute" />
                </div>
                <div className="mt-3 flex flex-wrap gap-1.5"><Badge tone="lime">{zr.length} route{zr.length === 1 ? '' : 's'}</Badge><Badge>{served.length} of {COLLEGES.filter((c) => c.zone === z.id).length} colleges served</Badge>{zr.map((r) => <span key={r.id} className="rounded-md bg-ink px-1.5 py-1 text-[10px] font-bold text-lime">{r.id}</span>)}</div>
              </Card>
            )
          })}
        </div>
      </div>
    </Page>
  )
}

/* ------------------------- 41 Route exploration ---------------------- */
export function RouteExplore({ zone: z0 = 'A' }: { zone?: string }) {
  const nav = useNav()
  const [zone, setZone] = useState(z0)
  const [q, setQ] = useState('')
  const zn = ZONES.find((z) => z.id === zone)!
  const rs = ROUTES.filter((r) => r.zone === zone).filter((r) => {
    if (!q) return true
    const hay = [r.id, r.name, ...r.stops.map((s) => stopById(s.id).name), ...r.stops.flatMap((s) => collegesAtStop(s.id).map((c) => c.name))].join(' ').toLowerCase()
    return hay.includes(q.toLowerCase())
  })
  const unserved = COLLEGES.filter((c) => c.zone === zone && !c.stopId)
  return (
    <Page title={`Zone ${zone}`} subtitle={zn.short} bg="bg-soft" onBack={() => nav.reset('routes')}>
      <div className="scrollbar-none -mx-5 mb-3 flex gap-2 overflow-x-auto px-5">{ZONES.map((z) => <Chip key={z.id} active={zone === z.id} onClick={() => setZone(z.id)}>Zone {z.id}</Chip>)}</div>
      <div className="mb-4 flex h-12 items-center gap-2.5 rounded-2xl bg-white px-4"><Search size={18} className="text-mute" /><input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search route, stop or college" aria-label="Search routes" className="h-full flex-1 bg-transparent outline-none" /></div>
      <div className="space-y-3">
        {rs.map((r) => {
          const hubs = r.stops.filter((s) => stopById(s.id).kind !== 'campus')
          const campuses = r.stops.filter((s) => stopById(s.id).kind === 'campus')
          const outS = schedule(r, 'out'), inS = schedule(r, 'in')
          return (
            <Card key={r.id} className="!rounded-[28px]">
              <div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2"><span className="rounded-lg bg-ink px-2 py-1 text-xs font-bold text-lime">{r.id}</span><Badge>{r.type}</Badge></div><span className="text-sm font-bold">{fmtDur(routeTotal(r))}</span></div>
              <p className="text-lg font-bold leading-snug">{r.name}</p>
              <dl className="mt-3 space-y-2.5 text-sm">
                <div><dt className="text-xs font-semibold text-mute">Pickup points</dt><dd className="font-medium">{hubs.map((s) => stopById(s.id).name.replace(' Metro', '')).join(' · ')}</dd></div>
                <div><dt className="text-xs font-semibold text-mute">Destination colleges</dt><dd className="font-medium">{campuses.flatMap((s) => collegesAtStop(s.id).map((c) => c.name)).join(' · ')}</dd></div>
                <div className="grid grid-cols-2 gap-3"><div><dt className="text-xs font-semibold text-mute">To campus</dt><dd className="font-medium">{fmtMin(Math.min(...outS.morning, ...outS.afternoon))} – {fmtMin(Math.max(...outS.morning, ...outS.afternoon))}</dd></div><div><dt className="text-xs font-semibold text-mute">Returns</dt><dd className="font-medium">{fmtMin(Math.min(...inS.afternoon))} – {fmtMin(Math.max(...inS.evening))}</dd></div></div>
              </dl>
              <div className="mt-4"><Button size="md" variant="dark" iconRight={ArrowRight} onClick={() => nav.push('routeMap', { routeId: r.id })}>Map & stops</Button></div>
            </Card>
          )
        })}
        {!rs.length && <StateView icon={RouteIcon} tone="grey" title="No routes found" body={q ? `No route in Zone ${zone} matches "${q}".` : `Zone ${zone} has no active routes yet.`} action={q ? { label: 'Clear search', onClick: () => setQ('') } : undefined} />}
        {unserved.length > 0 && !q && (
          <Card className="!bg-white/70"><p className="mb-2 text-sm font-bold">Not connected yet</p><p className="text-[13px] leading-relaxed text-mute">{unserved.map((c) => c.name).join(', ')}.</p></Card>
        )}
      </div>
    </Page>
  )
}

/* ------------------------ 42 Route map & stops ----------------------- */
export function RouteMap({ routeId, stopId }: { routeId: string; stopId?: string }) {
  const nav = useNav()
  const { s } = useApp()
  const toast = useToast()
  const { update } = useSearch()
  const r = routeById(routeId)
  const [dir, setDir] = useState<Dir>('out')
  const [sel, setSel] = useState<string | undefined>(stopId)
  const ds = dirStops(r, dir)
  const ids = ds.map((d) => d.stop.id)
  const stop = sel ? stopById(sel) : undefined
  const home = localityById(s.profile.localityId)
  const sch = schedule(r, dir)
  const times = stop ? [...sch.morning, ...sch.afternoon, ...sch.evening].map((t) => t + ds.find((d) => d.stop.id === sel)!.off) : []
  return (
    <Page title={`${r.id} · ${r.name}`} subtitle={`Zone ${r.zone} · ${r.type} · ${fmtDur(routeTotal(r))}`} pad={false}>
      <div className="px-5"><Segmented value={dir} onChange={(d) => { setDir(d); }} options={[{ id: 'out', label: 'To campus' }, { id: 'in', label: 'Return' }]} /></div>
      <MapView className="mx-5 mt-4 h-64 rounded-3xl" fit={ids} lines={[{ ids }]} stops={ds.map((d, i) => ({ id: d.stop.id, tone: d.stop.id === sel ? 'selected' : i === 0 ? 'pickup' : i === ds.length - 1 ? 'drop' : 'stop', num: i + 1 }))} onStopClick={setSel} showLabels={false} selectedId={sel} simLabel />
      <div className="px-5 pb-6 pt-5">
        <h3 className="mb-3 text-lg font-bold">All stops in order</h3>
        <ol>
          {ds.map((d, i) => {
            const on = d.stop.id === sel
            return (
              <li key={d.stop.id} className="flex gap-3.5">
                <div className="flex flex-col items-center"><span className={cx('grid size-7 shrink-0 place-items-center rounded-full border-2 border-ink text-xs font-extrabold', on || i === 0 ? 'bg-lime' : i === ds.length - 1 ? 'bg-ink text-lime' : 'bg-white')}>{i + 1}</span>{i < ds.length - 1 && <span className="w-0.5 flex-1 bg-neutral-200" />}</div>
                <button onClick={() => setSel(d.stop.id)} className={cx('mb-2 flex-1 rounded-2xl px-3 py-2 text-left transition', on ? 'bg-lime-soft' : 'hover:bg-soft')}>
                  <span className="flex items-center justify-between gap-2"><span className={cx('text-[15px] leading-snug', on ? 'font-extrabold' : 'font-semibold')}>{d.stop.name}</span><span className="text-xs font-semibold text-mute">+{d.off} min</span></span>
                  <span className="text-xs text-mute">{d.stop.area}</span>
                </button>
              </li>
            )
          })}
        </ol>
      </div>
      <Sheet open={!!stop} onClose={() => setSel(undefined)} title="Stop details">
        {stop && (
          <div>
            <div className="flex items-start gap-3"><span className={cx('grid size-12 shrink-0 place-items-center rounded-2xl', stop.kind === 'campus' ? 'bg-ink text-lime' : 'bg-lime')}><MapPin size={22} /></span><div><p className="text-lg font-bold leading-snug">{stop.name}</p><p className="text-sm text-mute">{stop.area}</p></div></div>
            {stop.note && <p className="mt-3 rounded-2xl bg-soft px-4 py-3 text-[13px] text-neutral-600">{stop.note}</p>}
            <div className="mt-4 flex flex-wrap gap-2"><Badge>{stop.kind === 'campus' ? 'Campus stop' : stop.kind === 'metro' ? 'Metro station' : stop.kind === 'pg' ? 'PG hub' : 'Pickup hub'}</Badge>{home && stop.kind !== 'campus' && <Badge icon={Footprints}>{walkMin(distKm(home, stop))} min walk from home</Badge>}{routesAtStop(stop.id).map((x) => <span key={x.id} className="rounded-md bg-ink px-2 py-1 text-xs font-bold text-lime">{x.id}</span>)}</div>
            {collegesAtStop(stop.id).length > 0 && <div className="mt-4"><p className="mb-1 text-xs font-bold uppercase tracking-wider text-mute">Colleges here</p><p className="text-sm font-medium">{collegesAtStop(stop.id).map((c) => c.name).join(', ')}</p></div>}
            {times.length > 0 && <div className="mt-4"><p className="mb-2 text-xs font-bold uppercase tracking-wider text-mute">{r.id} departures at this stop</p><div className="flex flex-wrap gap-2">{times.sort((a, b) => a - b).map((t) => <span key={t} className="rounded-full bg-soft px-3 py-1.5 text-sm font-semibold">{fmtMin(t)}</span>)}</div></div>}
            <div className="mt-6">
              {stop.kind !== 'campus' ? <Button onClick={() => { update({ fromId: stop.id }); toast(`${stop.name} set as pickup`); setSel(undefined); nav.reset('home') }}>Use as pickup point</Button> : <Button onClick={() => { const c = collegesAtStop(stop.id)[0]; if (c) update({ collegeId: c.id }); toast(`${stop.name} set as destination`); setSel(undefined); nav.reset('home') }}>Use as destination</Button>}
            </div>
          </div>
        )}
      </Sheet>
    </Page>
  )
}
