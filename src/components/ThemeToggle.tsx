import { AnimatePresence, motion } from 'motion/react'
import { Sun, Moon } from 'lucide-react'
import { useTheme } from '../theme/ThemeProvider'
import { EXHALE } from '../utils/motion'

export function ThemeToggle() {
  const { theme, toggle } = useTheme()
  const night = theme === 'night'
  return (
    <button type="button"
      onClick={(e) => { const r = e.currentTarget.getBoundingClientRect(); toggle({ x: r.left + r.width / 2, y: r.top + r.height / 2 }) }}
      className="tap relative inline-flex items-center justify-center rounded-full border border-line text-ink hover:border-accent hover:text-accent"
      aria-label={night ? 'Switch to day theme' : 'Switch to 3 AM night calm theme'} aria-pressed={night}
      title={night ? 'Day' : 'Night calm'}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={theme}
          initial={{ opacity: 0, rotate: -40, y: 6 }} animate={{ opacity: 1, rotate: 0, y: 0 }} exit={{ opacity: 0, rotate: 40, y: -6 }}
          transition={{ duration: 0.4, ease: EXHALE }} className="inline-flex">
          {night ? <Moon size={18} aria-hidden="true" /> : <Sun size={18} aria-hidden="true" />}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
