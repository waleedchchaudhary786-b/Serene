import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EXHALE } from '../utils/motion'

const FINE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches

/** One slow inhale before the site opens. Once per visit, under 2 s, tap to skip, skipped for reduced motion.
    It closes as a circle drawing in toward the centre. The circle is a real round shape scaled on the graphics chip,
    not a clip-path, so the closing stays smooth on phones even while the home page is being built underneath. */
export function Intro() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem('sukoon-intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
  })
  // just big enough to reach the farthest corner, so the circle is visibly drawing in from the first frame of the close
  const [R] = useState(() => typeof innerWidth === 'undefined' ? 1200 : Math.ceil(Math.hypot(innerWidth / 2, Math.max(innerHeight * 0.46, innerHeight * 0.54))) + 2)
  useEffect(() => {
    if (!show) return
    try { sessionStorage.setItem('sukoon-intro', '1') } catch { /* ignore */ }
    const t = setTimeout(() => setShow(false), 1900)
    return () => clearTimeout(t)
  }, [show])
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="intro" onClick={() => setShow(false)} initial="in" animate="in" exit="out"
          className="fixed inset-0 z-[100] grid place-items-center overflow-hidden">
          {/* the paper: a circle big enough to cover any screen, centred where the sun sits */}
          <motion.span aria-hidden className="absolute top-[46%] left-1/2 rounded-full bg-bg"
            style={{ width: 2 * R, height: 2 * R, marginLeft: -R, marginTop: -R }}
            variants={{ in: { transform: 'scale(1)' }, out: { transform: 'scale(0)', transition: { duration: 1, ease: [0.55, 0, 0.3, 1] } } }} />
          <motion.div className="relative flex flex-col items-center gap-6"
            variants={{ in: { opacity: 1 }, out: { opacity: 0, transition: { duration: 0.35, ease: 'easeIn' } } }}>
            <motion.div className="h-16 w-16 rounded-full bg-[var(--disc)] shadow-[0_0_80px_20px_var(--disc-halo)]"
              initial={{ opacity: 0, transform: 'scale(0.3)' }} animate={{ opacity: 1, transform: ['scale(0.3)', 'scale(1.1)', 'scale(1)'] }} transition={{ duration: 1.5, ease: EXHALE }} />
            <motion.p className="serif text-5xl text-ink"
              initial={FINE ? { opacity: 0, filter: 'blur(10px)', transform: 'translateY(8px)' } : { opacity: 0, transform: 'translateY(8px)' }}
              animate={FINE ? { opacity: 1, filter: 'blur(0px)', transform: 'none' } : { opacity: 1, transform: 'none' }}
              transition={{ delay: 0.35, duration: 1.1, ease: EXHALE }}>
              Serene
            </motion.p>
            <motion.p className="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}>breathe in</motion.p>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
