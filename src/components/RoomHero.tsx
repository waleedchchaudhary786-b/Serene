import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { SplitText, EXHALE } from '../utils/motion'
import { WaterEdge } from './WaterEdge'
import { useTheme } from '../theme/ThemeProvider'
import { nightRooms } from '../sections/nightRooms'
import { RoomWindow } from '../sections/RoomScene'

/** True when the text colour is pale, which means the field behind it is dark (the navbar reads this to stay legible). */
function lightInk(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150
}

/** Shared opening for every room: a full field of the room's own colour, and the landscape from its card, now standing open. */
export function RoomHero({ n, label, title, purpose, bg, fg, art, children }: {
  n: string; label: string; title: string; purpose: string; bg: string; fg: string
  art: 'understand' | 'loop' | 'toolkit' | 'lifestyle' | 'community'; children?: ReactNode
}) {
  const words = title.split(' '), dark = useTheme().theme === 'night' ? nightRooms[`/${art}`] : undefined
  if (dark) { bg = dark.bg; fg = dark.fg }
  return (
    <section data-tone={lightInk(fg) ? 'dark' : 'light'} className="relative overflow-hidden" style={{ background: bg, color: fg, ['--on-room' as string]: fg }}>
      <div className="relative mx-auto grid max-w-[84rem] items-end gap-8 px-5 pt-32 pb-0 sm:pt-40 lg:grid-cols-[1.25fr_0.75fr]">
        <div className="drift-fast lg:pb-20">
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ duration: 1 }} className="font-mono text-[0.72rem] tracking-[0.16em] uppercase">
            {n} / 05 · {label}
          </motion.p>
          <h1 className="relative mt-4 max-w-[14ch] text-[3.2rem] leading-[0.95] sm:text-[5.2rem] lg:text-[6.6rem]">
            <SplitText delay={0.1} words={words.map((w, i) => (i === words.length - 1 ? [w, 'ital'] : w))} />
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.88, y: 0 }} transition={{ delay: 0.6, duration: 1, ease: EXHALE }} className="mt-6 max-w-[54ch] text-[1.15rem]">
            {purpose}
          </motion.p>
          {children}
        </div>
        <motion.div initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1.3, ease: EXHALE, delay: 0.25 }} className="lg:justify-self-end">
          <RoomWindow kind={art} scene={dark?.scene} bg={bg} fg={fg} className="mx-auto h-[13.2rem] w-full max-w-[34rem] sm:h-64 lg:h-[27rem] lg:w-[23rem]" />
        </motion.div>
      </div>
      <WaterEdge />
    </section>
  )
}
