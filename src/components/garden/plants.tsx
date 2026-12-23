/* The plants, cut from flat paper like the hills on the home page. What keeps them one family:
   - every plant is a clump: each stem comes up from its own place in the ground, with its own height and lean;
   - stems and leaves are one tone of green (--st, set by where the plant stands) and a paler one where a leaf is folded;
   - a flower is two or three flat tones of one of the site's own colours. No outlines, no shine, no shading;
   - everything is built from the same few shapes: a folded leaf, a petal, a circle.
   The middle of the clump is 0,0 on the ground and up is negative. The box is 100 wide and 142 tall. */
import type { ReactNode } from 'react'
import type { Plant } from '../../services/garden'

export const BOX = { w: 100, h: 142, up: 130 }

/* clay, terracotta, amber, peach, cream and a dusty lilac: [deep, main, light] */
export const PAPER = {
  lilac: [['#7d6da3', '#a294c4', '#cfc6e2'], ['#6f78a8', '#97a0cc', '#c8cfe8']],
  tulip: [['#9c3f26', '#c4603f', '#e39a78'], ['#c9773a', '#e29a5c', '#f3c792'], ['#b45b48', '#d27f69', '#efb5a0'], ['#d3925f', '#ebb78c', '#f8dcc0']],
  bell: ['#d9c296', '#f0e4c8', '#fbf6ea'],
  crown: [['#b9802f', '#d49a4a', '#ebc180'], ['#a98a3c', '#c6a452', '#e0c983'], ['#c9ac6c', '#e3cb93', '#f3e5c2']],
} as const
/** Flowers settle a little into the evening with everything else (--fl is 100% by day). */
const ink = (hex: string) => `color-mix(in oklab, ${hex} var(--fl), var(--h4))`
const STEM = 'var(--st)', PALE = 'color-mix(in oklab, var(--st) 76%, #f7f0e4)'
const r = (n: number) => { const x = Math.sin(n * 57.31 + 11.7) * 43758.5453; return x - Math.floor(x) }
const f = (n: number) => +n.toFixed(1)

/** A leaf folded along its middle, so it shows two tones. It grows from x on the ground, `l` long, bending by `b`. */
function Leaf({ x = 0, y = 4, l, w, b, flip = false }: { x?: number; y?: number; l: number; w: number; b: number; flip?: boolean }) {
  const mid = `Q${f(b * 0.15)} ${f(-l * 0.55)} 0 0Z`
  return (
    <g transform={`translate(${f(x)} ${y})`}>
      <path d={`M0 0 C${f(-w)} ${f(-l * 0.3)} ${f(b * 0.5 - w)} ${f(-l * 0.74)} ${f(b)} ${f(-l)} ${mid}`} fill={flip ? PALE : STEM} />
      <path d={`M0 0 C${f(w)} ${f(-l * 0.28)} ${f(b * 0.6 + w * 0.8)} ${f(-l * 0.7)} ${f(b)} ${f(-l)} ${mid}`} fill={flip ? STEM : PALE} />
    </g>
  )
}
/** A flat petal, pointing up from where it is attached. */
const Petal = ({ x = 0, y = 0, l, w, a, fill }: { x?: number; y?: number; l: number; w: number; a: number; fill: string }) => (
  <path transform={`translate(${f(x)} ${f(y)}) rotate(${f(a)})`} d={`M0 0 C${f(-w)} ${f(-l * 0.3)} ${f(-w * 0.8)} ${f(-l * 0.75)} 0 ${f(-l)} C${f(w * 0.8)} ${f(-l * 0.75)} ${f(w)} ${f(-l * 0.3)} 0 0Z`} fill={fill} />
)
/** A stem from its own spot on the ground to the flower it carries. */
const Stalk = ({ x0, x1, h, w = 2 }: { x0: number; x1: number; h: number; w?: number }) => <path d={`M${f(x0)} 7 C${f(x0)} ${f(-h * 0.4)} ${f(x1 - (x1 - x0) * 0.25)} ${f(-h * 0.66)} ${f(x1)} ${f(-h)}`} fill="none" stroke={STEM} strokeWidth={w} strokeLinecap="round" />
/** Grass at the foot of a clump, so it sits in the ground and not on it. */
const Foot = ({ seed, w }: { seed: number; w: number }) => {
  const d = ['', '']
  for (let k = 0; k < 7; k++) { const x = -w + (k / 6) * w * 2 + (r(seed * 90 + k) - 0.5) * 5, h = 8 + r(seed * 50 + k * 3) * 8; d[k % 3 ? 0 : 1] += `M${f(x - 1.5)} 7Q${f(x - 1)} ${f(-h * 0.5)} ${f(x + (r(seed * 70 + k) - 0.5) * 8)} ${f(-h)}Q${f(x + 1.4)} ${f(-h * 0.4)} ${f(x + 1.5)} 7Z` }
  return <><path d={d[0]} fill={STEM} /><path d={d[1]} fill={PALE} /></>
}

export function PlantArt({ p }: { p: Plant }) {
  const st = p.stage, s = p.seed
  let art: ReactNode
  if (st === 0) art = <g transform="scale(1.5)"><Stalk x0={-7} x1={-9} h={13} /><Stalk x0={7} x1={9} h={20} w={2.3} /><Petal x={-9} y={-12} l={11} w={3.6} a={-48} fill={STEM} /><Petal x={-9} y={-12} l={11} w={3.6} a={46} fill={PALE} /><Petal x={9} y={-19} l={15} w={4.8} a={-46} fill={STEM} /><Petal x={9} y={-19} l={15} w={4.8} a={48} fill={PALE} /></g>
  else if (p.species === 'lavender') art = <Lavender st={st} seed={s} />
  else if (p.species === 'tulip') art = <Tulip st={st} seed={s} />
  else if (p.species === 'bell') art = <Bells st={st} seed={s} />
  else art = <Tree st={st} seed={s} />
  return <svg viewBox={`${-BOX.w / 2} ${-BOX.up} ${BOX.w} ${BOX.h}`} className="block h-full w-full overflow-visible" aria-hidden>{art}<Foot seed={s} w={st === 0 ? 11 : p.species === 'tree' ? 14 : 22} /></svg>
}

/** A petal as plain path text, already turned and moved into place, so many can be drawn as one shape. */
const bud = (y: number, l: number, w: number, a: number) => {
  const t = (a * Math.PI) / 180, C = Math.cos(t), S = Math.sin(t), p = (u: number, v: number) => `${f(u * C - v * S)} ${f(y + u * S + v * C)}`
  return `M${p(0, 0)}C${p(-w, -l * 0.3)} ${p(-w * 0.8, -l * 0.75)} ${p(0, -l)}C${p(w * 0.8, -l * 0.75)} ${p(w, -l * 0.3)} ${p(0, 0)}Z`
}

/** Five wands side by side. Each spike is a stack of small rings of buds, with one ring sitting apart lower on the stem. */
function Lavender({ st, seed }: { st: number; seed: number }) {
  const [c, a, b] = PAPER.lilac[seed > 0.6 ? 1 : 0], tall = [0, 34, 48, 60][st], rings = [0, 1, 3, 6][st]
  const wands = [[-23, -28, 0.8], [-12, -14, 0.98], [0, 1, 1.12], [12, 15, 0.92], [23, 29, 0.74]].filter((_, k) => st > 1 || k % 2 === 1 || k === 2)
  return (
    <g>
      {[[-27, 26, -9], [-17, 32, -5], [-6, 28, -3], [6, 33, 4], [17, 27, 5], [27, 24, 9]].map(([x, l, bend], k) => <Leaf key={k} x={x} l={l * (0.7 + st * 0.1)} w={2.6} b={bend} flip={k % 2 === 0} />)}
      {wands.map(([x0, x1, q], k) => {
        const h = tall * (q + (r(seed * 40 + k) - 0.4) * 0.26), lean = (x1 - x0) * 1.1
        // each spike is three paths, one per tone, however many rings of buds it has
        const spike = [c, a, b].map((_, tone) => [...(st >= 3 ? [[9, 0.66]] : []), ...Array.from({ length: rings }, (_, i) => [-i * 6.6, 1 - i * 0.085])]
          .map(([y, q]) => [[[8.6, 3.5, -62]], [[8.6, 3.5, 62], [9.4, 3.3, -22]], [[9.4, 3.3, 24]]][tone].map(([l, w, t]) => bud(y, l * q, w * q, t)).join('')).join('') + (tone === 2 ? bud(-rings * 6.6 + 1, 8, 2.8, 0) : ''))
        return (
          <g key={k}>
            <Stalk x0={x0} x1={x1} h={h} w={1.8} />
            <g transform={`translate(${x1} ${f(-h)}) rotate(${f(lean)})`}>
              {[c, a, b].map((col, i) => <path key={i} d={spike[i]} fill={ink(col)} />)}
            </g>
          </g>
        )
      })}
    </g>
  )
}

/** Three tulips, each on its own stem, at different heights. Two petals stand behind, three in front. */
function Tulip({ st, seed }: { st: number; seed: number }) {
  const [c, a, b] = PAPER.tulip[Math.floor(seed * PAPER.tulip.length) % PAPER.tulip.length], tall = [0, 36, 50, 62][st]
  const open = (
    <g>
      <path d="M-3 0 C-14 -8 -12 -23 -6 -31 C1 -24 2 -10 -3 0Z M3 0 C14 -8 12 -23 6 -31 C-1 -24 -2 -10 3 0Z" fill={ink(b)} />
      <path d="M0 4 C-15 5 -20 -9 -14.5 -26 C-7 -20 -2.5 -9 0 4Z" fill={ink(c)} /><path d="M0 4 C15 5 20 -9 14.5 -26 C7 -20 2.5 -9 0 4Z" fill={ink(a)} />
      <path d="M0 5 C-9.5 1 -9.5 -14 0 -25 C9.5 -14 9.5 1 0 5Z" fill={ink(a)} /><path d="M0 5 C-9.5 1 -9.5 -14 0 -25 C-2.5 -14 -2.5 -4 0 5Z" fill={ink(c)} fillOpacity=".55" />
      <path d="M3.5 -1 Q5.6 -8 3 -15" stroke={ink(b)} strokeWidth="1.1" strokeLinecap="round" fill="none" />
    </g>
  )
  const bud = <g><path d="M0 4 C-9 1 -10 -13 0 -26 C-2 -14 -2 -5 0 4Z" fill={ink(c)} /><path d="M0 4 C-2 -5 -2 -14 0 -26 C10 -13 9 1 0 4Z" fill={ink(a)} /><path d="M0 4 C5 0 7 -8 5 -16 C2 -10 1 -4 0 4Z" fill={ink(b)} /></g>
  const stems = ([[-19, -23, 0.7, 0.8], [1, 0, 1.06, 1], [20, 25, 0.82, 0.86]] as const).filter((_, k) => (st === 1 ? k === 1 : st === 2 ? k > 0 : true))
  const side = seed > 0.5 ? -1 : 1
  return (
    <g transform={`scale(${side} 1)`}>
      <Leaf x={-25} l={[0, 24, 32, 38][st]} w={6} b={-10} /><Leaf x={27} l={[0, 20, 30, 40][st]} w={6} b={11} flip />
      {stems.map(([x0, x1, q, k], i) => <g key={i}><Stalk x0={x0} x1={x1} h={tall * q} w={2.5} /><g transform={`translate(${x1} ${f(-tall * q)}) rotate(${f((x1 - x0) * 1.8)}) scale(${k * [0, 0.6, 0.86, 0.95][st]})`}>{st >= 3 && !(i === 2 && seed > 0.7) ? open : bud}</g></g>)}
      <Leaf x={-9} l={[0, 32, 42, 47][st]} w={7} b={-7} flip /><Leaf x={10} l={[0, 26, 34, 39][st]} w={6.5} b={8} />
    </g>
  )
}

/** Arching stems hung with small bells, pale enough to catch the moon. Each bell has a green cap and a drop of amber. */
function Bells({ st, seed }: { st: number; seed: number }) {
  const [c, a, b] = PAPER.bell, tall = [0, 38, 56, 72][st], side = seed > 0.5 ? -1 : 1
  const arch = (x0: number, dir: number, q: number, n: number, key: number) => {
    const H = tall * q, P = [[x0, 7], [x0, -H * 0.72], [x0 + dir * H * 0.06, -H * 1.12], [x0 + dir * H * 0.46, -H * 0.92]]
    const at = (t: number) => [0, 1].map((i) => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t * t * P[2][i] + t ** 3 * P[3][i])
    return (
      <g key={key}>
        <path d={`M${P[0].map(f)} C${P[1].map(f)} ${P[2].map(f)} ${P[3].map(f)}`} fill="none" stroke={STEM} strokeWidth="2" strokeLinecap="round" />
        {Array.from({ length: n }, (_, i) => {
          const [x, y] = at(0.52 + (i / Math.max(1, n - 1)) * 0.48), s = (0.88 - i * 0.12) * (0.8 + q * 0.2)
          return (
            <g key={i} transform={`translate(${f(x)} ${f(y)}) scale(${f(s * 100) / 100}) rotate(${dir * -5})`}>
              <path d="M0 0 V5" stroke={STEM} strokeWidth="1.5" strokeLinecap="round" />
              {st < 3 ? <><ellipse cy="9.5" rx="3.8" ry="5.6" fill={ink(a)} /><path d="M0 4 A3.8 5.6 0 0 1 0 15Z" fill={ink(c)} /></> : <>
                <circle cy="20.5" r="1.9" fill={ink('#d49a4a')} />
                <path d="M0 4 C-8 4 -7 13 -10 18.5 Q-7.6 20.6 -5 18.3 Q-2.6 21 0 18.8 Q2.6 21 5 18.3 Q7.6 20.6 10 18.5 C7 13 8 4 0 4Z" fill={ink(b)} /><path d="M0 4 C8 4 7 13 10 18.5 Q7.6 20.6 5 18.3 C4.6 12 3.6 7 0 4Z" fill={ink(c)} /><path d="M0 4 C3.6 7 4.6 12 5 18.3 Q2.6 21 0 18.8 C.8 13 .8 8 0 4Z" fill={ink(a)} />
              </>}
              <path d="M-4.2 6.6 Q0 1.2 4.2 6.6 Q0 5 -4.2 6.600Z" fill={STEM} />
            </g>
          )
        })}
      </g>
    )
  }
  return (
    <g transform={`scale(${side} 1)`}>
      <Leaf x={-23} l={[0, 24, 32, 36][st]} w={6.5} b={-9} flip />
      {st >= 3 && arch(-15, -1, 0.7, 3, 0)}{st >= 2 && arch(19, 1, 0.62, 2, 1)}{arch(1, 1, 1.02, [0, 1, 3, 4][st], 2)}
      <Leaf x={-7} l={[0, 30, 39, 44][st]} w={7.5} b={-6} /><Leaf x={12} l={[0, 24, 32, 37][st]} w={7} b={8} flip /><Leaf x={27} l={[0, 16, 22, 27][st]} w={5} b={9} />
    </g>
  )
}

/** A small tree. The crown is one flat shape, filled with leaves that follow its branches; blossom comes first, then fruit. */
function Tree({ st, seed }: { st: number; seed: number }) {
  const [c, a, b] = PAPER.crown[Math.floor(seed * 3) % 3], R = [0, 14, 21, 27, 32][st], h = [0, 22, 28, 34, 38][st], kind = Math.floor(seed * 7) % 3
  const cy = -h - R * 0.78
  // three ways a crown can be cut: round, a drop, or three soft lobes
  const shape = kind === 0 ? `M0 ${f(cy - R)} A${R} ${R} 0 1 0 0.01 ${f(cy - R)}Z`
    : kind === 1 ? `M0 ${f(cy - R * 1.4)} C${f(R * 0.5)} ${f(cy - R * 0.8)} ${f(R * 1.02)} ${f(cy - R * 0.2)} ${f(R * 0.94)} ${f(cy + R * 0.34)} C${f(R * 0.86)} ${f(cy + R * 1.14)} ${f(-R * 0.86)} ${f(cy + R * 1.14)} ${f(-R * 0.94)} ${f(cy + R * 0.34)} C${f(-R * 1.02)} ${f(cy - R * 0.2)} ${f(-R * 0.5)} ${f(cy - R * 0.8)} 0 ${f(cy - R * 1.4)}Z`
    : `M${f(-R * 0.5)} ${f(cy + R * 0.86)} C${f(-R * 1.4)} ${f(cy + R * 0.86)} ${f(-R * 1.42)} ${f(cy - R * 0.3)} ${f(-R * 0.74)} ${f(cy - R * 0.36)} C${f(-R * 0.7)} ${f(cy - R * 1.3)} ${f(R * 0.7)} ${f(cy - R * 1.3)} ${f(R * 0.74)} ${f(cy - R * 0.36)} C${f(R * 1.42)} ${f(cy - R * 0.3)} ${f(R * 1.4)} ${f(cy + R * 0.86)} ${f(R * 0.5)} ${f(cy + R * 0.86)}Z`
  const inside = (x: number, y: number) => kind === 0 ? Math.hypot(x, y) < 0.78 : kind === 1 ? Math.abs(x) < 0.76 * Math.min(1, (y + 1.32) / 1.2) && y < 0.7 : (Math.abs(x) < 1 && y > -0.16 && y < 0.62) || Math.hypot(x, y + 0.42) < 0.52
  // leaves spread like seeds in a sunflower: even, but never in rows
  const leaves = Array.from({ length: 30 }, (_, k) => { const t = k * 2.39996 + seed * 6, q = Math.sqrt((k + 0.5) / 30) * 1.3; return [Math.cos(t) * q, Math.sin(t) * q] }).filter(([x, y]) => inside(x, y))
  const some = leaves.filter((_, k) => k % 3 === 1).slice(0, 7), rest = leaves.filter((_, k) => k % 3 !== 1)
  const size = R * 0.26
  return (
    <g>
      <path d={shape} fill={ink(a)} />
      <path d={`M${f(-2.4 - st * 0.7)} 7 C${f(-1.4 - st * 0.35)} ${f(-h * 0.3)} ${f(-1 - st * 0.3)} ${f(-h * 0.7)} ${f(-0.7 - st * 0.2)} ${f(cy + R * 0.1)} L${f(0.7 + st * 0.2)} ${f(cy + R * 0.1)} C${f(1 + st * 0.3)} ${f(-h * 0.7)} ${f(1.4 + st * 0.35)} ${f(-h * 0.3)} ${f(2.4 + st * 0.7)} 7Z`} fill={STEM} />
      <path d={`M0 ${f(cy + R * 0.62)} Q${f(-R * 0.34)} ${f(cy + R * 0.46)} ${f(-R * 0.6)} ${f(cy + R * 0.1)} M0 ${f(cy + R * 0.46)} Q${f(R * 0.36)} ${f(cy + R * 0.26)} ${f(R * 0.6)} ${f(cy - R * 0.08)} M0 ${f(cy + R * 0.16)} V${f(cy - R * 0.62)}${st >= 2 ? ` M0 ${f(cy + R * 0.06)} Q${f(-R * 0.24)} ${f(cy - R * 0.14)} ${f(-R * 0.36)} ${f(cy - R * 0.46)} M0 ${f(cy - R * 0.1)} Q${f(R * 0.2)} ${f(cy - R * 0.26)} ${f(R * 0.32)} ${f(cy - R * 0.54)}` : ''}`} stroke={STEM} strokeWidth={0.9 + st * 0.28} strokeLinecap="round" fill="none" />
      {rest.map(([x, y], k) => <Petal key={k} x={x * R} y={cy + y * R + size * 0.5} l={size * 1.5} w={size * 0.5} a={x * 58 + (r(k + seed * 30) - 0.5) * 30} fill={ink(k % 3 ? b : c)} />)}
      {st >= 3 && some.map(([x, y], k) => {
        const X = x * R, Y = cy + y * R
        return st === 3 ? <g key={k} transform={`translate(${f(X)} ${f(Y)})`}>{[0, 72, 144, 216, 288].map((t) => <Petal key={t} l={4.6} w={2.2} a={t} fill={ink('#fbf6ea')} />)}<circle r="1.2" fill={ink('#c4603f')} /></g>
          : <g key={k} transform={`translate(${f(X)} ${f(Y)})`}><Petal y={-2.6} l={5} w={1.7} a={52} fill={STEM} /><circle r="3.5" fill={ink('#9c3f26')} /><path d="M0 -3.5 A3.5 3.5 0 0 1 0 3.5 Q1.6 0 0 -3.500Z" fill={ink('#d2694a')} /></g>
      })}
      {st >= 4 && [[-13, 5, 70], [11, 4, -60], [18, 6, 80]].map(([x, y, t], k) => <Petal key={k} x={x} y={y} l={6} w={2} a={t} fill={ink(k % 2 ? c : b)} />)}
    </g>
  )
}
