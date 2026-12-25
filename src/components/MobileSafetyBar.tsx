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

/** Thumb-reach bar on phones: helplines, a one-minute reset and the companion, always one tap away.
    It slips away while you read downwards and comes back the moment you scroll up or stop near the end. */
export function MobileSafetyBar() {
  const { reset } = useHelp()
  const [hidden, setHidden] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    const nearEnd = y > pageEnd() - 160
    // reading on down the page: the companion leans out of the way of the words, and leans back in when you scroll up
    if (y < 120 || y < prev - 6) document.documentElement.removeAttribute('data-reading')
    else if (y > prev + 6) document.documentElement.setAttribute('data-reading', '')
    if (y < 120 || nearEnd || y < prev - 6) setHidden(false)
    else if (y > prev + 10) setHidden(true)
  })
  // Slide a thumb along the bar to walk from room to room, the way phones switch between apps.
  const nav = useNavigate(), { pathname } = useLocation()
  const from = useRef<{ x: number; y: number } | null>(null), slid = useRef(false), row = useRef<HTMLDivElement>(null)
  const rooms = ['/', ...NAV.map((n) => n.to)]
  const lean = (px: number) => { if (row.current) { row.current.style.transition = px ? 'none' : 'translate 520ms var(--ease-settle)'; row.current.style.translate = px ? `${px}px 0` : '' } }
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
  return (
    <motion.div {...slide} animate={{ y: hidden ? '145%' : '0%' }} transition={{ duration: 0.45, ease: EXHALE }}
      className="fixed inset-x-0 bottom-0 z-40 touch-pan-y bg-bg lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <svg viewBox="0 0 1200 40" preserveAspectRatio="none" aria-hidden="true" className="dkb-edge">
        <path className="dkb-far" d="M0 40 V20 C140 2 290 6 450 20 S760 4 930 8 1120 24 1200 12 V40Z" />
        <path className="dkb-near" d="M0 40 V30 C190 14 360 34 560 26 S880 16 1020 24 1140 32 1200 26 V40Z" />
      </svg>
      <div ref={row} className="dkb-row mx-auto flex max-w-xl items-center gap-[10px] px-3 max-[374px]:gap-2 py-[10px]">
        <button type="button" onClick={() => { dispatchEvent(new Event('serene-menu')); buzz('snap') }} aria-label="All pages" className="dkb-pill dkb-door"><LayoutGrid size={19} aria-hidden="true" /></button>
        <Link to="/helplines" aria-current={pathname === '/helplines' ? 'page' : undefined} className="dkb-pill dkb-help no-underline"><span className="dkb-win" aria-hidden="true"><span className="dkb-phone"><Ico n="call" size={16} /></span></span><span>Helplines</span></Link>
        <button type="button" onClick={reset} aria-label="One-minute reset" aria-haspopup="dialog" className="dkb-sun">
          <span className="dkb-halo" aria-hidden="true" />
          <svg viewBox="0 0 56 56" aria-hidden="true" className="dkb-face">
            <g className="dkb-rays">{Array.from({ length: 12 }, (_, i) => <path key={i} d="M28 -2.6v-3.4" transform={`rotate(${i * 30} 28 28)`} />)}</g>
            <circle cx="28" cy="28" r="27" className="dkb-disc" />
            <path className="dkb-lids" d="M17.5 18.5q3 3.2 6 0M32.5 18.5q3 3.2 6 0" />
          </svg>
          <span className="dkb-calm">Calm</span>
        </button>
        <Link to="/companion" aria-current={pathname === '/companion' ? 'page' : undefined} className="dkb-pill dkb-talk text-on-accent no-underline">
          <span className="dkb-win" aria-hidden="true"><svg viewBox="0 0 24 24" width="19" height="19"><path className="dkb-bubble" d="M12 4.2c5 0 8.8 3 8.8 7s-3.800 7-8.800 7c-1 0-2-.1-2.900-.4L5 20l.9-3.700C4.200 15 3.200 13.200 3.200 11.200c0-4 3.800-7 8.800-7Z" />{[8, 12, 16].map((x) => <circle key={x} cx={x} cy="11.2" r="1.25" className="dkb-dot" />)}</svg></span>
          <span>Talk</span>
        </Link>
      </div>
    </motion.div>
  )
}
