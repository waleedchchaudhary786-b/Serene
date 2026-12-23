/* The plants, drawn once each. Every plant is its own small picture that the garden places, scales and sways, so the
   detail here costs nothing while it moves. The base of the stem is 0,0 and up is negative. The box is 100 wide, 142 tall. */
import type { Plant } from '../../services/garden'

export const BOX = { w: 100, h: 142, up: 130 }
const r = (n: number) => { const x = Math.sin(n * 91.345 + 47.853) * 43758.5453; return x - Math.floor(x) }

/** Shared colours. Kept in one hidden drawing, so 36 plants don't each carry their own copy. */
export function PlantDefs() {
  const lin = (id: string, a: string, b: string, flat = false) => (
    <linearGradient id={id} x1="0" x2={flat ? '1' : '0'} y1="0" y2={flat ? '0' : '1'}><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>
  )
  return (
    <svg width="0" height="0" className="absolute" aria-hidden>
      <defs>
        {lin('gp-leaf', '#8fbf86', '#4a8159')}{lin('gp-leaf2', '#6fa673', '#356a4b')}{lin('gp-sage', '#a9c3a0', '#5f8a6a')}
        {lin('gp-trunk', '#9a7352', '#5f4330', true)}
        {lin('gp-bell', '#ffffff', '#cdc8ec')}
        {TULIP.map(([a, b], k) => <linearGradient key={k} id={`gp-t${k}`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={a} /><stop offset="1" stopColor={b} /></linearGradient>)}
        <radialGradient id="gp-crown" cx=".36" cy=".28" r=".8"><stop offset="0" stopColor="#9cc88c" /><stop offset=".5" stopColor="#5f9a66" /><stop offset="1" stopColor="#356a4b" /></radialGradient>
        <radialGradient id="gp-fruit" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#ffd08a" /><stop offset="1" stopColor="#e0812f" /></radialGradient>
        <radialGradient id="gp-fruit2" cx=".35" cy=".3" r=".8"><stop offset="0" stopColor="#f59a86" /><stop offset="1" stopColor="#b93f33" /></radialGradient>
        <radialGradient id="gp-moon"><stop offset="0" stopColor="#e8ecff" stopOpacity=".75" /><stop offset="1" stopColor="#e8ecff" stopOpacity="0" /></radialGradient>
      </defs>
    </svg>
  )
}

const TULIP = [['#f39a86', '#cf5a4e'], ['#f9c9bd', '#e58d86'], ['#f8c877', '#dd8a35'], ['#ef93ab', '#c4527a'], ['#d77f97', '#9c3f61']] as const

export function PlantArt({ p, dark }: { p: Plant; dark: boolean }) {
  return (
    <svg viewBox={`-50 -${BOX.up} ${BOX.w} ${BOX.h}`} className="block h-full w-full overflow-visible" aria-hidden>
      {p.stage === 0 ? <Sprout seed={p.seed} /> : p.species === 'lavender' ? <Lavender st={p.stage} id={p.id} />
        : p.species === 'tulip' ? <Tulip st={p.stage} c={Math.floor(p.seed * TULIP.length)} seed={p.seed} />
        : p.species === 'bell' ? <Bells st={p.stage} dark={dark} seed={p.seed} /> : <Tree st={p.stage} seed={p.seed} id={p.id} />}
    </svg>
  )
}

const Sprout = ({ seed }: { seed: number }) => (
  <g transform={`scale(${1.15 + seed * 0.2})`}>
    <path d="M-10 2 Q-6 -5 0 -5 Q6 -5 10 2 Q0 5 -10 2z" fill="#5a3a2a" />
    <path d="M0 -3 Q-1 -9 0 -16" stroke="#5f9a66" strokeWidth="2.4" fill="none" strokeLinecap="round" />
    <path d="M0 -14 Q-12 -15 -14 -25 Q-3 -25 0 -14z" fill="url(#gp-leaf)" /><path d="M0 -14 Q11 -17 12 -28 Q2 -26 0 -14z" fill="url(#gp-leaf)" />
    <path d="M0 -14 Q-7 -18 -12 -23 M0 -14 Q6 -20 10 -26" stroke="#eaf5df" strokeOpacity=".5" strokeWidth=".8" fill="none" />
  </g>
)

/** A loose clump: narrow silver-green leaves, then spikes of tiny flowers in whorls. */
function Lavender({ st, id }: { st: number; id: number }) {
  const n = [0, 4, 6, 8][st], h = [0, 26, 46, 62][st]
  const blades = 9 + st * 2
  return (
    <g>
      {Array.from({ length: blades }, (_, k) => {
        const a = (k / (blades - 1) - 0.5) * 2, len = 15 + st * 5 + r(id * 7 + k) * 8, x = a * (12 + st * 4)
        return <path key={k} d={`M${a * 3} 1 Q${x * 0.5 - 1.6} ${-len * 0.7} ${x} ${-len * (1 - Math.abs(a) * 0.35)} Q${x * 0.5 + 1.8} ${-len * 0.5} ${a * 3 + 1.6} 1z`} fill={k % 3 ? 'url(#gp-sage)' : 'url(#gp-leaf2)'} />
      })}
      {Array.from({ length: n }, (_, i) => {
        const a = n === 1 ? 0 : (i / (n - 1) - 0.5) * 2, tip = a * (14 + st * 6) + (r(id + i * 3) - 0.5) * 3
        const top = -h * (1 - Math.abs(a) * 0.3) - r(id * 3 + i) * 13
        const rows = st === 1 ? 0 : st === 2 ? 5 : 8
        return (
          <g key={i}>
            <path d={`M${a * 2} 0 Q${tip * 0.35} ${top * 0.55} ${tip} ${top}`} stroke="#6f9676" strokeWidth="1.5" fill="none" strokeLinecap="round" />
            {st === 1 && <ellipse cx={tip} cy={top - 2} rx="1.8" ry="4" fill="#a9b7a8" />}
            {Array.from({ length: rows }, (_, k) => {
              const y = top + k * 3.1, w = 1.1 + Math.min(k, rows - k) * 0.3, c = ['#b7a3e0', '#9a83d0', '#7d66b8'][(k + i) % 3]
              return <g key={k}><ellipse cx={tip - w} cy={y} rx="2" ry="2.5" fill={c} /><ellipse cx={tip + w} cy={y + 0.6} rx="2" ry="2.5" fill={k % 2 ? '#8a73c4' : '#6b55a6'} /><ellipse cx={tip} cy={y - 0.6} rx="1.9" ry="2.6" fill={k < 2 ? '#cbbcec' : c} /></g>
            })}
          </g>
        )
      })}
    </g>
  )
}

function Tulip({ st, c, seed }: { st: number; c: number; seed: number }) {
  const h = [0, 26, 46, 60][st], [lite, deep] = TULIP[c]
  const head = (x: number, y: number, s: number, tilt: number) => (
    <g transform={`translate(${x} ${y}) rotate(${tilt}) scale(${s})`}>
      {st >= 3 ? (<>
        <path d="M-11 -3 Q-15 -16 -7 -23 Q-1 -16 0 -6 Q1 -16 7 -23 Q15 -16 11 -3 Q6 5 0 5 Q-6 5 -11 -3z" fill={deep} />
        <path d="M-10 -2 Q-13 -13 -9 -19 Q-2 -14 -1 2 Q-7 4 -10 -2z" fill={`url(#gp-t${c})`} /><path d="M10 -2 Q13 -13 9 -19 Q2 -14 1 2 Q7 4 10 -2z" fill={`url(#gp-t${c})`} />
        <path d="M-6.5 0 Q-7 -14 0 -20 Q7 -14 6.5 0 Q0 7 -6.5 0z" fill={`url(#gp-t${c})`} />
        <path d="M0 -17 Q-1 -8 0 2 M-3 -13 Q-4 -6 -3 0 M3 -13 Q4 -6 3 0" stroke="#fff" strokeOpacity=".34" strokeWidth=".9" fill="none" strokeLinecap="round" />
      </>) : (<>
        <path d="M-7 -1 Q-9 -14 0 -21 Q9 -14 7 -1 Q0 5 -7 -1z" fill={deep} />
        <path d="M-6.6 0 Q-7 -11 -1 -19 Q4 -10 2.6 2 Q-3 4 -6.6 0z" fill={`url(#gp-t${c})`} />
        <path d="M-3 -12 Q-4 -6 -3 0" stroke={lite} strokeOpacity=".8" strokeWidth="1.2" fill="none" />
      </>)}
    </g>
  )
  return (
    <g>
      <path d={`M-1 0 Q-20 -10 -17 ${-20 - st * 6} Q-6 ${-14 - st * 3} 0 -2z`} fill="url(#gp-leaf2)" />
      <path d={`M0 0 Q ${3 - seed * 5} ${-h / 2} 0 ${-h}`} stroke="#5f9a66" strokeWidth="2.8" fill="none" strokeLinecap="round" />
      {st >= 3 && seed > 0.35 && <><path d={`M1 -4 Q 15 ${-h * 0.4} 16 ${-h * 0.68}`} stroke="#5f9a66" strokeWidth="2.2" fill="none" />{head(16, -h * 0.68, 0.72, 10)}</>}
      {st === 1 ? <path d={`M-4 ${-h + 2} Q-5 ${-h - 9} 0 ${-h - 14} Q5 ${-h - 9} 4 ${-h + 2} Q0 ${-h + 5} -4 ${-h + 2}z`} fill="url(#gp-leaf)" /> : head(0, -h, 1, (seed - 0.5) * 10)}
      <path d={`M1 0 Q19 -8 15 ${-15 - st * 5} Q5 ${-10 - st * 3} -1 -2z`} fill="url(#gp-leaf)" />
      <path d={`M1 -2 Q10 -9 13 ${-13 - st * 4}`} stroke="#eaf5df" strokeOpacity=".45" strokeWidth=".9" fill="none" />
    </g>
  )
}

/** Moon bells: an arching stem with nodding white bells that hold a little light after dark. */
function Bells({ st, dark, seed }: { st: number; dark: boolean; seed: number }) {
  const h = [0, 28, 48, 62][st], n = [0, 0, 3, 6][st]
  const at = (t: number, dir: number, k: number) => ({ x: dir * (18 * t * t * k - 4 * t * (1 - t)), y: -h * k * (t * (2 - t * 0.86)) / 1.14 })
  const stem = (dir: number, k: number, bells: number, key: string) => {
    const mid = at(0.55, dir, k), end = at(1, dir, k)
    return (
      <g key={key}>
        <path d={`M0 0 Q${-3 * dir} ${mid.y * 0.8} ${mid.x} ${mid.y} T${end.x} ${end.y}`} stroke="#5f9a66" strokeWidth="2" fill="none" strokeLinecap="round" />
        {Array.from({ length: bells }, (_, i) => {
          const q = at(0.46 + (i / Math.max(1, bells - 1)) * 0.54, dir, k), s = 1.12 - i * 0.07, side = i % 2 ? 1 : 0.4
          return (
            <g key={i} transform={`translate(${q.x + dir * side * 4} ${q.y + 7}) scale(${s})`}>
              {dark && <circle r="13" cy="1" fill="url(#gp-moon)" />}
              <path d={`M${-dir * side * 4} -7 Q0 -8 0 -4`} stroke="#5f9a66" strokeWidth="1.1" fill="none" />
              <path d="M-6 6 Q-5.4 3 -5 -1 Q-4 -5.4 0 -5.4 Q4 -5.4 5 -1 Q5.4 3 6 6 Q4 4.6 2.6 6.4 Q1 4.8 0 6.8 Q-1 4.8 -2.6 6.4 Q-4 4.6 -6 6z" fill="url(#gp-bell)" stroke="#a9a2d4" strokeWidth=".6" />
              <path d="M-2.4 -3.4 Q-3.4 0 -3.4 3.4" stroke="#fff" strokeWidth="1.1" fill="none" strokeLinecap="round" /><circle cy="7.4" r="1" fill="#e7b95a" />
            </g>
          )
        })}
      </g>
    )
  }
  return (
    <g>
      <path d={`M-1 1 Q-20 -6 -19 ${-18 - st * 7} Q-5 ${-14 - st * 4} 1 0z`} fill="url(#gp-leaf2)" />
      <path d={`M-3 -2 Q-12 -10 -17 ${-15 - st * 6}`} stroke="#eaf5df" strokeOpacity=".4" strokeWidth=".9" fill="none" />
      {st === 1 ? <path d={`M0 0 Q-2 ${-h * 0.6} 8 ${-h}`} stroke="#5f9a66" strokeWidth="2.2" fill="none" strokeLinecap="round" /> : stem(1, 1, n, 'a')}
      {st >= 3 && stem(-1, 0.72 + seed * 0.1, 3, 'b')}
      <path d={`M0 1 Q17 -3 17 ${-13 - st * 6} Q4 ${-10 - st * 3} -1 0z`} fill="url(#gp-leaf)" />
    </g>
  )
}

/** A small fruit tree: blossom in full flower, fruit when fully grown. */
function Tree({ st, seed, id }: { st: number; seed: number; id: number }) {
  const h = [0, 26, 36, 46, 52][st], R = [0, 11, 18, 25, 30][st]
  const lobes: [number, number, number][] = [[0, -0.55, 1], [-0.72, -0.05, 0.72], [0.74, -0.1, 0.7], [-0.34, -1.05, 0.66], [0.42, -0.98, 0.62], [0, 0.18, 0.6]]
  const spots = Array.from({ length: st >= 4 ? 9 : 14 }, (_, k) => { const a = k * 2.4 + seed * 6, q = Math.sqrt((k + 0.6) / 14) * 1.15; return [Math.cos(a) * q * R, -h - R * 0.45 + Math.sin(a) * q * R * 0.86] as const })
  return (
    <g>
      <path d={`M${-3 - st * 0.9} 1 Q-2 ${-h * 0.4} ${-1.6 - st * 0.3} ${-h} L${1.6 + st * 0.3} ${-h} Q2 ${-h * 0.4} ${3 + st * 0.9} 1 Q0 3 ${-3 - st * 0.9} 1z`} fill="url(#gp-trunk)" />
      {st >= 2 && <path d={`M0 ${-h * 0.55} Q${-R * 0.4} ${-h * 0.75} ${-R * 0.6} ${-h - 2} M0 ${-h * 0.62} Q${R * 0.4} ${-h * 0.8} ${R * 0.6} ${-h - 4}`} stroke="#6b4c36" strokeWidth={1.4 + st * 0.35} fill="none" strokeLinecap="round" />}
      {lobes.slice(0, st === 1 ? 3 : 6).map(([x, y, s], k) => <circle key={k} cx={x * R} cy={-h + y * R + 1.5} r={s * R} fill="#2f6146" />)}
      {lobes.slice(0, st === 1 ? 3 : 6).map(([x, y, s], k) => <circle key={k} cx={x * R - 0.6} cy={-h + y * R - 1} r={s * R * 0.95} fill="url(#gp-crown)" />)}
      {Array.from({ length: 6 + st * 5 }, (_, k) => {
        const a = r(id * 5 + k) * 6.28, q = Math.sqrt(r(id * 9 + k * 3)) * 1.2, x = Math.cos(a) * q * R, y = -h - R * 0.45 + Math.sin(a) * q * R * 0.9
        return <path key={k} transform={`translate(${x} ${y}) rotate(${r(k + id) * 180})`} d="M-2.6 0 Q0 -2 2.6 0 Q0 2 -2.6 0z" fill={k % 2 ? '#c3e0a8' : '#2f6146'} opacity={k % 2 ? 0.6 : 0.35} />
      })}
      {st === 3 && spots.map(([x, y], k) => (
        <g key={k} transform={`translate(${x} ${y}) scale(${0.85 + r(k) * 0.4})`}>{[0, 72, 144, 216, 288].map((a) => <ellipse key={a} cx="0" cy="-2" rx="1.5" ry="2.1" fill={k % 2 ? '#fde3de' : '#f9c4bd'} transform={`rotate(${a})`} />)}<circle r="1" fill="#e7a23a" /></g>
      ))}
      {st >= 4 && spots.map(([x, y], k) => (
        <g key={k}><circle cx={x} cy={y} r="3.9" fill={`url(#${seed > 0.5 ? 'gp-fruit' : 'gp-fruit2'})`} /><path d={`M${x} ${y - 3.6} q1.6 -2.6 4 -2.4`} stroke="#356a4b" strokeWidth="1.1" fill="none" strokeLinecap="round" /></g>
      ))}
    </g>
  )
}
