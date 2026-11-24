import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { EXHALE } from '../utils/motion'

/** One slow inhale before the site opens. Once per visit, under 2 s, tap to skip, skipped for reduced motion. */
export function Intro() {
  const [show, setShow] = useState(() => {
    try { return !sessionStorage.getItem('sukoon-intro') && !matchMedia('(prefers-reduced-motion: reduce)').matches } catch { return false }
  })
  useEffect(() => {
    if (!show) return
    try { sessionStorage.setItem('sukoon-intro', '1') } catch { /* ignore */ }
    const t = setTimeout(() => setShow(false), 1900)
    return () => clearTimeout(t)
  }, [show])
  return (
    <AnimatePresence>
      {show && (
        <motion.div key="intro" onClick={() => setShow(false)}
          className="fixed inset-0 z-[100] grid place-items-center bg-bg"
          exit={{ clipPath: 'circle(0% at 50% 46%)' }} initial={{ clipPath: 'circle(150% at 50% 46%)' }}
          transition={{ duration: 1.1, ease: EXHALE }}>
          <div className="flex flex-col items-center gap-6">
            <motion.div className="h-16 w-16 rounded-full bg-[var(--disc)] shadow-[0_0_80px_20px_var(--disc-halo)]"
              initial={{ scale: 0.3, opacity: 0 }} animate={{ scale: [0.3, 1.1, 1], opacity: 1 }} transition={{ duration: 1.5, ease: EXHALE }} />
            <motion.p lang="ur" dir="rtl" className="font-urdu text-3xl text-ink"
              initial={{ opacity: 0, filter: 'blur(10px)', y: 8 }} animate={{ opacity: 1, filter: 'blur(0px)', y: 0 }} transition={{ delay: 0.35, duration: 1.1, ease: EXHALE }}>
              سکون
            </motion.p>
            <motion.p className="label" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.7, duration: 0.8 }}>breathe in</motion.p>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
