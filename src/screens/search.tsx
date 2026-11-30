import { useMemo, useState } from 'react'
import { Armchair, Bus, CalendarX, ChevronLeft, ChevronRight, Clock, Filter, MapPinOff, Search, SlidersHorizontal, Ticket, Timer, Users, ShieldAlert, Pencil, Info, Check, ArrowRight, Footprints, WifiOff, SearchX, Route as RouteIcon, Repeat } from 'lucide-react'
import { Badge, Banner, Button, Card, Chip, Countdown, Divider, Page, Row, Sheet, StateView, useToast, Segmented } from '../ui/ui'
import { MapView } from '../ui/map'
import { FromTo, SeatLegend, SeatMap, ShuttleCard } from '../ui/shared'
import { StopRow, hubsByDistance, useHome } from './setup'
import { useSearch } from './home'
import { useNav } from '../lib/nav'
import { makeBooking, useApp } from '../lib/store'
import { CONFIG, COLLEGES, SLOT_LABEL, SLOT_RANGE, ZONES, collegeById, dayStatus, dirStops, distKm, findShuttles, routeById, routesAtStop, routesBetween, schedule, servedColleges, servedHubs, shuttleFromKey, slotOf, stopById, walkMin, buildShuttle, type Dir, type Shuttle, type Slot } from '../lib/data'
import { MONTHS_LONG, cx, depDate, fmtDate, fmtDateLong, fmtDur, fmtMin, fromISO, inr, relDate, toISO, todayISO, nowMin } from '../lib/util'

/* --------------------------- 18 Pickup select ------------------------ */
export function PickupSelect() {
  const nav = useNav()
  const { s } = useApp()
  const { eff, update } = useSearch()
  const home = useHome()
  const [q, setQ] = useState('')
  const [kind, setKind] = useState<'all' | 'metro' | 'pg'>('all')
  const list = hubsByDistance(home).filter((l) => l.stop.name.toLowerCase().includes(q.toLowerCase()) || l.stop.area.toLowerCase().includes(q.toLowerCase()))
    .filter((l) => (kind === 'all' ? true : kind === 'metro' ? l.stop.kind === 'metro' : l.stop.kind !== 'metro'))
  return (
    <Page title="Select pickup point" subtitle={home ? `Distances from ${home.name}` : 'Predefined pickup hubs only'}>
      <div className="sticky top-0 z-10 -mx-5 bg-white px-5 pb-3">
        <div className="flex h-14 items-center gap-3 rounded-2xl bg-soft px-4 focus-within:bg-white focus-within:ring-2 focus-within:ring-ink"><Search size={19} className="text-mute" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search locality, sector or metro" aria-label="Search pickup points" className="h-full flex-1 bg-transparent outline-none" /></div>
        <div className="mt-3 flex gap-2"><Chip active={kind === 'all'} onClick={() => setKind('all')}>All</Chip><Chip active={kind === 'metro'} onClick={() => setKind('metro')}>Metro stations</Chip><Chip active={kind === 'pg'} onClick={() => setKind('pg')}>PG & sectors</Chip></div>
      </div>
      <div className="space-y-2.5 pb-8">
        {list.map((l) => <StopRow key={l.stop.id} stop={l.stop} km={home ? l.km : undefined} walk={l.walk} routes={l.routes} active={eff.fromId === l.stop.id} onClick={() => { update({ fromId: l.stop.id }); nav.back() }} />)}
        {!list.length && <StateView icon={MapPinOff} tone="grey" title="No pickup points found" body={`Nothing matches "${q}". SHOoP only serves predefined stops, so try a nearby sector or metro station.`} action={{ label: 'Clear search', onClick: () => { setQ(''); setKind('all') } }} />}
      </div>
    </Page>
  )
}

/* --------------------------- 19 Drop select -------------------------- */
export function DropSelect() {
  const nav = useNav()
  const toast = useToast()
  const { eff, update } = useSearch()
  const [q, setQ] = useState('')
  const from = eff.fromId ? stopById(eff.fromId) : null
  const served = servedColleges().filter((c) => c.name.toLowerCase().includes(q.toLowerCase()))
  const rows = served.map((c) => {
    const stop = stopById(c.stopId!)
    return { c, stop, connected: eff.fromId ? routesBetween(eff.fromId, c.stopId!).length > 0 : true, km: from ? distKm(from, stop) : undefined }
  })
  const direct = rows.filter((r) => r.connected)
  const other = rows.filter((r) => !r.connected)
  const unserved = q.length > 1 ? COLLEGES.filter((c) => !c.stopId && c.name.toLowerCase().includes(q.toLowerCase())) : []
  const pick = (id: string) => { update({ collegeId: id }); nav.back() }
  const Item = ({ r, dim }: { r: (typeof rows)[number]; dim?: boolean }) => (
    <button onClick={() => pick(r.c.id)} className={cx('flex w-full items-center gap-3 rounded-3xl border p-3.5 text-left transition active:scale-[0.99]', eff.collegeId === r.c.id ? 'border-ink bg-lime-soft' : 'border-line bg-white', dim && 'opacity-70')}>
      <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ink text-lime"><Bus size={20} /></span>
      <span className="min-w-0 flex-1">
        <span className="block text-[15px] font-bold leading-snug">{r.c.name}</span>
        <span className="block truncate text-[13px] text-mute">{r.stop.name} · {r.stop.area}</span>
        <span className="mt-1.5 flex flex-wrap items-center gap-1.5">
          <Badge>Zone {r.c.zone}</Badge>
          {r.km != null && <Badge>{r.km} km</Badge>}
          {dim ? <Badge tone="warn">No direct route from {from?.name.replace(' Metro', '')}</Badge> : routesAtStop(r.c.stopId!).slice(0, 3).map((x) => <span key={x.id} className="rounded-md bg-ink px-1.5 py-0.5 text-[10px] font-bold text-lime">{x.id}</span>)}
        </span>
      </span>
    </button>
  )
  return (
    <Page title="Select drop-off" subtitle="Colleges served by active routes">
      <div className="sticky top-0 z-10 -mx-5 bg-white px-5 pb-3">
        <div className="flex h-14 items-center gap-3 rounded-2xl bg-soft px-4 focus-within:bg-white focus-within:ring-2 focus-within:ring-ink"><Search size={19} className="text-mute" /><input autoFocus value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search college or university" aria-label="Search colleges" className="h-full flex-1 bg-transparent outline-none" /></div>
      </div>
      <div className="space-y-2.5 pb-8">
        {direct.length > 0 && <p className="px-1 pt-1 text-xs font-bold uppercase tracking-wider text-mute">{from ? `Direct from ${from.name}` : 'Available destinations'}</p>}
        {direct.map((r) => <Item key={r.c.id} r={r} />)}
        {other.length > 0 && <p className="px-1 pt-3 text-xs font-bold uppercase tracking-wider text-mute">Other served colleges</p>}
        {other.map((r) => <Item key={r.c.id} r={r} dim />)}
        {unserved.length > 0 && (
          <StateView compact icon={RouteIcon} tone="warn" title="Not served yet" body={`${unserved.map((u) => u.name).join(', ')} ${unserved.length > 1 ? 'are' : 'is'} not connected to an active SHOoP route. Only configured destinations are shown.`} action={{ label: 'Request this route', onClick: () => toast('Thanks! Route request noted for the operator.') }} />
        )}
        {!rows.length && !unserved.length && <StateView icon={SearchX} tone="grey" title="No destinations found" body={`Nothing matches "${q}".`} action={{ label: 'Clear search', onClick: () => setQ('') }} />}
      </div>
    </Page>
  )
}

/* ---------------------------- 20 Date select ------------------------- */
export function DateSelect() {
  const nav = useNav()
  const { eff, update } = useSearch()
  const [sel, setSel] = useState(eff.date)
  const now = new Date()
  const [month, setMonth] = useState(fromISO(eff.date).getMonth() + fromISO(eff.date).getFullYear() * 12)
  const y = Math.floor(month / 12), m = month % 12
  const first = new Date(y, m, 1)
  const days = new Date(y, m + 1, 0).getDate()
  const cells: (string | null)[] = [...Array(first.getDay()).fill(null), ...Array.from({ length: days }, (_, i) => toISO(new Date(y, m, i + 1)))]
  const minMonth = now.getFullYear() * 12 + now.getMonth()
  const st = dayStatus(sel)
  return (
    <Page title="Select travel date" footer={<Button disabled={!st.ok} icon={Check} onClick={() => { update({ date: sel }); nav.back() }}>Confirm {st.ok ? fmtDate(sel) : 'date'}</Button>}>
      <div className="mb-4 mt-1 flex items-center justify-between">
        <h2 className="text-xl font-bold">{MONTHS_LONG[m]} {y}</h2>
        <div className="flex gap-2">
          <button aria-label="Previous month" disabled={month <= minMonth} onClick={() => setMonth(month - 1)} className="grid size-10 place-items-center rounded-full border border-line disabled:opacity-30"><ChevronLeft size={20} /></button>
          <button aria-label="Next month" disabled={month >= minMonth + 1} onClick={() => setMonth(month + 1)} className="grid size-10 place-items-center rounded-full border border-line disabled:opacity-30"><ChevronRight size={20} /></button>
        </div>
      </div>
      <div className="grid grid-cols-7 gap-y-1 text-center">
        {['S', 'M', 'T', 'W', 'T', 'F', 'S'].map((d, i) => <span key={i} className="pb-2 text-xs font-bold text-mute">{d}</span>)}
        {cells.map((iso, i) => {
          if (!iso) return <span key={i} />
          const ok = dayStatus(iso).ok
          const on = sel === iso
          return (
            <button key={iso} disabled={!ok} onClick={() => setSel(iso)} aria-pressed={on} aria-label={`${fmtDateLong(iso)}${ok ? '' : ', unavailable'}`} className={cx('mx-auto grid size-11 place-items-center rounded-full text-[15px] font-semibold transition', on ? 'bg-lime font-extrabold ring-2 ring-ink' : ok ? 'hover:bg-soft' : 'text-neutral-300 line-through decoration-neutral-300', iso === todayISO() && !on && 'border border-ink')}>
              {Number(iso.slice(8))}
            </button>
          )
        })}
      </div>
      <div className="mt-5 flex flex-wrap gap-4 text-xs font-semibold text-neutral-600">
        <span className="flex items-center gap-1.5"><i className="size-3 rounded-full bg-lime ring-1 ring-ink" />Selected</span>
        <span className="flex items-center gap-1.5"><i className="size-3 rounded-full border border-ink" />Today</span>
        <span className="flex items-center gap-1.5"><i className="size-3 rounded-full bg-neutral-200" />Unavailable</span>
      </div>
      <div className="mt-6 space-y-3">
        {st.ok ? <Banner tone="info" icon={Timer}>Seats can be booked up to {CONFIG.cutoffMin} minutes before departure.{sel === todayISO() ? ' Earlier slots today may already be closed.' : ''}</Banner> : <Banner tone="warn" icon={CalendarX}>{st.reason}. Choose another date.</Banner>}
        <p className="text-xs text-mute">Shuttles run Monday to Saturday. Bookings open 30 days ahead. Operator holidays are marked unavailable.</p>
      </div>
    </Page>
  )
}

/* -------------------------- 21 Departure time ------------------------ */
export function TimeSelect() {
  const nav = useNav()
  const { eff, collegeStop, update } = useSearch()
  const { s, set } = useApp()
  const [pick, setPick] = useState<{ slot: Slot | 'all'; time: number | null }>({ slot: s.search.slot, time: s.search.time })
  const routes = routesBetween(eff.fromId, collegeStop ?? '')
  const from = stopById(eff.fromId), to = stopById(collegeStop ?? '')
  const bySlot = useMemo(() => {
    const m: Record<Slot, { t: number; r: string; off: number }[]> = { morning: [], afternoon: [], evening: [] }
    routes.forEach((r) => {
      const off = dirStops(r, 'out').find((x) => x.stop.id === eff.fromId)!.off
      ;(Object.entries(schedule(r, 'out')) as [Slot, number[]][]).forEach(([sl, ts]) => ts.forEach((t) => m[sl].push({ t: t + off, r: r.id, off })))
    })
    ;(Object.keys(m) as Slot[]).forEach((k) => m[k].sort((a, b) => a.t - b.t))
    return m
  }, [routes.length, eff.fromId, collegeStop])
  const closed = (t: number) => eff.date === todayISO() && t - CONFIG.cutoffMin <= nowMin()
  const go = () => { update({ slot: pick.slot, time: pick.time }); set({ draft: { legs: [], holdUntil: null } }); nav.push('results', { leg: 'out' }) }
  if (!routes.length)
    return (
      <Page title="Departure time">
        <StateView icon={MapPinOff} tone="warn" title="No routes available" body={`There is no direct SHOoP route from ${from.name} to ${to.name}. Try a different pickup point or destination.`} action={{ label: 'Change pickup point', onClick: () => nav.push('pickupSelect') }} secondary={{ label: 'Change destination', onClick: () => nav.push('dropSelect') }} />
        <NearbyAlternatives />
      </Page>
    )
  return (
    <Page title="Departure time" subtitle={`${from.name} to ${collegeById(eff.collegeId)?.name}`} footer={<Button iconRight={ArrowRight} onClick={go}>Show shuttles</Button>}>
      <div className="mb-4 mt-1 flex items-center gap-2 text-sm font-semibold text-neutral-600"><Clock size={16} />{relDate(eff.date)}, {fmtDate(eff.date)}{eff.journey === 'return' && <Badge tone="lime" icon={Repeat}>Return trip next</Badge>}</div>
      <div className="space-y-3">
        {(['morning', 'afternoon', 'evening'] as Slot[]).map((sl) => {
          const items = bySlot[sl]
          const open = items.filter((i) => !closed(i.t))
          const active = pick.slot === sl
          return (
            <Card key={sl} className={cx(active && 'border-ink')}>
              <button className="flex w-full items-center justify-between text-left" onClick={() => setPick({ slot: sl, time: null })} aria-pressed={active}>
                <span><span className="block text-[17px] font-bold">{SLOT_LABEL[sl]}</span><span className="text-[13px] text-mute">{SLOT_RANGE[sl]}</span></span>
                <Badge tone={open.length ? (active ? 'dark' : 'lime') : 'grey'}>{open.length ? `${open.length} departure${open.length > 1 ? 's' : ''}` : items.length ? 'Closed' : 'None'}</Badge>
              </button>
              {items.length ? (
                <div className="mt-3 flex flex-wrap gap-2">
                  {items.map((i, k) => <Chip key={k} disabled={closed(i.t)} active={pick.time === i.t && pick.slot === sl} onClick={() => setPick({ slot: sl, time: i.t })}>{fmtMin(i.t)}</Chip>)}
                </div>
              ) : <p className="mt-3 text-[13px] text-mute">No scheduled departures on this corridor in the {sl}. Return shuttles run in the afternoon and evening.</p>}
            </Card>
          )
        })}
        <Chip active={pick.slot === 'all'} onClick={() => setPick({ slot: 'all', time: null })}>Show all departures</Chip>
        <p className="text-xs leading-relaxed text-mute">Timings are the configured route schedules at your pickup point. Frequency during peak hours is roughly every 30 minutes where operationally feasible.</p>
      </div>
    </Page>
  )
}
function NearbyAlternatives() {
  const nav = useNav()
  const { eff, collegeStop, update } = useSearch()
  const home = useHome()
  const alts = hubsByDistance(home).filter((h) => routesBetween(h.stop.id, collegeStop ?? '').length).slice(0, 3)
  if (!alts.length) return null
  return (
    <div className="mt-2 space-y-2.5 pb-8">
      <p className="px-1 text-xs font-bold uppercase tracking-wider text-mute">Pickup points that do connect</p>
      {alts.map((a) => <StopRow key={a.stop.id} stop={a.stop} km={home ? a.km : undefined} walk={a.walk} routes={a.routes} onClick={() => { update({ fromId: a.stop.id }); nav.back() }} />)}
    </div>
  )
}

/* ------------------------- 22 Shuttle results ------------------------ */
export function Results({ leg = 'out' }: { leg?: 'out' | 'ret' }) {
  const nav = useNav()
  const { s, set, taken } = useApp()
  const toast = useToast()
  const { eff, collegeStop } = useSearch()
  const isRet = leg === 'ret'
  const dir: Dir = isRet ? 'in' : 'out'
  const fromId = isRet ? collegeStop! : eff.fromId
  const toId = isRet ? eff.fromId : collegeStop!
  const [slot, setSlot] = useState<Slot | 'all'>(isRet ? 'all' : s.search.slot)
  const [exact, setExact] = useState<number | null>(isRet ? null : s.search.time)
  const [filt, setFilt] = useState({ maxFare: 200, minSeats: 0, maxDur: 120, sort: 'time' as 'time' | 'price' | 'duration' })
  const [open, setOpen] = useState(false)
  const all = findShuttles(fromId, toId, eff.date, dir, taken)
  let list = all.filter((x) => (slot === 'all' ? true : x.slot === slot)).filter((x) => (exact != null ? x.dep === exact : true))
  list = list.filter((x) => x.fare <= filt.maxFare && x.seats.free >= filt.minSeats && x.dur <= filt.maxDur)
  list = [...list].sort((a, b) => (filt.sort === 'price' ? a.fare - b.fare : filt.sort === 'duration' ? a.dur - b.dur : a.dep - b.dep))
  const filtersOn = filt.maxFare < 200 || filt.minSeats > 0 || filt.maxDur < 120
  const choose = (sh: Shuttle) => {
    if (!isRet) return nav.push('routeDetails', { shuttleKey: sh.key, leg })
    const seat = Array.from({ length: CONFIG.capacity }, (_, i) => i + 1).find((n) => !sh.seats.occupied.includes(n))!
    set((c) => ({ draft: { legs: [...c.draft.legs.slice(0, 1), { shuttleKey: sh.key, fromId, toId, date: eff.date, seat, auto: true }], holdUntil: c.draft.holdUntil ?? Date.now() + CONFIG.seatHoldMin * 60000 } }))
    toast(`Seat ${seat} assigned on the return shuttle`, 'info')
    nav.push('summary')
  }
  const allFull = all.length > 0 && all.every((x) => x.fullyBooked)
  return (
    <Page title={isRet ? 'Return shuttles' : 'Available shuttles'} subtitle={`${isRet ? 'Step 2 of 2 · ' : eff.journey === 'return' ? 'Step 1 of 2 · ' : ''}${fmtDate(eff.date)}`} right={<button aria-label="Filters" onClick={() => setOpen(true)} className={cx('relative grid size-11 place-items-center rounded-full border', filtersOn ? 'border-ink bg-lime' : 'border-line bg-white')}><SlidersHorizontal size={19} /></button>}>
      <div className="mb-4"><FromTo from={fromId} to={toId} compact /></div>
      <div className="scrollbar-none -mx-5 mb-4 flex gap-2 overflow-x-auto px-5">
        {exact != null && <Chip active icon={Clock} onClick={() => setExact(null)}>{fmtMin(exact)} ✕</Chip>}
        {(['all', 'morning', 'afternoon', 'evening'] as const).map((k) => <Chip key={k} active={slot === k && exact == null} onClick={() => { setSlot(k); setExact(null) }}>{k === 'all' ? 'All times' : SLOT_LABEL[k]}</Chip>)}
      </div>
      <Banner tone="info" icon={Info}>Sample data: timings, seats and fares are illustrative and configurable by the operator.</Banner>
      <div className="mt-4 space-y-3 pb-8">
        {allFull && <Banner tone="bad" icon={Users}>Every shuttle on this corridor is fully booked for {fmtDate(eff.date)}. Try another date.</Banner>}
        {list.map((sh) => <ShuttleCard key={sh.key} sh={sh} onSelect={() => choose(sh)} label={isRet ? 'Select return' : 'Select Shuttle'} />)}
        {!list.length && (
          <StateView icon={Bus} tone="warn" title="No shuttles available" body={filtersOn ? 'No shuttles match your filters. Relax them to see more departures.' : slot !== 'all' ? `There are no ${SLOT_LABEL[slot as Slot].toLowerCase()} departures for this journey.` : 'No shuttles run on this corridor for the chosen date.'} action={filtersOn ? { label: 'Clear filters', onClick: () => setFilt({ maxFare: 200, minSeats: 0, maxDur: 120, sort: 'time' }) } : slot !== 'all' ? { label: 'Show all times', onClick: () => { setSlot('all'); setExact(null) } } : { label: 'Change date', onClick: () => nav.push('dateSelect') }} secondary={{ label: 'Change date', onClick: () => nav.push('dateSelect') }} />
        )}
      </div>
      <Sheet open={open} onClose={() => setOpen(false)} title="Filter & sort">
        <p className="mb-2 text-sm font-bold">Sort by</p>
        <div className="mb-5 flex gap-2">{([['time', 'Departure'], ['price', 'Price'], ['duration', 'Duration']] as const).map(([k, l]) => <Chip key={k} active={filt.sort === k} onClick={() => setFilt({ ...filt, sort: k })}>{l}</Chip>)}</div>
        <Range label="Max price" value={filt.maxFare} min={60} max={200} step={5} fmt={(v) => (v >= 200 ? 'Any' : inr(v))} onChange={(v) => setFilt({ ...filt, maxFare: v })} />
        <Range label="Max journey duration" value={filt.maxDur} min={20} max={120} step={5} fmt={(v) => (v >= 120 ? 'Any' : fmtDur(v))} onChange={(v) => setFilt({ ...filt, maxDur: v })} />
        <p className="mb-2 mt-5 text-sm font-bold">Available seats</p>
        <div className="mb-6 flex gap-2">{[0, 5, 10, 15].map((n) => <Chip key={n} active={filt.minSeats === n} onClick={() => setFilt({ ...filt, minSeats: n })}>{n ? `${n}+` : 'Any'}</Chip>)}</div>
        <div className="flex gap-3"><Button variant="outline" onClick={() => setFilt({ maxFare: 200, minSeats: 0, maxDur: 120, sort: 'time' })}>Reset</Button><Button onClick={() => setOpen(false)}>Show {list.length} shuttle{list.length === 1 ? '' : 's'}</Button></div>
      </Sheet>
    </Page>
  )
}
function Range({ label, value, min, max, step, fmt, onChange }: { label: string; value: number; min: number; max: number; step: number; fmt: (v: number) => string; onChange: (v: number) => void }) {
  return (
    <div className="mb-4">
      <div className="mb-2 flex justify-between text-sm"><span className="font-bold">{label}</span><span className="font-semibold text-mute">{fmt(value)}</span></div>
      <input type="range" aria-label={label} min={min} max={max} step={step} value={value} onChange={(e) => onChange(Number(e.target.value))} className="h-2 w-full cursor-pointer appearance-none rounded-full bg-neutral-200 accent-ink" />
    </div>
  )
}

/* ---------------------------- 23 Route details ----------------------- */
export function RouteDetails({ shuttleKey, leg = 'out' }: { shuttleKey: string; leg?: 'out' | 'ret' }) {
  const nav = useNav()
  const { taken } = useApp()
  const { eff } = useSearch()
  const fromId = leg === 'ret' ? stopIdOfCollege(eff.collegeId) : eff.fromId
  const toId = leg === 'ret' ? eff.fromId : stopIdOfCollege(eff.collegeId)
  const sh = shuttleFromKey(shuttleKey, fromId, toId, eff.date, taken)
  if (!sh) return <Page title="Route details"><StateView icon={MapPinOff} title="Route unavailable" body="This shuttle no longer serves your stops." action={{ label: 'Back to results', onClick: nav.back }} /></Page>
  const ds = dirStops(sh.route, sh.dir)
  const a = ds.findIndex((d) => d.stop.id === sh.fromId), b = ds.findIndex((d) => d.stop.id === sh.toId)
  return (
    <Page title={`${sh.routeId} · ${sh.route.name}`} subtitle={`${sh.route.type} route · Zone ${sh.route.zone}`} pad={false} footer={<Button iconRight={ArrowRight} onClick={() => nav.push('seats', { shuttleKey, leg })}>Select seats</Button>}>
      <MapView className="mx-5 h-60 rounded-3xl" fit={ds.map((d) => d.stop.id)} lines={[{ ids: ds.map((d) => d.stop.id) }]} stops={ds.map((d, i) => ({ id: d.stop.id, tone: i === a ? 'pickup' : i === b ? 'drop' : i > a && i < b ? 'stop' : 'dim', num: i > a && i < b ? i - a : undefined }))} simLabel showLabels={false} />
      <div className="px-5 pb-6 pt-5">
        <div className="grid grid-cols-3 gap-2.5">
          <Mini k="Departs" v={fmtMin(sh.dep)} /><Mini k="Arrives (est.)" v={fmtMin(sh.arr)} /><Mini k="Journey" v={fmtDur(sh.dur)} />
        </div>
        <div className="mt-3 flex items-center justify-between rounded-2xl bg-lime-soft px-4 py-3"><span className="text-sm font-semibold">Fare (illustrative)</span><span className="text-xl font-extrabold">{inr(sh.fare)}</span></div>
        <h3 className="mb-3 mt-6 text-lg font-bold">Stop sequence</h3>
        <ol>
          {ds.map((d, i) => {
            const mine = i === a || i === b
            const inside = i >= a && i <= b
            return (
              <li key={d.stop.id} className="flex gap-3.5">
                <div className="flex flex-col items-center">
                  <span className={cx('mt-1 grid size-5 shrink-0 place-items-center rounded-full border-[3px]', i === a ? 'border-ink bg-lime' : i === b ? 'border-ink bg-ink' : inside ? 'border-ink bg-white' : 'border-neutral-300 bg-white')} />
                  {i < ds.length - 1 && <span className={cx('w-0.5 flex-1', i >= a && i < b ? 'bg-ink' : 'bg-neutral-200')} />}
                </div>
                <div className={cx('flex-1 pb-5', !inside && 'opacity-45')}>
                  <div className="flex items-start justify-between gap-2"><p className={cx('text-[15px] leading-snug', mine ? 'font-extrabold' : 'font-semibold')}>{d.stop.name}</p><span className="text-sm font-bold">{fmtMin(sh.start + d.off)}</span></div>
                  <p className="text-xs text-mute">{i === a ? 'Your pickup' : i === b ? 'Your drop-off' : d.stop.area}</p>
                </div>
              </li>
            )
          })}
        </ol>
        <Card className="mt-1">
          <p className="mb-1 text-sm font-bold">Shuttle details</p>
          <Row label="Shuttle" value={sh.shuttleNo} /><Row label="Vehicle (sample)" value={sh.vehicle} /><Row label="Seats left" value={`${sh.seats.free} of ${sh.seats.capacity}`} />
        </Card>
      </div>
    </Page>
  )
}
const stopIdOfCollege = (id: string) => collegeById(id)?.stopId ?? ''
function Mini({ k, v }: { k: string; v: string }) {
  return <div className="rounded-2xl bg-soft p-3 text-center"><p className="text-[11px] font-semibold text-mute">{k}</p><p className="mt-0.5 text-[15px] font-extrabold">{v}</p></div>
}

/* ----------------------------- 24 Seat select ------------------------ */
export function Seats({ shuttleKey, leg = 'out' }: { shuttleKey: string; leg?: 'out' | 'ret' }) {
  const nav = useNav()
  const { s, set, taken } = useApp()
  const { eff, collegeStop } = useSearch()
  const sh = shuttleFromKey(shuttleKey, eff.fromId, collegeStop!, eff.date, taken)!
  const existing = s.draft.legs[0]?.shuttleKey === shuttleKey ? s.draft.legs[0].seat : null
  const [seat, setSeat] = useState<number | null>(existing)
  if (!sh) return null
  const confirm = () => {
    set((c) => ({ draft: { legs: [{ shuttleKey, fromId: sh.fromId, toId: sh.toId, date: sh.date, seat: seat! }, ...(eff.journey === 'return' ? c.draft.legs.slice(1) : [])], holdUntil: Date.now() + CONFIG.seatHoldMin * 60000 } }))
    if (eff.journey === 'return' && !(s.draft.legs[1])) nav.push('results', { leg: 'ret' })
    else nav.push('summary')
  }
  const auto = () => setSeat(Array.from({ length: CONFIG.capacity }, (_, i) => i + 1).find((n) => !sh.seats.occupied.includes(n)) ?? null)
  if (sh.seats.free === 0)
    return <Page title="Select seat"><StateView icon={Armchair} tone="bad" title="No seats available" body="This shuttle just filled up. Pick another departure." action={{ label: 'Back to results', onClick: () => nav.popTo('results') }} /></Page>
  return (
    <Page title="Select your seat" subtitle={`${sh.routeId} · ${fmtMin(sh.dep)} · ${sh.seats.free} seats left`} footer={
      <div>
        <div className="mb-3 flex items-center justify-between"><span className="text-sm text-mute">{seat ? 'Selected seat' : 'Tap a seat to select'}</span><span className="text-lg font-extrabold">{seat ? `Seat ${seat}` : '—'}  <span className="text-sm font-semibold text-mute">· {inr(sh.fare)}</span></span></div>
        <Button disabled={!seat} iconRight={ArrowRight} onClick={confirm}>{eff.journey === 'return' ? 'Confirm seat & pick return' : 'Confirm seat'}</Button>
      </div>}>
      <div className="mb-4"><SeatLegend /></div>
      <SeatMap occupied={sh.seats.occupied} selected={seat} onSelect={setSeat} />
      <div className="mt-5"><Button variant="outline" size="md" icon={Armchair} onClick={auto}>Auto-assign best available</Button></div>
      <p className="mt-3 text-center text-xs text-mute">Your seat is held for {CONFIG.seatHoldMin} minutes once confirmed.</p>
    </Page>
  )
}

/* ---------------------------- 25 Booking summary --------------------- */
export function useDraftShuttles() {
  const { s, taken } = useApp()
  return s.draft.legs.map((l) => ({ leg: l, sh: shuttleFromKey(l.shuttleKey, l.fromId, l.toId, l.date, taken)! })).filter((x) => x.sh)
}
export function HoldBar() {
  const nav = useNav()
  const { s, set } = useApp()
  if (!s.draft.holdUntil) return null
  return (
    <div className="flex items-center justify-between rounded-2xl bg-ink px-4 py-3 text-white">
      <span className="flex items-center gap-2 text-[13px] font-medium"><Timer size={16} className="text-lime" />Seats held for you</span>
      <Countdown target={s.draft.holdUntil} className="font-mono text-base font-bold text-lime" onDone={() => { set({ draft: { legs: [], holdUntil: null } }); nav.reset('expired') }} />
    </div>
  )
}
export function Summary() {
  const nav = useNav()
  const { s, taken } = useApp()
  const items = useDraftShuttles()
  const [edit, setEdit] = useState(false)
  if (!items.length) return <Page title="Booking summary"><StateView icon={Ticket} tone="grey" title="Nothing to review" body="Start a search to build a booking." action={{ label: 'Search shuttles', onClick: () => nav.reset('home') }} /></Page>
  const fare = items.reduce((a, x) => a + x.sh.fare, 0)
  const fee = CONFIG.convenienceFee * items.length
  const dup = items.find((x) => s.bookings.some((b) => (b.status === 'confirmed' || b.status === 'boarded') && b.shuttleKey === x.sh.key && b.date === x.sh.date))
  const pay = () => (s.verification.status !== 'verified' ? nav.push('verifyRequired') : nav.push('payment'))
  return (
    <Page title="Booking summary" footer={<div className="space-y-2"><div className="mb-1 flex items-end justify-between"><span className="text-sm text-mute">Total payable</span><span className="text-2xl font-extrabold">{inr(fare + fee)}</span></div><div className="flex gap-3"><div className="w-36"><Button variant="outline" icon={Pencil} onClick={() => setEdit(true)}>Edit</Button></div><Button disabled={!!dup} onClick={pay}>Proceed to Payment</Button></div></div>}>
      <HoldBar />
      {dup && <div className="mt-3"><Banner tone="bad" icon={ShieldAlert}>You already hold a seat on this exact shuttle and date. Double bookings are not allowed.</Banner></div>}
      <div className="mt-4 space-y-3">
        {items.map(({ leg, sh }, i) => (
          <Card key={sh.key} className="!rounded-[28px]">
            <div className="mb-3 flex items-center justify-between"><div className="flex items-center gap-2"><span className="rounded-lg bg-ink px-2 py-1 text-xs font-bold text-lime">{sh.routeId}</span><span className="text-xs font-semibold text-mute">{items.length > 1 ? (i === 0 ? 'Outbound' : 'Return') : 'One-way'} · Shuttle {sh.shuttleNo}</span></div></div>
            <FromTo from={sh.fromId} to={sh.toId} depTime={fmtMin(sh.dep)} arrTime={fmtMin(sh.arr)} />
            <Divider className="my-3" />
            <Row label="Date" value={fmtDateLong(sh.date)} />
            <Row label="Seat number" value={<>{leg.seat}{leg.auto && <span className="ml-1.5 text-xs font-medium text-mute">auto-assigned</span>}</>} />
            <Row label="Journey time" value={fmtDur(sh.dur)} />
          </Card>
        ))}
        <Card className="!rounded-[28px]">
          <p className="mb-1 font-bold">Fare breakdown</p>
          {items.map(({ sh }, i) => <Row key={sh.key} label={`Base fare${items.length > 1 ? (i === 0 ? ' (outbound)' : ' (return)') : ''}`} value={inr(sh.fare)} />)}
          <Row label={`Convenience fee${items.length > 1 ? ' × 2' : ''}`} value={inr(fee)} />
          <Divider className="my-1" />
          <Row label="Total payable" value={inr(fare + fee)} bold />
          <p className="mt-2 text-xs text-mute">Illustrative fares, editable by the operator. Cancellation and refund policy applies.</p>
        </Card>
      </div>
      <Sheet open={edit} onClose={() => setEdit(false)} title="Edit booking">
        <div className="space-y-2.5">
          {[
            { l: 'Change seat', d: 'Pick another seat on the same shuttle', f: () => { setEdit(false); nav.push('seats', { shuttleKey: items[0].sh.key, leg: 'out' }) } },
            { l: 'Change shuttle or time', d: 'Go back to available shuttles', f: () => { setEdit(false); nav.popTo('results') } },
            { l: 'Change date or stops', d: 'Return to the search form', f: () => { setEdit(false); nav.reset('home') } },
          ].map((o) => <Card key={o.l} as="button" onClick={o.f} className="flex items-center justify-between"><span><span className="block font-bold">{o.l}</span><span className="text-[13px] text-mute">{o.d}</span></span><ChevronRight size={18} className="text-mute" /></Card>)}
        </div>
      </Sheet>
    </Page>
  )
}

/* ------------------------ Gate & expired screens --------------------- */
export function VerifyRequired() {
  const nav = useNav()
  const { s } = useApp()
  const st = s.verification.status
  const m = {
    none: { t: 'Verify your student identity', b: 'SHOoP is student-only. Complete verification once to unlock booking.', a: 'Start verification', f: () => nav.push('studentVerify') },
    pending: { t: 'Verification pending', b: 'Your ID is under review. Booking unlocks as soon as you are verified.', a: 'Check status', f: () => nav.push('verifyStatus', { step: 'status' }) },
    rejected: { t: 'Verification rejected', b: 'We could not verify your ID card. Upload a clearer photo to continue.', a: 'Re-upload ID', f: () => nav.push('studentVerify') },
    verified: { t: 'You are verified', b: 'You can book rides now.', a: 'Back to search', f: () => nav.reset('home') },
  }[st]
  return <Page title="Booking locked"><StateView icon={ShieldAlert} tone={st === 'rejected' ? 'bad' : 'warn'} title={m.t} body={m.b} action={{ label: m.a, onClick: m.f }} secondary={{ label: 'Back to Home', onClick: () => nav.reset('home') }} /></Page>
}
export function Expired() {
  const nav = useNav()
  return <Page back={false} title="Booking expired"><StateView icon={Timer} tone="warn" title="Booking expired" body={`Your ${CONFIG.seatHoldMin}-minute seat hold ended before payment, so the seats were released. No money was charged.`} action={{ label: 'Search again', onClick: () => nav.reset('home') }} /></Page>
}
