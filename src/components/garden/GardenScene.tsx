/* The garden, cut from the same paper as the home page: flat hills in layers, a plain round sun or moon, and nothing glossy.
   - Three hills carry the plants. Each plant is tucked in behind the ridge it stands on, and its stem and leaves are the
     colour of that hill, so the garden grows out of the landscape and not on top of it.
   - Every colour comes from one short list (the .garden rules in index.css), which is the site's own palette by day and night.
   - Milestones add butterflies (fireflies after dark), still water that holds the sun's reflection, like the logo, a path of
     flat stones, a great shade tree with a swing, and a string of paper lanterns.
   - Phones get their own taller picture, so plants are big enough to see and tap.
   How it stays light: the hills are still pictures, and only whole layers move (each plant, butterfly and lantern is its own
   layer), so the phone's graphics chip does the moving and nothing is redrawn. Everything rests while it is off screen. */
import { memo, useCallback, useMemo, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
import { useInView, useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { PHONE } from '../../utils/motion'
import { useTheme } from '../../theme/ThemeProvider'
import type { Feature, Garden, Plant } from '../../services/garden'
import { BOX, PlantArt } from './plants'

export type Time = 'dawn' | 'day' | 'dusk' | 'night'
/** The sky follows the site's theme: the day theme always has the sun (lower at dawn and dusk), the night theme has the moon. */
const skyFor = (theme: 'day' | 'night', h = new Date().getHours()): Time => (theme === 'night' ? 'night' : h >= 5 && h < 8 ? 'dawn' : h >= 17 && h < 20 ? 'dusk' : 'day')

/** A steady random number from a seed, for things that should look scattered but never move between visits. */
const r = (n: number) => { const x = Math.sin(n * 91.345 + 47.853) * 43758.5453; return x - Math.floor(x) }

/* two compositions of the same garden: a wide one, and a tall one for phones. A hill is [height, big swell, small swell, shift]. */
type Hill = [number, number, number, number]
type Lay = { W: number; H: number; back: [Hill, Hill]; rows: { hill: Hill; s: number; x0: number; x1: number }[]; sun: [number, number, number]; low: number; oak: [number, number]; pond: [number, number, number]; line: [number, number, number, number, number] }
const WIDE: Lay = {
  W: 900, H: 460, back: [[186, 26, 8, 0.6], [222, 18, 7, 2.7]],
  rows: [{ hill: [282, 14, 5, 4.3], s: 0.86, x0: 196, x1: 872 }, { hill: [350, 13, 5, 1.1], s: 1, x0: 34, x1: 866 }, { hill: [420, 11, 5, 3.2], s: 1.16, x0: 38, x1: 862 }],
  sun: [640, 104, 40], low: 46, oak: [104, 1], pond: [640, 262, 142], line: [190, 134, 920, 62, 38],
}
const TALL: Lay = {
  W: 520, H: 620, back: [[226, 24, 7, 0.6], [272, 17, 6, 2.7]],
  rows: [{ hill: [368, 13, 5, 4.3], s: 0.84, x0: 140, x1: 496 }, { hill: [464, 13, 5, 1.1], s: 1, x0: 30, x1: 490 }, { hill: [566, 11, 5, 3.2], s: 1.2, x0: 34, x1: 486 }],
  sun: [366, 122, 38], low: 56, oak: [84, 1.14], pond: [352, 340, 104], line: [182, 186, 540, 92, 34],
}
/** How high a hill's ridge is at x. */
const ridge = ([y, a, b, k]: Hill, x: number) => y + Math.sin(x / 178 + k) * a + Math.sin(x / 71 + k * 2.3) * b
const land = (h: Hill, L: Lay) => { let d = `M-40 ${L.H + 10}`; for (let x = -40; x <= L.W + 40; x += 10) d += ` L${x} ${ridge(h, x).toFixed(1)}`; return `${d} V${L.H + 10}Z` }

const NAME: Record<Plant['species'], string> = { lavender: 'Lavender', tulip: 'Tulip', bell: 'Moon bells', tree: 'Small tree' }

/** Where a plant stands: on its hill's ridge, its foot just out of sight behind it. */
function place(p: Plant, L: Lay) {
  // the back row leaves a clearing, so the water and the path that leads to it can always be seen
  const R = L.rows[p.row], [px, , pw] = L.pond, gap = p.row === 0 ? pw * (L === TALL ? 1.05 : 1.45) : 0, from = px - gap / 2
  let x = R.x0 + p.x * (R.x1 - R.x0 - gap)
  if (gap && x > from) x += gap
  return { x, y: ridge(R.hill, x) + 3, s: R.s * (0.88 + p.seed * 0.26) }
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
  const lit = t === 'night' || t === 'dusk'
  const has = (f: Feature) => g.features.includes(f)
  const plants = useMemo(() => [...g.plants].sort((a, b) => a.row - b.row || a.x - b.x), [g.plants])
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
    for (const p of plants) { const q = place(p, L), k = Math.hypot(x - q.x, (y - (q.y - (14 + p.stage * 14) * q.s)) * 0.8); if (k < d) { d = k; best = p } }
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
    <div ref={ref} dir="ltr" data-sky={t} className={`garden relative w-full overflow-hidden select-none${inView ? '' : ' g-still'}`} style={{ aspectRatio: `${L.W} / ${L.H}` }}
      role={onPick ? 'group' : 'img'} onPointerMove={hover} onPointerLeave={leave} onClick={onPick ? (e) => { const n = nearest(e); last.current = n?.id ?? null; onPick(n) } : undefined}
      aria-label={g.days ? `Your garden after ${g.days} ${g.days === 1 ? 'day' : 'days'} of care, with ${g.plants.length} ${g.plants.length === 1 ? 'plant' : 'plants'}` : 'An empty bed of soil, waiting for its first seed'}>
      <Sky L={L} t={t} reduce={reduce} />
      <Still depth={4} L={L}><path d={land(L.back[0], L)} fill="var(--h1)" /></Still>
      {/* a little mist lying in the valley, drifting as slowly as it does on the home page */}
      <i aria-hidden className={`pointer-events-none absolute -left-[10%] w-[90%] rounded-[50%]${reduce ? '' : ' g-cloud'}`} style={{ background: 'radial-gradient(closest-side, var(--mist-g), transparent)', top: pct(L.back[0][0] - 6, L.H), height: pct(64, L.H) }} />
      <Still depth={7} L={L}><path d={land(L.back[1], L)} fill="var(--h2)" /></Still>
      {has('pond') && <Pond L={L} reduce={reduce} />}
      {has('oak') && <Oak L={L} reduce={reduce} />}

      {/* three hills, back to front. On each, the plants come first and the hill is laid over their feet. */}
      {L.rows.map((_, row) => (
        <div key={row} style={{ '--st': `var(--h${row + 3})` } as CSSProperties}>
          {plants.map((p, i) => {
            if (p.row !== row) return null
            const q = place(p, L), on = picked === p.id
            return (
              <div key={p.id} data-plant={onPick ? '' : undefined} className="pointer-events-none absolute outline-none focus-visible:[&>span]:opacity-100"
                tabIndex={onPick ? (p.id === tabStop ? 0 : -1) : undefined} role={onPick ? 'button' : undefined} aria-label={onPick ? NAME[p.species] : undefined}
                onFocus={onPick ? (e) => { if (e.currentTarget.matches(':focus-visible')) onPick(p) } : undefined} onKeyDown={onPick ? (e) => keys(e, i) : undefined}
                style={{ left: `${((q.x - (BOX.w / 2) * q.s) / L.W) * 100}%`, top: `${((q.y - BOX.up * q.s) / L.H) * 100}%`, width: `${((BOX.w * q.s) / L.W) * 100}%`, aspectRatio: `${BOX.w} / ${BOX.h}` }}>
                {/* a soft light behind the plant you are looking at */}
                <span aria-hidden className={`absolute bottom-[2%] left-1/2 aspect-square w-[118%] -translate-x-1/2 rounded-full bg-[radial-gradient(closest-side,var(--halo-g),transparent)] transition-opacity duration-500 ${on ? 'opacity-100' : 'opacity-0'}`} />
                <div className="h-full w-full origin-[50%_91.5%] transition-transform duration-500 ease-[cubic-bezier(.34,1.56,.64,1)]" style={{ transform: `scale(${on ? 1.12 : 1}) rotate(${((p.seed - 0.5) * 8).toFixed(1)}deg)` }}>
                  <div key={p.stage} className={reducePref ? 'h-full w-full' : 'g-pop h-full w-full'} style={{ animationDelay: `${(0.1 + (q.x / L.W) * 0.7).toFixed(2)}s` }}>
                    <div className={`h-full w-full${reducePref ? '' : ' g-sway'}`} style={{ animationDelay: `${(-p.seed * 6).toFixed(2)}s`, animationDuration: `${(5 + p.seed * 3).toFixed(2)}s` }}><PlantArt p={p} /></div>
                  </div>
                </div>
                {p.fresh && !reduce && <Sparkle />}
              </div>
            )
          })}
          <Front L={L} row={row} path={has('path')} />
        </div>
      ))}

      {has('lanterns') && <Lanterns L={L} reduce={reduce} lit={lit} />}
      {has('butterflies') && (t === 'night'
        ? Array.from({ length: 10 }, (_, k) => <Firefly key={k} k={k} L={L} reduce={reduce} />)
        : [0, 1, 2].map((k) => <Butterfly key={k} i={k} L={L} reduce={reduce} />))}

      {!g.days && <p className="serif pointer-events-none absolute inset-x-6 text-center text-[1.35rem] leading-snug text-balance sm:text-[1.7rem]" style={{ top: pct(L.back[1][0] + 14, L.H), color: 'var(--word)' }}>Your first day of practice plants a seed here</p>}

      {pickedPlant && tag && (() => {
        const q = place(pickedPlant, L), tall = (pickedPlant.stage === 0 ? 38 : pickedPlant.species === 'tree' ? 34 + pickedPlant.stage * 20 : 36 + pickedPlant.stage * 22) * q.s, left = (q.x / L.W) * 100
        return <div className="pointer-events-none absolute z-10" style={{ left: `${left}%`, top: `${((q.y - tall) / L.H) * 100}%`, transform: `translate(${-Math.min(88, Math.max(12, left))}%, -100%)` }}>{tag}</div>
      })()}
    </div>
  )
}

const pct = (n: number, of: number) => `${((n / of) * 100).toFixed(2)}%`

/** A still sheet of the picture. The sheets slide a little against each other as the pointer moves. */
const Still = ({ depth, L, children }: { depth: number; L: Lay; children: ReactNode }) => (
  <div aria-hidden data-depth={depth} className="g-layer pointer-events-none absolute inset-0"><svg viewBox={`0 0 ${L.W} ${L.H}`} className="absolute inset-0 h-full w-full overflow-visible">{children}</svg></div>
)

/* ── sky ─────────────────────────────────────────────── */
const Sky = memo(function Sky({ L, t, reduce }: { L: Lay; t: Time; reduce: boolean }) {
  const [sx, sy0, R] = L.sun, sy = sy0 + (t === 'dawn' || t === 'dusk' ? L.low : 0), top = L.back[0][0]
  const box = (w: number): CSSProperties => ({ left: pct(sx - w / 2, L.W), top: pct(sy - w / 2, L.H), width: pct(w, L.W), aspectRatio: '1' })
  return (
    <div aria-hidden className="pointer-events-none absolute inset-0" style={{ background: `linear-gradient(var(--k1), var(--k2) ${pct(top * 0.6, L.H)}, var(--k3) ${pct(top + 40, L.H)})` }}>
      {t === 'night' && Array.from({ length: 34 }, (_, k) => {
        const w = r(k + 7) > 0.8 ? 3 : 2
        return <i key={k} className={`absolute rounded-full bg-[#f3efe2]${reduce || k % 3 ? '' : ' g-twinkle'}`} style={{ left: `${r(k) * 100}%`, top: pct(r(k + 99) * (top - 20), L.H), width: w, height: w, opacity: 0.35 + r(k + 11) * 0.5, animationDelay: `${-r(k + 3) * 6}s`, animationDuration: `${3 + r(k + 5) * 4}s` }} />
      })}
      <i className="absolute rounded-full bg-[radial-gradient(closest-side,var(--halo-g),transparent)]" style={box(R * 7)} />
      <svg viewBox="-50 -50 100 100" className="absolute overflow-visible" style={box(R * 2)}>
        {t === 'night' ? <path d="M17 -47 A50 50 0 1 0 47 17 A42 42 0 0 1 17 -47Z" fill="var(--disc-g)" /> : <circle r="50" fill="var(--disc-g)" />}
      </svg>
      {t !== 'night' && !reduce && [0, 1].map((k) => (
        <div key={k} className="g-bird absolute left-0 w-full" style={{ top: pct(top * (0.34 + k * 0.17), L.H), animationDelay: `${k * 9 + 3}s`, animationDuration: `${26 + k * 6}s` }}>
          <svg viewBox="0 0 34 12" className="block w-[24px]"><path d="M1 8 q8 -8 16 0 q8 -8 16 0" stroke="var(--h5)" strokeOpacity=".6" strokeWidth="2" fill="none" strokeLinecap="round" /></svg>
        </div>
      ))}
    </div>
  )
})

/* ── the hills the plants stand on ───────────────────── */
/** One hill, with a few blades of grass cut along its ridge and, once it is earned, the path of flat stones across it. */
const Front = memo(function Front({ L, row, path }: { L: Lay; row: number; path: boolean }) {
  const { hill, s } = L.rows[row], fill = `var(--h${row + 3})`, below = L.rows[row + 1]?.hill, tall = L === TALL
  // the path winds from the front of the picture up to the water; each hill draws the stones that lie on it
  // they are small and close together by the water, larger and further apart as they come towards you
  const n = tall ? 12 : 13, y0 = ridge(L.rows[0].hill, L.pond[0]) + 10
  const stones = Array.from({ length: n }, (_, k) => {
    const v = (k / (n - 1)) ** 1.3, y = y0 + v * (L.H - 12 - y0)
    return [L.pond[0] - v * (tall ? 110 : 190) + Math.sin(v * 6.2) * (0.35 + v) * (tall ? 44 : 78), y, 0.42 + v * 0.58] as const
  }).filter(([x, y, q]) => y > ridge(hill, x) + 8 * q && (!below || y < ridge(below, x) + 2))
  return (
    <Still depth={0} L={L}>
      {Array.from({ length: tall ? 9 : 15 }, (_, k) => {
        // a tuft: three slim blades that lean apart
        const x = ((k + 0.2 + r(k + row * 40 + 5) * 0.6) / (tall ? 9 : 15)) * L.W, y = ridge(hill, x) + 3, h = (13 + r(k + row * 40 + 9) * 9) * s
        return <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} fill={fill}>{[[-34, 0.7], [-4, 1], [29, 0.78]].map(([a, q]) => <path key={a} transform={`rotate(${a})`} d={`M-1.9 0 Q-1.6 ${(-h * q * 0.6).toFixed(1)} 0 ${(-h * q).toFixed(1)} Q1.6 ${(-h * q * 0.6).toFixed(1)} 1.9 0Z`} />)}</g>
      })}
      <path d={land(hill, L)} fill={fill} />
      {path && stones.map(([x, y, q], k) => <ellipse key={k} cx={x} cy={y} rx={(tall ? 15 : 17) * q} ry={(tall ? 6 : 5.4) * q} transform={`rotate(${((r(k + row * 9) - 0.5) * 10).toFixed(1)} ${x} ${y})`} fill="var(--stone)" />)}
    </Still>
  )
})

/* ── creatures ───────────────────────────────────────── */
/** Something new was planted today: three small stars rise over it. */
function Sparkle() {
  return (<>{[[30, 34], [62, 24], [48, 8]].map(([x, y], k) => (
    <motion.svg key={k} aria-hidden viewBox="-6 -6 12 12" className="absolute w-[13%]" style={{ left: `${x}%`, top: `${y}%` }} initial={{ opacity: 0, scale: 0 }} animate={{ opacity: [0, 1, 0], scale: [0.4, 1, 0.4], y: [0, -9] }} transition={{ duration: 2.4, repeat: Infinity, delay: k * 0.7 }}>
      <path d="M0 -6 Q.8 -.8 6 0 Q.8 .8 0 6 Q-.8 .8 -6 0 Q-.8 -.8 0 -6Z" fill="var(--spark)" />
    </motion.svg>
  ))}</>)
}

/** Two folded scraps of paper, opening and closing. */
function Butterfly({ i, L, reduce }: { i: number; L: Lay; reduce: boolean }) {
  const [a, b] = [['#e9b48c', '#f7e3cd'], ['#d98a4c', '#f0bd86'], ['#f7f0e4', '#e6d3ae']][i]
  const at = L === TALL ? [[0.3, 0.5], [0.62, 0.66], [0.8, 0.46]][i] : [[0.33, 0.44], [0.56, 0.62], [0.82, 0.42]][i]
  return (
    <motion.div aria-hidden className="pointer-events-none absolute w-[21px] sm:w-[25px]" style={{ left: `${at[0] * 100}%`, top: `${at[1] * 100}%` }} initial={{ x: 0, y: 0 }}
      animate={reduce ? undefined : { x: [0, 56, 18, -40, 0], y: [0, -26, -44, -12, 0], rotate: [8, 18, -6, -16, 8] }} transition={{ duration: 13 + i * 3, repeat: Infinity, ease: 'easeInOut' }}>
      <motion.div animate={reduce ? undefined : { scaleX: [1, 0.22, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
        <svg viewBox="-14 -13 28 26" className="block w-full overflow-visible">{[-1, 1].map((s) => <g key={s} transform={`scale(${s} 1)`}><path d="M0 1 C2 -12 12 -14 13 -8 C13.5 -2 6 1 0 1Z" fill={a} /><path d="M0 1 C6 0 11 3 9.5 7.5 C8 11 2 8 0 1Z" fill={b} /></g>)}</svg>
      </motion.div>
    </motion.div>
  )
}
function Firefly({ k, L, reduce }: { k: number; L: Lay; reduce: boolean }) {
  const s = 12 + r(k + 40) * 10, top = L.back[1][0]
  return (
    <motion.i aria-hidden className="pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,#f3d48a_0,#f3d48a_20%,rgba(243,212,138,.35)_30%,transparent)]" style={{ left: `${8 + r(k + 900) * 84}%`, top: pct(top + 20 + r(k + 950) * (L.H - top - 90), L.H), width: s, height: s }}
      initial={{ x: 0, y: 0, opacity: 0.5 }} animate={reduce ? undefined : { x: [0, 26, -14, 0], y: [0, -20, 8, 0], opacity: [0.2, 1, 0.4, 0.2] }} transition={{ duration: 6 + r(k) * 5, repeat: Infinity, ease: 'easeInOut', delay: r(k + 3) * 4 }} />
  )
}

/* ── milestones ──────────────────────────────────────── */
/** Still water in the valley under the sun, holding its reflection: the same picture as the Serene mark. */
function Pond({ L, reduce }: { L: Lay; reduce: boolean }) {
  const [x, y, w] = L.pond, h = L === TALL ? 21 : 17
  return (<>
    <Still depth={0} L={L}>
      <ellipse cx={x} cy={y} rx={w} ry={h} fill="var(--water)" />
      {[[-0.6, 0.12, 9], [0.62, -0.18, 8], [0.74, 0.2, 6]].map(([u, v, s], k) => <g key={k} transform={`translate(${x + u * w} ${y + v * h})`}><path d={`M0 0 L${s} ${-s * 0.16} A${s} ${s * 0.36} 0 1 1 ${s * 0.7} ${-s * 0.3}Z`} fill="var(--h3)" />{k < 2 && <path d="M0 -1 C-5 -2 -6 -5 -5.5 -7 L-2.5 -5 L0 -9 L2.5 -5 L5.5 -7 C6 -5 5 -2 0 -1Z" fill="var(--petal)" />}</g>)}
    </Still>
    {[[0.36, -9], [0.25, -3], [0.31, 3.5], [0.16, 9]].map(([u, dy], k) => (
      <i key={k} aria-hidden className={`pointer-events-none absolute rounded-full${reduce ? '' : ' g-ripple'}`} style={{ background: 'var(--disc-g)', left: pct(x - (u * w) / 2, L.W), top: pct(y + dy, L.H), width: pct(u * w, L.W), height: pct(2.8, L.H), opacity: 0.85 - k * 0.14, animationDelay: `${-k * 1.3}s` }} />
    ))}
  </>)
}

/** The great shade tree: one flat crown with a few pale leaves cut into it, and a swing on its long branch. */
function Oak({ L, reduce }: { L: Lay; reduce: boolean }) {
  const [x, s] = L.oak, y = ridge(L.rows[0].hill, x) + 8, wide = 250, tall = 250
  const box: CSSProperties = { left: pct(x - (wide / 2) * s, L.W), top: pct(y - tall * s, L.H), width: pct(wide * s, L.W), aspectRatio: `${wide} / ${tall}` }
  const leaf = 'M0 0 C-5 -5 -5 -13 0 -19 C5 -13 5 -5 0 0Z'
  return (
    <div aria-hidden className="pointer-events-none absolute" style={box}>
      <svg viewBox="-125 -250 250 250" className="absolute inset-0 h-full w-full overflow-visible">
        <path d="M-11 0 C-6 -40 -7 -70 -9 -110 H9 C7 -84 7 -40 13 0Z M2 -92 C24 -100 42 -104 62 -106 L62 -101 C46 -99 26 -92 6 -78Z M-2 -96 C-18 -108 -30 -118 -40 -134 L-34 -136 C-24 -122 -12 -114 4 -108Z" fill="var(--oak2)" />
      </svg>
      <div className={`absolute inset-0 origin-[50%_60%]${reduce ? '' : ' g-crown'}`}>
        <svg viewBox="-125 -250 250 250" className="absolute inset-0 h-full w-full overflow-visible">
          <path d="M-52 -98 C-92 -96 -108 -130 -88 -154 C-96 -186 -62 -210 -36 -198 C-22 -226 26 -230 40 -202 C72 -212 104 -184 90 -154 C108 -130 92 -98 56 -100 C40 -84 -34 -82 -52 -98Z" fill="var(--oak)" />
          {[[-66, -128, -34], [-40, -160, 12], [-58, -170, -50], [-8, -186, 0], [28, -178, 34], [62, -164, 58], [66, -126, 38], [32, -138, 14], [-10, -140, -16], [-28, -112, -40], [14, -108, 26]].map(([lx, ly, a], k) => <path key={k} d={leaf} transform={`translate(${lx} ${ly}) rotate(${a})`} fill="var(--oak3)" />)}
        </svg>
      </div>
      {/* the swing hangs from the long branch */}
      <div className={`absolute origin-top${reduce ? '' : ' g-sway-top'}`} style={{ left: '66%', top: '59%', width: '12%', height: '33%', animationDuration: '6.5s' }}>
        <svg viewBox="0 0 30 82" className="h-full w-full overflow-visible"><path d="M4 0 V74 M26 0 V74" stroke="var(--rope)" strokeWidth="1.5" /><rect x="0" y="73" width="30" height="5" rx="2.5" fill="var(--petal)" /></svg>
      </div>
    </div>
  )
}

/** Paper lanterns on a string from the tree out of the picture. After sunset they are lit. */
function Lanterns({ L, reduce, lit }: { L: Lay; reduce: boolean; lit: boolean }) {
  const [x0, y0, x1, y1, sag] = L.line, n = L === TALL ? 6 : 9, w = L === TALL ? 22 : 21
  const at = (u: number) => [x0 + u * (x1 - x0), y0 + u * (y1 - y0) + sag * 4 * u * (1 - u)] as const
  return (<>
    <svg aria-hidden viewBox={`0 0 ${L.W} ${L.H}`} className="pointer-events-none absolute inset-0 h-full w-full"><path d={`M${x0} ${y0} Q ${(x0 + x1) / 2} ${(y0 + y1) / 2 + sag * 2} ${x1} ${y1}`} stroke="var(--rope)" strokeWidth="1.5" fill="none" /></svg>
    {Array.from({ length: n }, (_, k) => {
      const [x, y] = at((k + 0.7) / (n + 0.5)), [a, b] = [['#e8955a', '#f2b47e'], ['#d49a4a', '#e9c585'], ['#b04a2e', '#d98363']][k % 3]
      return (
        <div key={k} aria-hidden className={`pointer-events-none absolute origin-top${reduce ? '' : ' g-sway-top'}`} style={{ left: pct(x - w / 2, L.W), top: pct(y, L.H), width: pct(w, L.W), animationDelay: `${-k * 0.7}s` }}>
          {lit && <motion.i className="absolute left-1/2 top-1/2 -ml-[170%] -mt-[170%] block aspect-square w-[340%] rounded-full bg-[radial-gradient(closest-side,rgba(243,196,120,.6),transparent)]" animate={reduce ? undefined : { opacity: [0.5, 0.95, 0.5] }} transition={{ duration: 3 + (k % 3), repeat: Infinity, delay: k * 0.4 }} />}
          <svg viewBox="0 0 22 30" className="relative block w-full overflow-visible"><path d="M11 0 V5" stroke="var(--rope)" strokeWidth="1.5" /><path d="M11 4 C22 6 22 24 11 26 C0 24 0 6 11 4Z" fill={a} /><path d="M11 4 C15.5 9 15.5 21 11 26 C6.5 21 6.5 9 11 4Z" fill={b} /></svg>
        </div>
      )
    })}
  </>)
}
