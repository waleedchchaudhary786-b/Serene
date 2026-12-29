import { useEffect, useState } from 'react'
import { createPortal } from 'react-dom'
import { AnimatePresence, motion, useMotionValue, useSpring } from 'motion/react'
import { useMedia } from '../utils/motion'
import { whenStill } from '../utils/scroll'
import { usePrefs } from '../services/prefs'

const PRESSABLE = 'a,button,[role=button],[role=tab],[role=switch],[role=radio],[role=slider],label[for],summary,select,input,textarea,[data-cursor],.tilt'

/** A soft ring that trails the pointer, opens over anything you can press, and can carry a word (data-cursor="turn").
    Popups sit on the browser's top layer, above everything else, so while one is open the ring moves inside it. Desktop only. */
export function Cursor() {
  const fine = useMedia('(pointer: fine) and (prefers-reduced-motion: no-preference)')
  const { calm } = usePrefs()
  const on = fine && !calm
  const x = useMotionValue(-100), y = useMotionValue(-100)
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 })
  const [hot, setHot] = useState(false)
  const [word, setWord] = useState('')
  const [down, setDown] = useState(false)
  const [away, setAway] = useState(true)
  const [host, setHost] = useState<HTMLElement | null>(null)

  useEffect(() => {
    if (!on) return
    const mv = (e: PointerEvent) => { x.set(e.clientX); y.set(e.clientY); setAway(false) }
    let later = () => {}
    const ov = (e: Event) => {
      const t = e.target as Element
      const p = t.closest?.(PRESSABLE)
      setHot(!!p)
      // the rare thing that can be pressed without being a button or link; asked once the page has come to rest
      later(); later = p || !(t instanceof Element) ? () => {} : whenStill(() => { if (t.isConnected && getComputedStyle(t).cursor === 'pointer') setHot(true) })
      setWord((t.closest?.('[data-cursor]') as HTMLElement | null)?.dataset.cursor ?? '')
    }
    const d = () => setDown(true), u = () => setDown(false)
    const out = (e: PointerEvent) => { if (!e.relatedTarget) setAway(true) }
    addEventListener('pointermove', mv); addEventListener('pointerover', ov); addEventListener('pointerdown', d); addEventListener('pointerup', u)
    document.addEventListener('pointerout', out)
    // follow popups into the top layer
    const sync = () => setHost((document.querySelectorAll('dialog[open]').item(document.querySelectorAll('dialog[open]').length - 1) as HTMLElement | null))
    const mo = new MutationObserver(sync)
    mo.observe(document.body, { subtree: true, attributes: true, attributeFilter: ['open'] })
    sync()
    return () => {
      later(); removeEventListener('pointermove', mv); removeEventListener('pointerover', ov); removeEventListener('pointerdown', d); removeEventListener('pointerup', u)
      document.removeEventListener('pointerout', out); mo.disconnect()
    }
  }, [on, x, y])

  if (!on) return null
  const big = word ? 76 : hot ? 56 : 32
  const ring = (
    <>
      <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[95] grid place-items-center rounded-full border border-ink/40"
        style={{ x: sx, y: sy, translateX: '-50%', translateY: '-50%', willChange: 'transform', contain: 'layout style' }}
        animate={{ width: big, height: big, opacity: away ? 0 : 1, scale: down ? 0.82 : 1, backgroundColor: hot ? 'color-mix(in oklab, var(--glow) 18%, transparent)' : 'rgba(0,0,0,0)' }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}>
        <AnimatePresence>
          {word && (
            <motion.span key={word} initial={{ opacity: 0, scale: 0.6 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.6 }} transition={{ duration: 0.3 }}
              className="font-mono text-[0.62rem] tracking-[0.14em] text-ink uppercase">{word}</motion.span>
          )}
        </AnimatePresence>
      </motion.div>
      <motion.div aria-hidden className="pointer-events-none fixed top-0 left-0 z-[95] h-1.5 w-1.5 rounded-full bg-ink"
        style={{ x, y, translateX: '-50%', translateY: '-50%' }} animate={{ opacity: away || word ? 0 : 1 }} />
    </>
  )
  return host ? createPortal(ring, host) : ring
}
