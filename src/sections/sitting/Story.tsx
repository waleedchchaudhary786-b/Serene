import { useState } from 'react'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowRight } from 'lucide-react'
import { motion } from '../../utils/loop'
import { Sitter } from '../../components/LandFoot'
import { EXHALE } from '../../utils/motion'
import { useSwipe } from '../../utils/swipe'
import { buzz } from '../../native'

/** Areeba's three weeks, told in four pictures with a few lines under each, instead of a page of text. */
const TEXT = [
  'Areeba is 17 and lives in Multan. After her results she stopped going up to the roof, where she used to feed the pigeons with her little brother. She told everyone she was tired.',
  'For three weeks she waited to feel like herself again. She didn’t.',
  'Then one evening after Asr she took the bowl of bajra and went up. She didn’t want to. The first five minutes were awkward. Her brother talked about a cartoon. A pigeon stood on her shoe.',
  'Nothing was solved that day. Her results were the same. But she slept a little better, and the next day the stairs were easier.',
]
function Pigeon({ x, y, s = 1, flip = false, a = '#4a5a63', b = '#6f8fae' }: { x: number; y: number; s?: number; flip?: boolean; a?: string; b?: string }) {
  return (
    <g transform={`translate(${x} ${y}) scale(${flip ? -s : s} ${s})`}>
      <path d="M-4 0V-9M4 0V-9" stroke="#e2674f" strokeWidth="2" strokeLinecap="round" />
      <g className="st-peck"><path d="M-28 -13C-18 -24 -4 -28 8 -26C19 -24 18 -10 4 -7C-8 -5 -18 -7 -28 -13Z" fill={a} /><path d="M5 -22C8 -32 10 -38 16 -38C23 -38 24 -30 20 -26C18 -20 14 -15 8 -13Z" fill={a} /><path d="M22 -34l7 3-7 1Z" fill="#ffe2ae" /><path d="M-20 -14C-10 -22 2 -22 8 -18C2 -10 -10 -9 -20 -14Z" fill={b} /></g>
    </g>
  )
}
const City = ({ c }: { c: string }) => <path d="M0 146H30V122H58V140H92V94H98V80L103 68L108 80V94H114V140H168V120H214V142H258V112H300V130H360V230H0Z" fill={c} />
const SCENES = [
  // the roof without her: the pigeons still come, and the bowl is empty
  <><rect width="360" height="230" fill="#e0a27a" /><circle cx="262" cy="96" r="30" fill="#fbe3b0" /><City c="#c47d58" /><path d="M0 172H360V230H0Z" fill="#8d3a23" /><path d="M0 172H360V181H0Z" fill="#b04a2e" /><path d="M34 172V104H92V172Z" fill="#b04a2e" /><path d="M44 172V116H82V172Z" fill="#4a2f28" /><path d="M160 172H206C204 184 197 188 183 188C169 188 162 184 160 172Z" fill="#f3ecdf" /><ellipse cx="183" cy="172" rx="23" ry="4" fill="#cbb892" /><Pigeon x={246} y={172} flip /><Pigeon x={308} y={172} s={0.86} flip a="#6a6f78" b="#8d93a0" /></>,
  // waiting by the window while the moon goes round
  <><rect width="360" height="230" fill="#26334a" /><path d="M96 190V92a84 84 0 0 1 168 0V190Z" fill="#3a4a68" /><path d="M106 190V92a74 74 0 0 1 148 0V190Z" fill="#16213a" /><circle cx="142" cy="82" r="11" fill="#f4e3b4" opacity=".4" /><circle cx="180" cy="62" r="13" fill="#f4e3b4" opacity=".7" /><circle cx="180" cy="62" r="13" fill="#16213a" opacity=".6" transform="translate(7 -2)" /><circle cx="220" cy="82" r="14" fill="#f4e3b4" /><path d="M124 110l-5 14M150 120l-5 14M212 118l-5 14M236 112l-5 14M184 104l-5 14" stroke="#9fb3cc" strokeWidth="2.600" strokeLinecap="round" opacity=".7" /><path d="M180 18V190M106 128H254" stroke="#3a4a68" strokeWidth="6" /><path d="M0 188H360V230H0Z" fill="#1a2436" /><Sitter x={180} y={216} s={1.18} shirt="#7d6da3" seat="#33425c" /></>,
  // back on the roof, with her brother
  <><rect width="360" height="230" fill="#f0b98a" /><circle cx="180" cy="104" r="40" fill="#ffe2ae" /><City c="#d98a5a" /><path d="M0 168H360V230H0Z" fill="#8d3a23" /><path d="M0 168H360V177H0Z" fill="#b04a2e" /><Sitter x={146} y={206} s={1.12} shirt="#f3ecdf" seat="#6d2b1a" /><Sitter x={208} y={206} s={0.82} shirt="#4e7565" seat="#6d2b1a" hair="#3a2418" /><path d="M250 204H284C282 214 277 217 267 217C257 217 252 214 250 204Z" fill="#f3ecdf" /><ellipse cx="267" cy="204" rx="17" ry="3.600" fill="#d49a4a" /><Pigeon x={312} y={214} s={0.94} flip /><Pigeon x={60} y={210} s={0.86} a="#f3ecdf" b="#d8cdb8" /></>,
  // morning on the stairs, and the door at the top open
  <><rect width="360" height="230" fill="#dfae83" /><path d="M214 96V62a40 40 0 0 1 80 0V96Z" fill="#fff0c9" /><circle cx="254" cy="58" r="18" fill="#f7b955" /><path d="M214 96L70 230H330L294 96Z" fill="#fff0c9" opacity=".3" /><path d="M40 230V204H92V178H144V152H196V124H214V96H360V230Z" fill="#b9633c" /><path d="M40 204H92V210H40ZM92 178H144V184H92ZM144 152H196V158H144ZM196 124H214V130H196ZM214 96H360V102H214Z" fill="#e0a27a" /><path d="M214 96V62C214 48 221 36 231 30V96Z" fill="#2f5d50" /><g fill="#7f3320"><ellipse cx="62" cy="201" rx="8" ry="3" /><ellipse cx="116" cy="175" rx="8" ry="3" /><ellipse cx="168" cy="149" rx="8" ry="3" /></g><Pigeon x={322} y={96} s={0.8} flip a="#f3ecdf" b="#d8cdb8" /></>,
]
export function Story({ children }: { children?: React.ReactNode }) {
  const [i, setI] = useState(0), reduce = useReducedMotion(), last = i === TEXT.length - 1
  const go = (n: number) => { const k = Math.max(0, Math.min(TEXT.length - 1, n)); if (k !== i) { setI(k); buzz('snap') } }
  const swipe = useSwipe(() => go(i + 1), () => go(i - 1))
  return (
    <>
      <div className="sy" {...swipe}>
        <div className="sy-pic" aria-hidden="true">
          <AnimatePresence initial={false}><motion.svg key={i} viewBox="0 0 360 230" preserveAspectRatio="xMidYMax slice" initial={{ opacity: 0, scale: reduce ? 1 : 1.05 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.8, ease: EXHALE }}>{SCENES[i]}</motion.svg></AnimatePresence>
        </div>
        <div className="sy-in">
          <AnimatePresence mode="wait" initial={false}><motion.p key={i} aria-live="polite" initial={{ opacity: 0, y: reduce ? 0 : 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EXHALE }} className="sy-t">{TEXT[i]}</motion.p></AnimatePresence>
          <div className="sy-foot">
            <span className="flex">{TEXT.map((_, k) => <button key={k} type="button" onClick={() => go(k)} aria-label={`Picture ${k + 1} of ${TEXT.length}`} aria-current={k === i || undefined} className="sy-dot"><i data-lit={k <= i || undefined} /></button>)}</span>
            {!last && <button type="button" onClick={() => go(i + 1)} className="sy-next" aria-label="Next picture"><ArrowRight size={19} className="rtl:rotate-180" /></button>}
          </div>
        </div>
      </div>
      <AnimatePresence>{last && <motion.div initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.3, ease: EXHALE }}>{children}</motion.div>}</AnimatePresence>
      <p className="mt-4 text-[0.92rem] text-muted">Areeba is made up. The way it went for her is common.</p>
    </>
  )
}
