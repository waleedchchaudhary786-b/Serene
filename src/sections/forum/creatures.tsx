import { memo, useId } from 'react'

/* A small character for every made-up name. The noun decides who it is (a heron, a lantern, a fern) and the adjective how it
   carries itself: Quiet and Calm keep their eyes closed, Warm and Brave wear a scarf, Kind is always blushing.
   The same name always draws the same character, and it says nothing about the person behind it. */
type Look = { eyes: 'open' | 'closed' | 'half'; scarf?: boolean; blush?: boolean; sky: [string, string]; ground: string }
export const MOODS: Record<string, Look> = {
  Quiet: { eyes: 'closed', sky: ['#cfdcec', '#8ea9cf'], ground: '#6f8ab0' }, Gentle: { eyes: 'open', blush: true, sky: ['#f8dccb', '#eaa98b'], ground: '#c98468' },
  Steady: { eyes: 'open', sky: ['#d3e3cd', '#93b792'], ground: '#5f8a6a' }, Soft: { eyes: 'half', blush: true, sky: ['#f3d7df', '#dba0b0'], ground: '#b57487' },
  Brave: { eyes: 'open', scarf: true, sky: ['#f6cfa0', '#e08c4e'], ground: '#b0602f' }, Calm: { eyes: 'closed', sky: ['#c8e4df', '#7fb5ab'], ground: '#4d8a80' },
  Slow: { eyes: 'half', sky: ['#e6dcc4', '#c2b083'], ground: '#94825a' }, Warm: { eyes: 'closed', scarf: true, sky: ['#fbe0a4', '#eeb04f'], ground: '#c4852d' },
  Kind: { eyes: 'open', blush: true, sky: ['#f9d3c0', '#e59a86'], ground: '#bf6f60' }, Patient: { eyes: 'half', sky: ['#d9d2ec', '#a497cf'], ground: '#7668a8' },
}
const KEYS = Object.keys(MOODS)
export const MOOD_KEYS = KEYS

/** What each one looks like. `v(d, tone)` models one part of it as a soft clay shape: a gradient for its colour, a second for the
    shade that wraps round to the lower right and the light bounced back up at its edge, and a third for the shine, all from one lamp
    at the upper left. The same outline is filled three times, so nothing is blurred and every edge stays sharp.
    `cast(d)` is the shadow one part drops on another. Every drawing says where its face goes: [x, y, size]. */
type Tone = 'a' | 'b' | 'c' | 'd'
type Kit = { v: (d: string, tone: Tone) => React.ReactNode; tube: (d: string, tone: Tone, w: number) => React.ReactNode; cast: (d: string) => React.ReactNode; glow: string }
type Body = { face: [number, number, number]; draw: (k: Kit) => React.ReactNode; c: [string, string, string, string] }
const ball = (x: number, y: number, r: number, ry = r) => `M${x - r} ${y} a${r} ${ry} 0 1 0 ${2 * r} 0 a${r} ${ry} 0 1 0 ${-2 * r} 0 Z`
const BODIES: Record<string, Body> = {
  Heron: { c: ['#8fb4d8', '#5f88b3', '#f2a93a', '#f7fafc'], face: [47, 39, 0.8], draw: ({ v, cast }) => <>{v('M53 27 C60 14 72 14 78 24 C70 22 64 25 60 34 Z', 'b')}{v('M64 104 C84 90 82 66 61 61 C53 59 58 52 61 45 C65 31 57 23 47 23 C36 23 30 32 34 42 C38 50 41 56 37 66 C30 82 34 96 42 104 Z', 'a')}{cast('M52 102 C74 98 82 80 70 70 C64 66 54 72 53 84 Z')}{v('M55 100 C76 95 83 78 71 68 C64 63 56 70 55 82 Z', 'b')}{cast('M36 41 L12 47 Q26 53 39 48 Z')}{v('M37 37 C28 38 18 41 8 45 C18 49 30 50 38 47 C41 44 41 39 37 37 Z', 'c')}</> },
  Willow: { c: ['#94c684', '#6aa268', '#94704c', '#d7ecc3'], face: [50, 50, 1], draw: ({ v, cast }) => <>{v('M42 104 q5 -22 2 -46 h12 q-3 24 2 46 Z', 'c')}{v('M14 54 q-3 14 0 24 q5 6 10 0 q3 -12 1 -24 Z', 'b')}{v('M86 54 q3 14 0 24 q-5 6 -10 0 q-3 -12 -1 -24 Z', 'b')}{cast('M42 66 h16 v10 q-8 4 -16 0 Z')}{v('M50 12 C24 12 13 32 14 54 C15 66 22 68 25 62 C25 76 28 84 33 85 C39 85 40 76 40 66 C44 71 56 71 60 66 C60 76 61 85 67 85 C72 84 75 76 75 62 C78 68 85 66 86 54 C87 32 76 12 50 12 Z', 'a')}</> },
  Lantern: { c: ['#ffcf74', '#ec9a3f', '#94622c', '#fff5d6'], face: [50, 57, 1], draw: ({ v, tube, cast, glow }) => <><circle cx="50" cy="56" r="46" fill={glow} />{tube('M40 21 q10 -15 20 0', 'c', 5)}{v('M32 29 C38 16 62 16 68 29 C62 33 38 33 32 29 Z', 'c')}{v('M33 31 C44 27 56 27 67 31 C78 42 82 52 79 62 C77 72 71 80 66 85 C56 89 44 89 34 85 C29 80 23 72 21 62 C18 52 22 42 33 31 Z', 'a')}{cast('M34 32 C44 37 56 37 66 32 L69 36 C57 42 43 42 31 36 Z')}{v('M33 83 C43 87 57 87 67 83 L66 92 C57 96 43 96 34 92 Z', 'c')}{v(ball(50, 99, 5), 'c')}</> },
  River: { c: ['#7cc8d8', '#4fa3bb', '#e6f7fa', '#ffffff'], face: [50, 57, 1], draw: ({ v, tube }) => <>{v('M50 8 C54 24 82 42 82 65 a32 30 0 0 1 -64 0 C18 42 46 24 50 8 Z', 'a')}{tube('M25 79 q6 -6 12 0 t13 0 t13 0 t12 0', 'c', 4)}</> },
  Sparrow: { c: ['#cd9c6c', '#a87546', '#f0a93f', '#fbeeda'], face: [45, 46, 1], draw: ({ v, cast }) => <>{v('M70 72 C80 70 88 62 96 60 C96 70 92 82 82 86 Z', 'b')}{v('M40 23 C40 11 50 7 57 11 C52 14 52 19 53 24 Z', 'b')}{v('M46 19 C24 19 15 38 17 60 C19 84 35 97 54 97 C76 97 86 80 79 60 C73 42 68 19 46 19 Z', 'a')}{v('M27 66 C29 84 42 95 56 93 C66 90 62 72 50 66 C42 62 32 61 27 66 Z', 'd')}{cast('M58 62 C74 60 82 72 76 87 C64 87 55 77 58 62 Z')}{v('M60 59 C76 57 84 69 78 84 C66 84 57 74 60 59 Z', 'b')}</> },
  Moon: { c: ['#f1ebd4', '#d2ccb2', '#cfc8ae', '#ffffff'], face: [46, 55, 1], draw: ({ v }) => <>{v(ball(50, 55, 37), 'a')}{([[73, 41, 5.5], [68, 76, 6.5], [30, 33, 4]] as const).map(([x, y, r]) => <g key={x}><circle cx={x} cy={y} r={r} fill="#8f8770" fillOpacity=".34" /><path d={`M${x - r * 0.7} ${y + r * 0.7} A${r} ${r} 0 0 0 ${x + r} ${y}`} fill="none" stroke="#fffdf2" strokeOpacity=".8" strokeWidth="1.4" strokeLinecap="round" /></g>)}<path d="M89 12 l2 5.2 5.2 2 -5.2 2 -2 5.2 -2 -5.2 -5.2 -2 5.2 -2 Z" fill="#fffbe6" /></> },
  Cedar: { c: ['#63a47c', '#4a8a66', '#87603d', '#cfe6d2'], face: [50, 66, 0.95], draw: ({ v, cast }) => <>{v('M42 82 h16 v24 h-16 Z', 'c')}{v('M50 48 C62 60 76 74 88 84 C92 89 88 93 82 93 C62 96 38 96 18 93 C12 93 8 89 12 84 C24 74 38 60 50 48 Z', 'a')}{cast('M26 62 C40 70 60 70 74 62 L78 66 C62 76 38 76 22 66 Z')}{v('M50 26 C60 38 70 48 79 56 C82 60 79 64 74 64 C58 67 42 67 26 64 C21 64 18 60 21 56 C30 48 40 38 50 26 Z', 'a')}{cast('M33 38 C44 44 56 44 67 38 L70 42 C58 49 42 49 30 42 Z')}{v('M50 2 C56 14 64 25 71 32 C74 36 71 40 67 40 C56 43 44 43 33 40 C29 40 26 36 29 32 C36 25 44 14 50 2 Z', 'a')}</> },
  Pebble: { c: ['#c9c5bd', '#a19c94', '#8fc47f', '#efece6'], face: [48, 60, 1.05], draw: ({ v, cast }) => <>{v('M12 68 C10 42 31 27 54 29 C79 31 92 49 89 70 C86 89 67 94 48 94 C27 94 13 88 12 68 Z', 'a')}{cast('M44 33 C52 37 64 37 72 32 L70 36 C62 41 50 41 44 37 Z')}{v('M56 32 C50 20 40 20 35 26 C40 34 48 37 56 32 Z', 'c')}{v('M56 32 C56 16 66 8 78 10 C78 22 70 32 56 32 Z', 'c')}</> },
  Tide: { c: ['#74b4e2', '#4a86bf', '#eef8ff', '#ffffff'], face: [38, 62, 1], draw: ({ v, cast }) => <>{v('M4 106 C0 56 24 18 58 18 C82 18 95 36 89 52 C85 62 71 61 70 51 C69 46 72 43 77 44 C73 35 60 37 58 50 C54 72 70 86 100 86 V106 Z', 'a')}{cast('M20 48 C30 32 44 28 56 30 C70 32 80 40 86 52 L82 54 C74 44 64 38 54 37 C42 36 30 41 22 52 Z')}{v('M58 14 C84 14 98 34 90 51 C85 38 73 32 55 32 C41 32 29 38 20 50 C14 47 17 38 22 38 C22 29 30 25 35 27 C39 17 50 13 58 14 Z', 'c')}</> },
  Fern: { c: ['#84c284', '#5ba36c', '#69ad70', '#d9f0cd'], face: [50, 68, 0.95], draw: ({ v, tube, cast }) => <>{tube('M50 50 C46 30 52 16 62 12 C75 8 82 21 73 27 C68 31 62 27 65 22', 'c', 8)}{v('M47 47 C36 32 18 34 7 46 C18 60 36 60 48 52 Z', 'b')}{v('M53 47 C64 32 82 34 93 46 C82 60 64 60 52 52 Z', 'b')}{cast('M28 54 C40 48 60 48 72 54 L74 60 C60 52 40 52 26 60 Z')}{v(ball(50, 71, 30), 'a')}</> },
}
export const NAMES = Object.keys(BODIES)
const hash = (s: string) => [...s].reduce((a, c) => (a * 31 + c.charCodeAt(0)) >>> 0, 7)

/** The mood and the character behind a name: always the same two for the same name. */
export const castOf = (name: string): [string, string] => { const w = name.split(' '), h = hash(name); return [w.find((x) => KEYS.includes(x)) ?? KEYS[(h >> 3) % KEYS.length], w.find((x) => NAMES.includes(x)) ?? NAMES[h % NAMES.length]] }

/** The character for a made-up name. It stands on the sill of a small round hollow and leans out over the top edge of it, which
    is most of what makes a flat drawing read as something you could pick up. */
export const Creature = memo(function Creature({ name, size = 36 }: { name: string; size?: number }) {
  const id = useId().replace(/:/g, '')
  const words = name.split(' '), h = hash(name)
  const b = BODIES[words.find((w) => BODIES[w]) ?? NAMES[h % NAMES.length]], m = MOODS[words.find((w) => MOODS[w]) ?? KEYS[(h >> 3) % KEYS.length]]
  const [fx, fy, k] = b.face, ink = '#26302c', fine = size >= 30, u = (x: string) => `url(#${id}${x})`
  const kit: Kit = {
    v: (d, t) => <><path d={d} fill={u(t)} /><path d={d} fill={u('sh')} /><path d={d} fill={u('gl')} /></>,
    tube: (d, t, w) => <g fill="none" strokeLinecap="round"><path d={d} stroke={b.c[TONES.indexOf(t)]} strokeWidth={w} style={{ stroke: `color-mix(in oklab, ${b.c[TONES.indexOf(t)]} 74%, #1d2320)` }} /><path d={d} stroke={b.c[TONES.indexOf(t)]} strokeWidth={w * 0.66} transform={`translate(${-w * 0.09} ${-w * 0.09})`} /><path d={d} stroke="#fff" strokeOpacity=".5" strokeWidth={w * 0.2} transform={`translate(${-w * 0.2} ${-w * 0.2})`} /></g>,
    cast: (d) => <path d={d} fill="#1d2320" fillOpacity=".17" />, glow: u('lg'),
  }
  return (
    <span aria-hidden="true" className="creature relative block shrink-0 rounded-full" style={{ width: size, height: size }}>
      <svg viewBox="0 0 100 100" className="h-full w-full overflow-visible">
        <defs>
          <linearGradient id={`${id}s`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={m.sky[1]} style={{ stopColor: `color-mix(in oklab, ${m.sky[1]} 93%, #1d2320)` }} /><stop offset=".22" stopColor={m.sky[1]} /><stop offset=".72" stopColor={m.sky[0]} /></linearGradient>
          {TONES.map((c, i) => <radialGradient key={c} id={`${id}${c}`} cx=".32" cy=".22" r=".95"><stop offset="0" stopColor={b.c[i]} style={{ stopColor: `color-mix(in oklab, ${b.c[i]} 66%, white)` }} /><stop offset=".42" stopColor={b.c[i]} /><stop offset="1" stopColor={b.c[i]} style={{ stopColor: `color-mix(in oklab, ${b.c[i]} 74%, #23203a)` }} /></radialGradient>)}
          {/* the shade that turns the outline into a volume, with a thin warm light coming back off the ground at its very edge */}
          <radialGradient id={`${id}sh`} cx=".36" cy=".3" r=".78"><stop offset=".45" stopColor="#23203a" stopOpacity="0" /><stop offset=".84" stopColor="#23203a" stopOpacity=".3" /><stop offset=".93" stopColor="#23203a" stopOpacity=".2" /><stop offset="1" stopColor={m.sky[0]} stopOpacity=".26" /></radialGradient>
          <radialGradient id={`${id}gl`} cx=".31" cy=".17" r=".3" gradientTransform="rotate(-18 .31 .17)"><stop offset="0" stopColor="#fff" stopOpacity=".78" /><stop offset=".4" stopColor="#fff" stopOpacity=".3" /><stop offset="1" stopColor="#fff" stopOpacity="0" /></radialGradient>
          <radialGradient id={`${id}v`} cx=".56" cy=".62" r=".62"><stop offset=".62" stopColor="#1d2320" stopOpacity="0" /><stop offset="1" stopColor="#1d2320" stopOpacity=".3" /></radialGradient>
          <linearGradient id={`${id}r`} x1=".15" x2=".85" y1=".1" y2=".9"><stop offset="0" stopColor="#1d2320" stopOpacity=".3" /><stop offset=".5" stopColor="#fff" stopOpacity=".1" /><stop offset="1" stopColor="#fff" stopOpacity=".7" /></linearGradient>
          <radialGradient id={`${id}cs`}><stop offset="0" stopColor="#1d2320" stopOpacity=".5" /><stop offset=".6" stopColor="#1d2320" stopOpacity=".22" /><stop offset="1" stopColor="#1d2320" stopOpacity="0" /></radialGradient>
          <radialGradient id={`${id}ey`} cx=".4" cy=".25" r=".85"><stop offset="0" stopColor="#4a5a53" /><stop offset=".5" stopColor={ink} /><stop offset="1" stopColor="#0c100e" /></radialGradient>
          <radialGradient id={`${id}ck`}><stop offset="0" stopColor="#ee6f57" /><stop offset=".55" stopColor="#ee6f57" stopOpacity=".6" /><stop offset="1" stopColor="#ee6f57" stopOpacity="0" /></radialGradient>
          <linearGradient id={`${id}gr`} x1="0" x2="0" y1="0" y2="1"><stop offset="0" stopColor={m.ground} style={{ stopColor: `color-mix(in oklab, ${m.ground} 78%, white)` }} /><stop offset="1" stopColor={m.ground} style={{ stopColor: `color-mix(in oklab, ${m.ground} 82%, #1d2320)` }} /></linearGradient>
          <radialGradient id={`${id}lg`}><stop offset="0" stopColor="#fff0b8" stopOpacity=".9" /><stop offset="1" stopColor="#fff0b8" stopOpacity="0" /></radialGradient>
          <clipPath id={`${id}in`}><circle cx="50" cy="50" r="50" /></clipPath>
          {/* below the middle the character stays inside the hollow; above it, it may lean out */}
          <clipPath id={`${id}out`}><path d="M-20 -30 H120 V50 H100 A50 50 0 0 1 0 50 H-20 Z" /></clipPath>
        </defs>
        <g clipPath={u('in')}>
          <rect width="100" height="100" fill={u('s')} />
          <circle cx={22 + (h % 5) * 14} cy="30" r="12" fill="#fff" fillOpacity=".22" />
          <path d={`M0 ${78 + (h % 3) * 2} Q30 ${70 + (h % 4) * 2} 56 78 T100 75 V100 H0 Z`} fill={u('gr')} />
          <circle cx="50" cy="50" r="50" fill={u('v')} />
          {/* the character's own shadow, thrown back and to the right on the wall of the hollow, and the one it stands on */}
          <ellipse cx="62" cy="60" rx="40" ry="42" fill={u('cs')} opacity=".34" /><ellipse cx="53" cy="93" rx="38" ry="8" fill={u('cs')} />
        </g>
        <circle cx="50" cy="50" r="48.6" fill="none" stroke={u('r')} strokeWidth="2.8" />
        <g clipPath={u('out')}><g className="creature-body">
          <g transform="translate(50 100) scale(1.13) translate(-50 -100)">
            {b.draw(kit)}
            <g transform={`translate(${fx} ${fy}) scale(${k})`} strokeLinecap="round">
              {(m.blush || fine) && [-1, 1].map((s) => <g key={s}><ellipse cx={s * 13.8} cy="6.5" rx="6.2" ry="4.2" fill={u('ck')} fillOpacity={m.blush ? 0.95 : 0.55} />{fine && <ellipse cx={s * 13.8 - 1.3} cy="5.1" rx="1.7" ry=".9" fill="#fff" fillOpacity=".42" />}</g>)}
              {[-1, 1].map((s) => m.eyes === 'closed' ? <g key={s} fill="none"><path d={`M${s * 8 - 4} 1.3 q4 3.6 8 0`} stroke="#fff" strokeOpacity=".5" strokeWidth="2.2" /><path d={`M${s * 8 - 4} 0 q4 3.6 8 0`} stroke={ink} strokeWidth="2.6" /></g>
                : <g key={s}><ellipse cx={s * 8 + 0.4} cy=".9" rx="4.3" ry={m.eyes === 'half' ? 4.1 : 5.1} fill="#fff" fillOpacity=".34" /><ellipse cx={s * 8} cy="0" rx="3.7" ry={m.eyes === 'half' ? 3.6 : 4.6} fill={u('ey')} /><circle cx={s * 8 - 1.1} cy={m.eyes === 'half' ? -0.5 : -1.7} r="1.45" fill="#fff" />{fine && <circle cx={s * 8 + 1.3} cy="1.9" r=".7" fill="#fff" fillOpacity=".7" />}{m.eyes === 'half' && <path d={`M${s * 8 - 4.8} -1.5 q4.8 -3.8 9.6 0`} fill="none" stroke={ink} strokeWidth="1.8" />}</g>)}
              <path d="M-4 8.8 Q0 12.8 4 8.8" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="2.2" /><path d="M-4 7.5 Q0 11.5 4 7.5" fill="none" stroke={ink} strokeWidth="2.4" />
            </g>
            {m.scarf && <g>{kit.cast(`M${fx - 24 * k} ${fy + 25} q${24 * k} 12 ${48 * k} 0 l-1 7 q${-23 * k} 11 ${-46 * k} 0 Z`)}<Knit d={`M${fx + 7} ${fy + 25} q7 -2 13 1 q3 11 1 22 q-7 3 -13 0 q2 -12 -1 -23 Z`} u={u} />
              <Knit d={`M${fx - 25 * k} ${fy + 18} q${25 * k} 12 ${50 * k} 0 q3 6 -1 11 q${-24 * k} 12 ${-48 * k} 0 q-4 -5 -1 -11 Z`} u={u} /><path d={`M${fx - 14} ${fy + 26} l1 6 M${fx} ${fy + 28} l0 6 M${fx + 13} ${fy + 26} l-1 6`} stroke="#f3d9a0" strokeWidth="2" strokeLinecap="round" /></g>}
          </g>
        </g></g>
      </svg>
    </span>
  )
})
const TONES: Tone[] = ['a', 'b', 'c', 'd']
const Knit = ({ d, u }: { d: string; u: (x: string) => string }) => <><path d={d} fill="#cf4a33" /><path d={d} fill={u('sh')} /><path d={d} fill={u('gl')} fillOpacity=".7" /></>
