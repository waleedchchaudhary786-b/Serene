import { memo, useId } from 'react'

/* A small character for every made-up name. The noun decides who it is (a heron, a lantern, a fern) and the adjective how it
   carries itself: Quiet and Calm keep their eyes closed, Warm and Brave wear a scarf, Kind is always blushing.
   The same name always draws the same character, and it says nothing about the person behind it. */
type Look = { eyes: 'open' | 'closed' | 'half'; scarf?: boolean; blush?: boolean; sky: [string, string]; ground: string }
const MOODS: Record<string, Look> = {
  Quiet: { eyes: 'closed', sky: ['#cfdcec', '#8ea9cf'], ground: '#6f8ab0' }, Gentle: { eyes: 'open', blush: true, sky: ['#f8dccb', '#eaa98b'], ground: '#c98468' },
  Steady: { eyes: 'open', sky: ['#d3e3cd', '#93b792'], ground: '#5f8a6a' }, Soft: { eyes: 'half', blush: true, sky: ['#f3d7df', '#dba0b0'], ground: '#b57487' },
  Brave: { eyes: 'open', scarf: true, sky: ['#f6cfa0', '#e08c4e'], ground: '#b0602f' }, Calm: { eyes: 'closed', sky: ['#c8e4df', '#7fb5ab'], ground: '#4d8a80' },
  Slow: { eyes: 'half', sky: ['#e6dcc4', '#c2b083'], ground: '#94825a' }, Warm: { eyes: 'closed', scarf: true, sky: ['#fbe0a4', '#eeb04f'], ground: '#c4852d' },
  Kind: { eyes: 'open', blush: true, sky: ['#f9d3c0', '#e59a86'], ground: '#bf6f60' }, Patient: { eyes: 'half', sky: ['#d9d2ec', '#a497cf'], ground: '#7668a8' },
}
const KEYS = Object.keys(MOODS)

/** What each one looks like. `f` paints with the shared shading: light from the upper left, shade at the lower right.
    Every drawing says where its face goes: [x, y, size]. */
type Body = { face: [number, number, number]; draw: (f: (c: 'a' | 'b' | 'c' | 'd') => string) => React.ReactNode; c: [string, string, string, string] }
const BODIES: Record<string, Body> = {
  Heron: { c: ['#8fb0cf', '#54779c', '#f2b04a', '#f7fafc'], face: [47, 40, 0.8], draw: (f) => <><path d="M66 100 C80 84 78 66 60 62 C52 60 58 52 60 46 C64 32 56 24 47 24 C36 24 31 33 35 42 C38 50 42 56 38 66 C32 80 34 92 42 100 Z" fill={f('a')} /><path d="M60 100 C74 88 74 72 60 66 C64 80 58 92 48 100 Z" fill={f('b')} /><path d="M35 39 L10 45 Q24 49 37 46 Z" fill={f('c')} /><path d="M52 25 q14 -8 22 2 q-10 -1 -17 5 Z" fill={f('b')} /></> },
  Willow: { c: ['#9cc58c', '#5b8f5f', '#8d6a48', '#d7ecc3'], face: [50, 50, 1], draw: (f) => <><path d="M43 100 q4 -20 2 -40 h10 q-2 20 3 40 Z" fill={f('c')} /><path d="M50 14 C24 14 14 34 14 52 V78 q4 6 8 0 V60 q3 14 8 26 q5 5 8 -2 V66 h24 v18 q3 7 8 2 q5 -12 8 -26 v18 q4 6 8 0 V52 C86 34 76 14 50 14 Z" fill={f('a')} /><path d="M50 14 C66 18 76 34 78 60 v18 q4 6 8 0 V52 C86 34 76 14 50 14 Z" fill={f('b')} fillOpacity=".55" /></> },
  Lantern: { c: ['#ffd98a', '#e08a34', '#8a5a25', '#fff5d6'], face: [50, 57, 1], draw: (f) => <><circle cx="50" cy="56" r="42" fill="#fff3c4" opacity=".45" /><path d="M40 20 q10 -14 20 0" fill="none" stroke={f('c')} strokeWidth="3.5" /><path d="M34 28 q16 -14 32 0 Z" fill={f('c')} /><path d="M32 30 H68 L78 58 L66 84 H34 L22 58 Z" fill={f('a')} /><path d="M68 30 L78 58 L66 84 H56 L64 58 L58 30 Z" fill={f('b')} fillOpacity=".55" /><path d="M34 84 h32 v7 h-32 Z M44 91 h12 l-6 8 Z" fill={f('c')} /></> },
  River: { c: ['#8fd0dc', '#3f8ea6', '#e6f7fa', '#ffffff'], face: [50, 52, 1], draw: (f) => <><path d="M50 12 C62 32 80 44 80 64 a30 30 0 0 1 -60 0 C20 44 38 32 50 12 Z" fill={f('a')} /><path d="M50 12 C62 32 80 44 80 64 a30 30 0 0 1 -34 29.7 C70 86 70 50 50 12 Z" fill={f('b')} fillOpacity=".5" /><path d="M24 74 q7 -6 13 0 t13 0 t13 0 t13 0" fill="none" stroke={f('c')} strokeWidth="3" strokeLinecap="round" /></> },
  Sparrow: { c: ['#c89a6b', '#8d6138', '#f0a93f', '#fbeeda'], face: [46, 46, 1], draw: (f) => <><path d="M74 74 L94 66 L88 82 Z" fill={f('b')} /><path d="M46 20 C24 20 16 38 18 58 C20 82 36 94 54 94 C74 94 84 78 78 62 C72 44 68 20 46 20 Z" fill={f('a')} /><path d="M30 62 C32 82 44 92 56 90 C46 80 44 70 46 62 Z" fill={f('d')} /><path d="M56 60 C72 58 80 68 74 82 C62 82 54 74 56 60 Z" fill={f('b')} /><path d="M40 21 q6 -10 14 -8 q-3 4 -2 8 Z" fill={f('b')} /></> },
  Moon: { c: ['#f3eed9', '#b9b49c', '#d6d0b8', '#ffffff'], face: [44, 52, 1], draw: (f) => <><circle cx="50" cy="54" r="35" fill={f('a')} /><path d="M58 20 a35 35 0 1 1 -28 63 a35 35 0 0 0 28 -63 Z" fill={f('b')} fillOpacity=".5" /><circle cx="70" cy="42" r="5" fill={f('c')} /><circle cx="66" cy="72" r="6.5" fill={f('c')} /><circle cx="28" cy="33" r="3.4" fill={f('c')} /><path d="M86 18 l1.8 4.6 4.6 1.8 -4.6 1.8 -1.8 4.6 -1.8 -4.6 -4.6 -1.8 4.6 -1.8 Z" fill="#fffbe6" /></> },
  Cedar: { c: ['#6fa883', '#2f6b50', '#7d5636', '#cfe6d2'], face: [50, 62, 0.95], draw: (f) => <><path d="M44 84 h12 v18 h-12 Z" fill={f('c')} /><path d="M50 8 L70 36 H62 L78 60 H69 L86 88 H14 L31 60 H22 L38 36 H30 Z" fill={f('a')} stroke={f('a')} strokeWidth="4" strokeLinejoin="round" /><path d="M50 8 L70 36 H62 L78 60 H69 L86 88 H62 L56 50 Z" fill={f('b')} fillOpacity=".55" /></> },
  Pebble: { c: ['#c7c3bb', '#85817a', '#a5a199', '#efece6'], face: [48, 58, 1.05], draw: (f) => <><path d="M14 66 C12 40 32 26 54 28 C78 30 90 48 87 68 C84 86 66 90 48 90 C28 90 15 84 14 66 Z" fill={f('a')} /><path d="M87 68 C84 86 66 90 48 90 C36 90 26 88 20 82 C44 86 74 80 78 42 C85 49 88 58 87 68 Z" fill={f('b')} fillOpacity=".55" /><path d="M58 28 q3 -12 12 -12 q-1 10 -8 13 Z" fill="#7fae72" /><path d="M58 29 q-7 -9 -14 -6 q3 8 12 7 Z" fill="#97c287" /></> },
  Tide: { c: ['#7fb9e0', '#3a6fa8', '#eaf6ff', '#ffffff'], face: [42, 60, 1], draw: (f) => <><path d="M8 96 C4 52 28 20 58 20 C80 20 92 36 88 50 C85 60 72 60 70 51 C69 46 72 43 76 44 C72 36 60 36 56 48 C50 68 66 84 94 84 V104 H8 Z" fill={f('a')} /><path d="M56 48 C50 68 66 84 94 84 V104 H40 C36 80 40 52 58 38 C57 41 57 44 56 48 Z" fill={f('b')} fillOpacity=".6" /><path d="M58 20 C80 20 92 36 88 50 C84 34 72 27 52 28 C40 29 28 36 22 46 C30 30 43 20 58 20 Z" fill={f('c')} /></> },
  Fern: { c: ['#8cc48a', '#3f8557', '#5fa268', '#d9f0cd'], face: [50, 66, 0.95], draw: (f) => <><path d="M50 50 C46 30 52 18 62 14 C74 10 80 22 72 28 C67 31 62 27 65 23" fill="none" stroke={f('c')} strokeWidth="6" strokeLinecap="round" /><path d="M44 46 C30 40 18 42 12 50 C24 58 36 56 46 50 Z M56 46 C68 42 82 46 88 54 C76 60 64 58 54 50 Z" fill={f('c')} /><circle cx="50" cy="68" r="27" fill={f('a')} /><path d="M66 46 a27 27 0 1 1 -34 41 a30 30 0 0 0 34 -41 Z" fill={f('b')} fillOpacity=".5" /></> },
}
const NAMES = Object.keys(BODIES)
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

/** The character for a made-up name, in a round window with a little sky and ground behind it. */
export const Creature = memo(function Creature({ name, size = 36 }: { name: string; size?: number }) {
  const id = useId().replace(/:/g, '')
  const words = name.split(' '), h = hash(name)
  const b = BODIES[words.find((w) => BODIES[w]) ?? NAMES[h % NAMES.length]], m = MOODS[words.find((w) => MOODS[w]) ?? KEYS[(h >> 3) % KEYS.length]]
  const [fx, fy, k] = b.face, ink = '#26302c', fine = size >= 30
  return (
    <span aria-hidden="true" className="creature relative block shrink-0 overflow-hidden rounded-full" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full">
        <defs>
          <linearGradient id={`${id}s`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={m.sky[0]} /><stop offset="1" stopColor={m.sky[1]} /></linearGradient>
          {(['a', 'b', 'c', 'd'] as const).map((c, i) => <radialGradient key={c} id={`${id}${c}`} cx=".34" cy=".24" r=".95"><stop offset="0" stopColor={b.c[i]} style={{ stopColor: `color-mix(in oklab, ${b.c[i]} 68%, white)` }} /><stop offset=".5" stopColor={b.c[i]} /><stop offset="1" stopColor={b.c[i]} style={{ stopColor: `color-mix(in oklab, ${b.c[i]} 80%, #1d2320)` }} /></radialGradient>)}
          <radialGradient id={`${id}v`} cx=".5" cy=".42" r=".6"><stop offset=".72" stopColor="#000" stopOpacity="0" /><stop offset="1" stopColor="#1d2320" stopOpacity=".28" /></radialGradient>
        </defs>
        <rect width="100" height="100" fill={`url(#${id}s)`} />
        <circle cx={22 + (h % 5) * 14} cy="24" r="13" fill="#fff" fillOpacity=".34" />
        <path d={`M0 ${80 + (h % 3) * 2} Q30 ${70 + (h % 4) * 2} 56 80 T100 76 V100 H0 Z`} fill={m.ground} />
        <g className="creature-body">
          <ellipse cx="50" cy="95" rx="30" ry="5" fill="#000" fillOpacity=".2" />
          <g transform="translate(1 3) scale(.98)">
            {b.draw((c) => `url(#${id}${c})`)}
            <g transform={`translate(${fx} ${fy}) scale(${k})`} strokeLinecap="round">
              {(m.blush || fine) && [-1, 1].map((s) => <ellipse key={s} cx={s * 13.5} cy="6.5" rx="4.6" ry="2.9" fill="#e2674f" fillOpacity={m.blush ? 0.55 : 0.25} />)}
              {[-1, 1].map((s) => m.eyes === 'closed' ? <path key={s} d={`M${s * 8 - 4} 0 q4 3.6 8 0`} fill="none" stroke={ink} strokeWidth="2.6" />
                : <g key={s}><ellipse cx={s * 8} cy="0" rx="3.3" ry={m.eyes === 'half' ? 3.3 : 4.2} fill={ink} /><circle cx={s * 8 + 1.2} cy={m.eyes === 'half' ? -0.4 : -1.6} r="1.2" fill="#fff" />{m.eyes === 'half' && <path d={`M${s * 8 - 4.6} -1.4 q4.6 -3.8 9.2 0`} fill="none" stroke={ink} strokeWidth="1.7" />}</g>)}
              <path d="M-4 7.5 Q0 11.5 4 7.5" fill="none" stroke={ink} strokeWidth="2.4" />
            </g>
            {m.scarf && <g><path d={`M${fx - 24 * k} ${fy + 19} q${24 * k} 12 ${48 * k} 0 l-1 9 q${-23 * k} 11 ${-46 * k} 0 Z`} fill="#c4452f" /><path d={`M${fx + 8} ${fy + 27} l11 1 l2 20 l-10 1 Z`} fill="#a83524" /><path d={`M${fx - 14} ${fy + 26} l1 7 M${fx} ${fy + 28} l0 7 M${fx + 13} ${fy + 26} l-1 7`} stroke="#f3d9a0" strokeWidth="2" /></g>}
          </g>
        </g>
        <circle cx="50" cy="50" r="50" fill={`url(#${id}v)`} /><path d="M14 36 A40 40 0 0 1 44 9" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="3" strokeLinecap="round" />
      </svg>
    </span>
  )
})
