import { Ico } from './Ico'
import { useRef, useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import { useMotionValueEvent } from 'motion/react'
import { pageEnd, useScroll } from '../utils/scroll'
import { motion } from '../utils/loop'
import { LayoutGrid, MessageCircleHeart } from 'lucide-react'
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
    <motion.div {...slide} animate={{ y: hidden ? '110%' : '0%' }} transition={{ duration: 0.45, ease: EXHALE }}
      className="fixed inset-x-0 bottom-0 z-40 touch-pan-y border-t border-line bg-bg/98 lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div ref={row} className="mx-auto flex max-w-xl items-center gap-[10px] px-3 max-[374px]:gap-2 py-[10px]">
        <button type="button" onClick={() => { dispatchEvent(new Event('serene-menu')); buzz('snap') }} aria-label="All pages" className="btn btn-ghost !min-h-[52px] !w-[52px] shrink-0 !px-0"><LayoutGrid size={19} aria-hidden="true" /></button>
        <Link to="/helplines" className="btn btn-ghost !min-h-[52px] min-w-0 flex-1 !px-2 no-underline max-[374px]:text-[0.88rem]"><Ico n="call" size={17} className="max-[374px]:hidden" />Helplines</Link>
        <button type="button" onClick={reset} aria-label="One-minute reset" aria-haspopup="dialog"
          className="tap relative -my-4 grid size-14 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_40%_35%,#f6c08f,#e8955a_60%,#c96f3c)] text-[#2b1a10] shadow-[0_8px_24px_-8px_rgba(201,111,60,0.7)]">
          <motion.span className="absolute inset-0 rounded-full border-2 border-[#e8955a]" animate={{ scale: [1, 1.27], opacity: [0.6, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeOut' }} aria-hidden="true" />
          <span className="font-mono text-[0.7rem] font-semibold tracking-[0.1em] uppercase">Calm</span>
        </button>
        <Link to="/companion" className="btn btn-accent !min-h-[52px] min-w-0 flex-1 !px-2 no-underline max-[374px]:text-[0.88rem]"><MessageCircleHeart size={17} aria-hidden="true" className="max-[374px]:hidden" />Talk</Link>
      </div>
    </motion.div>
  )
}
