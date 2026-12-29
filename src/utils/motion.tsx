/* One motion kit for the whole site. Slow, organic, exhale-shaped. */
import { motion, useInView, useReducedMotion, type HTMLMotionProps, type Variants } from 'motion/react'
import { useLang } from '../i18n/lang'
import { Children, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode } from 'react'
import { useLocation } from 'react-router-dom'
import { scrollToTop } from '../components/SmoothScroll'
import { pageReady } from '../components/RouteCurtain'
import { useMotionValue, useSpring } from 'motion/react'

export const EXHALE = [0.22, 1, 0.36, 1] as const
/** Things that glide from place to place (chosen tabs, pills, switches): they flow over and settle, like a drop of water. */
export const LIQUID = { type: 'spring', visualDuration: 0.42, bounce: 0.26 } as const
/** Things that arrive (popups, chat bubbles, cards): a softer version of the same. */
export const FLOAT = { type: 'spring', visualDuration: 0.55, bounce: 0.18 } as const

/** Whether endless decorative loops should run here: only while the element is on (or near) the screen, and never with
    reduced motion. Animations off screen still cost frames on phones, which is what made scrolling jitter. */
export function useLive<T extends Element>(margin = '100px') {
  const ref = useRef<T>(null)
  const inView = useInView(ref, { margin: margin as `${number}px` })
  const reduce = useReducedMotion()
  return [ref, inView && !reduce] as const
}
/** For drawings that start afresh each time they come into view: `turn` goes up on every arrival (use it as the key).
    Leaving does nothing, because nobody can see it and the loops inside pause on their own (utils/loop). */
export function useTurns<T extends Element>(margin = '100px') {
  const ref = useRef<T>(null)
  const inView = useInView(ref, { margin: margin as `${number}px` })
  const reduce = useReducedMotion()
  const was = useRef(false), [turn, setTurn] = useState(0)
  useEffect(() => { if (inView && !was.current) setTurn((n) => n + 1); was.current = inView }, [inView])
  return [ref, turn > 0 && !reduce, turn] as const
}
export const DUR = { quick: 0.3, base: 0.45, slow: 0.6 } as const

/** Gentle opacity + 12px rise. Fires once. Children stagger if `stagger` is set. */
const FINE = typeof matchMedia !== 'undefined' && matchMedia('(pointer: fine)').matches

export function Reveal({ children, delay = 0, stagger, className, as = 'div' }: {
  children: ReactNode; delay?: number; stagger?: number; className?: string; as?: 'div' | 'section' | 'ul' | 'li'
}) {
  const reduce = useReducedMotion()
  const M = motion[as] as typeof motion.div
  // a whole transform string with opacity runs on the graphics chip, so reveals stay smooth while the page scrolls
  const item: Variants = {
    hidden: { opacity: 0, transform: reduce ? 'none' : FINE ? 'translateY(38px) scale(0.985)' : 'translateY(26px) scale(0.985)' },
    // written out in full: 'none' would be read as scale(0)
    show: { opacity: 1, transform: reduce ? 'none' : 'translateY(0px) scale(1)', transition: { duration: 0.85, ease: EXHALE, ...(stagger ? {} : { delay }) } },
  }
  if (!stagger) {
    return (
      <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }}
        variants={item}>
        {children}
      </M>
    )
  }
  return (
    <M className={className} initial="hidden" whileInView="show" viewport={{ once: true, margin: '-40px' }}
      variants={{ hidden: {}, show: { transition: { staggerChildren: stagger, delayChildren: delay } } }}>
      {Children.map(children, (c) => <motion.div variants={item}>{c}</motion.div>)}
    </M>
  )
}

/** Smooth scale/opacity envelope that follows a breathing phase. */
export function BreathingPulse({ phase, seconds, className, children }: {
  phase: 'in' | 'hold' | 'out' | 'rest'; seconds: number; className?: string; children?: ReactNode
}) {
  const reduce = useReducedMotion()
  const big = phase === 'in' || phase === 'hold'
  return (
    <motion.div className={className}
      animate={reduce ? { opacity: big ? 1 : 0.6 } : { scale: big ? 1 : 0.62, opacity: big ? 1 : 0.7 }}
      transition={{ duration: phase === 'hold' || phase === 'rest' ? 0.4 : seconds, ease: [0.37, 0, 0.63, 1] }}>
      {children}
    </motion.div>
  )
}

/** Soft cross-fade between routes. */
export function PageTransition({ children }: { children: ReactNode }) {
  const reduce = useReducedMotion()
  const { pathname } = useLocation()
  // the old page holds still under the curtain; the new one starts at the top and tells the curtain it is ready
  useLayoutEffect(() => { scrollToTop(); pageReady(pathname) }, []) // eslint-disable-line react-hooks/exhaustive-deps
  const ref = useRef<HTMLDivElement>(null)
  return (
    <motion.div
      initial={{ opacity: 0, transform: reduce ? 'none' : 'translateY(26px)' }}
      animate={{ opacity: 1, transform: 'translateY(0px)', transition: { duration: reduce ? DUR.slow : 0.9, ease: EXHALE, delay: reduce ? 0 : 0.18 } }}
      exit={{ opacity: reduce ? 0 : 0.99, transition: { duration: reduce ? DUR.quick : 0.45, ease: 'linear' } }}
      // a transform left on the page (even translateY(0px)) makes every fixed popup inside it line up with the whole
      // page instead of the screen, so it is cleared once the page has settled
      onAnimationComplete={() => { if (ref.current) ref.current.style.transform = 'none' }} ref={ref}>
      {children}
    </motion.div>
  )
}

/** Subtle tactile press. No bounce. */
export function Pressable(props: HTMLMotionProps<'button'>) {
  const reduce = useReducedMotion()
  return <motion.button whileTap={reduce ? undefined : { scale: 0.975 }} transition={{ duration: 0.2, ease: EXHALE }} {...props} />
}

/* ── Richer primitives ─────────────────────────────────────── */

/** Words drift up out of a soft blur, like eyes adjusting to light. Strings or [word, className] tuples. */
export function SplitText({ words, className = '', delay = 0, step = 0.07, inView = false, as = 'span' }: {
  words: (string | [string, string])[]; className?: string; delay?: number; step?: number; inView?: boolean; as?: 'span' | 'h1' | 'h2' | 'p'
}) {
  const reduce = useReducedMotion()
  const { lang, ready, t } = useLang()
  // In Urdu the sentence is translated whole (word order differs), with ‹ › around the words that carry the accent style.
  if (lang === 'ur' && ready) {
    const style = words.find((w) => typeof w !== 'string') as [string, string] | undefined
    let key = '', open = false
    words.forEach((w, i) => { const styled = typeof w !== 'string'; if (styled && !open) { key += '‹'; open = true } if (!styled && open) { key = key.trimEnd() + '› '; open = false } key += (styled ? w[0] : w) + (i < words.length - 1 ? ' ' : '') })
    if (open) key += '›'
    const plain = key.replace(/[‹›]/g, '')
    const ur = t(key) !== key ? t(key) : t(plain) !== plain ? t(plain) : null
    // with no marks in the Urdu, the accent sits on the last word, as it does in the English titles
    const styledCount = words.filter((w) => typeof w !== 'string').length
    if (ur && !ur.includes('‹') && styledCount) { const w = ur.split(' '); const n = Math.min(styledCount, 2); words = [...w.slice(0, -n), ...w.slice(-n).map((x) => [x, style?.[1] ?? ''] as [string, string])] }
    else if (ur) words = ur.split(/(‹[^›]*›)/).filter(Boolean).flatMap((part): (string | [string, string])[] => part.startsWith('‹') ? part.slice(1, -1).split(' ').filter(Boolean).map((x) => [x, style?.[1] ?? ''] as [string, string]) : part.split(' ').filter(Boolean))
  }
  const M = motion[as] as typeof motion.span
  const trigger = inView ? { whileInView: 'show', viewport: { once: true, margin: '-60px' } } : { animate: 'show' }
  return (
    <M className={className} initial="hidden" {...trigger} data-no-tr={lang === 'ur' && ready ? '' : undefined}
      variants={{ hidden: {}, show: { transition: { staggerChildren: step, delayChildren: delay } } }}>
      {words.map((w, i) => {
        const [t, c] = typeof w === 'string' ? [w, ''] : w
        return (
          <span key={i} className="inline-block overflow-visible whitespace-pre">
            <motion.span className={`inline-block origin-bottom-left rtl:origin-bottom-right ${c}`}
              variants={{
                // the soft blur is for big screens; on phones the words rise without it, which keeps them on the graphics chip
                hidden: reduce ? { opacity: 0 } : FINE ? { opacity: 0, transform: 'translateY(0.6em) rotate(4deg)', filter: 'blur(10px)' } : { opacity: 0, transform: 'translateY(0.6em) rotate(4deg)' },
                show: { opacity: 1, transform: 'translateY(0em) rotate(0deg)', ...(FINE && !reduce ? { filter: 'blur(0px)' } : {}), transition: { duration: 0.95, ease: EXHALE },
                  // a finished word lets go of its blur; blur(0px) looks the same but keeps a surface of its own for ever
                  ...(FINE && !reduce ? { transitionEnd: { filter: 'none' } } : {}) },
              }}>{t}</motion.span>{i < words.length - 1 ? ' ' : ''}
          </span>
        )
      })}
    </M>
  )
}

/** Gently pulls toward the cursor on desktop. */
export function Magnetic({ children, strength = 0.25, className = '' }: { children: ReactNode; strength?: number; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const x = useSpring(useMotionValue(0), { stiffness: 140, damping: 16 })
  const y = useSpring(useMotionValue(0), { stiffness: 140, damping: 16 })
  const reduce = useReducedMotion()
  return (
    <motion.div ref={ref} className={`inline-flex ${className}`} style={{ x, y } as unknown as CSSProperties}
      onPointerMove={(e) => {
        if (reduce || e.pointerType !== 'mouse') return
        const r = ref.current!.getBoundingClientRect()
        x.set((e.clientX - r.left - r.width / 2) * strength); y.set((e.clientY - r.top - r.height / 2) * strength)
      }}
      onPointerLeave={() => { x.set(0); y.set(0) }}>
      {children}
    </motion.div>
  )
}

/** A phone-sized screen when the page opened. Charts are drawn on a narrower grid there, so their labels stay readable. */
export const PHONE = typeof matchMedia !== 'undefined' && matchMedia('(max-width: 639px)').matches
export function useMedia(q: string) {
  const [m, setM] = useState(() => typeof window !== 'undefined' && matchMedia(q).matches)
  useEffect(() => { const mq = matchMedia(q); const on = () => setM(mq.matches); on(); mq.addEventListener('change', on); return () => mq.removeEventListener('change', on) }, [q])
  return m
}
