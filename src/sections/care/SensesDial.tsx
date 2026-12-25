import { motion } from 'motion/react'
import { EXHALE } from '../../utils/motion'

export const SENSES = [
  { n: 5, verb: 'see', hint: 'A colour, a shadow, the corner of the room…', c: '#2f5d50' },
  { n: 4, verb: 'feel', hint: 'Your feet on the floor, fabric on your skin…', c: '#4e7565' },
  { n: 3, verb: 'hear', hint: 'A fan, traffic, your own breath…', c: '#d49a4a' },
  { n: 2, verb: 'smell', hint: 'Soap, tea, the air near a window…', c: '#c98b6b' },
  { n: 1, verb: 'taste', hint: 'Toothpaste, water, or just notice your mouth…', c: '#b04a2e' },
]

// what the companion's face does for each sense: wide eyes to see, a tilt to listen, a deep breath in to smell

export const snCss =
    '.senses{--sn-see:#2f5d50;--sn-feel:#4e7565;--sn-hear:#d49a4a;--sn-smell:#c98b6b;--sn-taste:#b04a2e}[data-serene=night] .senses{--sn-see:#7fb59f;--sn-feel:#a9c8ab;--sn-hear:#e5b366;--sn-smell:#dfa688;--sn-taste:#e58a6c}.senses-dial circle,.senses-dial g{transition:fill .6s ease,stroke .6s ease,opacity .6s ease}'

const snIcons: Record<string, string[]> = {
    see: ['M2 12c2.6-4.6 6-7 10-7s7.400 2.400 10 7c-2.600 4.600-6 7-10 7s-7.400-2.400-10-7Z', 'M9 12a3 3 0 1 0 6 0a3 3 0 1 0-6 0'],
    feel: [
      'M18 11V6a2 2 0 0 0-4 0',
      'M14 10V4a2 2 0 0 0-4 0v2',
      'M10 10.5V6a2 2 0 0 0-4 0v8',
      'M18 8a2 2 0 1 1 4 0v6a8 8 0 0 1-8 8h-2c-2.8 0-4.5-.86-5.99-2.34l-3.6-3.6a2 2 0 0 1 2.83-2.82L7 15',
    ],
    hear: ['M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0', 'M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4'],
    smell: ['M6.500 20c-2.500-3 2.500-5 0-8s2.500-5 0-8', 'M12 20c-2.500-3 2.500-5 0-8s2.500-5 0-8', 'M17.500 20c-2.500-3 2.500-5 0-8s2.500-5 0-8'],
    taste: [
      'M2.5 12c3-4 6-5.500 7.500-5.500.8 0 1.300.6 2 .6s1.200-.6 2-.6c1.500 0 4.500 1.500 7.500 5.500-3 4-6 5.500-9.500 5.500S5.500 16 2.500 12Z',
      'M2.500 12h19',
    ],
  }

const snAt = (e: any, t: any) => [100 + t * Math.cos(((e - 90) * Math.PI) / 180), 100 + t * Math.sin(((e - 90) * Math.PI) / 180)].map((e) => +e.toFixed(2))

const snArc = (e: any, t: any, n: any) => `M${snAt(e - t, n).join(' ')}A${n} ${n} 0 0 1 ${snAt(e + t, n).join(' ')}`

/** Five arcs, one for each sense, that fill as you notice things. */
export function SensesDial({ step: e, count: t, done: n, still: r }: any) {
  let i = n ? 'var(--glow)' : `var(--sn-${SENSES[e].verb})`
  return (
    <svg viewBox="0 0 200 200" className="senses-dial absolute inset-0" aria-hidden="true">
      <circle cx="100" cy="100" r="45" fill={i} opacity={n ? 0.26 : 0.14} />
      {!r && (n || e + t > 0) && (
        <motion.circle
          key={`${e}-${t}`}
          cx="100"
          cy="100"
          r="45"
          fill="none"
          stroke={i}
          strokeWidth="1"
          initial={{ scale: 1, opacity: 0.6 }}
          animate={{ scale: 1.9, opacity: 0 }}
          transition={{ duration: 1.6, ease: 'easeOut' }}
        />
      )}
      {SENSES.map((i, a) => {
        let o = a * 72,
          s = `var(--sn-${i.verb})`,
          c = n || a < e,
          l = !n && a === e,
          u = c ? 1 : l ? t / i.n : 0,
          [d, f] = snAt(o, 58.5)
        return (
          <g key={i.verb}>
            <path d={snArc(o, 29, 90.5)} fill="none" stroke="var(--line)" strokeWidth="2.5" strokeLinecap="round" />
            <motion.path
              d={snArc(o, 29, 90.5)}
              fill="none"
              stroke={s}
              strokeWidth="2.5"
              strokeLinecap="round"
              initial={false}
              animate={{ pathLength: u, opacity: +(u > 0) }}
              transition={{ duration: r ? 0 : 0.8, ease: EXHALE }}
            />
            <circle cx={d} cy={f} r="10.5" fill={s} opacity={l ? 0.18 : 0} />
            <g className={c || l ? '' : 'text-muted'} style={c || l ? { color: s } : void 0} opacity={c || l ? 1 : 0.6}>
              <g
                transform={`translate(${d - 6.25} ${f - 6.25}) scale(0.521)`}
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {snIcons[i.verb].map((e) => (
                  <path key={e} d={e} />
                ))}
              </g>
            </g>
            {Array.from({ length: i.n }).map((_, n) => {
              let [u, d] = snAt(o + (n - (i.n - 1) / 2) * 10.5, 76.5),
                f = c || (l && n < t)
              return (
                <motion.circle
                  key={n}
                  cx={u}
                  cy={d}
                  r={f ? 4 : 3.2}
                  fill={f ? s : 'transparent'}
                  stroke={f || l ? s : 'var(--line)'}
                  strokeWidth="1.3"
                  initial={false}
                  animate={{ scale: f && !r ? [1, 1.5, 1] : 1 }}
                  transition={{ duration: 0.6 }}
                />
              )
            })}
          </g>
        )
      })}
    </svg>
  )
}
