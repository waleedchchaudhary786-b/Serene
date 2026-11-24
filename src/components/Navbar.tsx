import { useEffect, useState } from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Menu, X, LifeBuoy } from 'lucide-react'
import { Wordmark } from './Wordmark'
import { ThemeToggle } from './ThemeToggle'
import { useHelp } from './HelpContext'
import { NAV } from './nav'
import { EXHALE } from '../utils/motion'

export function Navbar() {
  const { open } = useHelp()
  const [menu, setMenu] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const loc = useLocation()

  useEffect(() => setMenu(false), [loc.pathname])
  useEffect(() => {
    const on = () => setScrolled(scrollY > 8)
    on(); addEventListener('scroll', on, { passive: true })
    return () => removeEventListener('scroll', on)
  }, [])

  return (
    <header className={`sticky top-0 z-40 transition-[background-color,border-color,backdrop-filter] duration-500 ${scrolled || menu ? 'border-b border-line bg-bg/85 backdrop-blur-md' : 'border-b border-transparent bg-bg/0'}`}>
      <nav className="mx-auto flex h-16 max-w-[84rem] items-center gap-2 px-3 sm:px-5 lg:h-[4.5rem]" aria-label="Main">
        <Wordmark />

        <ul className="mx-auto hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <li key={n.to}>
              <NavLink to={n.to} className={({ isActive }) => `relative tap inline-flex items-center rounded-full px-3.5 text-[0.95rem] no-underline transition-colors duration-300 ${isActive ? 'text-ink' : 'text-muted hover:text-ink'}`}>
                {({ isActive }) => (<>
                  {n.label}
                  {isActive && <motion.span layoutId="nav-dot" className="absolute bottom-1.5 left-1/2 h-1 w-1 -translate-x-1/2 rounded-full bg-glow" transition={{ duration: 0.5, ease: EXHALE }} />}
                </>)}
              </NavLink>
            </li>
          ))}
        </ul>

        <div className="ml-auto flex items-center gap-1.5 lg:ml-0">
          <ThemeToggle />
          <button type="button" onClick={open} className="btn btn-alert whitespace-nowrap px-4 sm:px-5" aria-haspopup="dialog">
            <LifeBuoy size={17} aria-hidden="true" />
            <span className="sm:hidden">Help now</span>
            <span className="hidden sm:inline">Need help now?</span>
          </button>
          <button type="button" onClick={() => setMenu((m) => !m)} className="tap inline-flex items-center justify-center rounded-full text-ink lg:hidden"
            aria-expanded={menu} aria-controls="mobile-menu" aria-label={menu ? 'Close menu' : 'Open menu'}>
            {menu ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </nav>

      <AnimatePresence>
        {menu && (
          <motion.div id="mobile-menu" key="m" className="overflow-hidden border-t border-line lg:hidden"
            initial={{ height: 0, opacity: 0 }} animate={{ height: 'auto', opacity: 1 }} exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.45, ease: EXHALE }}>
            <ul className="mx-auto max-w-[84rem] px-3 py-3 sm:px-5">
              {NAV.map((n, i) => (
                <motion.li key={n.to} initial={{ opacity: 0, x: -8 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.05 + i * 0.05, duration: 0.4, ease: EXHALE }}>
                  <NavLink to={n.to} className={({ isActive }) => `flex min-h-[52px] items-baseline gap-4 border-b border-line/60 px-2 no-underline ${isActive ? 'text-accent' : 'text-ink'}`}>
                    <span className="font-mono text-[0.72rem] text-muted">0{i + 1}</span>
                    <span className="serif self-center text-[1.5rem]">{n.label}</span>
                  </NavLink>
                </motion.li>
              ))}
            </ul>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  )
}
