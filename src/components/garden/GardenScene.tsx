/* The garden, cut from the same paper as the home page: flat hills in layers, a plain round sun or moon, and nothing glossy.
   - Depth comes from layers: far hills with tiny trees, the water, four or five hills of plants (each a little bigger and
     deeper in colour than the one behind it, with mist lying at its foot), and large dark leaves close to you in the corners.
   - Every plant has a place of its own. The places are spread evenly over the hills and filled so that each new plant goes
     where there is most room, so no two ever stand in the same spot.
   - A plant is tucked in behind the ridge it stands on, and its stem and leaves are the colour of that hill.
   - Every colour comes from one short list (the .garden rules in index.css), which is the site's own palette by day and night.
   - Milestones add butterflies (fireflies after dark), still water that holds the sun's reflection, like the logo, a path of
     flat stones, a great shade tree with a swing, and a string of paper lanterns.
   - Phones get their own taller picture, so plants are big enough to see and tap.
   How it stays light: the hills are still pictures, and only whole layers move (each plant, butterfly and lantern is its own
   layer), so the phone's graphics chip does the moving and nothing is redrawn. Everything rests while it is off screen. */
import { memo, useCallback, useId, useMemo, useRef, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode } from 'react'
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
/** `n` is how many plants a hill has room for, and `gap` how wide a clearing it leaves in front of the water. */
type Row = { hill: Hill; s: number; x0: number; x1: number; n: number; gap: number }
type Lay = { W: number; H: number; back: [Hill, Hill, Hill]; rows: Row[]; sun: [number, number, number]; low: number; oak: [number, number]; pond: [number, number, number, number]; line: [number, number, number, number, number] }
const WIDE: Lay = {
  W: 900, H: 556, back: [[176, 24, 9, 2.1], [204, 24, 8, 0.6], [240, 17, 7, 2.7]],
  rows: [{ hill: [316, 13, 5, 4.3], s: 0.68, x0: 196, x1: 884, n: 7, gap: 224 }, { hill: [386, 13, 5, 1.1], s: 0.78, x0: 22, x1: 882, n: 9, gap: 136 }, { hill: [456, 12, 5, 3.2], s: 0.9, x0: 16, x1: 884, n: 10, gap: 0 }, { hill: [523, 9, 4, 5.4], s: 1, x0: 34, x1: 866, n: 10, gap: 0 }],
  sun: [640, 100, 40], low: 46, oak: [104, 1], pond: [640, 291, 146, 19], line: [190, 134, 920, 62, 38],
}
const TALL: Lay = {
  W: 520, H: 742, back: [[212, 22, 8, 2.1], [240, 22, 7, 0.6], [278, 15, 6, 2.7]],
  rows: [{ hill: [370, 12, 5, 4.3], s: 0.66, x0: 144, x1: 514, n: 5, gap: 130 }, { hill: [452, 13, 5, 1.1], s: 0.74, x0: 10, x1: 508, n: 7, gap: 72 }, { hill: [536, 12, 5, 3.2], s: 0.82, x0: 8, x1: 510, n: 8, gap: 0 }, { hill: [620, 11, 5, 0.4], s: 0.88, x0: 8, x1: 510, n: 8, gap: 0 }, { hill: [702, 9, 4, 5.4], s: 0.95, x0: 8, x1: 510, n: 8, gap: 0 }],
  sun: [366, 122, 38], low: 56, oak: [84, 1.14], pond: [352, 342, 108, 23], line: [182, 186, 540, 92, 34],
}
/** How high a hill's ridge is at x. */
const ridge = ([y, a, b, k]: Hill, x: number) => y + Math.sin(x / 178 + k) * a + Math.sin(x / 71 + k * 2.3) * b
const land = (h: Hill, L: Lay) => { let d = `M-40 ${L.H + 10}`; for (let x = -40; x <= L.W + 40; x += 10) d += ` L${x} ${ridge(h, x).toFixed(1)}`; return `${d} V${L.H + 10}Z` }

/** The colour of a hill of plants, from the palest at the back to the deepest in front. */
const tone = (L: Lay, row: number) => { const u = (row / (L.rows.length - 1)) * 2; return u <= 1 ? `color-mix(in oklab, var(--h4) ${Math.round(u * 100)}%, var(--h3))` : `color-mix(in oklab, var(--h5) ${Math.round((u - 1) * 100)}%, var(--h4))` }

const NAME: Record<Plant['species'], string> = { lavender: 'Lavender', tulip: 'Tulip', bell: 'Moon bells', tree: 'Small tree' }

/** Every place a plant can stand, in the order they are filled: each new plant goes to the place furthest from all the others. */
type Spot = { x: number; row: number }
const spots = (L: Lay): Spot[] => {
  const all = L.rows.flatMap((R, row) => {
    // the hills nearest the water leave a clearing, so the pond and the path that leads to it can always be seen
    const gap = R.gap, from = L.pond[0] - gap / 2, step = (R.x1 - R.x0 - gap) / R.n
    return Array.from({ length: R.n }, (_, k) => { const x = R.x0 + (k + 0.5 + (r(k * 7 + row * 31 + 2) - 0.5) * 0.2) * step; return { x: gap && x > from ? x + gap : x, row } })
  })
  const far = (a: Spot, b: Spot) => Math.hypot(a.x - b.x, (L.rows[a.row].hill[0] - L.rows[b.row].hill[0]) * 1.2)
  const mid = all.filter((q) => q.row === L.rows.length - 2), out = [mid[Math.floor(mid.length * 0.58)]]
  const left = all.filter((q) => q !== out[0])
  while (left.length) {
    let best = 0, room = -1
    left.forEach((q, i) => { const d = Math.min(...out.map((o) => far(o, q))); if (d > room) { room = d; best = i } })
    out.push(...left.splice(best, 1))
  }
  return out
}
const SPOTS = new Map([WIDE, TALL].map((L) => [L, spots(L)]))
/** Where a plant stands: on its hill's ridge, its foot just out of sight behind it. */
function place(p: Plant, L: Lay) {
  const all = SPOTS.get(L)!, { x, row } = all[p.id % all.length], R = L.rows[row]
  return { x, row, y: ridge(R.hill, x) + 3, s: R.s * (0.9 + p.seed * 0.2) }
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
  const plants = useMemo(() => [...g.plants].sort((a, b) => { const A = place(a, L), B = place(b, L); return A.row - B.row || A.x - B.x }), [g.plants, L])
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
      <Far L={L} />
      {/* a little mist lying in the valley, drifting as slowly as it does on the home page */}
      <i aria-hidden className={`pointer-events-none absolute -left-[10%] w-[90%] rounded-[50%]${reduce ? '' : ' g-cloud'}`} style={{ background: 'radial-gradient(closest-side, var(--mist-g), transparent)', top: pct(L.back[1][0] - 6, L.H), height: pct(64, L.H) }} />
      <Near L={L} pond={has('pond')} />
      {has('pond') && <Pond L={L} reduce={reduce} />}
      {has('oak') && <Oak L={L} reduce={reduce} />}

      {/* the hills of plants, back to front. On each, the plants come first and the hill is laid over their feet. */}
      {L.rows.map((_, row) => (
        <div key={row} style={{ '--st': tone(L, row) } as CSSProperties}>
          {plants.map((p, i) => {
            const q = place(p, L), on = picked === p.id
            if (q.row !== row) return null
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

      <Close L={L} />
      {has('lanterns') && <Lanterns L={L} reduce={reduce} lit={lit} />}
      {has('butterflies') && (t === 'night'
        ? Array.from({ length: 10 }, (_, k) => <Firefly key={k} k={k} L={L} reduce={reduce} />)
        : [0, 1, 2].map((k) => <Butterfly key={k} i={k} L={L} reduce={reduce} />))}

      {!g.days && <p className="serif pointer-events-none absolute inset-x-6 text-center text-[1.35rem] leading-snug text-balance sm:text-[1.7rem]" style={{ top: pct(L.back[2][0] + 14, L.H), color: 'var(--word)' }}>Your first day of practice plants a seed here</p>}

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

/* ── far away ────────────────────────────────────────── */
/** A tiny tree on a far hill: tall and narrow, round, or a small pair. */
const Speck = ({ x, y, h, k, fill }: { x: number; y: number; h: number; k: number; fill: string }) => (
  <g transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} fill={fill}>
    {k === 0 ? <path d={`M0 ${-h} C${h * 0.22} ${-h * 0.62} ${h * 0.24} ${-h * 0.1} 0 3 C${-h * 0.24} ${-h * 0.1} ${-h * 0.22} ${-h * 0.62} 0 ${-h}Z`} />
      : <><circle cy={-h * 0.56} r={h * 0.36} /><path d={`M-1 3 V${-h * 0.4} H1 V3Z`} />{k === 2 && <><circle cx={h * 0.56} cy={-h * 0.38} r={h * 0.26} /><path d={`M${h * 0.56 - 0.8} 3 V${-h * 0.3} H${h * 0.56 + 0.8} V3Z`} /></>}</>}
  </g>
)
/** A line that follows a hill a little below its ridge, like a furrow or a footpath, from one x to another. */
const along = (h: Hill, x0: number, x1: number, dy: number, dip = 0) => { let d = ''; for (let i = 0; i <= 16; i++) { const u = i / 16, x = x0 + (x1 - x0) * u; d += `${i ? 'L' : 'M'}${x.toFixed(1)} ${(ridge(h, x) + dy + Math.sin(u * Math.PI) * dip).toFixed(1)}` } return d }
const Far = memo(function Far({ L }: { L: Lay }) {
  const [a, b] = L.back, W = L.W, T = 'color-mix(in oklab, var(--h2) 62%, var(--h1))'
  return (<>
    <Still depth={3} L={L}><path d={land(a, L)} fill="color-mix(in oklab, var(--h1) 58%, var(--k3))" /></Still>
    <Still depth={5} L={L}>
      {[[0.35, 13, 0], [0.372, 17, 0], [0.392, 11, 0], [0.52, 12, 2], [0.86, 15, 0], [0.884, 11, 1], [0.95, 12, 2]].map(([u, h, k], i) => <Speck key={i} x={u * W} y={ridge(b, u * W)} h={h} k={k} fill={T} />)}
      <path d={land(b, L)} fill="var(--h1)" />
      {/* fields: a few furrows on the far slope */}
      {[7, 13, 19].map((dy, k) => <path key={k} d={along(b, W * (0.44 + k * 0.02), W * (0.7 - k * 0.015), dy, 3 + k * 2)} stroke={T} strokeWidth="1.2" strokeLinecap="round" fill="none" opacity=".7" />)}
    </Still>
  </>)
})
const Near = memo(function Near({ L, pond }: { L: Lay; pond: boolean }) {
  const h = L.back[2], W = L.W, T = 'color-mix(in oklab, var(--h3) 58%, var(--h2))', P = 'color-mix(in oklab, var(--h2) 72%, #f7f0e4)'
  return (
    <Still depth={8} L={L}>
      {[[0.262, 20, 1], [0.3, 26, 0], [0.324, 20, 0], [0.42, 19, 2], [0.905, 24, 0], [0.935, 30, 0], [0.966, 21, 1]].map(([u, t, k], i) => <Speck key={i} x={u * W} y={ridge(h, u * W)} h={t} k={k} fill={T} />)}
      <path d={land(h, L)} fill="var(--h2)" />
      {[9, 17, 26].map((dy, k) => <path key={k} d={along(h, W * (0.24 + k * 0.025), W * (0.46 - k * 0.02), dy, 5 + k * 2)} stroke={P} strokeWidth="1.6" strokeLinecap="round" fill="none" opacity=".6" />)}
      {/* a pale footpath coming over the hill, down to the water once it is there */}
      {pond && (() => { const x = L.pond[0] + L.pond[2] * 0.42, y = ridge(h, x + 22); return <path d={`M${x + 21} ${y - 1} C${x + 34} ${y + 12} ${x - 4} ${y + 16} ${x + 2} ${L.pond[1] - 6} L${x + 13} ${L.pond[1] - 6} C${x + 10} ${y + 20} ${x + 44} ${y + 13} ${x + 25} ${y - 1}Z`} fill={P} opacity=".8" /> })()}
    </Still>
  )
})

/* ── the hills the plants stand on ───────────────────── */
const BLOOM = ['#f7f0e4', '#ebb78c', '#d98a4c', '#cfc6e2']
/** One hill: grass along its ridge, mist at its foot, a few furrows, small wild flowers, and the path of flat stones once it is earned. */
const Front = memo(function Front({ L, row, path }: { L: Lay; row: number; path: boolean }) {
  const id = useId(), { hill, s } = L.rows[row], below = L.rows[row + 1]?.hill, tall = L === TALL, fill = 'var(--st)', last = !below
  const foot = (x: number) => (below ? ridge(below, x) : L.H), pale = 'color-mix(in oklab, var(--st) 80%, #f7f0e4)'
  // the path winds from the front of the picture up to the water; each hill draws the stones that lie on it
  // they are small and close together by the water, larger and further apart as they come towards you
  const n = tall ? 17 : 17, y0 = ridge(L.rows[0].hill, L.pond[0]) + 9
  const stones = path ? Array.from({ length: n }, (_, k) => {
    const v = (k / (n - 1)) ** 1.3, y = y0 + v * (L.H - 10 - y0)
    return [L.pond[0] - v * (tall ? 110 : 190) + Math.sin(v * 6.2) * (0.35 + v) * (tall ? 44 : 78), y, 0.42 + v * 0.58] as const
  }).filter(([x, y, q]) => y > ridge(hill, x) + 7 * q && y < foot(x) + 2) : []
  const clear = (x: number, y: number, d: number) => stones.every(([a, b]) => Math.hypot(a - x, (b - y) * 2) > d)
  const m = tall ? 9 : 15
  return (
    <Still depth={0} L={L}>
      <defs><linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1={hill[0] - 6} y2={(below?.[0] ?? L.H + 26) + 8}><stop offset=".1" style={{ stopColor: 'var(--st)' }} /><stop offset="1" style={{ stopColor: `color-mix(in oklab, var(--st) ${last ? 90 : 72}%, var(--foot))` }} /></linearGradient></defs>
      {Array.from({ length: m }, (_, k) => {
        // a tuft: five slim blades that lean apart
        const x = ((k + 0.2 + r(k + row * 40 + 5) * 0.6) / m) * L.W, y = ridge(hill, x) + 3, h = (12 + r(k + row * 40 + 9) * 10) * s
        return <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)})`} fill={fill}>{[[-46, 0.5], [-24, 0.8], [-3, 1], [20, 0.84], [43, 0.55]].map(([a, q]) => <path key={a} transform={`rotate(${a})`} d={`M-1.7 0 Q-1.4 ${(-h * q * 0.6).toFixed(1)} 0 ${(-h * q).toFixed(1)} Q1.4 ${(-h * q * 0.6).toFixed(1)} 1.7 0Z`} />)}</g>
      })}
      <path d={land(hill, L)} fill={`url(#${id})`} />
      {/* the cut edge of the paper catches the light */}
      <path d={along(hill, -40, L.W + 40, 0.6)} stroke={pale} strokeWidth="1.3" fill="none" opacity=".75" />
      {/* furrows that follow the ground */}
      {[0, 1, 2].map((k) => { const x = ((0.1 + k * 0.33 + r(k + row * 17) * 0.16) % 1) * L.W, w = (70 + r(k + row * 23 + 4) * 90) * s; return <path key={k} d={along(hill, x, x + w, 13 * s + k * 5, 3)} stroke={pale} strokeWidth={1.3 * s} strokeLinecap="round" fill="none" opacity=".5" /> })}
      {stones.map(([x, y, q], k) => { const a = ((r(k + row * 9) - 0.5) * 10).toFixed(1), w = (tall ? 14 : 16) * q, h = (tall ? 5.6 : 5) * q; return <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) rotate(${a})`}><ellipse cy={h * 0.42} rx={w} ry={h} fill="color-mix(in oklab, var(--st) 74%, #14201c)" /><ellipse rx={w} ry={h} fill="var(--stone)" /></g> })}
      {/* wild flowers, in small loose groups */}
      {Array.from({ length: tall ? 8 : 11 }, (_, k) => {
        const x = (0.05 + r(k * 3 + row * 61 + 8) * 0.9) * L.W, top = ridge(hill, x) + 13 * s, room = foot(x) - top - 5, y = top + r(k * 5 + row * 19) * Math.max(0, room), c = BLOOM[Math.floor(r(k + row * 13 + 3) * 4)]
        if (room < 4 || !clear(x, y, 30)) return null
        return <g key={k} transform={`translate(${x.toFixed(1)} ${y.toFixed(1)}) scale(${s})`}>{[[-7, 0, 6.5], [0, 2, 10], [7, 1, 7.5]].slice(0, 2 + (k % 2)).map(([dx, dy, h], i) => <g key={i}><path d={`M${dx} ${dy} q${i - 1} ${-h * 0.5} ${(i - 1) * 1.6} ${-h}`} stroke={pale} strokeWidth="1.1" strokeLinecap="round" fill="none" /><circle cx={dx + (i - 1) * 1.6} cy={dy - h} r={i === 1 ? 2.3 : 1.8} fill={`color-mix(in oklab, ${c} var(--fl), var(--h4))`} /></g>)}</g>
      })}
    </Still>
  )
})

/** Large leaves close to you, in the two front corners. They are the darkest paper and slide the most. */
const Close = memo(function Close({ L }: { L: Lay }) {
  const s = L === TALL ? 0.86 : 1
  // a fern: a bent rib with pairs of leaflets that shorten towards the tip
  const fern = (x: number, a: number, h: number, k: number) => (
    <g key={k} transform={`translate(${x} ${L.H + 8}) rotate(${a}) scale(${s})`}>
      <path d={`M0 0 Q${h * 0.03} ${-h * 0.5} 0 ${-h}`} stroke={k % 2 ? LIGHT : DARK} strokeWidth="2.2" strokeLinecap="round" fill="none" />
      {Array.from({ length: 9 }, (_, i) => { const u = 0.18 + i * 0.09, l = (1 - u) * h * 0.36 + 5; return [-1, 1].map((d) => <path key={`${i}${d}`} transform={`translate(${(h * 0.06 * u * (1 - u) * 2).toFixed(1)} ${(-h * u).toFixed(1)}) rotate(${d * 58})`} d={`M0 0 C${-l * 0.2} ${-l * 0.3} ${-l * 0.16} ${-l * 0.8} 0 ${-l} C${l * 0.16} ${-l * 0.8} ${l * 0.2} ${-l * 0.3} 0 0Z`} fill={k % 2 ? LIGHT : DARK} />) })}
      <path transform={`translate(0 ${-h + 3})`} d="M0 0 C-2.6 -4 -2 -9 0 -13 C2 -9 2.6 -4 0 0Z" fill={k % 2 ? LIGHT : DARK} />
    </g>
  )
  const DARK = 'color-mix(in oklab, var(--h5) 76%, #0c1714)', LIGHT = 'color-mix(in oklab, var(--h5) 90%, #0c1714)'
  return (
    <Still depth={-14} L={L}>
      {[[-6, 12, 96], [8, 38, 82], [-14, -4, 112]].map(([x, a, h], k) => fern(x, a, h, k + 1))}
      {[[L.W + 8, -10, 104], [L.W - 8, -36, 86], [L.W + 14, 6, 118]].map(([x, a, h], k) => fern(x, a, h, k + 2))}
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
  const s = 12 + r(k + 40) * 10, top = L.back[2][0]
  return (
    <motion.i aria-hidden className="pointer-events-none absolute rounded-full bg-[radial-gradient(closest-side,#f3d48a_0,#f3d48a_20%,rgba(243,212,138,.35)_30%,transparent)]" style={{ left: `${8 + r(k + 900) * 84}%`, top: pct(top + 20 + r(k + 950) * (L.H - top - 90), L.H), width: s, height: s }}
      initial={{ x: 0, y: 0, opacity: 0.5 }} animate={reduce ? undefined : { x: [0, 26, -14, 0], y: [0, -20, 8, 0], opacity: [0.2, 1, 0.4, 0.2] }} transition={{ duration: 6 + r(k) * 5, repeat: Infinity, ease: 'easeInOut', delay: r(k + 3) * 4 }} />
  )
}

/* ── milestones ──────────────────────────────────────── */
/** Still water in the valley under the sun, holding its reflection: the same picture as the Serene mark. */
function Pond({ L, reduce }: { L: Lay; reduce: boolean }) {
  const [x, y, w, h] = L.pond, T = 'color-mix(in oklab, var(--h4) 45%, var(--h3))'
  // reeds stand in three small groups on the far bank and at the sides
  const reeds = [[-0.98, 2, 1], [-0.9, -5, 1.2], [-0.84, -7, 0.86], [0.9, -5, 1.1], [0.97, 1, 0.9], [0.84, -8, 0.8], [-0.3, -h + 3, 0.6], [-0.25, -h + 2.4, 0.74]]
  return (<>
    <Still depth={0} L={L}>
      {/* two flat rims of bank, then the water */}
      <ellipse cx={x} cy={y + 1.5} rx={w + 11} ry={h + 7} fill="color-mix(in oklab, var(--h2) 60%, var(--h3))" />
      <ellipse cx={x} cy={y + 0.6} rx={w + 5} ry={h + 3.4} fill="color-mix(in oklab, var(--h2) 82%, #f7f0e4)" />
      <ellipse cx={x} cy={y} rx={w} ry={h} fill="var(--water)" />
      <path d={`M${x - w * 0.72} ${y - 4} h${w * 0.2} M${x - w * 0.5} ${y + h * 0.5} h${w * 0.16} M${x + w * 0.4} ${y - h * 0.5} h${w * 0.18}`} stroke="var(--mist-g)" strokeWidth="1.8" strokeLinecap="round" />
      {[[-0.62, 0.12, 10], [-0.5, 0.42, 6.5], [0.6, -0.2, 8], [0.74, 0.16, 7], [0.5, 0.5, 9]].map(([u, v, s], k) => <g key={k} transform={`translate(${x + u * w} ${y + v * h})`}><path d={`M0 0 L${s} ${-s * 0.16} A${s} ${s * 0.36} 0 1 1 ${s * 0.7} ${-s * 0.3}Z`} fill={k % 2 ? T : 'var(--h3)'} />{k % 2 === 0 && <><path d="M0 -.5 C-7 -1 -8 -5 -7 -7.5 L-3.2 -5 L0 -10 L3.2 -5 L7 -7.5 C8 -5 7 -1 0 -.500Z" fill="var(--petal)" /><path d="M0 -.5 C-3.4 -2 -3.4 -6 0 -10 C3.4 -6 3.4 -2 0 -.500Z" fill="#f7e3cd" fillOpacity=".8" /></>}</g>)}
      {reeds.map(([u, dy, q], k) => <g key={k} transform={`translate(${(x + u * w).toFixed(1)} ${(y + dy + 4).toFixed(1)}) scale(${q}) rotate(${(u * 9).toFixed(1)})`}><path d="M0 0 V-30" stroke={T} strokeWidth="1.5" strokeLinecap="round" /><rect x="-2" y="-37" width="4" height="12" rx="2" fill="var(--rope)" /><path d="M-1 0 Q-3 -14 -10 -20 Q-1 -14 1 0Z M-.5 0 Q3 -12 9 -16 Q3 -9 1.5 0Z" fill={T} /></g>)}
    </Still>
    {[[0.36, -0.52], [0.25, -0.18], [0.31, 0.2], [0.16, 0.52]].map(([u, v], k) => (
      <i key={k} aria-hidden className={`pointer-events-none absolute rounded-full${reduce ? '' : ' g-ripple'}`} style={{ background: 'var(--disc-g)', left: pct(x - (u * w) / 2, L.W), top: pct(y + v * h, L.H), width: pct(u * w, L.W), height: pct(2.8, L.H), opacity: 0.85 - k * 0.14, animationDelay: `${-k * 1.3}s` }} />
    ))}
    {/* a folded paper boat, going nowhere in particular */}
    <div aria-hidden className={`pointer-events-none absolute${reduce ? '' : ' g-boat'}`} style={{ left: pct(x - w * 0.4, L.W), top: pct(y - 13, L.H), width: pct(24, L.W) }}>
      <svg viewBox="-12 -13 24 18" className="block w-full overflow-visible"><path d="M0 -12 L6.5 0 H-6.500Z" fill="#f7f0e4" /><path d="M0 -12 L6.5 0 H0Z" fill="#e3cfae" /><path d="M-12 -3 L0 0 L12 -3 L7 4 H-7Z" fill="#c4603f" /><path d="M0 0 L12 -3 L7 4 H0Z" fill="#a34a30" /><path d="M-9 5.2 H9" stroke="var(--mist-g)" strokeWidth="1.4" strokeLinecap="round" /></svg>
    </div>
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
        <path d="M-32 7 C-18 2 -11 -14 -8 -46 H10 C13 -14 20 2 36 7Z" fill="var(--oak2)" />
        <path d="M-11 0 C-6 -40 -7 -70 -9 -110 H9 C7 -84 7 -40 13 0Z M2 -92 C24 -100 42 -104 62 -106 L62 -101 C46 -99 26 -92 6 -78Z M-2 -96 C-18 -108 -30 -118 -40 -134 L-34 -136 C-24 -122 -12 -114 4 -108Z" fill="var(--oak2)" />
      </svg>
      <div className={`absolute inset-0 origin-[50%_60%]${reduce ? '' : ' g-crown'}`}>
        <svg viewBox="-125 -250 250 250" className="absolute inset-0 h-full w-full overflow-visible">
          {/* three sheets: the deepest behind, the crown, then paler clouds of leaves where the light falls */}
          <path transform="translate(3 8)" d="M-52 -98 C-92 -96 -108 -130 -88 -154 C-96 -186 -62 -210 -36 -198 C-22 -226 26 -230 40 -202 C72 -212 104 -184 90 -154 C108 -130 92 -98 56 -100 C40 -84 -34 -82 -52 -98Z" fill="color-mix(in oklab, var(--oak2) 72%, var(--oak))" />
          <path d="M-52 -98 C-92 -96 -108 -130 -88 -154 C-96 -186 -62 -210 -36 -198 C-22 -226 26 -230 40 -202 C72 -212 104 -184 90 -154 C108 -130 92 -98 56 -100 C40 -84 -34 -82 -52 -98Z" fill="var(--oak)" />
          <path d="M-2 -92 C-4 -120 -32 -128 -46 -156 M3 -94 C8 -122 36 -128 54 -154 M0 -94 C3 -130 -2 -156 5 -184 M-20 -126 C-34 -128 -52 -122 -66 -112 M24 -124 C40 -126 58 -120 72 -112" stroke="var(--oak2)" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          {[[-54, -168, 23], [4, -190, 25], [58, -172, 23]].map(([cx, cy, q], k) => <path key={k} d={`M${cx - q} ${cy + 6} C${cx - q * 1.3} ${cy - q * 0.7} ${cx - q * 0.3} ${cy - q * 1.1} ${cx} ${cy - q * 0.8} C${cx + q * 0.5} ${cy - q * 1.1} ${cx + q * 1.3} ${cy - q * 0.5} ${cx + q} ${cy + 6} C${cx + q * 0.4} ${cy + 14} ${cx - q * 0.4} ${cy + 14} ${cx - q} ${cy + 6}Z`} fill="var(--oak3)" fillOpacity=".5" />)}
          {[[-74, -122, -40], [-58, -128, -14], [-84, -146, -58], [-40, -152, 12], [-66, -160, -44], [-50, -182, -30], [-28, -186, 10], [-6, -196, -14], [16, -198, 16], [36, -186, 34], [60, -184, 30], [74, -164, 60], [48, -156, 22], [74, -134, 52], [56, -118, 30], [30, -134, 14], [-8, -146, -16], [16, -160, 24], [-26, -118, -36], [8, -108, 20], [-22, -166, -6]].map(([lx, ly, a], k) => <path key={k} d={leaf} transform={`translate(${lx} ${ly}) rotate(${a}) scale(.9)`} fill={k % 3 === 2 ? 'var(--oak2)' : 'var(--oak3)'} />)}
          {[[-68, -140], [-34, -168], [2, -178], [44, -170], [82, -148], [38, -118], [-44, -112], [-2, -128]].map(([fx, fy], k) => <g key={k} transform={`translate(${fx} ${fy})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} transform={`rotate(${a})`} cy="-2.6" rx="1.7" ry="2.5" fill="var(--petal)" />)}<circle r="1.3" fill="#f7f0e4" /></g>)}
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
