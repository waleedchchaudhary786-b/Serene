import type { ReactNode } from 'react'
import { motion } from 'motion/react'
import { SplitText, EXHALE } from '../utils/motion'
import { RoomArt } from '../sections/RoomArt'

/** True when the text colour is pale, which means the field behind it is dark (the navbar reads this to stay legible). */
function lightInk(hex: string) {
  const n = parseInt(hex.replace('#', ''), 16)
  const r = (n >> 16) & 255, g = (n >> 8) & 255, b = n & 255
  return 0.2126 * r + 0.7152 * g + 0.0722 * b > 150
}

/** Shared opening for every room: a full-bleed colour field in the room's own colour, living art on the right. */
export function RoomHero({ n, label, title, purpose, bg, fg, art, children }: {
  n: string; label: string; title: string; purpose: string; bg: string; fg: string
  art: 'understand' | 'loop' | 'toolkit' | 'lifestyle' | 'community'; children?: ReactNode
}) {
  const words = title.split(' ')
  return (
    <section data-tone={lightInk(fg) ? 'dark' : 'light'} className="relative overflow-hidden" style={{ background: bg, color: fg, ['--on-room' as string]: fg }}>
      <div className="relative mx-auto grid max-w-[84rem] items-end gap-8 px-5 pt-32 pb-14 sm:pt-40 lg:grid-cols-[1.3fr_0.7fr] lg:pb-20">
        <div>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 0.8 }} transition={{ duration: 1 }} className="font-mono text-[0.72rem] tracking-[0.16em] uppercase">
            {n} / 05 · {label}
          </motion.p>
          <h1 className="relative mt-4 max-w-[14ch] pt-4 sm:max-w-[11ch] sm:pt-0 lg:max-w-[14ch] text-[3.2rem] leading-[0.95] sm:text-[5.2rem] lg:text-[6.6rem]">
            <SplitText delay={0.1} words={words.map((w, i) => (i === words.length - 1 ? [w, 'ital'] : w))} />
          </h1>
          <motion.p initial={{ opacity: 0, y: 12 }} animate={{ opacity: 0.88, y: 0 }} transition={{ delay: 0.6, duration: 1, ease: EXHALE }} className="mt-6 max-w-[54ch] text-[1.15rem]">
            {purpose}
          </motion.p>
          {children}
        </div>
        <motion.div initial={{ opacity: 0, scale: 0.9, rotate: -6 }} animate={{ opacity: 1, scale: 1, rotate: 0 }} transition={{ duration: 1.6, ease: EXHALE, delay: 0.3 }}
          className="pointer-events-none absolute top-20 end-4 size-24 opacity-80 sm:top-32 sm:end-8 sm:size-52 sm:opacity-100 lg:pointer-events-auto lg:static lg:mx-auto lg:size-72 xl:size-80"><RoomArt kind={art} /></motion.div>
      </div>
      <svg viewBox="0 0 1440 60" preserveAspectRatio="none" className="block h-10 w-full sm:h-14" aria-hidden="true">
        <path d="M0 60 V30 C 240 0 480 0 720 26 S 1200 56 1440 22 V60 Z" fill="var(--bg)" />
      </svg>
    </section>
  )
}
