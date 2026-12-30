import { useEffect, useState } from 'react'
import { useLocation } from 'react-router-dom'
import { AnimatePresence } from 'motion/react'
import { motion } from '../utils/loop'
import { Moon, X } from 'lucide-react'
import { useTheme } from '../theme/ThemeProvider'
import { EXHALE } from '../utils/motion'

/** Late at night in the day theme, offer the gentler night theme once per visit. */
export function NightNudge() {
  const { theme, toggle } = useTheme()
  const [show, setShow] = useState(false)
  const { pathname } = useLocation(), quiet = pathname === '/companion' || pathname === '/safe' || pathname === '/understand/suicidal-thoughts' || pathname.startsWith('/articles/') // never over someone's words, or on the crisis page
  useEffect(() => {
    const h = new Date().getHours()
    let seen = false
    try { seen = !!sessionStorage.getItem('sukoon-nudge') } catch { /* ignore */ }
    if (theme === 'day' && (h >= 22 || h < 5) && !seen) {
      const t = setTimeout(() => setShow(true), 4000)
      return () => clearTimeout(t)
    }
  }, [theme])
  const close = () => { setShow(false); try { sessionStorage.setItem('sukoon-nudge', '1') } catch { /* ignore */ } }
  return (
    <AnimatePresence>
      {show && theme === 'day' && !quiet && (
        <motion.div role="status" data-nudge initial={{ opacity: 0, y: 30, scale: 0.96 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: 20 }} transition={{ duration: 0.7, ease: EXHALE }}
          className="fixed bottom-[calc(6.4rem+env(safe-area-inset-bottom))] start-4 z-40 flex max-w-[22rem] items-center gap-3 rounded-2xl border border-line bg-surface/95 p-3 ps-4 shadow-[0_20px_50px_-24px_rgba(20,25,22,0.5)] backdrop-blur-md lg:bottom-6 lg:start-6">
          <motion.span animate={{ rotate: [0, -12, 0] }} transition={{ duration: 3, repeat: Infinity }}><Moon size={20} className="text-accent" /></motion.span>
          <p className="text-[0.92rem]">It’s late. Switch to the softer night theme?</p>
          <button onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); toggle({ x: r.left + r.width / 2, y: r.top }); close() }} className="btn btn-accent h-10 min-h-0 px-4 text-[0.85rem]">Yes</button>
          <button onClick={close} aria-label="No thanks" className="tap inline-flex items-center justify-center rounded-full text-muted"><X size={16} /></button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
