import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMotionValueEvent, useScroll } from 'motion/react'
import { motion } from '../utils/loop'
import { BookUser, MessageCircleHeart } from 'lucide-react'
import { useHelp } from './HelpContext'
import { EXHALE } from '../utils/motion'

/** Thumb-reach bar on phones: helplines, a one-minute reset and the companion, always one tap away.
    It slips away while you read downwards and comes back the moment you scroll up or stop near the end. */
export function MobileSafetyBar() {
  const { reset } = useHelp()
  const [hidden, setHidden] = useState(false)
  const { scrollY } = useScroll()
  useMotionValueEvent(scrollY, 'change', (y) => {
    const prev = scrollY.getPrevious() ?? 0
    const nearEnd = y + innerHeight > document.documentElement.scrollHeight - 160
    if (y < 120 || nearEnd || y < prev - 6) setHidden(false)
    else if (y > prev + 10) setHidden(true)
  })
  return (
    <motion.div animate={{ y: hidden ? '110%' : '0%' }} transition={{ duration: 0.45, ease: EXHALE }}
      className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/98 lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-auto flex max-w-xl items-center gap-2 px-3 py-2">
        <Link to="/helplines" className="btn btn-ghost flex-1 px-3 no-underline"><BookUser size={17} aria-hidden="true" />Helplines</Link>
        <button type="button" onClick={reset} aria-label="One-minute reset" aria-haspopup="dialog"
          className="tap relative -my-4 grid size-14 shrink-0 place-items-center rounded-full bg-[radial-gradient(circle_at_40%_35%,#f6c08f,#e8955a_60%,#c96f3c)] text-[#2b1a10] shadow-[0_8px_24px_-8px_rgba(201,111,60,0.7)]">
          <motion.span className="absolute inset-0 rounded-full border-2 border-[#e8955a]" animate={{ scale: [1, 1.35], opacity: [0.6, 0] }} transition={{ duration: 3.2, repeat: Infinity, ease: 'easeOut' }} aria-hidden="true" />
          <span className="font-mono text-[0.7rem] font-semibold tracking-[0.1em] uppercase">Calm</span>
        </button>
        <Link to="/companion" className="btn btn-accent flex-1 px-3 no-underline"><MessageCircleHeart size={17} aria-hidden="true" />Talk</Link>
      </div>
    </motion.div>
  )
}
