import { motion, useReducedMotion } from 'motion/react'
import { useTheme } from '../theme/ThemeProvider'
import { EXHALE } from '../utils/motion'

/** The arch window. A sun that sets into the water when night calm is switched on, and a moon that rises in its place.
    The disc breathes very slowly: this is the page's one ambient element. */
export function Horizon({ className = '' }: { className?: string }) {
  const { theme } = useTheme()
  const reduce = useReducedMotion()
  const night = theme === 'night'
  const stars = [[64, 70], [118, 128], [300, 88], [338, 150], [212, 52], [262, 172], [90, 190], [350, 60]]

  return (
    <figure className={className} aria-hidden="true">
      <svg viewBox="0 0 400 500" className="h-full w-full">
        <defs>
          <clipPath id="arch"><path d="M0 500V200C0 89.5 89.5 0 200 0s200 89.5 200 200v300z" /></clipPath>
          <linearGradient id="sky" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="var(--sky-top)" />
            <stop offset="1" stopColor="var(--sky-bottom)" />
          </linearGradient>
          <radialGradient id="halo">
            <stop offset="0" stopColor="var(--disc)" stopOpacity=".38" />
            <stop offset="1" stopColor="var(--disc)" stopOpacity="0" />
          </radialGradient>
          <linearGradient id="fade" x1="0" x2="0" y1="0" y2="1">
            <stop offset="0" stopColor="#fff" stopOpacity=".9" /><stop offset="1" stopColor="#fff" stopOpacity="0" />
          </linearGradient>
          <mask id="reflect"><rect x="0" y="330" width="400" height="170" fill="url(#fade)" /></mask>
          <mask id="crescent">
            <rect width="400" height="500" fill="#fff" />
            <circle cx="218" cy="222" r="44" fill="#000" />
          </mask>
        </defs>

        <g clipPath="url(#arch)">
          <rect width="400" height="500" fill="url(#sky)" className="transition-[fill] duration-700" />

          {night && stars.map(([x, y], i) => (
            <motion.circle key={i} cx={x} cy={y} r={i % 3 ? 1.1 : 1.6} fill="var(--ink)"
              initial={{ opacity: 0 }} animate={{ opacity: 0.55 }} transition={{ delay: 0.6 + i * 0.08, duration: 1.2 }} />
          ))}

          {/* Disc: sets on theme change and the other one rises */}
          <motion.g key={theme}
            initial={reduce ? false : { y: 150, opacity: 0 }} animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 1.6, ease: EXHALE, delay: 0.15 }}>
            <motion.g style={{ transformOrigin: '200px 238px' }}
              animate={reduce ? undefined : { scale: [1, 1.04, 1] }}
              transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}>
              <circle cx="200" cy="238" r="120" fill="url(#halo)" />
              <circle cx="200" cy="238" r="52" fill="var(--disc)" mask={night ? 'url(#crescent)' : undefined} />
            </motion.g>
          </motion.g>

          {/* Far hills */}
          <path d="M0 318c46-26 92-36 140-30 38 5 60 22 104 20 52-2 96-30 156-24v46H0z" fill="var(--accent)" opacity=".16" />
          <path d="M0 330c60-14 120-12 190 0s140 8 210-4v24H0z" fill="var(--accent)" opacity=".26" />

          {/* Water and the disc's reflection */}
          <rect y="330" width="400" height="170" fill="var(--water)" />
          <g mask="url(#reflect)">
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <rect key={i} x={200 - (44 - i * 4.5)} y={344 + i * 14} width={(44 - i * 4.5) * 2} height="3" rx="1.5" fill="var(--disc)" opacity={0.55 - i * 0.05} />
            ))}
          </g>
          <path d="M0 330h400" stroke="var(--accent)" strokeOpacity=".5" strokeWidth="1" />
        </g>
        <path d="M.5 500V200C.5 89.8 89.8.5 200 .5S399.5 89.8 399.5 200v300" fill="none" stroke="var(--line)" />
      </svg>
    </figure>
  )
}
