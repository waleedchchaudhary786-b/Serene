import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useAnimationControls, useReducedMotion } from 'motion/react'
import { BuddyFace } from './Face'
import type { FaceProps } from './faceModel'
import type { Expression } from '../../services/buddyMood'
import { useBuddyName } from '../../services/buddyName'
import { buzz } from '../../native'

/* The companion, when you can touch it. A tap makes it squash, giggle and pull a face. Press and hold and it hugs you:
   it gathers a heart in its hands, swells a little, and beats slowly under your thumb until you let go. */
const GIGGLES: Expression[] = ['joy', 'surprised', 'wink', 'joy', 'curious']

export function LivelyFace({ onTap, className = '', ...face }: FaceProps & { onTap?: () => void; className?: string }) {
  const { name } = useBuddyName()
  const reduce = useReducedMotion()
  const body = useAnimationControls()
  const [look, setLook] = useState<Expression | null>(null)
  const [hug, setHug] = useState(false)
  const n = useRef(0), hold = useRef(0), beat = useRef(0), back = useRef(0), hugged = useRef(false)
  const stop = () => { clearTimeout(hold.current); clearInterval(beat.current) }
  useEffect(() => () => { stop(); clearTimeout(back.current) }, [])

  const down = () => {
    hugged.current = false; clearTimeout(back.current)
    if (!reduce) body.start({ scaleX: 1.09, scaleY: 0.88, y: 5, transition: { duration: 0.12 } })
    hold.current = window.setTimeout(() => {
      hugged.current = true; setHug(true); setLook('caring'); buzz('heart')
      if (!reduce) body.start({ scaleX: 1.1, scaleY: 1.1, y: 0, transition: { type: 'spring', stiffness: 120, damping: 9 } })
      beat.current = window.setInterval(() => buzz('heart'), 1050)
    }, 380)
  }
  const up = () => {
    if (!hold.current) return
    stop(); hold.current = 0
    body.start({ scaleX: 1, scaleY: 1, y: reduce ? 0 : [0, -14, 0], transition: { type: 'spring', stiffness: 380, damping: 11, y: { duration: 0.5, times: [0, 0.4, 1] } } })
    if (hugged.current) { setHug(false); setLook('joy') }
  }
  const tap = () => {
    if (hugged.current) { hugged.current = false; back.current = window.setTimeout(() => setLook(null), 1300); return }
    buzz('snap')
    if (onTap) { setLook(null); onTap(); return }
    setLook(GIGGLES[n.current++ % GIGGLES.length]); back.current = window.setTimeout(() => setLook(null), 1300)
  }
  return (
    <button type="button" data-no-haptic data-noswipe aria-label={`${name}. Tap to say hello, hold for a hug.`} onClick={tap} onPointerDown={down} onPointerUp={up} onPointerLeave={up} onPointerCancel={up} onContextMenu={(e) => e.preventDefault()}
      className={`relative grid shrink-0 cursor-pointer place-items-center rounded-full select-none [-webkit-touch-callout:none] touch-manipulation ${className}`}>
      <AnimatePresence>{hug && !reduce && [0, 1, 2].map((k) => (
        <motion.span key={k} aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-full border-2 border-[#e2674f]" initial={{ opacity: 0, scale: 0.8 }} animate={{ opacity: [0, 0.5, 0], scale: [0.8, 1.5] }} exit={{ opacity: 0 }} transition={{ duration: 2.1, repeat: Infinity, delay: k * 0.7, ease: 'easeOut' }} />
      ))}</AnimatePresence>
      <motion.span animate={body} style={{ originY: 0.9 }} className="relative block"><BuddyFace {...face} force={look ?? face.force} exact={look === 'caring' ? true : face.exact} /></motion.span>
    </button>
  )
}
