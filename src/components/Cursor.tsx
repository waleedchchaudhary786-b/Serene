import { useEffect, useState } from 'react'
import { motion, useMotionValue, useSpring } from 'motion/react'
import { useMedia } from '../utils/motion'

/** A soft ring that trails the pointer and opens up over anything you can press. Desktop only. */
export function Cursor() {
  const fine = useMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 })
  const [hot, setHot] = useState(false)
  const [down, setDown] = useState(false)
  useEffect(() => {
    if (!fine) return
    const mv = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY) }
    const ov = (e: Event) => setHot(!!(e.target as Element).closest?.('a,button,[role=button],input,textarea'))
    const d = () => setDown(true), u = () => setDown(false)
    addEventListener('pointermove', mv); addEventListener('pointerover', ov); addEventListener('pointerdown', d); addEventListener('pointerup', u)
    return () => { removeEventListener('pointermove', mv); removeEventListener('pointerover', ov); removeEventListener('pointerdown', d); removeEventListener('pointerup', u) }
  }, [fine, x, y])
  if (!fine) return null
  return (
    <>
      <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[95] rounded-full border border-ink/40"
        style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: hot ? 64 : 34, height: hot ? 64 : 34, opacity: 1, scale: down ? 0.85 : 1, backgroundColor: hot ? 'color-mix(in oklab, var(--glow) 18%, transparent)' : 'rgba(0,0,0,0)' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }} />
      <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[95] h-1.5 w-1.5 rounded-full bg-ink"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }} />
    </>
  )
}
