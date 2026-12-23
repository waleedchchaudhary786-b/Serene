/* The plants, cut from flat paper like the hills on the home page. Three rules keep them one family:
   - stems and leaves are the colour of the hill they stand on (--st, set by the row), as if cut from the same sheet;
   - a flower is two flat tones of one of the site's own colours, with no outlines, no shine and no shading;
   - everything is built from the same few shapes: a leaf, a circle, a petal.
   The base of the stem is 0,0 and up is negative. The box is 100 wide and 142 tall. */
import type { Plant } from '../../services/garden'

export const BOX = { w: 100, h: 142, up: 130 }

/* clay, terracotta, amber, peach, cream and a dusty lilac: [main, light] */
export const PAPER = {
  lilac: [['#8f80b0', '#c5bada'], ['#7f86b0', '#b9c0dc']],
  tulip: [['#b04a2e', '#d98363'], ['#d98a4c', '#f0bd86'], ['#c9705a', '#eaa892'], ['#e5a77c', '#f6d3b4']],
  bell: [['#f7f0e4', '#e6d3ae']],
  crown: [['#d49a4a', '#e6b974'], ['#c6a452', '#dcc27e'], ['#e3cb93', '#f0dfb6']],
} as const
/** Flowers settle a little into the evening with everything else (--fl is 100% by day). */
const ink = (hex: string) => `color-mix(in oklab, ${hex} var(--fl), var(--h4))`
const STEM = 'var(--st)', PALE = 'color-mix(in oklab, var(--st) 80%, #f7f0e4)'

/** One leaf, pointing up from where it is attached, turned by `a` degrees. */
const Leaf = ({ x = 0, y = 0, l, w, a, fill = STEM }: { x?: number; y?: number; l: number; w: number; a: number; fill?: string }) => (
  <path transform={`translate(${x} ${y}) rotate(${a})`} d={`M0 0 C${-w} ${-l * 0.3} ${-w * 0.8} ${-l * 0.75} 0 ${-l} C${w * 0.8} ${-l * 0.75} ${w} ${-l * 0.3} 0 0Z`} fill={fill} />
)
const Stalk = ({ d, w = 2.4 }: { d: string; w?: number }) => <path d={d} fill="none" stroke={STEM} strokeWidth={w} strokeLinecap="round" />

export function PlantArt({ p }: { p: Plant }) {
  const st = p.stage
  return (
    <svg viewBox={`${-BOX.w / 2} ${-BOX.up} ${BOX.w} ${BOX.h}`} className="block h-full w-full overflow-visible" aria-hidden>
      {st === 0 ? <g><Stalk d="M0 6 V-17" w={2.6} /><Leaf y={-15} l={19} w={6.5} a={-42} /><Leaf y={-15} l={19} w={6.5} a={42} fill={PALE} /></g>
        : p.species === 'lavender' ? <Lavender st={st} seed={p.seed} /> : p.species === 'tulip' ? <Tulip st={st} seed={p.seed} />
        : p.species === 'bell' ? <Bells st={st} seed={p.seed} /> : <Tree st={st} seed={p.seed} />}
    </svg>
  )
}

/** Sprigs in a fan, each one a row of small paired buds. */
function Lavender({ st, seed }: { st: number; seed: number }) {
  const [a, b] = PAPER.lilac[seed > 0.6 ? 1 : 0], n = [0, 3, 3, 5][st], h = [0, 36, 54, 66][st], buds = [0, 1, 4, 6][st]
  return (
    <g>
      <Leaf l={30} w={5} a={-52} /><Leaf l={30} w={5} a={52} fill={PALE} />
      {Array.from({ length: n }, (_, k) => {
        const u = k - (n - 1) / 2, tall = h - Math.abs(u) * 7 + ((seed * 10 + k * 3) % 5)
        return (
          <g key={k} transform={`rotate(${u * (n > 3 ? 13 : 15)})`}>
            <Stalk d={`M0 6 V${-tall}`} w={2.2} />
            {Array.from({ length: buds }, (_, i) => { const y = -tall - i * 6.4, s = 1 - i * 0.09; return <g key={i}><Leaf x={0} y={y} l={9.5 * s} w={4.4 * s} a={-46} fill={ink(a)} /><Leaf x={0} y={y} l={9.5 * s} w={4.4 * s} a={46} fill={ink(b)} /></g> })}
            <Leaf y={-tall - buds * 6.4 + 3} l={9} w={3.6} a={0} fill={ink(st === 1 ? a : b)} />
          </g>
        )
      })}
    </g>
  )
}

/** A cup of three petals on a straight stem between two long leaves. */
function Tulip({ st, seed }: { st: number; seed: number }) {
  const [a, b] = PAPER.tulip[Math.floor(seed * PAPER.tulip.length) % PAPER.tulip.length], h = [0, 34, 54, 68][st]
  const cup = (y: number, s: number, x = 0) => (
    <g transform={`translate(${x} ${y}) scale(${s})`}>
      <path d="M0 3 C-9 -4 -9 -18 0 -30 C9 -18 9 -4 0 3Z" fill={ink(b)} />
      <path d="M0 5 C-16 5 -18 -12 -14 -25 C-8 -21 -3 -14 0 -6 C3 -14 8 -21 14 -25 C18 -12 16 5 0 5Z" fill={ink(a)} />
    </g>
  )
  const bud = (y: number, s: number, x = 0) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M0 3 C-9 0 -10 -13 0 -24 C10 -13 9 0 0 3Z" fill={ink(a)} /><path d="M0 3 C-3 -4 -3 -14 0 -24 C10 -13 9 0 0 3Z" fill={ink(b)} /></g>
  return (
    <g>
      {st >= 3 && <><Stalk d="M0 6 C2 -22 13 -30 17 -46" w={2.4} />{bud(-46, 0.72, 17)}</>}
      <Stalk d={`M0 6 V${-h}`} w={3} />
      <Leaf l={[0, 34, 46, 52][st]} w={8} a={-24} /><Leaf l={[0, 30, 38, 42][st]} w={7} a={27} fill={PALE} />
      {st === 1 ? bud(-h, 0.5) : st === 2 ? bud(-h, 1) : cup(-h, 1.06)}
    </g>
  )
}

/** An arching stem with small bells hanging from it, pale enough to catch the moon. */
function Bells({ st, seed }: { st: number; seed: number }) {
  const [a, b] = PAPER.bell[0], h = [0, 40, 60, 78][st]
  const arch = (dir: number, k: number, n: number) => {
    const H = h * k, P = [[0, 4], [0, -H * 0.75], [dir * H * 0.16, -H * 1.16], [dir * H * 0.62, -H * 0.86]]
    const at = (t: number) => [0, 1].map((i) => (1 - t) ** 3 * P[0][i] + 3 * (1 - t) ** 2 * t * P[1][i] + 3 * (1 - t) * t * t * P[2][i] + t ** 3 * P[3][i])
    return (
      <g>
        <Stalk d={`M${P[0]} C${P[1]} ${P[2]} ${P[3]}`} w={2.4} />
        {Array.from({ length: n }, (_, i) => {
          const [x, y] = at(0.5 + (i / Math.max(1, n - 1)) * 0.5), s = 0.92 - i * 0.13
          return st === 1 ? null : st === 2
            ? <g key={i} transform={`translate(${x} ${y})`}><Stalk d="M0 0 V4" w={1.3} /><ellipse cy="8" rx="3.6" ry="5" fill={ink(i % 2 ? b : a)} /></g>
            : <g key={i} transform={`translate(${x} ${y}) scale(${s})`}><Stalk d="M0 0 V5" w={1.4} /><path d="M0 4 C8 4 7 13 9.6 19 L4.8 17.2 L0 20.5 L-4.8 17.2 L-9.6 19 C-7 13 -8 4 0 4Z" fill={ink(a)} /><path d="M0 4 C8 4 7 13 9.6 19 L4.8 17.2 L0 20.5Z" fill={ink(b)} /></g>
        })}
      </g>
    )
  }
  return (
    <g>
      {st >= 3 && arch(-1, 0.68, 2)}
      <Leaf l={[0, 34, 44, 50][st]} w={9} a={-20} />{arch(1, 1, [0, 0, 3, 3][st])}<Leaf l={[0, 24, 32, 38][st]} w={8} a={seed > 0.5 ? 30 : 22} fill={PALE} />
      {st === 1 && <circle cx={h * 0.5} cy={-h * 0.86} r="3" fill={ink(a)} />}
    </g>
  )
}

/** A small tree: one flat crown, with its branches showing through as if the paper had been cut away. */
function Tree({ st, seed }: { st: number; seed: number }) {
  const [a, b] = PAPER.crown[Math.floor(seed * 3) % 3], R = [0, 13, 20, 26, 31][st], h = [0, 24, 32, 38, 42][st], round = seed > 0.45
  const cy = -h - R * 0.8
  const crown = round ? `M0 ${cy - R} A${R} ${R} 0 0 0 0 ${cy + R}` : `M0 ${cy - R * 1.35} C${-R * 1.15} ${cy - R * 0.3} ${-R * 1.1} ${cy + R} 0 ${cy + R}`
  const dots = round ? [[-0.52, -0.3], [0.5, -0.42], [-0.6, 0.32], [0.62, 0.2], [-0.12, -0.78], [0.2, 0.62]] : [[-0.4, -0.1], [0.4, -0.3], [-0.5, 0.45], [0.55, 0.38], [0, -0.85], [0.1, 0.72]]
  return (
    <g>
      <path d={`${crown}Z`} fill={ink(a)} /><path d={`${crown}Z`} transform="scale(-1 1)" fill={ink(b)} />
      <path d={`M0 8 V${cy - R * 0.55}`} stroke={STEM} strokeWidth={2.4 + st * 0.5} strokeLinecap="round" fill="none" />
      {st >= 2 && <path d={`M0 ${cy + R * 0.5} L${-R * 0.5} ${cy + R * 0.02} M0 ${cy + R * 0.3} L${R * 0.5} ${cy - R * 0.18} M0 ${cy - R * 0.02} L${-R * 0.36} ${cy - R * 0.4}${st >= 3 ? ` M0 ${cy - R * 0.2} L${R * 0.3} ${cy - R * 0.55}` : ''}`} stroke={STEM} strokeWidth={1.4 + st * 0.2} strokeLinecap="round" fill="none" />}
      {st >= 3 && dots.map(([x, y], k) => <circle key={k} cx={x * R} cy={cy + y * R} r={st >= 4 ? 3.4 : 2.2} fill={ink(st >= 4 ? '#b04a2e' : '#f7f0e4')} />)}
    </g>
  )
}
