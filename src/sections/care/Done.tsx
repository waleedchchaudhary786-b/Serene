import { useEffect } from 'react'
import { useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { buzz } from '../../native'
import { BuddyFace } from '../../components/chat/Face'
import { markShowedUp } from '../../services/care'
import { EXHALE } from '../../utils/motion'

/** Finishing a tool: a small lantern of light rises, sparks drift up, and the day counts as one you showed up. */
export function Done({ title, line, children }: { title: string; line?: string; children?: React.ReactNode }) {
  const reduce = useReducedMotion()
  useEffect(() => { buzz('done'); markShowedUp('tool') }, [])
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EXHALE }} className="relative overflow-hidden rounded-[1.75rem] border border-line bg-surface p-6 text-center sm:p-10">
      <div className="relative mx-auto h-36 w-24" aria-hidden="true">
        {/* Kiran (or Mahtab) watches the lantern rise, glad you did it */}
        <motion.span className="absolute bottom-0 -left-16" initial={{ opacity: 0, x: -10, scale: 0.7 }} animate={{ opacity: 1, x: 0, scale: 1 }} transition={{ delay: 0.6, type: 'spring', stiffness: 220, damping: 16 }}>
          <BuddyFace size={58} force="joy" still />
        </motion.span>
        {!reduce && Array.from({ length: 9 }, (_, i) => (
          <motion.span key={i} className="absolute bottom-6 left-1/2 size-1.5 rounded-full bg-glow"
            initial={{ x: 0, y: 0, opacity: 0 }} animate={{ x: (i - 4) * 9 + Math.sin(i) * 6, y: -110 - (i % 3) * 18, opacity: [0, 1, 0] }}
            transition={{ duration: 2.6, delay: 0.3 + i * 0.12, repeat: Infinity, repeatDelay: 1.4, ease: 'easeOut' }} />
        ))}
        <motion.div className="absolute bottom-0 left-1/2 h-20 w-14 -translate-x-1/2 rounded-[45%_45%_40%_40%] bg-[linear-gradient(90deg,#d9843f,#ffd9a0,#c97436)] shadow-[0_0_60px_10px_rgba(255,190,110,0.45)]"
          initial={{ y: 40, opacity: 0 }} animate={reduce ? { y: 0, opacity: 1 } : { y: [40, -14, -6], opacity: 1 }} transition={{ duration: 2.2, ease: EXHALE }}>
          <motion.span className="absolute inset-x-3 bottom-3 top-6 rounded-full bg-[radial-gradient(circle,#fffbe8,#ffd27a88_50%,transparent_75%)]"
            animate={reduce ? {} : { opacity: [0.8, 1, 0.85, 1, 0.8] }} transition={{ duration: 1.2, repeat: Infinity }} />
        </motion.div>
      </div>
      <motion.h3 initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ delay: 0.5, duration: 0.8 }} className="mt-4 text-[2rem]">{title}</motion.h3>
      {line && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mx-auto mt-2 max-w-[46ch] text-muted">{line}</motion.p>}
      {children && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mt-5 flex flex-wrap justify-center gap-2">{children}</motion.div>}
    </motion.div>
  )
}
