import { Ico } from './Ico'
import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useMotionValueEvent } from 'motion/react'
import { pageEnd, useScroll } from '../utils/scroll'
import { motion } from '../utils/loop'
import { LayoutGrid } from 'lucide-react'
import { useHelp } from './HelpContext'
import { NAV } from './nav'
import { buzz } from '../native'
import { EXHALE } from '../utils/motion'

/** Thumb-reach bar on phones, drawn as the foot of the landscape: a hillside with lit windows for the menu, the helplines and
    the companion, and a sun (the moon at night) that comes up from the valley for the one-minute reset.
    It slips away while you read downwards and comes back the moment you scroll up or stop near the end. */
export function MobileSafetyBar() {
  const { reset } = useHelp()
  const [hidden, setHidden] = useState(false), reading = useRef(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    const nearEnd = y > pageEnd() - 160
    // reading on down the page: the companion leans out of the way of the words, and leans back in when you scroll up
    const lean = y < 120 || y < prev - 6 ? false : y > prev + 6 ? true : reading.current
    if (lean !== reading.current) { reading.current = lean; document.documentElement.toggleAttribute('data-reading', lean) }
    if (y < 120 || nearEnd || y < prev - 6) setHidden(false)
    else if (y > prev + 10) setHidden(true)
  })
  // Slide a thumb along the bar to walk from room to room, the way phones switch between apps.
  const nav = useNavigate(), { pathname } = useLocation()
  const from = useRef<{ x: number; y: number } | null>(null), slid = useRef(false), row = useRef<HTMLDivElement>(null), sky = useRef<HTMLDivElement>(null)
  const rooms = ['/', ...NAV.map((n) => n.to)]
  // the windows lean with the thumb, and the sun behind the hill follows a little, because it is further away
  const lean = (px: number) => { for (const [el, k] of [[row.current, 1], [sky.current, 0.45]] as const) if (el) { el.style.transition = px ? 'none' : 'translate 520ms var(--ease-settle)'; el.style.translate = px ? `${px * k}px 0` : '' } }
  const slide = {
    onTouchStart: (e: React.TouchEvent) => { from.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }; slid.current = false },
    onTouchMove: (e: React.TouchEvent) => {
      if (!from.current) return
      const dx = e.touches[0].clientX - from.current.x
      if (Math.abs(dx) < 10 && !slid.current) return
      if (Math.abs(dx) > 56 !== slid.current) { slid.current = !slid.current; buzz('snap') }
      lean(Math.max(-70, Math.min(70, dx * 0.55)))
    },
    onTouchEnd: (e: React.TouchEvent) => {
      const s = from.current; from.current = null; lean(0)
      if (!s || !slid.current) return
      if (e.cancelable) e.preventDefault()
      const step = (e.changedTouches[0].clientX < s.x ? 1 : -1) * (document.documentElement.dir === 'rtl' ? -1 : 1), at = rooms.indexOf(pathname)
      nav(rooms[(Math.max(0, at) + step + rooms.length) % rooms.length])
    },
  }
  const here = (to: string) => (pathname === to ? 'page' as const : undefined)
  return (
    <motion.nav aria-label="Quick help" {...slide} animate={{ y: hidden ? '150%' : '0%' }} transition={{ duration: 0.45, ease: EXHALE }}
      data-down={hidden || undefined} className="bb touch-pan-y lg:hidden">
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" className="bb-hill"><path className="bb-far" d="M0 15C46 5 104 8 152 20C192 28 216 34 250 34C286 34 318 14 356 8C376 4 390 5 400 8V100H0Z" /></svg>
      <div ref={sky} className="bb-row bb-sky" aria-hidden="true">
        <span className="bb-sun">
          <span className="bb-halo" />
          <svg viewBox="-34 -34 68 68" className="bb-disc">
            <g className="bb-rays">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M0 -29.500v-3.500" transform={`rotate(${i * 30})`} />)}</g>
            <circle r="25" /><path className="bb-lids" d="M-10 -7q3.200 3.400 6.400 0M3.600 -7q3.200 3.400 6.400 0" />
          </svg>
        </span>
      </div>
      <svg viewBox="0 0 400 100" preserveAspectRatio="none" aria-hidden="true" className="bb-hill"><path className="bb-near" d="M0 31C40 18 96 15 142 25C184 34 206 60 250 60C294 60 314 33 346 25C368 19.500 388 22 400 28V100H0Z" /></svg>
      <div ref={row} className="bb-row">
        <button type="button" onClick={() => { dispatchEvent(new Event('serene-menu')); buzz('snap') }} aria-label="All pages" className="bb-go bb-menu">
          <span className="bb-win" aria-hidden="true"><LayoutGrid size={17} /></span><span className="bb-t">Menu</span>
        </button>
        <Link to="/helplines" aria-current={here('/helplines')} className="bb-go bb-help">
          <span className="bb-win" aria-hidden="true"><span className="bb-ring"><Ico n="call" size={17} /></span></span><span className="bb-t">Helplines</span>
        </Link>
        <button type="button" onClick={reset} aria-label="One-minute reset" aria-haspopup="dialog" className="bb-go bb-calm"><span className="bb-t">Calm</span></button>
        <Link to="/companion" aria-current={here('/companion')} className="bb-go bb-talk">
          <span className="bb-win" aria-hidden="true"><svg viewBox="0 0 24 24" width="20" height="20"><path className="bb-bubble" d="M12 4.200c5 0 8.800 3 8.800 7s-3.800 7-8.800 7c-1 0-2-.1-2.900-.4L5 20l.9-3.700C4.200 15 3.200 13.200 3.200 11.200c0-4 3.800-7 8.800-7Z" />{[8, 12, 16].map((x) => <circle key={x} cx={x} cy="11.200" r="1.250" className="bb-dot" />)}</svg></span><span className="bb-t">Talk</span>
        </Link>
      </div>
    </motion.nav>
  )
}
