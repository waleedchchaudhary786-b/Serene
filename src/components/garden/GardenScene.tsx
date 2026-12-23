/* The garden: a walled garden under northern mountains, drawn in layers.
   - The sky follows the site's theme and the real hour: dawn, day, dusk or night, with Kiran's sun or a crescent moon, clouds, birds and stars.
   - Mountains, two lines of hills, an old garden wall with a small pavilion, then three brick terraces of soil, one for each row of plants.
   - Every plant has its own height, lean and colour (fixed per plant), grows through its stages, and sways in a slow breeze.
   - Milestones add butterflies (fireflies after dark), a pond with lilies and fish, a stone path, a great shade tree with a swing,
     and strings of lanterns that glow at night.
   - Phones get their own taller picture, so plants are big enough to see and tap.
   How it stays light: the scenery is still pictures, and only whole layers move (each plant, cloud and creature is its own layer),
   so the phone's graphics chip does the moving and nothing is redrawn. Everything rests while it is off screen. */
import { memo, useCallback, useMemo, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { PHONE } from '../../utils/motion'
import { useTheme } from '../../theme/ThemeProvider'
import type { Feature, Garden, Plant } from '../../services/garden'
import { BOX, PlantArt, PlantDefs } from './plants'

export type Time = 'dawn' | 'day' | 'dusk' | 'night'
export const timeNow = (h = new Date().getHours()): Time => (h < 5 || h >= 20 ? 'night' : h < 8 ? 'dawn' : h < 17 ? 'day' : 'dusk')
/** The sky follows the site's theme: the day theme always has the sun (warmer at dawn and dusk), the night theme has the moon. */
export const skyFor = (theme: 'day' | 'night', h = new Date().getHours()): Time => (theme === 'night' ? 'night' : h >= 5 && h < 8 ? 'dawn' : h >= 17 && h < 20 ? 'dusk' : 'day')

/* two compositions of the same garden: a wide one, and a tall one for phones */
type Lay = { W: number; H: number; HZ: number; rows: { y: number; s: number; x0: number; x1: number; b: number }[]; oak: [number, number, number]; pond: [number, number, number]; line: [number, number, number, number]; sun: Record<Time, [number, number]> }
const WIDE: Lay = {
  W: 900, H: 440, HZ: 196,
  rows: [{ y: 284, s: 0.84, x0: 176, x1: 724, b: 8 }, { y: 342, s: 0.98, x0: 96, x1: 804, b: 11 }, { y: 408, s: 1.14, x0: 40, x1: 860, b: 13 }],
  oak: [92, 276, 1.06], pond: [792, 252, 0.86], line: [150, 112, 836, 104],
  sun: { dawn: [186, 128], day: [716, 66], dusk: [720, 128], night: [716, 72] },
}
const TALL: Lay = {
  W: 520, H: 600, HZ: 236,
  rows: [{ y: 372, s: 1.02, x0: 62, x1: 458, b: 8 }, { y: 460, s: 1.18, x0: 40, x1: 480, b: 10 }, { y: 560, s: 1.36, x0: 26, x1: 494, b: 11 }],
  oak: [84, 326, 1.12], pond: [414, 304, 0.88], line: [128, 146, 486, 134],
  sun: { dawn: [130, 150], day: [398, 84], dusk: [400, 150], night: [394, 88] },
}

const SKY: Record<Time, { sky: [string, string, string]; mt: [string, string, string]; far: string; near: string; tree: string; wall: [string, string]; meadow: [string, string]; soil: [string, string]; brick: [string, string]; blade: [string, string]; ink: string; veil: string }> = {
  dawn: { sky: ['#e9b8a0', '#f6d3b4', '#fdeeda'], mt: ['#c7a9a6', '#ae908f', '#fff1e4'], far: '#c3bfa0', near: '#9fae83', tree: '#6f8763', wall: ['#ecd3b4', '#cda681'], meadow: ['#b3c088', '#83a068'], soil: ['#8a5a41', '#5f3c2b'], brick: ['#d08a63', '#a35d3f'], blade: ['#8fae6c', '#5d8252'], ink: '#5b4636', veil: 'linear-gradient(rgba(246,190,140,.14),rgba(246,190,140,.04))' },
  day: { sky: ['#a9cdd0', '#d5e4da', '#fbf0de'], mt: ['#a7bfc4', '#8ca8b0', '#ffffff'], far: '#b7cbaa', near: '#93b381', tree: '#5f8a66', wall: ['#f3e3c8', '#d6b996'], meadow: ['#a9c685', '#74a062'], soil: ['#8a5a41', '#5f3c2b'], brick: ['#cf8259', '#a4583a'], blade: ['#86b06a', '#4f8152'], ink: '#3c4a3e', veil: '' },
  dusk: { sky: ['#3d3f69', '#a5698a', '#f3ab7c'], mt: ['#7a6488', '#5d4d74', '#f7c9ad'], far: '#6d6580', near: '#54695f', tree: '#3a5148', wall: ['#c99a80', '#8d6660'], meadow: ['#6d8763', '#496a50'], soil: ['#74493a', '#4c2f27'], brick: ['#a9654c', '#7b4336'], blade: ['#6a8a5e', '#3f6048'], ink: '#f3e4d4', veil: 'linear-gradient(rgba(70,40,80,.16),rgba(60,36,70,.24))' },
  night: { sky: ['#0b1222', '#182443', '#31446a'], mt: ['#33456a', '#26365a', '#a9bbdc'], far: '#28394f', near: '#20372f', tree: '#182b27', wall: ['#55637a', '#3a4760'], meadow: ['#30513f', '#1d3a2e'], soil: ['#4b3329', '#31211b'], brick: ['#74493c', '#4f3029'], blade: ['#3a6049', '#234235'], ink: '#dfe6f5', veil: 'linear-gradient(rgba(11,18,40,.34),rgba(11,18,40,.42))' },
}

/** A steady random number from a seed, for things that should look scattered but never move between visits. */
const r = (n: number) => { const x = Math.sin(n * 91.345 + 47.853) * 43758.5453; return x - Math.floor(x) }
const NAME: Record<Plant['species'], string> = { lavender: 'Lavender', tulip: 'Tulip', bell: 'Moon bells', tree: 'Small tree' }

/** Where a plant stands. The terraces bow toward you, so the middle of each row sits a little lower. */
function place(p: Plant, L: Lay) {
  const R = L.rows[p.row], x = R.x0 + 14 + p.x * (R.x1 - R.x0 - 28), u = (x / L.W) * 2 - 1
  return { x, y: R.y + R.b * (1 - u * u) + (r(p.id + 17) - 0.5) * 9, s: R.s * (0.9 + p.seed * 0.24) * (L === TALL ? 0.92 : 1) }
}

export function GardenScene({ g, compact = false, time, picked, onPick, tag }: {
  g: Garden; compact?: boolean; time?: Time; picked?: number | null; onPick?: (p: Plant | null) => void
  /** what to show above the plant that is picked */
  tag?: ReactNode
}) {
  const reducePref = !!useReducedMotion()
  const { theme } = useTheme()
  const ref = useRef<HTMLDivElement>(null)
  // nothing in the garden moves while it is off screen
  const inView = useInView(ref, { margin: '80px' })
  const reduce = reducePref || !inView
  const t = time ?? skyFor(theme)
  const L = PHONE && !compact ? TALL : WIDE
  const dark = t === 'night' || t === 'dusk'
  const has = (f: Feature) => g.features.includes(f)
  const plants = useMemo(() => [...g.plants].sort((a, b) => a.row - b.row || a.x - b.x), [g.plants])
  const id = compact ? 'gc' : 'gs'
  const pickedPlant = picked == null ? null : plants.find((p) => p.id === picked) ?? null

  // the layers slide a little against each other as the pointer moves, for depth
  const drift = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || reduce || !ref.current) return
    const b = ref.current.getBoundingClientRect(), u = (e.clientX - b.left) / b.width - 0.5
    ref.current.querySelectorAll<HTMLElement>('[data-depth]').forEach((el) => { el.style.transform = `translate3d(${(-u * Number(el.dataset.depth)).toFixed(1)}px,0,0)` })
  }
  // whichever plant is nearest to the finger or the pointer, so small plants are as easy to touch as big ones
  const nearest = useCallback((e: { clientX: number; clientY: number }) => {
    const b = ref.current!.getBoundingClientRect(), x = ((e.clientX - b.left) / b.width) * L.W, y = ((e.clientY - b.top) / b.height) * L.H
    let best: Plant | null = null, d = 46
    for (const p of plants) { const q = place(p, L), k = Math.hypot(x - q.x, (y - (q.y - (14 + p.stage * 12) * q.s)) * 0.8); if (k < d) { d = k; best = p } }
    return best
  }, [plants, L])
  const last = useRef<number | null>(null)
  const hover = (e: PointerEvent) => { drift(e); if (!onPick || e.pointerType !== 'mouse') return; const n = nearest(e); if ((n?.id ?? null) !== last.current) { last.current = n?.id ?? null; onPick(n) } }
  const leave = (e: PointerEvent) => { if (e.pointerType !== 'mouse') return; last.current = null; onPick?.(null); ref.current?.querySelectorAll<HTMLElement>('[data-depth]').forEach((el) => { el.style.transform = '' }) }
  // one stop for the Tab key, then the arrow keys walk along the plants
  const keys = (e: KeyboardEvent, i: number) => {
    const rtl = document.documentElement.dir === 'rtl', step = e.key === 'ArrowRight' ? (rtl ? -1 : 1) : e.key === 'ArrowLeft' ? (rtl ? 1 : -1) : e.key === 'ArrowDown' ? 1 : e.key === 'ArrowUp' ? -1 : 0
    if (e.key === 'Escape') { onPick?.(null); return }
    if (!step) return
    e.preventDefault(); ref.current?.querySelectorAll<HTMLElement>('[data-plant]')[Math.max(0, Math.min(plants.length - 1, i + step))]?.focus()
  }
  const tabStop = pickedPlant?.id ?? plants[0]?.id

  return (
    <div ref={ref} dir="ltr" className={`garden relative w-full overflow-hidden select-none${inView ? '' : ' g-still'}`} style={{ aspectRatio: `${L.W} / ${L.H}` }}
      role={onPick ? 'group' : 'img'} onPointerMove={hover} onPointerLeave={leave} onClick={onPick ? (e) => { const n = nearest(e); last.current = n?.id ?? null; onPick(n) } : undefined}
      aria-label={g.days ? `Your garden after ${g.days} ${g.days === 1 ? 'day' : 'days'} of care, with ${g.plants.length} ${g.plants.length === 1 ? 'plant' : 'plants'}` : 'An empty bed of soil, waiting for its first seed'}>
      <PlantDefs />
      <SkyLayer L={L} t={t} id={id} reduce={reduce} />
      <Far L={L} t={t} />
      <Ground L={L} t={t} id={id} path={has('path')} />
      {has('pond') && <Pond L={L} id={id} reduce={reduce} dark={dark} />}
      {has('oak') && <Oak L={L} dark={dark} reduce={reduce} />}

      {/* plants, back row first */}
      {plants.map((p, i) => {
        const q = place(p, L), on = picked === p.id
        return (
          <div key={p.id} data-plant={onPick ? '' : undefined} className="pointer-events-none absolute outline-none focus-visible:[&>span]:opacity-70"
            tabIndex={onPick ? (p.id === tabStop ? 0 : -1) : undefined} role={onPick ? 'button' : undefined} aria-label={onPick ? NAME[p.species] : undefined}
            onFocus={onPick ? (e) => { if (e.currentTarget.matches(':focus-visible')) onPick(p) } : undefined} onKeyDown={onPick ? (e) => keys(e, i) : undefined}
            style={{ left: `${((q.x - (BOX.w / 2) * q.s) / L.W) * 100}%`, top: `${((q.y - BOX.up * q.s) / L.H) * 100}%`, width: `${((BOX.w * q.s) / L.W) * 100}%`, aspectRatio: `${BOX.w} / ${BOX.h}` }}>
            {/* its shadow, falling away from the light, and a soft light under the plant you are looking at */}
            <i aria-hidden className="absolute left-[34%] top-[88.6%] h-[5%] w-[46%] rounded-[50%] bg-black/25" />
            <span aria-hidden className={`absolute left-[8%] top-[83%] h-[14%] w-[84%] rounded-[50%] bg-[radial-gradient(closest-side,rgba(255,227,163,.95),transparent)] transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'}`} />
            <div className="h-full w-full origin-[50%_91.5%] transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]" style={{ transform: `scale(${on ? 1.12 : 1}) rotate(${((p.seed - 0.5) * 7).toFixed(1)}deg)` }}>
              <div key={p.stage} className={reducePref ? 'h-full w-full' : 'g-pop h-full w-full'} style={{ animationDelay: `${(0.1 + (q.x / L.W) * 0.7).toFixed(2)}s` }}>
                <div className={`h-full w-full${reducePref ? '' : ' g-sway'}`} style={{ animationDelay: `${(-p.seed * 6).toFixed(2)}s`, animationDuration: `${(5 + p.seed * 3).toFixed(2)}s` }}><PlantArt p={p} dark={dark} /></div>
              </div>
            </div>
            {p.fresh && !reduce && <Sparkle />}
            {p.species === 'lavender' && p.stage >= 3 && p.seed > 0.55 && !dark && !reduce && <Bee seed={p.seed} />}
          </div>
        )
      })}

      {/* evening settles over everything except what gives light */}
      {SKY[t].veil && <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: SKY[t].veil, top: `${(L.HZ / L.H) * 82}%`, maskImage: 'linear-gradient(transparent,#000 22%)', WebkitMaskImage: 'linear-gradient(transparent,#000 22%)' }} />}
      <Front L={L} t={t} />
      {has('lanterns') && <Lanterns L={L} id={id} reduce={reduce} dark={dark} />}
      {has('butterflies') && (dark
        ? Array.from({ length: 11 }, (_, k) => <Firefly key={k} k={k} L={L} reduce={reduce} />)
        : [0, 1, 2].map((k) => <Butterfly key={k} i={k} L={L} reduce={reduce} />))}

      {!g.days && <p className="serif pointer-events-none absolute inset-x-6 text-center text-[1.35rem] leading-snug text-balance sm:text-[1.7rem]" style={{ top: `${(L.HZ / L.H) * 108 + 4}%`, color: t === 'dusk' || t === 'night' ? '#f3e4d4' : '#2f4a35' }}>Your first day of practice plants a seed here</p>}

      {pickedPlant && tag && (() => {
        const q = place(pickedPlant, L), tall = (pickedPlant.stage === 0 ? 30 : 34 + pickedPlant.stage * 18) * q.s, left = (q.x / L.W) * 100
        return <div className="pointer-events-none absolute z-10" style={{ left: `${left}%`, top: `${((q.y - tall) / L.H) * 100}%`, transform: `translate(${-Math.min(88, Math.max(12, left))}%, -100%)` }}>{tag}</div>
      })()}
    </div>
  )
}

/* ── sky ─────────────────────────────────────────────── */
const Layer = ({ depth, children, className = '' }: { depth: number; children: ReactNode; className?: string }) => (
  <div aria-hidden data-depth={depth} className={`g-layer pointer-events-none absolute inset-0 ${className}`}>{children}</div>
)
const pct = (n: number, of: number) => `${(n / of) * 100}%`

const SkyLayer = memo(function SkyLayer({ L, t, id, reduce }: { L: Lay; t: Time; id: string; reduce: boolean }) {
  const c = SKY[t], [sx, sy] = L.sun[t], R = 210
  const box = (x: number, y: number, w: number, h = w): CSSProperties => ({ left: pct(x - w / 2, L.W), top: pct(y - h / 2, L.H), width: pct(w, L.W), aspectRatio: `${w} / ${h}` })
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(${c.sky[0]}, ${c.sky[1]} ${(L.HZ / L.H) * 62}%, ${c.sky[2]} ${(L.HZ / L.H) * 100}%)` }}>
      {(t === 'night' || t === 'dusk') && (
        <svg viewBox={`0 0 ${L.W} ${L.H}`} className="absolute inset-0 h-full w-full">
          {Array.from({ length: t === 'night' ? 46 : 12 }, (_, k) => <circle key={k} cx={r(k + 500) * L.W} cy={r(k + 600) * (L.HZ - 50)} r={r(k + 7) > 0.86 ? 1.5 : 0.8} fill="#fff" opacity={0.3 + r(k + 11) * 0.5} />)}
        </svg>
      )}
      {t === 'night' && Array.from({ length: 12 }, (_, k) => (
        <i key={k} className={`absolute rounded-full bg-white${reduce ? '' : ' g-twinkle'}`} style={{ left: `${r(k) * 100}%`, top: pct(r(k + 99) * (L.HZ - 70), L.H), width: r(k + 7) > 0.7 ? 3 : 2, height: r(k + 7) > 0.7 ? 3 : 2, animationDelay: `${-r(k + 3) * 6}s`, animationDuration: `${3 + r(k + 5) * 4}s` }} />
      ))}
      {t !== 'night' ? (<>
        <i className="absolute rounded-full" style={{ ...box(sx, sy, R * 1.5), background: `radial-gradient(closest-side, ${t === 'dusk' ? 'rgba(255,170,110,.75)' : 'rgba(255,240,196,.95)'}, transparent)` }} />
        {/* Kiran's sun, small and far away: long and short beams that turn very slowly */}
        <svg viewBox="-50 -50 100 100" className={`absolute${reduce ? '' : ' g-spin'}`} style={box(sx, sy, 100)}>
          {Array.from({ length: 16 }, (_, k) => <path key={k} transform={`rotate(${k * 22.5})`} d={`M-2.8 -31 Q-1.4 ${k % 2 ? -37 : -42} 0 ${k % 2 ? -40 : -47} Q1.4 ${k % 2 ? -37 : -42} 2.8 -31 Z`} fill="#f3a63a" opacity=".92" />)}
        </svg>
        <svg viewBox="-50 -50 100 100" className="absolute" style={box(sx, sy, 100)}>
          <defs><radialGradient id={`${id}-sun`} cx=".38" cy=".32" r=".75"><stop offset="0" stopColor="#fff6d6" /><stop offset=".5" stopColor="#fbc457" /><stop offset="1" stopColor="#ec9330" /></radialGradient></defs>
          <circle r="26" fill={`url(#${id}-sun)`} />
        </svg>
      </>) : (<>
        <i className="absolute rounded-full" style={{ ...box(sx, sy, R), background: 'radial-gradient(closest-side, rgba(200,216,255,.32), transparent)' }} />
        <svg viewBox="-50 -50 100 100" className="absolute" style={box(sx, sy, 100)}>
          <circle r="25" fill="#dfe6f8" opacity=".09" /><path d="M8 -24 A 26 26 0 1 0 8 24 A 20 20 0 1 1 8 -24 Z" fill="#f6efd9" /><circle cx="-21.5" cy="-4" r="2.2" fill="#ddd2b4" opacity=".7" /><circle cx="-19" cy="7" r="1.5" fill="#ddd2b4" opacity=".7" />
        </svg>
      </>)}
      {[[0.14, 0.2, 1, 78], [0.5, 0.34, 0.74, 96], [0.74, 0.12, 0.62, 88]].map(([x, y, s, d], k) => (
        <div key={k} className={`absolute${reduce ? '' : ' g-cloud'}`} style={{ left: `${x * 100}%`, top: pct(y * L.HZ, L.H), width: pct(150 * s, L.W), animationDuration: `${d}s`, animationDelay: `${-k * 21}s`, opacity: t === 'night' ? 0.13 : t === 'dusk' ? 0.55 : 0.95 }}>
          <svg viewBox="0 0 150 56" className="block w-full overflow-visible">
            <path d="M14 50 Q0 50 2 40 Q4 31 16 32 Q18 18 34 20 Q42 3 62 8 Q78 -2 92 14 Q108 10 114 25 Q132 22 138 35 Q150 36 147 45 Q145 51 134 50z" fill={t === 'dusk' ? '#f0b39a' : t === 'dawn' ? '#fff0e0' : '#fff'} />
            <path d="M14 50 Q0 50 2 40 Q20 46 46 41 Q74 47 100 41 Q126 47 147 42 Q147 51 134 50z" fill={t === 'dusk' ? '#a86d86' : t === 'dawn' ? '#f0c5ab' : '#cfdfe0'} opacity=".7" />
          </svg>
        </div>
      ))}
      {t !== 'night' && !reduce && [0, 1].map((k) => (
        <div key={k} className="g-bird absolute left-0 w-full" style={{ top: pct(L.HZ * (0.42 + k * 0.14), L.H), animationDelay: `${k * 9 + 3}s`, animationDuration: `${26 + k * 6}s` }}>
          <svg viewBox="0 0 34 14" className="block w-[26px]"><path d="M1 8 Q5 2 9 7 Q13 2 17 8 M17 4 Q20 0 23 4 Q26 0 29 5" stroke={t === 'dusk' ? '#2e2a45' : '#4a5650'} strokeWidth="1.6" fill="none" strokeLinecap="round" /></svg>
        </div>
      ))}
    </div>
  )
})

/* ── mountains, hills, the wall ──────────────────────── */
const Far = memo(function Far({ L, t }: { L: Lay; t: Time }) {
  const { W, H, HZ } = L, c = SKY[t], dark = t === 'night' || t === 'dusk'
  const peaks: [number, number, number][] = [[-0.02, 62, 0.2], [0.17, 104, 0.2], [0.34, 74, 0.17], [0.52, 126, 0.23], [0.7, 82, 0.18], [0.86, 110, 0.21], [1.04, 70, 0.18]]
  const k = L === TALL ? 0.92 : 0.86
  const box = `0 0 ${W} ${H}`
  return (<>
    <Layer depth={5}><svg viewBox={box} className="absolute inset-0 h-full w-full overflow-visible">
      {peaks.map(([fx, h0, fw], i) => {
        const x = fx * W, h = h0 * k, w = fw * W * (L === TALL ? 1.25 : 1), y = HZ - 14, top = y - h
        // a lit face, a face in shade, and snow that runs down the ridges
        return (
          <g key={i}>
            <path d={`M${x - w} ${y + 20} L${x - w * 0.42} ${top + h * 0.5} L${x - w * 0.2} ${top + h * 0.2} L${x} ${top} L${x + w * 0.24} ${top + h * 0.3} L${x + w * 0.5} ${top + h * 0.52} L${x + w} ${y + 20}z`} fill={c.mt[0]} />
            <path d={`M${x} ${top} L${x + w * 0.24} ${top + h * 0.3} L${x + w * 0.5} ${top + h * 0.52} L${x + w} ${y + 20} L${x + w * 0.1} ${y + 20} L${x + w * 0.14} ${top + h * 0.6} L${x - w * 0.02} ${top + h * 0.36}z`} fill={c.mt[1]} opacity=".75" />
            <path d={`M${x} ${top} L${x - w * 0.2} ${top + h * 0.2} L${x - w * 0.27} ${top + h * 0.34} L${x - w * 0.15} ${top + h * 0.29} L${x - w * 0.09} ${top + h * 0.42} L${x - w * 0.01} ${top + h * 0.3} L${x + w * 0.09} ${top + h * 0.4} L${x + w * 0.14} ${top + h * 0.29} L${x + w * 0.24} ${top + h * 0.3}z`} fill={c.mt[2]} opacity={dark ? 0.62 : 0.92} />
          </g>
        )
      })}
      <rect x="-20" y={HZ - 66} width={W + 40} height="76" fill={`url(#mist-${t})`} />
      <defs><linearGradient id={`mist-${t}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.sky[2]} stopOpacity="0" /><stop offset="1" stopColor={c.sky[2]} stopOpacity={dark ? 0.5 : 0.85} /></linearGradient></defs>
    </svg></Layer>
    <Layer depth={9}><svg viewBox={box} className="absolute inset-0 h-full w-full overflow-visible">
      <path d={`M-20 ${HZ - 24} C ${W * 0.12} ${HZ - 58} ${W * 0.26} ${HZ - 44} ${W * 0.38} ${HZ - 28} S ${W * 0.64} ${HZ - 62} ${W * 0.8} ${HZ - 36} S ${W * 0.96} ${HZ - 34} ${W + 20} ${HZ - 44} V ${HZ + 30} H-20 Z`} fill={c.far} />
      {Array.from({ length: 16 }, (_, i) => { const x = r(i + 70) * W, y = HZ - 28 - r(i + 71) * 8; return <ellipse key={i} cx={x} cy={y} rx={4 + r(i) * 5} ry={3.5 + r(i + 2) * 3.4} fill={c.tree} opacity=".34" /> })}
      <path d={`M-20 ${HZ - 4} C ${W * 0.17} ${HZ - 32} ${W * 0.32} ${HZ - 8} ${W * 0.47} ${HZ - 14} S ${W * 0.78} ${HZ - 36} ${W + 20} ${HZ - 10} V ${HZ + 40} H-20 Z`} fill={c.near} />
      <Pavilion x={W * (L === TALL ? 0.5 : 0.47)} y={HZ + 8} c={c} lit={dark} />
      {/* cypresses and round trees stand along the wall */}
      {[0.05, 0.1, 0.3, 0.36, 0.6, 0.655, 0.72, 0.93, 0.97].map((fx, i) => {
        const x = fx * W, h = 26 + r(i + 30) * 20, y = HZ + 6
        return i % 3 === 2
          ? <g key={i}><rect x={x - 1.4} y={y - 12} width="2.8" height="14" fill={c.wall[1]} opacity=".9" /><circle cx={x} cy={y - 20} r="12" fill={c.tree} /><circle cx={x - 3.5} cy={y - 23} r="7" fill="#fff" opacity=".1" /></g>
          : <g key={i}><path d={`M${x} ${y - h - 12} Q${x + 8} ${y - h * 0.5} ${x + 5.4} ${y} H${x - 5.4} Q${x - 8} ${y - h * 0.5} ${x} ${y - h - 12}z`} fill={c.tree} /><path d={`M${x} ${y - h - 10} Q${x - 6} ${y - h * 0.5} ${x - 4} ${y - 2}`} stroke="#fff" strokeOpacity=".14" strokeWidth="2" fill="none" /></g>
      })}
      {/* the old garden wall: a run of small pointed arches */}
      <rect x="-20" y={HZ} width={W + 40} height="17" fill={c.wall[0]} /><rect x="-20" y={HZ - 3} width={W + 40} height="4.4" rx="1" fill={c.wall[1]} />
      {Array.from({ length: Math.ceil((W + 40) / 19) }, (_, i) => { const x = -14 + i * 19; return <path key={i} d={`M${x} ${HZ + 17} V${HZ + 9} Q${x} ${HZ + 5.4} ${x + 6} ${HZ + 3.4} Q${x + 12} ${HZ + 5.4} ${x + 12} ${HZ + 9} V${HZ + 17}z`} fill={c.wall[1]} opacity=".55" /> })}
    </svg></Layer>
  </>)
})

function Pavilion({ x, y, c, lit }: { x: number; y: number; c: (typeof SKY)[Time]; lit: boolean }) {
  const arch = (cx: number, w: number, h: number) => `M${cx - w} ${y} V${y - h * 0.62} Q${cx - w} ${y - h * 0.86} ${cx} ${y - h} Q${cx + w} ${y - h * 0.86} ${cx + w} ${y - h * 0.62} V${y}z`
  const inside = lit ? '#ffcf86' : c.wall[1]
  return (
    <g>
      <path d={`M${x} ${y - 70} V${y - 62}`} stroke={c.wall[1]} strokeWidth="1.6" /><circle cx={x} cy={y - 71} r="1.6" fill="#e0a24a" />
      <path d={`M${x - 15} ${y - 40} Q${x - 19} ${y - 54} ${x} ${y - 63} Q${x + 19} ${y - 54} ${x + 15} ${y - 40}z`} fill={c.wall[0]} /><path d={`M${x + 2} ${y - 62} Q${x + 19} ${y - 54} ${x + 15} ${y - 40} H${x + 7} Q${x + 11} ${y - 52} ${x + 2} ${y - 62}z`} fill={c.wall[1]} opacity=".7" />
      {[-31, 31].map((d) => <g key={d}><path d={`M${x + d - 6} ${y - 40} Q${x + d - 7.4} ${y - 47} ${x + d} ${y - 52} Q${x + d + 7.4} ${y - 47} ${x + d + 6} ${y - 40}z`} fill={c.wall[0]} /><circle cx={x + d} cy={y - 53} r="1.2" fill="#e0a24a" /></g>)}
      <rect x={x - 42} y={y - 41} width="84" height="41" fill={c.wall[0]} /><rect x={x - 45} y={y - 42.5} width="90" height="4.4" rx="1" fill={c.wall[1]} />
      <path d={arch(x, 10, 33)} fill={inside} opacity={lit ? 0.95 : 0.8} />{[-27, 27].map((d) => <path key={d} d={arch(x + d, 7, 27)} fill={inside} opacity={lit ? 0.75 : 0.62} />)}
      <path d={`M${x - 42} ${y - 1} H${x + 42}`} stroke={c.wall[1]} strokeWidth="3" />
    </g>
  )
}

/* ── the meadow and the three terraces ───────────────── */
const Ground = memo(function Ground({ L, t, id, path }: { L: Lay; t: Time; id: string; path: boolean }) {
  const { W, H, HZ, rows } = L, c = SKY[t], y0 = HZ + 14
  const dark = t === 'night' || t === 'dusk'
  return (
    <Layer depth={0}><svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full">
      <defs>
        <linearGradient id={`${id}-meadow`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.meadow[0]} /><stop offset="1" stopColor={c.meadow[1]} /></linearGradient>
        <linearGradient id={`${id}-soil`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.soil[0]} /><stop offset="1" stopColor={c.soil[1]} /></linearGradient>
        <linearGradient id={`${id}-brick`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c.brick[0]} /><stop offset="1" stopColor={c.brick[1]} /></linearGradient>
      </defs>
      <path d={`M0 ${H} V ${y0} Q ${W / 4} ${y0 - 6} ${W / 2} ${y0} T ${W} ${y0 - 1} V ${H} Z`} fill={`url(#${id}-meadow)`} />
      {/* mown bands and wild flowers in the grass */}
      {[0, 1, 2, 3].map((k) => <path key={k} d={`M0 ${y0 + 16 + k * 34} Q ${W / 2} ${y0 + 34 + k * 38} ${W} ${y0 + 14 + k * 34}`} stroke="#fff" strokeOpacity=".07" strokeWidth={9 + k * 4} fill="none" />)}
      {Array.from({ length: L === TALL ? 70 : 90 }, (_, k) => {
        const x = r(k + 800) * W, y = y0 + 10 + r(k + 820) * (H - y0 - 14), s = 0.6 + ((y - y0) / (H - y0)) * 0.9
        return k % 3 === 0
          ? <circle key={k} cx={x} cy={y} r={1.5 * s} fill={['#fff6e2', '#f7c27a', '#f2a7a0'][k % 9 / 3 | 0]} opacity={dark ? 0.35 : 0.85} />
          : <path key={k} d={`M${x} ${y} q${-1.5 * s} ${-4 * s} ${-3 * s} ${-6 * s} M${x} ${y} q0 ${-5 * s} ${0.6 * s} ${-8 * s} M${x} ${y} q${1.5 * s} ${-3.6 * s} ${3.4 * s} ${-5.4 * s}`} stroke={c.blade[k % 2]} strokeWidth="1.1" fill="none" strokeLinecap="round" opacity=".7" />
      })}
      {rows.map((R, k) => {
        const m = 22, a = R.x0 - m, b = R.x1 + m, top = R.y - 25 * R.s, bot = R.y + 13, e = R.b * 2, wall = 9 + k * 2.4, sl = 26 + k * 4
        const bow = (y: number, xa: number, xb: number, back = false) => (back ? `Q${W / 2} ${y + e * 1.05} ${xa} ${y}` : `M${xa} ${y} Q${W / 2} ${y + e * 1.05} ${xb} ${y}`)
        const n = Math.round((b - a) / (17 + k * 3))
        const at = (u: number) => { const x = a + 4 + u * (b - a - 8); return [x, bot + e * 1.05 * 2 * u * (1 - u)] as const }
        return (
          <g key={k}>
            <path d={`${bow(bot + wall + 6, a + 2, b - 2)} V${bot} ${bow(bot, a, b, true)}z`} fill="#000" opacity=".16" />
            {/* the soil: a flat bed seen from a little above, with bricks along the back and sides too */}
            <path d={`${bow(top, a + sl, b - sl)} L${b} ${bot} ${bow(bot, a, b, true)}z`} fill={`url(#${id}-soil)`} stroke={c.brick[1]} strokeWidth={5 + k} strokeLinejoin="round" />
            <path d={bow(top - 1, a + sl, b - sl)} stroke={c.brick[0]} strokeWidth="2" strokeDasharray={`${9 + k * 2} 1.6`} fill="none" />
            <path d={bow(top + 4 + k, a + sl + 3, b - sl - 3)} stroke="#000" strokeOpacity=".2" strokeWidth={4 + k} fill="none" />
            {/* turned earth: small crumbs in loose rows, a few pebbles, a few seedlings of clover */}
            {Array.from({ length: L === TALL ? 74 : 110 }, (_, i) => {
              const row = i % 4, u = r(i * 3 + k * 50 + 40), v = (row + 0.5 + (r(i + k * 50 + 60) - 0.5) * 0.7) / 4, x = a + sl + 8 + u * (b - a - sl * 2 - 16), y = top + 7 + v * (bot - top - 11) + e * 1.05 * 2 * u * (1 - u), q = (1.3 + r(i) * 2.4) * R.s
              return i % 17 === 0 ? <path key={i} d={`M${x} ${y} q-4 -1 -5 -5 q4 0 5 5 q1 -4 5 -5 q-1 5 -5 5z`} fill={c.blade[i % 2]} opacity=".85" />
                : i % 9 === 0 ? <ellipse key={i} cx={x} cy={y} rx={q} ry={q * 0.62} fill="#e9d6bd" opacity={dark ? 0.16 : 0.42} />
                : <path key={i} d={`M${x - q * 1.7} ${y} Q${x - q * 0.4} ${y - q * 1.1} ${x + q * 1.7} ${y} Q${x} ${y + q * 0.8} ${x - q * 1.7} ${y}z`} fill={i % 2 ? '#000' : '#ffdcb8'} opacity={i % 2 ? 0.17 : 0.13} />
            })}
            {/* a low brick edge */}
            <path d={bow(bot + wall / 2, a, b)} stroke={c.brick[1]} strokeWidth={wall} fill="none" />
            {Array.from({ length: n }, (_, i) => { const [x1, y1] = at((i + 0.06) / n), [x2, y2] = at((i + 0.94) / n); return <path key={i} d={`M${x1} ${y1 + 0.8} L${x2} ${y2 + 0.8} V${y2 + wall - 1.4} L${x1} ${y1 + wall - 1.4}z`} fill={`url(#${id}-brick)`} opacity={0.78 + r(i + k * 9) * 0.22} /> })}
            <path d={bow(bot + 0.6, a, b)} stroke="#fff" strokeOpacity={dark ? 0.12 : 0.3} strokeWidth="1.4" fill="none" />
            {/* moss and small leaves spill over it */}
            {Array.from({ length: 9 + k * 2 }, (_, i) => { const u = (i + r(i + k * 20)) / (9 + k * 2), [x, y] = at(u); return <g key={i} transform={`translate(${x} ${y + 1})`}><ellipse rx={7 + r(i) * 6} ry="2.8" fill={c.blade[0]} /><ellipse cx="2" cy="1.6" rx={4 + r(i + 4) * 4} ry="2.4" fill={c.blade[1]} /></g> })}
          </g>
        )
      })}
      {path && <Path L={L} dark={dark} />}
    </svg></Layer>
  )
})

/** Flat stones that wind in from the front and climb past the beds to the wall. */
function Path({ L, dark }: { L: Lay; dark: boolean }) {
  const { H, HZ } = L, tall = L === TALL
  const pts = tall
    ? [[250, 588], [300, 590], [352, 586], [402, 590], [452, 586], [500, 578], [512, 548], [508, 516], [512, 488], [506, 462], [508, 438], [500, 416], [496, 396], [490, 378], [482, 362], [470, 349], [454, 340], [434, 334], [410, 332], [384, 330], [358, 326], [334, 318], [316, 306], [304, 292], [294, 278], [286, 266], [278, 257]]
    : [[420, 432], [476, 434], [532, 432], [588, 434], [644, 431], [700, 433], [756, 430], [812, 431], [864, 424], [884, 402], [880, 380], [884, 360], [876, 342], [868, 326], [852, 312], [834, 301], [812, 293], [788, 288], [764, 284], [741, 278], [720, 270], [700, 262], [676, 255], [648, 249], [618, 244], [588, 239], [558, 234], [528, 229], [498, 224], [470, 220], [444, 217]]
  return <g>{pts.map(([x, y], k) => {
    const s = 0.34 + ((y - HZ) / (H - HZ)) * 0.78, w = (17 + r(k + 5) * 5) * s, h = 6.6 * s
    return <g key={k} transform={`rotate(${(r(k + 60) - 0.5) * 8} ${x} ${y})`}><ellipse cx={x} cy={y + 2.4 * s} rx={w + 1} ry={h} fill="#000" opacity=".2" /><ellipse cx={x} cy={y} rx={w} ry={h} fill={dark ? '#8d8a8c' : '#ddd0bb'} /><ellipse cx={x - w * 0.14} cy={y - h * 0.2} rx={w * 0.72} ry={h * 0.6} fill="#fff" opacity={dark ? 0.12 : 0.34} /></g>
  })}</g>
}

/** Grass and a few leaves right at the front, close enough to touch. */
const Front = memo(function Front({ L, t }: { L: Lay; t: Time }) {
  const { W, H } = L, c = SKY[t], n = L === TALL ? 44 : 70
  return (
    <Layer depth={-16}><svg viewBox={`0 0 ${W} ${H}`} className="absolute inset-0 h-full w-full overflow-visible">
      {Array.from({ length: n }, (_, k) => {
        const x = -10 + (k / (n - 1)) * (W + 20) + (r(k + 200) - 0.5) * 10, edge = Math.abs(x / W - 0.5) * 2, h = 5 + r(k + 300) * 9 + edge ** 5 * 40, b = (r(k + 9) - 0.5) * 14
        return <path key={k} d={`M${x - 2} ${H + 2} Q${x + b * 0.2} ${H - h * 0.6} ${x + b} ${H - h} Q${x + b * 0.4 + 2} ${H - h * 0.5} ${x + 2.4} ${H + 2}z`} fill={c.blade[k % 2]} />
      })}
    </svg></Layer>
  )
})

/* ── creatures ───────────────────────────────────────── */
const Sparkle = () => (
  <div aria-hidden className="absolute left-1/2 top-[70%]">
    {Array.from({ length: 7 }, (_, k) => (
      <motion.i key={k} className="absolute size-1.5 rounded-full bg-[#ffd98a]" initial={{ opacity: 0, x: 0, y: 0 }}
        animate={{ opacity: [0, 1, 0], x: Math.cos(k * 0.9) * 30, y: -24 - Math.sin(k * 0.9) * 26 }} transition={{ duration: 1.5, delay: 0.9 + k * 0.06, repeat: 2, repeatDelay: 1.4 }} />
    ))}
  </div>
)
const Bee = ({ seed }: { seed: number }) => (
  <motion.div aria-hidden className="absolute left-[45%] top-[34%] w-[13%]" animate={{ x: [-10, 12, -6, -10], y: [0, -10, 6, 0] }} transition={{ duration: 5 + seed * 3, repeat: Infinity, ease: 'easeInOut' }}>
    <svg viewBox="-7 -7 14 12" className="block w-full overflow-visible"><ellipse cx="-1.6" cy="-3.4" rx="2.6" ry="3.4" fill="#fff" opacity=".8" transform="rotate(-20)" /><ellipse cx="2" cy="-3.4" rx="2.2" ry="3" fill="#fff" opacity=".7" transform="rotate(20)" /><ellipse rx="4.8" ry="3.3" fill="#f3b83e" /><path d="M-1.6 -3 Q-2.4 0 -1.6 3 M1.4 -3.1 Q.8 0 1.4 3.1" stroke="#3a2f22" strokeWidth="1.3" fill="none" /><circle cx="4" cy="-.4" r="1.7" fill="#3a2f22" /></svg>
  </motion.div>
)

function Butterfly({ i, L, reduce }: { i: number; L: Lay; reduce: boolean }) {
  const [a, b] = [['#f2a08a', '#c95f4a'], ['#f9cf86', '#d98a34'], ['#b7a3e0', '#7159a8']][i]
  const at = L === TALL ? [[0.24, 0.55], [0.56, 0.68], [0.78, 0.5]][i] : [[0.3, 0.52], [0.55, 0.66], [0.7, 0.46]][i]
  return (
    <motion.div aria-hidden className="pointer-events-none absolute w-[26px] sm:w-[30px]" style={{ left: `${at[0] * 100}%`, top: `${at[1] * 100}%` }} initial={{ x: 0, y: 0 }}
      animate={reduce ? undefined : { x: [0, 56, 18, -40, 0], y: [0, -26, -44, -12, 0], rotate: [8, 18, -6, -16, 8] }} transition={{ duration: 13 + i * 3, repeat: Infinity, ease: 'easeInOut' }}>
      <motion.div animate={reduce ? undefined : { scaleX: [1, 0.22, 1] }} transition={{ duration: 0.44, repeat: Infinity }}>
        <svg viewBox="-14 -13 28 26" className="block w-full overflow-visible">
          {[-1, 1].map((s) => (
            <g key={s} transform={`scale(${s} 1)`}>
              <path d="M1 0 Q3 -12 11 -11.5 Q14 -8 11 -3 Q7 1 1 0z" fill={a} stroke={b} strokeWidth=".9" /><path d="M1 0 Q8 0 9.5 4.6 Q9 10 5.4 10 Q2 8 1 0z" fill={b} />
              <circle cx="9.4" cy="-7.6" r="1.5" fill="#fff" opacity=".8" /><path d="M2 -1 Q5 -6 8 -8" stroke={b} strokeWidth=".7" fill="none" /><circle cx="6.2" cy="6" r="1.2" fill={a} />
            </g>
          ))}
        </svg>
      </motion.div>
      <svg viewBox="-14 -13 28 26" className="absolute inset-0 block w-full overflow-visible"><rect x="-1" y="-6" width="2" height="13" rx="1" fill="#3a3030" /><path d="M-.4 -6 Q-2 -10 -4 -11 M.4 -6 Q2 -10 4 -11" stroke="#3a3030" strokeWidth=".7" fill="none" /></svg>
    </motion.div>
  )
}

function Firefly({ k, L, reduce }: { k: number; L: Lay; reduce: boolean }) {
  const s = 14 + r(k + 40) * 14
  return (
    <motion.i aria-hidden className="pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,#fffbe0_0,#fffbe0_16%,rgba(255,226,140,.6)_24%,transparent)]" style={{ left: `${8 + r(k + 900) * 84}%`, top: pct(L.HZ + 20 + r(k + 950) * (L.H - L.HZ - 70), L.H), width: s, height: s }}
      initial={{ x: 0, y: 0, opacity: 0.5 }} animate={reduce ? undefined : { x: [0, 26, -14, 0], y: [0, -20, 8, 0], opacity: [0.2, 1, 0.4, 0.2] }} transition={{ duration: 6 + r(k) * 5, repeat: Infinity, ease: 'easeInOut', delay: r(k + 3) * 4 }} />
  )
}

/* ── milestones ──────────────────────────────────────── */
function Pond({ L, id, reduce, dark }: { L: Lay; id: string; reduce: boolean; dark: boolean }) {
  const [x, y, s] = L.pond, w = 216 * s, h = 92 * s
  const c = dark ? ['#4d7894', '#1b344c'] : ['#a9d3d8', '#4f8c9c']
  return (
    <div aria-hidden className="pointer-events-none absolute" style={{ left: pct(x - w / 2, L.W), top: pct(y - 62 * s, L.H), width: pct(w, L.W), aspectRatio: `${w} / ${h}` }}>
      <svg viewBox="-108 -62 216 92" className="absolute inset-0 h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`${id}-pond`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={c[0]} /><stop offset="1" stopColor={c[1]} /></linearGradient>
          <clipPath id={`${id}-water`}><ellipse rx="84" ry="17" /></clipPath>
        </defs>
        <ellipse cy="4" rx="100" ry="23" fill="#000" opacity=".14" />
        {/* round stones all the way along the edge */}
        {Array.from({ length: 30 }, (_, k) => { const a = (k / 30) * 6.283, q = 6 + r(k + 77) * 3; return <ellipse key={k} cx={Math.cos(a) * 91} cy={Math.sin(a) * 19 + 1} rx={q * 1.35} ry={q * 0.62} fill={dark ? ['#6d7482', '#565e6e'][k % 2] : ['#d9cfbd', '#bdb19c'][k % 2]} /> })}
        <ellipse rx="85" ry="17.4" fill={`url(#${id}-pond)`} />
        <g clipPath={`url(#${id}-water)`}>
          <path d="M-70 -9 Q-20 -15 40 -11" stroke="#fff" strokeOpacity=".45" strokeWidth="2.4" fill="none" strokeLinecap="round" /><path d="M-30 9 Q10 12 52 7" stroke="#fff" strokeOpacity=".2" strokeWidth="2" fill="none" strokeLinecap="round" />
          {[-44, 4, 42].map((cx, k) => (
            <motion.ellipse key={k} cx={cx} cy={k % 2 ? 5 : -3} rx="14" ry="2.8" fill="none" stroke="#fff" strokeOpacity=".55" animate={reduce ? undefined : { rx: [5, 26], opacity: [0.8, 0] }} transition={{ duration: 3.8, repeat: Infinity, delay: k * 1.25, ease: 'easeOut' }} />
          ))}
          {/* two fish */}
          {[0, 1].map((k) => (
            <motion.g key={k} initial={{ x: k ? 20 : -20 }} animate={reduce ? undefined : { x: k ? [44, -54, 44] : [-54, 48, -54], scaleX: k ? [-1, -1, 1, 1, -1] : [1, 1, -1, -1, 1] }} transition={{ duration: 15 + k * 4, repeat: Infinity, ease: 'easeInOut' }}>
              <g transform={`translate(0 ${k ? 8 : -5}) scale(${k ? 1 : 0.85})`} opacity=".92"><path d="M-9 0 Q-13 -5 -16 -4 Q-14 0 -16 4 Q-13 5 -9 0z" fill="#e2703a" /><path d="M-10 0 Q-3 -5.4 6 -2.8 Q9 -1.4 9.4 0 Q9 1.4 6 2.8 Q-3 5.4 -10 0z" fill="#f08a4b" /><path d="M-3 -3 Q1 -1 0 3 Q-4 2 -3 -3z M4 -2.6 Q6.6 -1 5 1.6z" fill="#fff4e6" /></g>
            </motion.g>
          ))}
        </g>
        {([[-58, 2, 1, 1], [54, 7, 0.86, 0], [16, -9, 0.7, 1]] as const).map(([lx, ly, q, bloom], k) => (
          <g key={k} transform={`translate(${lx} ${ly}) scale(${q})`}>
            <path d="M0 1 L13 -2.4 A13.6 5.4 0 1 0 12.6 3.4z" fill={dark ? '#3f7358' : '#6aa36f'} /><path d="M0 1 L-11 -1.6 M0 1 L-7 4.4 M0 1 L2 5.4 M0 1 L-2 -3.6" stroke="#fff" strokeOpacity=".22" strokeWidth=".8" />
            {!!bloom && <g transform="translate(-3 -2.6)">{[-58, -30, 30, 58, 0].map((a) => <path key={a} d="M0 0 Q-3.4 -5 0 -10.4 Q3.4 -5 0 0z" fill={a ? '#f7c1bc' : '#fde6e1'} transform={`rotate(${a})`} />)}<circle cy="-1.4" r="1.7" fill="#f2b84e" /></g>}
          </g>
        ))}
        {/* reeds at the edge */}
        {[[82, 38, 5], [90, 50, 9], [97, 34, 14], [75, 28, -3]].map(([rx, rh, lean], k) => <g key={k}><path d={`M${rx} 2 Q${rx + lean * 0.3} ${-rh * 0.6} ${rx + lean} ${-rh}`} stroke={dark ? '#4a765c' : '#5f8a62'} strokeWidth="2.2" fill="none" strokeLinecap="round" />{k < 3 && <ellipse cx={rx + lean} cy={-rh - 5} rx="2.7" ry="7" fill="#7a5237" />}</g>)}
        <path d="M70 4 Q64 -14 70 -26 Q74 -12 76 4z M100 6 Q108 -8 107 -20 Q99 -10 96 6z" fill={dark ? '#3f7358' : '#6aa36f'} />
      </svg>
    </div>
  )
}

function Oak({ L, reduce, dark }: { L: Lay; reduce: boolean; dark: boolean }) {
  const [x, y, s] = L.oak, w = 200 * s, h = 236 * s
  const leaf = dark ? ['#1b3b2c', '#28533c', '#3b6d4f'] : ['#2f6146', '#4a8159', '#86b574']
  const bark = dark ? '#453226' : '#6b4b35'
  const lobes: [number, number, number][] = [[0, -168, 50], [-46, -138, 38], [48, -142, 40], [-24, -196, 32], [28, -194, 32], [-66, -118, 24], [70, -120, 25], [2, -128, 38]]
  return (
    <div aria-hidden className="pointer-events-none absolute" style={{ left: pct(x - w / 2, L.W), top: pct(y - 228 * s, L.H), width: pct(w, L.W), aspectRatio: `${w} / ${h}` }}>
      <svg viewBox="-100 -228 200 236" className="absolute inset-0 h-full w-full overflow-visible">
        <ellipse cy="2" rx="62" ry="9" fill="#000" opacity=".18" />
        <path d="M-22 4 Q-10 -10 -9 -52 Q-8 -88 -12 -112 L12 -112 Q8 -84 10 -50 Q12 -10 24 4 Q12 0 6 4 Q0 -1 -6 4 Q-14 0 -22 4z" fill={bark} />
        <path d="M-4 -10 Q-1 -50 -4 -100 M4 -14 Q6 -56 3 -96" stroke="#000" strokeOpacity=".2" strokeWidth="1.6" fill="none" />
        <path d="M-6 -78 Q-32 -90 -48 -122 M6 -84 Q34 -92 58 -118" stroke={bark} strokeWidth="8" fill="none" strokeLinecap="round" />
        {lobes.map(([cx, cy, q], k) => <circle key={k} cx={cx} cy={cy + 3} r={q} fill={leaf[0]} />)}
        {lobes.map(([cx, cy, q], k) => <circle key={k} cx={cx - 3} cy={cy - 4} r={q * 0.88} fill={leaf[1]} />)}
        {lobes.map(([cx, cy, q], k) => <circle key={k} cx={cx - q * 0.24} cy={cy - q * 0.34} r={q * 0.5} fill={leaf[2]} opacity=".4" />)}
        {Array.from({ length: 64 }, (_, k) => { const [cx, cy, q] = lobes[k % lobes.length], a = r(k + 400) * 6.28, d = Math.sqrt(r(k + 480)) * q; return <path key={k} transform={`translate(${cx + Math.cos(a) * d} ${cy + Math.sin(a) * d}) rotate(${r(k) * 180}) scale(${1 + r(k + 8) * 0.7})`} d="M-3.4 0 Q0 -2.6 3.4 0 Q0 2.6 -3.4 0z" fill={k % 3 ? leaf[2] : leaf[0]} opacity=".6" /> })}
      </svg>
      {/* a swing on the lower branch */}
      <motion.div className="absolute left-[60%] top-[47%] w-[17%] origin-[50%_0%]" animate={reduce ? undefined : { rotate: [-6, 6, -6] }} transition={{ duration: 4.5, repeat: Infinity, ease: 'easeInOut' }}>
        <svg viewBox="0 0 34 92" className="block w-full overflow-visible"><path d="M5 0 V84 M29 0 V84" stroke="#e3d4b6" strokeWidth="1.7" /><rect x="0" y="82" width="34" height="6" rx="2" fill="#a9764d" /><rect x="0" y="82" width="34" height="2.2" rx="1" fill="#d8a878" /></svg>
      </motion.div>
    </div>
  )
}

function Lanterns({ L, id, reduce, dark }: { L: Lay; id: string; reduce: boolean; dark: boolean }) {
  const [x0, y0, x1, y1] = L.line, sag = L === TALL ? 46 : 52, n = L === TALL ? 7 : 11, base = L === TALL ? L.rows[0].y - 34 : L.rows[0].y - 8
  const at = (u: number) => [x0 + u * (x1 - x0), y0 + u * (y1 - y0) + sag * 4 * u * (1 - u)] as const
  const [mx, my] = [(x0 + x1) / 2, (y0 + y1) / 2 + sag * 2]
  const w = L === TALL ? 21 : 19
  return (<>
    <svg aria-hidden viewBox={`0 0 ${L.W} ${L.H}`} className="pointer-events-none absolute inset-0 h-full w-full">
      <defs><linearGradient id={`${id}-pole`} x1="0" x2="1" y1="0" y2="0"><stop offset="0" stopColor="#8a6749" /><stop offset="1" stopColor="#4f3a2c" /></linearGradient></defs>
      <path d={`M${x0} ${y0} Q ${mx} ${my} ${x1} ${y1}`} stroke={dark ? '#c9b48c' : '#6d5842'} strokeWidth="1.5" fill="none" opacity=".85" />
      <rect x={x1 - 2.6} y={y1 - 8} width="5.2" height={base - y1 + 8} rx="2" fill={`url(#${id}-pole)`} /><circle cx={x1} cy={y1 - 10} r="4" fill="#e0a24a" />
      <ellipse cx={x1} cy={base} rx="12" ry="3.4" fill="#000" opacity=".2" />
    </svg>
    {Array.from({ length: n }, (_, k) => {
      const [x, y] = at((k + 0.6) / (n + 0.2)), c = [['#ffe1a1', '#eaa23f'], ['#f9c3b4', '#d6705b'], ['#d9e6c6', '#7fa36c']][k % 3]
      return (
        <div key={k} aria-hidden className={`pointer-events-none absolute origin-top${reduce ? '' : ' g-sway-top'}`} style={{ left: pct(x - w / 2, L.W), top: pct(y, L.H), width: pct(w, L.W), animationDelay: `${-k * 0.7}s` }}>
          {dark && <motion.i className="absolute left-1/2 top-1/2 -ml-[180%] -mt-[180%] block aspect-square w-[360%] rounded-full bg-[radial-gradient(closest-side,rgba(255,214,140,.75),transparent)]" animate={reduce ? undefined : { opacity: [0.55, 1, 0.55] }} transition={{ duration: 3 + (k % 3), repeat: Infinity, delay: k * 0.4 }} />}
          <svg viewBox="0 0 20 32" className="relative block w-full overflow-visible">
            <path d="M10 0 V6" stroke="#6d5842" strokeWidth="1.2" /><rect x="6" y="5" width="8" height="2.6" rx="1" fill="#6d4a2f" />
            <path d="M6 7.6 H14 Q19 12 18.6 16 Q18 22 14 25 H6 Q2 22 1.4 16 Q1 12 6 7.6z" fill={dark ? c[0] : c[1]} /><path d="M8 7.6 Q5 16 8 25 M12 7.6 Q15 16 12 25" stroke={dark ? c[1] : c[0]} strokeWidth="1.1" fill="none" opacity=".8" />
            <rect x="6" y="24.4" width="8" height="2.4" rx="1" fill="#6d4a2f" /><path d="M10 26.6 V31.5" stroke={c[1]} strokeWidth="1.6" strokeLinecap="round" />
          </svg>
        </div>
      )
    })}
  </>)
}
