import { useEffect, useLayoutEffect, useMemo, useRef, useState, type ReactNode } from 'react'
import { Minus, Plus, LocateFixed } from 'lucide-react'
import { stopById } from '../lib/data'
import { cx } from '../lib/util'

export interface MapStop {
  id: string
  tone?: 'dim' | 'stop' | 'pickup' | 'drop' | 'selected' | 'passed' | 'home'
  label?: string
  num?: number
}
export interface MapLine {
  ids: string[]
  tone?: 'active' | 'muted' | 'passed'
}
interface Pt { x: number; y: number }

const ROADS: { d: string; w: number; label?: string; lx?: number; ly?: number; rot?: number }[] = [
  { d: 'M38 6 L42 28 L46 42 L38 56 L30 66 L14 96', w: 3.2, label: 'NH48', lx: 23, ly: 78, rot: -62 },
  { d: 'M57 26 L62 48 L68 66 L74 94', w: 2.2, label: 'Golf Course Rd', lx: 69, ly: 72, rot: 75 },
  { d: 'M54 46 L57 70 L62 98', w: 2.4, label: 'Sohna Road', lx: 56, ly: 88, rot: 80 },
  { d: 'M44 30 L54 44 L64 56', w: 1.6 },
  { d: 'M20 44 L40 47 L58 52 L80 54', w: 1.4 },
  { d: 'M6 20 L30 30 L44 30', w: 1.2 },
  { d: 'M62 36 L74 34 L90 38', w: 1.4 },
  { d: 'M60 58 L80 66', w: 1.2 },
]
const YELLOW = 'M44 18 L46 28 L50 36 L53 41 L55 46 L58 52'
const RAPID = 'M50 36 L61 38 L65 42 L70 52'

function useSize() {
  const ref = useRef<HTMLDivElement>(null)
  const [sz, setSz] = useState({ w: 358, h: 260 })
  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const ro = new ResizeObserver(() => setSz({ w: el.clientWidth || 358, h: el.clientHeight || 260 }))
    ro.observe(el)
    setSz({ w: el.clientWidth || 358, h: el.clientHeight || 260 })
    return () => ro.disconnect()
  }, [])
  return [ref, sz] as const
}

export function MapView({
  stops = [], lines = [], fit, shuttle, home, className, zoomControls = true, inset, onStopClick, showLabels = true, children, selectedId, simLabel, extraFit,
}: {
  stops?: MapStop[]
  lines?: MapLine[]
  fit?: string[]
  extraFit?: Pt[]
  shuttle?: Pt & { delayed?: boolean }
  home?: Pt
  className?: string
  zoomControls?: boolean
  inset?: { top: number; bottom: number }
  onStopClick?: (id: string) => void
  showLabels?: boolean
  children?: ReactNode
  selectedId?: string
  simLabel?: boolean
}) {
  const [ref, sz] = useSize()
  const [zoom, setZoom] = useState(1)
  const [off, setOff] = useState<Pt>({ x: 0, y: 0 })
  const drag = useRef<{ x: number; y: number; ox: number; oy: number; moved: boolean } | null>(null)
  const fitKey = (fit ?? stops.map((s) => s.id)).join(',') + (extraFit?.length ?? 0)
  useEffect(() => { setZoom(1); setOff({ x: 0, y: 0 }) }, [fitKey])

  const pts: Pt[] = useMemo(() => {
    const ids = fit ?? stops.map((s) => s.id)
    const p = ids.map((id) => stopById(id)).filter(Boolean).map((s) => ({ x: s.x, y: s.y }))
    if (extraFit) p.push(...extraFit)
    return p.length ? p : [{ x: 0, y: 0 }, { x: 100, y: 100 }]
  }, [fitKey]) // eslint-disable-line

  const minx = Math.min(...pts.map((p) => p.x)), maxx = Math.max(...pts.map((p) => p.x))
  const miny = Math.min(...pts.map((p) => p.y)), maxy = Math.max(...pts.map((p) => p.y))
  const it = inset?.top ?? 0, ib = inset?.bottom ?? 0
  const visH = Math.max(80, sz.h - it - ib)
  const aspect = sz.w / visH
  let w = Math.max(maxx - minx, 14) * 1.35 + 6
  let h = Math.max(maxy - miny, 14) * 1.35 + 6
  if (w / h < aspect) w = h * aspect
  else h = w / aspect
  w /= zoom
  const k = w / sz.w // world units per px
  const h2 = sz.h * k
  const cxm = (minx + maxx) / 2 - off.x, cym = (miny + maxy) / 2 - off.y - ((it - ib) / 2) * k
  const vx = cxm - w / 2, vy = cym - h2 / 2
  h = h2

  const onDown = (e: React.PointerEvent) => { drag.current = { x: e.clientX, y: e.clientY, ox: off.x, oy: off.y, moved: false } }
  const onMove = (e: React.PointerEvent) => {
    const d = drag.current
    if (!d) return
    const dx = e.clientX - d.x, dy = e.clientY - d.y
    if (Math.abs(dx) + Math.abs(dy) > 4) d.moved = true
    if (d.moved) setOff({ x: d.ox + dx * k, y: d.oy + dy * k })
  }
  const end = () => { drag.current = null }
  const stopsXY = (ids: string[]) => ids.map((id) => stopById(id)).filter(Boolean)
  const path = (ids: string[]) => stopsXY(ids).map((s, i) => `${i ? 'L' : 'M'}${s.x} ${s.y}`).join(' ')

  const order = { dim: 0, passed: 1, stop: 2, home: 2, pickup: 4, drop: 4, selected: 5 } as const
  const sorted = [...stops].sort((a, b) => order[a.tone ?? 'stop'] - order[b.tone ?? 'stop'])

  return (
    <div ref={ref} className={cx(!className?.includes('absolute') && 'relative', 'isolate overflow-hidden bg-[#eef0e6] touch-none select-none', className)}>
      <svg width={sz.w} height={sz.h} viewBox={`${vx} ${vy} ${w} ${h}`} onPointerDown={onDown} onPointerMove={onMove} onPointerUp={end} onPointerLeave={end} role="img" aria-label="Schematic route map" className="block cursor-grab active:cursor-grabbing">
        <rect x="-300" y="-300" width="700" height="700" fill="#eef0e6" />
        {/* parks and water */}
        <g fill="#e1e9cf">
          <rect x="66" y="56" width="10" height="8" rx="3" />
          <rect x="46" y="52" width="7" height="6" rx="2.5" />
          <rect x="22" y="52" width="9" height="7" rx="3" />
          <rect x="72" y="24" width="9" height="6" rx="3" />
        </g>
        <path d={`M-20 24 C 20 22, 40 26, 60 24 S 100 20, 130 26`} fill="none" stroke="#c9ccc0" strokeWidth={1.3 * k} strokeDasharray={`${6 * k} ${5 * k}`} />
        <text x="6" y="9" fontSize={10 * k} fontWeight="700" fill="#b5b9a8" letterSpacing={1.5 * k}>NEW DELHI</text>
        <text x="74" y="46" fontSize={10 * k} fontWeight="700" fill="#b5b9a8" letterSpacing={1.5 * k}>GURUGRAM</text>
        {ROADS.map((r, i) => (
          <g key={i}>
            <path d={r.d} fill="none" stroke="#dcdfd2" strokeWidth={(r.w * 2.6 + 2) * k} strokeLinecap="round" strokeLinejoin="round" />
            <path d={r.d} fill="none" stroke="#fff" strokeWidth={r.w * 2.6 * k} strokeLinecap="round" strokeLinejoin="round" />
          </g>
        ))}
        {ROADS.filter((r) => r.label).map((r) => (
          <text key={r.label} x={r.lx} y={r.ly} fontSize={8 * k} fontWeight="600" fill="#a9ad9c" transform={`rotate(${r.rot} ${r.lx} ${r.ly})`}>{r.label}</text>
        ))}
        <path d={YELLOW} fill="none" stroke="#e8c53a" strokeWidth={4 * k} strokeLinecap="round" opacity="0.8" />
        <path d={RAPID} fill="none" stroke="#9db6d3" strokeWidth={4 * k} strokeLinecap="round" opacity="0.9" />

        {/* route lines */}
        {lines.map((l, i) => {
          const d = path(l.ids)
          const tone = l.tone ?? 'active'
          return (
            <g key={i} fill="none" strokeLinecap="round" strokeLinejoin="round">
              <path d={d} stroke={tone === 'active' ? '#171717' : '#cfd2c6'} strokeWidth={(tone === 'active' ? 8 : 6) * k} />
              <path d={d} stroke={tone === 'active' ? '#e7f044' : tone === 'passed' ? '#d4d7cb' : '#fff'} strokeWidth={(tone === 'active' ? 4.5 : 3.5) * k} />
              {tone === 'active' && <path d={d} stroke="#171717" strokeWidth={1.4 * k} strokeDasharray={`${0.1 * k} ${9 * k}`} className="route-dash" opacity="0.0" />}
            </g>
          )
        })}

        {home && (
          <g transform={`translate(${home.x} ${home.y})`}>
            <circle r={9 * k} fill="#171717" opacity="0.08" />
            <circle r={5 * k} fill="#fff" stroke="#171717" strokeWidth={2 * k} />
            <rect x={-2 * k} y={-2 * k} width={4 * k} height={4 * k} rx={k} fill="#171717" />
          </g>
        )}

        {sorted.map((s) => {
          const st = stopById(s.id)
          if (!st) return null
          const tone = s.tone ?? 'stop'
          const sel = selectedId === s.id
          const big = tone === 'pickup' || tone === 'drop' || tone === 'selected' || sel
          const r = (big ? 10 : tone === 'dim' ? 4 : 6.5) * k
          const clickable = !!onStopClick
          const label = s.label ?? (showLabels && (big || tone === 'stop') ? st.name.replace(/ Metro| Campus Stop| Stop/g, '') : '')
          return (
            <g
              key={s.id}
              transform={`translate(${st.x} ${st.y})`}
              onClick={clickable ? (e) => { if (drag.current?.moved) return; e.stopPropagation(); onStopClick!(s.id) } : undefined}
              className={clickable ? 'cursor-pointer' : undefined}
              role={clickable ? 'button' : undefined}
              aria-label={clickable ? st.name : undefined}
            >
              {clickable && <circle r={16 * k} fill="transparent" />}
              {(sel || tone === 'selected') && <circle r={r * 1.8} fill="#e7f044" opacity="0.5" />}
              {tone === 'pickup' ? (
                <>
                  <circle r={r} fill="#e7f044" stroke="#171717" strokeWidth={2.5 * k} />
                  <circle r={3 * k} fill="#171717" />
                </>
              ) : tone === 'drop' ? (
                <>
                  <circle r={r} fill="#171717" />
                  <rect x={-3.2 * k} y={-3.2 * k} width={6.4 * k} height={6.4 * k} rx={1.2 * k} fill="#e7f044" />
                </>
              ) : (
                <circle r={r} fill={tone === 'passed' ? '#d4d7cb' : tone === 'dim' ? '#fff' : sel || tone === 'selected' ? '#e7f044' : '#fff'} stroke={tone === 'dim' ? '#b9bdae' : tone === 'passed' ? '#b9bdae' : '#171717'} strokeWidth={(tone === 'dim' ? 1.5 : 2.5) * k} />
              )}
              {s.num != null && <text y={3.4 * k} textAnchor="middle" fontSize={9 * k} fontWeight="800" fill="#171717">{s.num}</text>}
              {label && (
                <text y={(r / k + 13) * k} textAnchor="middle" fontSize={10.5 * k} fontWeight="700" fill="#171717" stroke="#eef0e6" strokeWidth={3.5 * k} paintOrder="stroke" strokeLinejoin="round">
                  {label}
                </text>
              )}
            </g>
          )
        })}

        {shuttle && (
          <g transform={`translate(${shuttle.x} ${shuttle.y})`}>
            <circle r={14 * k} fill={shuttle.delayed ? '#f5a524' : '#e7f044'} opacity="0.55">
              <animate attributeName="r" values={`${8 * k};${22 * k}`} dur="1.6s" repeatCount="indefinite" />
              <animate attributeName="opacity" values="0.6;0" dur="1.6s" repeatCount="indefinite" />
            </circle>
            <rect x={-13 * k} y={-10 * k} width={26 * k} height={20 * k} rx={7 * k} fill="#171717" stroke="#fff" strokeWidth={2 * k} />
            <rect x={-8 * k} y={-5 * k} width={16 * k} height={6 * k} rx={1.5 * k} fill="#e7f044" />
            <circle cx={-5 * k} cy={5 * k} r={1.5 * k} fill="#e7f044" />
            <circle cx={5 * k} cy={5 * k} r={1.5 * k} fill="#e7f044" />
          </g>
        )}
      </svg>
      {simLabel && (
        <div className="absolute left-3 top-3 rounded-full bg-white/95 px-3 py-1.5 text-[11px] font-bold text-neutral-700 shadow-sm">Schematic map</div>
      )}
      {zoomControls && (
        <div className="absolute bottom-3 right-3 flex flex-col overflow-hidden rounded-2xl border border-line bg-white shadow-sm">
          <button aria-label="Zoom in" onClick={() => setZoom((z) => Math.min(3, z * 1.4))} className="grid size-10 place-items-center active:bg-soft"><Plus size={18} /></button>
          <div className="h-px bg-line" />
          <button aria-label="Zoom out" onClick={() => setZoom((z) => Math.max(0.7, z / 1.4))} className="grid size-10 place-items-center active:bg-soft"><Minus size={18} /></button>
          <div className="h-px bg-line" />
          <button aria-label="Recentre map" onClick={() => { setZoom(1); setOff({ x: 0, y: 0 }) }} className="grid size-10 place-items-center active:bg-soft"><LocateFixed size={17} /></button>
        </div>
      )}
      {children}
    </div>
  )
}
