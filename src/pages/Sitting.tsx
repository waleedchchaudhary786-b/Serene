import { Ico, type IcoName } from '../components/Ico'
import { useEffect, useRef, useState } from 'react'
import { Link } from 'react-router-dom'
import { AnimatePresence, useReducedMotion } from 'motion/react'
import { ArrowRight, Check, ChevronLeft, Copy } from 'lucide-react'
import { motion } from '../utils/loop'
import { EXHALE } from '../utils/motion'
import { buzz } from '../native'
import { local } from '../services/store'
import { markShowedUp } from '../services/care'
import { detectCrisis } from '../utils/safety'
import { SourceTag } from '../components/SourceTag'
import { CrisisCard } from '../components/CrisisCard'
import { SitScene } from '../sections/SitScene'
import { LandFoot } from '../components/LandFoot'
import { NextRoom } from '../components/NextRoom'
import { BuddyFace } from '../components/chat/Face'
import type { Expression } from '../services/buddyMood'
import { Done } from '../sections/care/Done'
import { useTheme } from '../theme/ThemeProvider'
import { useHelp } from '../components/HelpContext'
import { BLOCKS, MATTERS, WHENS } from '../data/sitting'

/* One sitting. Fifteen minutes, on your own, finished in one go. A lamp at the top grows brighter with every step. */
type Saved = { at: number; act: string; when: string; done?: boolean }
const STEPS = 6
const face = (v: number): Expression => (v >= 8 ? 'sad' : v >= 6 ? 'caring' : v >= 4 ? 'thinking' : v >= 2 ? 'calm' : 'happy')

/* each thing that can matter has its own colour, and keeps it all the way to the plan */
const stOwn: Record<string, [string, string]> = {
    family: ['#b04a2e', '#fff7ea'],
    friends: ['#dcb04e', '#2a1f1c'],
    faith: ['#7fb5a3', '#1c1a17'],
    learn: ['#7f9fc0', '#1c1a17'],
    make: ['#b58aa8', '#1c1a17'],
    body: ['#a3b35f', '#1c1a17'],
    help: ['#dd8f98', '#2a1f1c'],
    fun: ['#e8955a', '#2a1f1c'],
  },
  stCalm = () => matchMedia('(prefers-reduced-motion: reduce)').matches,
  stIn = { sOff: () => ({ opacity: 0, y: stCalm() ? 0 : 20 }), sOn: { opacity: 1, y: 0, transition: { duration: 0.6, ease: EXHALE } } },
  stGroup = { sOff: {}, sOn: { transition: { staggerChildren: 0.055 } } },
  stCard = { sOff: () => ({ opacity: 0, y: stCalm() ? 0 : 24 }), sOn: { opacity: 1, y: 0, transition: { duration: 0.7, ease: EXHALE, delayChildren: 0.25, staggerChildren: 0.28 } } },
  stStep = {
    sOff: (e: any) => ({ opacity: 0, x: (e || 0) * 30 }),
    sOn: { opacity: 1, x: 0, transition: { duration: 0.5, ease: EXHALE, delayChildren: 0.04, staggerChildren: 0.09 } },
    sOut: (e: any) => ({ opacity: 0, x: (e || 0) * -26, transition: { duration: 0.26, ease: EXHALE } }),
  },
  stCss = `
@keyframes stPop{40%{scale:1.045}}
@keyframes stPeck{0%,62%,78%,100%{rotate:0deg}68%,73%{rotate:24deg}}
.st-on{animation:stPop .38s ease-out}
.st-own{background-color:color-mix(in oklab,var(--own) 32%,transparent);border-color:color-mix(in oklab,var(--own) 60%,transparent);color:var(--ink)}
.st-own:hover{border-color:var(--own)}
.st-own .st-ico{color:color-mix(in oklab,var(--own) 55%,var(--ink));transition:color .3s ease}
.st-own.st-on{background-color:var(--own);border-color:var(--own);color:var(--own-ink);box-shadow:0 0 0 3px color-mix(in oklab,var(--own) 38%,transparent)}
.st-own.st-on .st-ico{color:inherit}
.st-stop{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:5px;width:6.75rem;height:6.75rem;padding:.35rem;border-radius:50%;font-size:.86rem;font-weight:600;line-height:1.2;text-align:center;color:var(--ink);background-color:color-mix(in oklab,var(--lp) 26%,transparent);box-shadow:0 0 0 0 color-mix(in oklab,var(--lp) 28%,transparent);transition:background-color .5s ease,color .5s ease,box-shadow .5s ease}
.st-stop.st-lit{background-color:var(--lp);color:var(--lp-ink);box-shadow:0 0 0 7px color-mix(in oklab,var(--lp) 28%,transparent);transition-delay:.6s}
[dir=rtl] .st-stop{line-height:1.7;gap:0}
.st-peck{transform-box:fill-box;transform-origin:50% 100%;animation:stPeck 4.6s ease-in-out infinite}
.st-go:not(:disabled){animation:stPop .45s ease-out}
.st-go svg,.st-back svg{transition:translate .35s ease}
.st-go:not(:disabled):hover svg{translate:5px 0}
.st-back:hover svg{translate:-4px 0}
[dir=rtl] .st-go:not(:disabled):hover svg{translate:-5px 0}
[dir=rtl] .st-back:hover svg{translate:4px 0}
input.st-range{--f:calc(15px + (100% - 30px) * var(--v) / 10);--fill:linear-gradient(to right,var(--accent) var(--f),color-mix(in oklab,var(--ink) 18%,transparent) var(--f));-webkit-appearance:none;appearance:none;display:block;width:100%;height:44px;margin-inline:0;padding:0;background:transparent;cursor:pointer}
[dir=rtl] input.st-range{--fill:linear-gradient(to left,var(--accent) var(--f),color-mix(in oklab,var(--ink) 18%,transparent) var(--f))}
input.st-range::-webkit-slider-runnable-track{height:10px;border-radius:99px;background:var(--fill)}
input.st-range::-moz-range-track{height:10px;border-radius:99px;background:var(--fill)}
input.st-range::-webkit-slider-thumb{-webkit-appearance:none;box-sizing:border-box;width:30px;height:30px;margin-top:-10px;border-radius:50%;border:4px solid #fff3df;background:#e8955a;box-shadow:0 0 0 5px rgba(232,149,90,.24);transition:box-shadow .25s ease}
input.st-range::-moz-range-thumb{box-sizing:border-box;width:30px;height:30px;border-radius:50%;border:4px solid #fff3df;background:#e8955a;box-shadow:0 0 0 5px rgba(232,149,90,.24);transition:box-shadow .25s ease}
input.st-range:active::-webkit-slider-thumb{box-shadow:0 0 0 12px rgba(232,149,90,.3)}
input.st-range:active::-moz-range-thumb{box-shadow:0 0 0 12px rgba(232,149,90,.3)}
input.st-range:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:99px}
.st-acts{display:grid;gap:.6rem}
.st-row{display:flex;align-items:center;gap:1rem;width:100%;min-height:4.4rem;padding:.8rem 1.1rem .8rem .9rem;border:1px solid var(--line);border-radius:1.4rem;background:var(--surface);color:var(--ink);text-align:start;transition:background-color .35s ease,border-color .35s ease,color .35s ease}
[dir=rtl] .st-row{padding:.8rem .9rem .8rem 1.1rem}
.st-row:hover{border-color:var(--own)}
.st-row.st-on{animation:none;background:var(--own);border-color:var(--own);color:var(--own-ink)}
.st-disc{display:grid;place-items:center;flex:none;width:2.7rem;height:2.7rem;border-radius:50%;background:var(--own);color:var(--own-ink);transition:background-color .35s ease}
.st-row.st-on .st-disc{background:color-mix(in oklab,var(--own-ink) 15%,transparent);animation:stHop .5s ease-out}
@keyframes stHop{40%{translate:0 -6px;rotate:-10deg}}
.st-txt{flex:1;min-width:0;font-size:1.15rem;line-height:1.35}
.st-tick{display:grid;place-items:center;flex:none;width:1.5rem;height:1.5rem;border-radius:50%;border:1.5px solid color-mix(in oklab,var(--ink) 32%,transparent);color:var(--on-accent);transition:background-color .3s ease,border-color .3s ease}
.st-tick.is-on{background:var(--accent);border-color:var(--accent)}
.st-row.st-on .st-tick{background:var(--own-ink);border-color:var(--own-ink);color:var(--own)}
.st-write{display:block;width:100%;min-height:4.4rem;margin-top:.6rem;padding:.8rem 1.3rem;border:1.5px dashed color-mix(in oklab,var(--ink) 30%,transparent);border-radius:1.4rem;background:transparent;color:var(--ink);font-size:1.15rem;transition:border-color .3s ease,background-color .3s ease}
.st-write::placeholder{color:var(--muted);opacity:1}
.st-write:focus,.st-write.is-on{outline:none;border-style:solid;border-color:var(--accent);background:var(--surface)}
.st-times{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:.6rem}
@media (min-width:40rem){.st-times{grid-template-columns:repeat(3,minmax(0,1fr));gap:.8rem}}
.st-time{display:flex;flex-direction:column;overflow:hidden;padding:0;border:1px solid color-mix(in oklab,var(--own) 45%,transparent);border-radius:1.4rem;background:color-mix(in oklab,var(--own) 20%,var(--surface));color:var(--ink);text-align:start;transition:background-color .35s ease,border-color .35s ease,color .35s ease,box-shadow .35s ease}
.st-time:hover{border-color:var(--own)}
.st-time.is-on{background:var(--own);border-color:var(--own);color:var(--own-ink);box-shadow:0 0 0 3px color-mix(in oklab,var(--own) 38%,transparent)}
.st-view{position:relative;display:block;width:100%;aspect-ratio:4/3;overflow:hidden}
.st-view svg{display:block;width:100%;height:100%;clip-path:inset(11% 17% 0 round 6rem 6rem 0 0);transition:clip-path .9s cubic-bezier(.45,.02,.14,1)}
.st-view:after{content:"";position:absolute;inset:6.5% 13.5% 0;border:1.5px solid var(--own);border-bottom:0;border-radius:6rem 6rem 0 0;opacity:.6;transform-origin:50% 100%;transition:transform .9s cubic-bezier(.45,.02,.14,1),opacity .4s linear}
.st-time.is-on .st-view svg{clip-path:inset(0 0 0 round 1.3rem 1.3rem 0 0)}
.st-time.is-on .st-view:after{opacity:0;transform:scale(1.5)}
[data-serene=night] .st-view svg{filter:brightness(.88)}
.st-when{display:flex;flex:1;align-items:center;justify-content:space-between;gap:.5rem;min-height:3.9rem;padding:.6rem .85rem .7rem 1rem}
[dir=rtl] .st-when{padding:.6rem 1rem .7rem .85rem}
.st-when .serif{font-size:1.12rem;line-height:1.2}
@media (min-width:40rem){.st-when .serif{font-size:1.22rem}}
.st-time.is-on .st-tick{background:var(--own-ink);border-color:var(--own-ink);color:var(--own)}
.tm-rise{transform:translateY(13px);transition:transform 1.4s cubic-bezier(.3,.7,.2,1) .15s}
.tm-set{transition:transform 1.4s cubic-bezier(.3,.7,.2,1) .15s}
.tm-glow{opacity:.55;transition:opacity .9s linear .2s}
.tm-dl,.tm-dr{transition:transform 1.1s cubic-bezier(.45,.02,.14,1) .2s}
.tm-dl{transform-origin:74px 90px;transform:scaleX(.84)}
.tm-dr{transform-origin:126px 90px;transform:scaleX(.84)}
.st-time.is-on .tm-rise{transform:none}
.st-time.is-on .tm-set{transform:translateY(12px)}
.st-time.is-on .tm-glow{opacity:1}
.st-time.is-on .tm-dl,.st-time.is-on .tm-dr{transform:scaleX(.24)}
.tm-cloth{transform-origin:100px 72px}
.tm-kite{transform-origin:90px 104px}
.tm-clock{transform-origin:122px 112px}
.st-time.is-on .tm-cloth{animation:tmCloth 3.6s ease-in-out infinite}
.st-time.is-on .tm-kite{animation:tmKite 5s ease-in-out infinite}
.st-time.is-on .tm-steam{animation:tmSteam 3.4s ease-in-out infinite}
.st-time.is-on .tm-clock{animation:tmClock 3.4s ease-in-out .5s infinite}
@keyframes tmCloth{0%,100%{transform:none}50%{transform:skewX(-7deg)}}
@keyframes tmKite{0%,100%{transform:none}50%{transform:rotate(-6deg)}}
@keyframes tmSteam{0%,100%{opacity:.35;transform:translateY(3px)}50%{opacity:.9;transform:translateY(-3px)}}
@keyframes tmClock{0%,24%,100%{transform:none}4%,12%,20%{transform:rotate(-6deg)}8%,16%{transform:rotate(6deg)}}
@media (hover:hover){.st-time:not(.is-on):hover .st-view svg{clip-path:inset(6% 10% 0 round 6rem 6rem 0 0)}.st-time:not(.is-on):hover .st-view:after{opacity:0;transform:scale(1.2)}}
@media (prefers-reduced-motion:reduce){.st-view svg,.st-view:after,.st-view [class^=tm-]{transition:none!important;animation:none!important}}
html.calm .st-view [class^=tm-]{animation:none!important}
.st-list{overflow:hidden;border:1px solid var(--line);border-radius:1.6rem;background:var(--surface)}
.st-list>div+div{border-top:1px solid var(--line)}
.st-ask{display:flex;align-items:center;gap:1rem;width:100%;min-height:3.9rem;padding:.7rem 1.2rem;text-align:start;transition:background-color .3s ease}
.st-ask:hover,.st-ask[aria-pressed=true]{background:color-mix(in oklab,var(--accent) 10%,transparent)}
.st-ask:focus-visible{outline:2px solid var(--accent);outline-offset:-4px;border-radius:1.4rem}
.st-then{padding:.3rem 1.2rem 1.1rem;background:color-mix(in oklab,var(--accent) 10%,transparent)}
@media (prefers-reduced-motion:reduce){.st-row.st-on .st-disc,.st-on,.st-peck,.st-go:not(:disabled){animation:none}.st-go svg,.st-back svg{transition:none}}
`
/** Sparks that leave the lamp when a step is finished. */
function StBurst() {
  return (
    <>
      <motion.span
        style={{
          position: 'absolute',
          left: '50%',
          bottom: '1.9rem',
          width: '8rem',
          height: '8rem',
          marginLeft: '-4rem',
          borderRadius: '50%',
          background: 'radial-gradient(circle,rgba(255,217,160,0.8),transparent 68%)',
        }}
        initial={{ scale: 0.3, opacity: 0 }}
        animate={{ scale: [0.3, 1.7], opacity: [0.9, 0] }}
        transition={{ duration: 1.2, ease: 'easeOut' }}
      />
      {[0, 1, 2, 3, 4, 5, 6, 7].map((e) => (
        <motion.span
          key={e}
          style={{ position: 'absolute', left: '50%', bottom: '4.6rem', width: e % 2 ? 4 : 6, height: e % 2 ? 4 : 6, marginLeft: -3, borderRadius: '50%', background: e % 2 ? '#ffe2ae' : '#e8955a' }}
          initial={{ x: 0, y: 0, opacity: 0 }}
          animate={{ x: (e - 3.5) * 13 + Math.sin(e * 2) * 7, y: -54 - (e % 3) * 20, opacity: [0, 1, 0] }}
          transition={{ duration: 1.3 + (e % 3) * 0.2, delay: 0.1 + e * 0.035, ease: 'easeOut' }}
        />
      ))}
    </>
  )
}
/** Six beads, one for each step. */
function StTrail({ k: e }: any) {
  let t = useReducedMotion(),
    r = t ? { duration: 0 } : { duration: 0.8, ease: EXHALE }
  return (
    <div
      aria-hidden="true"
      style={{ position: 'relative', display: 'flex', alignItems: 'center', justifyContent: 'space-between', width: '15rem', maxWidth: '100%', height: 20, margin: '1.5rem auto 0' }}
    >
      <span style={{ position: 'absolute', insetInline: 6, height: 2, borderRadius: 2, background: 'color-mix(in oklab, var(--ink) 18%, transparent)' }}>
        <motion.span style={{ display: 'block', height: 2, borderRadius: 2, background: '#e8955a' }} initial={false} animate={{ width: `${(e - 1) * 20}%` }} transition={r} />
      </span>
      {[1, 2, 3, 4, 5, 6].map((i) => (
        <motion.span
          key={i}
          style={{ position: 'relative', width: 12, height: 12, borderRadius: '50%' }}
          initial={false}
          animate={{
            scale: i === e ? 1.35 : i < e ? 1 : 0.7,
            backgroundColor: i <= e ? '#e8955a' : '#8f8a7c',
            boxShadow: i === e ? '0 0 0 5px rgba(232,149,90,0.26)' : '0 0 0 0px rgba(232,149,90,0)',
          }}
          transition={t ? { duration: 0 } : { duration: 0.5, delay: i === e ? 0.45 : 0, ease: EXHALE }}
        />
      ))}
    </div>
  )
}
/** The face sits on a rope that sags as the day gets heavier. */
function StHang({ v: e }: any) {
  let t = (useReducedMotion() ? { duration: 0 } : { type: 'spring', stiffness: 170, damping: 9 }) as any
  return (
    <div style={{ position: 'relative', height: 172, maxWidth: 260, margin: '0 auto' }}>
      <svg viewBox="0 0 240 76" width="240" height="76" aria-hidden="true" style={{ position: 'absolute', top: 104, left: '50%', marginLeft: -120, maxWidth: 'none', overflow: 'visible' }}>
        <motion.path initial={false} animate={{ d: `M6 10 Q120 ${10 + e * 6} 234 10` }} transition={t} fill="none" stroke="var(--accent)" strokeWidth="5" strokeLinecap="round" />
        <circle cx="6" cy="10" r="6" fill="#e8955a" />
        <circle cx="234" cy="10" r="6" fill="#e8955a" />
      </svg>
      <motion.div style={{ position: 'absolute', top: 0, left: '50%', marginLeft: -60 }} initial={false} animate={{ y: e * 3 }} transition={t}>
        <BuddyFace size={120} still exact force={face(e)} />
      </motion.div>
    </div>
  )
}
/** Eleven small bars under the slider's number. */
function StBars({ v: e }: any) {
  let t = useReducedMotion()
  return (
    <div aria-hidden="true" style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', height: 40, marginTop: 18, paddingInline: 12 }}>
      {[0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map((r) => (
        <motion.span
          key={r}
          style={{ width: 6, height: 8 + r * 2.2, borderRadius: 6, transformOrigin: '50% 100%', background: r <= e ? '#e8955a' : 'var(--ink)' }}
          initial={false}
          animate={{ scaleY: r === e ? 1.3 : 1, opacity: r <= e ? 1 : 0.2 }}
          transition={t ? { duration: 0 } : { type: 'spring', stiffness: 380, damping: 16 }}
        />
      ))}
    </div>
  )
}
/** A pigeon pecking at the bajra. */
function StPigeon({ fill: e, wing: t }: any) {
  return (
    <>
      <path d="M-4 0V-9M4 0V-9" stroke="#e2674f" strokeWidth="2" strokeLinecap="round" />
      <g className="st-peck">
        <path d="M-28 -13 C-18 -24 -4 -28 8 -26 C19 -24 18 -10 4 -7 C-8 -5 -18 -7 -28 -13Z" fill={e} />
        <path d="M5 -22 C8 -32 10 -38 16 -38 C23 -38 24 -30 20 -26 C18 -20 14 -15 8 -13Z" fill={e} />
        <path d="M22 -34l7 3-7 1Z" fill="#ffe2ae" />
        <circle cx="17" cy="-33" r="1.5" fill="#2a1f1c" />
        <path d="M-20 -14 C-10 -22 2 -22 8 -18 C2 -10 -10 -9 -20 -14Z" fill={t} />
      </g>
    </>
  )
}
/** Areeba's roof at sunset: a second pigeon flies in. */
function StRoof() {
  let e = useReducedMotion()
  return (
    <svg viewBox="0 0 600 190" preserveAspectRatio="xMidYMax slice" aria-hidden="true" style={{ display: 'block', width: '100%', height: '10rem', borderRadius: '1.1rem' }}>
      <rect width="600" height="190" fill="#f0b98a" />
      <motion.circle cx="410" r="42" fill="#ffe2ae" initial={{ cy: e ? 100 : 62 }} animate={{ cy: 100 }} transition={{ duration: 3, ease: EXHALE }} />
      <path d="M0 126H70V106H140V120H196V84H204V72L209 62L214 72V84H222V120H300V104H372V122H450V98H520V114H600V190H0Z" fill="#d98a5a" />
      <path d="M0 146H92V130H168V142H470V126H548V140H600V190H0Z" fill="#b04a2e" />
      <path d="M0 158H600V190H0Z" fill="#8d3a23" />
      <path d="M282 144H322C320 154 313 158 302 158C291 158 284 154 282 144Z" fill="#f3ecdf" />
      <path d="M287 144C292 138 312 138 317 144Z" fill="#d49a4a" />
      <g transform="translate(244 158)">
        <StPigeon fill="#4a5a63" wing="#6f8fae" />
      </g>
      <g transform="translate(364 158) scale(-1 1)">
        <motion.g initial={e ? false : { x: -150, y: -110, opacity: 0 }} animate={{ x: 0, y: 0, opacity: 1 }} transition={{ duration: 1.5, delay: 0.9, ease: EXHALE }}>
          <StPigeon fill="#f3ecdf" wing="#d8cdb8" />
        </motion.g>
      </g>
    </svg>
  )
}
/** A small clay lamp. Its flame and the light on the wall behind it grow as the session goes on. */
function Lamp({ u, k: k0, dir: q0 }: any) {
  let reduce = useReducedMotion()
  return (
    <div className="relative mx-auto h-36 w-52" aria-hidden="true">
      <motion.span
        className="absolute -bottom-14 left-1/2 -ml-32 size-64 rounded-full bg-[radial-gradient(circle,rgba(232,149,90,0.5),transparent_66%)]"
        initial={false}
        animate={{ scale: 0.35 + u * 0.75, opacity: 0.35 + u * 0.65 }}
        transition={{ duration: 1.4, ease: EXHALE }}
      />
      {!reduce && q0 > 0 && <StBurst key={k0} />}
      <motion.svg
        viewBox="-20 -34 40 40"
        className="absolute bottom-[2.55rem] left-1/2 -ml-8 w-16 origin-bottom overflow-visible"
        initial={false}
        animate={{ scale: 0.45 + u * 0.75 }}
        transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 95, damping: 7 }}
      >
        <motion.g
          style={{ transformOrigin: '0px 0px' }}
          animate={reduce ? {} : { rotate: [-3, 4, -2, 3, -3], scaleY: [1, 1.08, 0.96, 1.05, 1] }}
          transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }}
        >
          <path d="M0 -30 C10 -16 10 -4 0 0 C-10 -4 -10 -16 0 -30Z" fill="#e8955a" />
          <path d="M0 -20 C6 -11 5 -3 0 -1 C-5 -3 -6 -11 0 -20Z" fill="#ffe2ae" />
        </motion.g>
      </motion.svg>
      <svg viewBox="0 0 120 44" className="absolute bottom-0 left-1/2 -ml-[4.5rem] w-36">
        <path d="M14 14 C22 40 98 40 106 14 C96 20 24 20 14 14Z" fill="#b04a2e" />
        <path d="M14 14 C30 6 90 6 106 14 C96 21 24 21 14 14Z" fill="#8d3a23" />
        <path d="M42 36h36l5 6H37Z" fill="#8d3a23" />
        <path d="M58 15h4v-8h-4z" fill="#4a2f1c" />
      </svg>
    </div>
  )
}
var stMarks = [
    ['M7 14.5a4 4 0 0 1 .5-7.9A5.5 5.5 0 0 1 18 8.1a3.3 3.3 0 0 1-.6 6.4Z', 'M9 18v2.5M13 18v3.5M17 18v2'],
    ['M4 5v15M9.3 9v11M14.6 13v7M20 17v3'],
    ['M9 11.4a3.4 3.4 0 1 0 0-6.8 3.4 3.4 0 0 0 0 6.8ZM3 20c0-4 2.6-6.3 6-6.3s6 2.3 6 6.3', 'M18 6.5v.1M20 9.5v.1M18 12.5v.1M20.5 15.5v.1M21 19.5v.1'],
    ['M12 21v-10M12 11C12 7 9 4.5 4.5 4.5 4.5 9 7.500 11 12 11ZM12 15c0-3.200 2.800-5.500 7.500-5.500 0 4-3 5.500-7.500 5.500Z'],
    ['M3 19h18M7 19a5 5 0 0 1 10 0M12 6v4.500M4.800 9.800l2.400 2.400M19.200 9.800l-2.400 2.400'],
    ['M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5ZM16 10.500h1.500a2.500 2.500 0 0 1 0 5H16', 'M8.500 6V3.500M12.500 6V3.500'],
  ],
  stThings: [IcoName, string][] = [
    ['family', 'family'],
    ['people', 'friends'],
    ['beads', 'faith'],
    ['play', 'fun'],
  ]
/** Doing less, feeling lower, doing less again: a loop that turns the other way once you tap it. */
function Turn() {
  let [up, setUp] = useState(false),
    [o, x0] = useState({ p: 0, lit: 4 }),
    r = useReducedMotion(),
    labels = up ? ['Do one small thing', 'Feel a little lighter', 'Have a bit more to give'] : ['Feel low', 'Do less', 'See fewer people'],
    lit = r ? (up ? 4 : 1) : o.lit,
    turn = up ? -1 : 1
  ;useEffect(() => {
    if (r) return
    let a = setInterval(() => x0((s) => ({ p: s.p + 1, lit: Math.max(1, Math.min(4, s.lit + (up ? 1 : -1))) })), 2300)
    return () => clearInterval(a)
  }, [up, r])
  return (
    <div className="mt-6 rounded-[1.75rem] border border-line bg-surface p-5 text-center sm:p-7">
      <div style={{ position: 'relative', width: 'min(100%, 21rem)', aspectRatio: '1', margin: '.9rem auto -1.4rem', '--lp': up ? '#e8955a' : '#7f9fc0', '--lp-ink': up ? '#2a1f1c' : '#1c1a17' } as any}>
        <svg viewBox="-100 -100 200 200" aria-hidden="true" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
          {[0, 1, 2].map((a) => {
            let on = r || (o.p > 0 && (o.p - 1) % 3 === a)
            return (
              <g key={`${up}${a}`} transform={`rotate(${turn * a * 120}) scale(${turn} 1)`} fill="none" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round">
                <path d="M45 -53.6A70 70 0 0 1 68.9 -12.2M73.1 -20.1L68.9 -12.2L62.2 -18.2" stroke="var(--ink)" opacity=".2" />
                <motion.path
                  d="M45 -53.6A70 70 0 0 1 68.9 -12.2"
                  style={{ stroke: 'var(--lp)' }}
                  initial={false}
                  animate={{ pathLength: on ? 1 : 0, opacity: on ? 1 : 0 }}
                  transition={
                    r
                      ? { duration: 0 }
                      : on
                      ? { duration: 0.45, delay: 0.25, ease: 'easeInOut', opacity: { duration: 0.1, delay: 0.25 } }
                      : { opacity: { duration: 0.5 }, pathLength: { duration: 0, delay: 0.5 } }
                  }
                />
                <motion.path
                  d="M73.1 -20.1L68.9 -12.2L62.2 -18.2"
                  style={{ stroke: 'var(--lp)' }}
                  initial={false}
                  animate={{ opacity: on ? 1 : 0 }}
                  transition={r ? { duration: 0 } : { duration: 0.3, delay: on ? 0.6 : 0 }}
                />
              </g>
            )
          })}
        </svg>
        {!r && (
          <motion.span
            key={`bead${up}`}
            aria-hidden="true"
            style={{ position: 'absolute', inset: 0 }}
            initial={false}
            animate={{ rotate: turn * 120 * o.p }}
            transition={{ duration: 0.95, ease: 'easeInOut' }}
          >
            <span
              style={{
                position: 'absolute',
                left: '50%',
                top: '15%',
                width: 12,
                height: 12,
                margin: '-6px 0 0 -6px',
                borderRadius: '50%',
                background: 'var(--lp)',
                boxShadow: '0 0 0 6px color-mix(in oklab, var(--lp) 30%, transparent)',
              }}
            />
          </motion.span>
        )}
        <span aria-hidden="true" style={{ position: 'absolute', inset: 0, display: 'grid', placeItems: 'center' }}>
          <span style={{ display: 'grid', gridTemplateColumns: '22px 22px', gap: 9 }}>
            {stThings.map(([a, s], l0) => (
              <motion.span
                key={a}
                style={{ display: 'block', width: 22, height: 22, color: `color-mix(in oklab, ${stOwn[s][0]} 78%, var(--ink))` }}
                initial={false}
                animate={{ opacity: l0 < lit ? 1 : 0.2, scale: l0 < lit ? 1 : 0.68, y: l0 < lit ? 0 : 4 }}
                transition={r ? { duration: 0 } : { type: 'spring', stiffness: 200, damping: up ? 10 : 22, delay: 0.8 }}
              >
                <Ico n={a} size={22} />
              </motion.span>
            ))}
          </span>
        </span>
        {labels.map((a, s) => {
          let f0 = (turn * s * 120 - 90) * (Math.PI / 180),
            on = !r && o.p % 3 === s
          return (
            <span key={`${up}${s}`} className="absolute -translate-x-1/2 -translate-y-1/2" style={{ left: `${50 + Math.cos(f0) * 35}%`, top: `${50 + Math.sin(f0) * 35}%` }}>
              <motion.span
                className="bg-surface"
                style={{ display: 'block', borderRadius: '50%' }}
                initial={r ? false : { opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: on ? 1.06 : 0.96 }}
                transition={r ? { duration: 0 } : { type: 'spring', stiffness: 240, damping: 13, delay: o.p === 0 ? s * 0.12 : on ? 0.6 : 0 }}
              >
                <span className={`st-stop ${on ? 'st-lit' : ''}`}>
                  <svg
                    viewBox="0 0 24 24"
                    width="24"
                    height="24"
                    aria-hidden="true"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.9"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    style={{ flex: 'none' }}
                  >
                    {stMarks[(up ? 3 : 0) + s].map((l0, h0) => (
                      <path key={h0} d={l0} opacity={h0 ? 0.6 : 1} />
                    ))}
                  </svg>
                  <span>{a}</span>
                </span>
              </motion.span>
            </span>
          )
        })}
      </div>
      <button
        type="button"
        onClick={() => {
          setUp((e) => !e), x0((e) => ({ p: 0, lit: e.lit })), buzz('latch')
        }}
        className="btn btn-ghost mt-3"
      >
        {up ? 'Show me the first loop' : 'Turn it the other way'}
      </button>
    </div>
  )
}
var stHours = [
    ['#7f9fc0', '#1c1a17'],
    ['#b04a2e', '#fff7ea'],
    ['#dcb04e', '#2a1f1c'],
    ['#b58aa8', '#1c1a17'],
    ['#e8955a', '#2a1f1c'],
    ['#a3b35f', '#1c1a17'],
  ],
  // six windows, one for each time of day: before sunrise, the front door, washing on the roof, a lamp and chai, morning curtains, a kite
  stScenes = [
    `<path d='M0 0H200V150H0Z' fill='#34505c'/><path d='M0 60C50 52 120 68 200 56V150H0Z' fill='#6d8a92'/><path d='M0 82C60 74 130 90 200 78V150H0Z' fill='#e3a987'/><path d='M0 100C60 94 140 106 200 98V150H0Z' fill='#f0c79c'/><g class='tm-rise'><circle cx='128' cy='98' r='19' fill='#ffe2ae'/></g><path d='M76 28a11 11 0 1 0 9 17a11 11 0 0 1-9-17Z' fill='#f6efdc'/><g fill='#f6efdc'><circle cx='102' cy='30' r='1.8'/><circle cx='122' cy='42' r='1.3'/><circle cx='62' cy='56' r='1.2'/><circle cx='34' cy='26' r='1.5'/><circle cx='168' cy='28' r='1.6'/></g><path d='M62 150V112H130V150Z' fill='#24424a'/><path d='M74 113C70 93 88 87 96 74C104 87 122 93 118 113Z' fill='#2d525a'/><path d='M96 76V65' stroke='#2d525a' stroke-width='2.4' stroke-linecap='round'/><path d='M46 150V78H54V150ZM138 150V78H146V150ZM44 79L50 64L56 79ZM136 79L142 64L148 79ZM43 92H57V96H43ZM135 92H149V96H135Z' fill='#24424a'/><g class='tm-glow' fill='#ffd27d'><path d='M87 150V130a9 10 0 0 1 18 0V150Z'/><path d='M70 137V127a4 5 0 0 1 8 0V137ZM114 137V127a4 5 0 0 1 8 0V137Z'/></g><path d='M0 150V126H28V137H62V144H132V138H164V124H200V150Z' fill='#172b32'/>`,
    `<path d='M0 0H200V150H0Z' fill='#d9925f'/><path d='M0 108H200V134H0Z' fill='#c57a49'/><path d='M0 132H200V150H0Z' fill='#7c4c30'/><path d='M66 134V70C66 48 84 40 100 29C116 40 134 48 134 70V134Z' fill='#f3ecdf'/><path d='M74 134V72C74 56 88 48 100 40C112 48 126 56 126 72V134Z' fill='#ffd98f'/><path d='M100 40V62' stroke='#8d5b37' stroke-width='1.6'/><circle cx='100' cy='67' r='6' fill='#fff6dc'/><path d='M88 134C88 122 112 122 112 134Z' fill='#e8955a'/><path class='tm-glow' d='M74 134H126L148 150H52Z' fill='#e9ae66'/><g class='tm-dl'><path d='M74 134V72C74 56 88 48 100 40V134Z' fill='#2f5d50'/><path d='M80 127V102H94V127ZM80 94V74C81 66 88 60 94 56V94Z' fill='#254b41'/><circle cx='95.5' cy='98' r='2' fill='#dcb04e'/></g><g class='tm-dr'><path d='M126 134V72C126 56 112 48 100 40V134Z' fill='#2f5d50'/><path d='M120 127V102H106V127ZM120 94V74C119 66 112 60 106 56V94Z' fill='#254b41'/><circle cx='104.5' cy='98' r='2' fill='#dcb04e'/></g><path d='M46 122C46 112 56 112 56 122' fill='none' stroke='#5b2417' stroke-width='2.4'/><path d='M41 142V126a10 9 0 0 1 20 0V142Z' fill='#b04a2e'/><path d='M45 142V132H57V142Z' fill='#8d3a23'/><path d='M149 126C139 118 139 106 143 101C150 107 152 118 149 126C147 114 154 104 161 103C162 114 157 123 149 126Z' fill='#4e7565'/><path d='M142 142L139 125H159L156 142Z' fill='#8d3a23'/><path d='M20 0C24 26 44 26 56 46' fill='none' stroke='#4e7565' stroke-width='5' stroke-linecap='round'/><g fill='#dd8f98'><circle cx='27' cy='20' r='7'/><circle cx='41' cy='27' r='6'/><circle cx='51' cy='37' r='6'/><circle cx='57' cy='49' r='4'/></g><g fill='#f3ecdf'><circle cx='27' cy='20' r='1.6'/><circle cx='41' cy='27' r='1.6'/><circle cx='51' cy='37' r='1.6'/></g>`,
    `<path d='M0 0H200V150H0Z' fill='#f4d7a4'/><path d='M0 66C60 58 130 76 200 62V150H0Z' fill='#eeb878'/><g class='tm-set'><circle cx='118' cy='48' r='28' fill='#f8cf94'/><circle cx='118' cy='48' r='19' fill='#e8955a'/></g><path d='M0 150V94H34V86H58V98H84V82H88V72L92 66L96 72V82H102V98H146V88H172V96H200V150Z' fill='#cf8f5e'/><path d='M0 120H200V150H0Z' fill='#b04a2e'/><path d='M0 117H200V124H0Z' fill='#8d3a23'/><path d='M46 118V60M158 118V60' stroke='#5a3a26' stroke-width='3.4' stroke-linecap='round'/><path d='M46 65Q102 82 158 65' fill='none' stroke='#5a3a26' stroke-width='1.6'/><g class='tm-cloth'><path d='M61 69L53 82L60 86V107H81V86L88 83L81 72Z' fill='#f7f0e2'/><path d='M68 70Q71 76 74 71' fill='none' stroke='#cbb892' stroke-width='1.6'/><path d='M95 73H110V113L106 109L102.500 113L99 109L95 113Z' fill='#4e7565'/><path d='M117 73L145 69V99L117 103Z' fill='#dd8f98'/><path d='M117 94L145 90V95L117 99Z' fill='#f3ecdf'/></g><path d='M126 113C130 106 139 106 144 109L148 104C153 104 153 109 149 112C145 119 132 119 126 113Z' fill='#4a5a63'/><path d='M151 106L156 108L151 109Z' fill='#ffe2ae'/><path d='M0 137H200M40 124V137M96 124V137M150 124V137M68 137V150M124 137V150' stroke='#963d25' stroke-width='1.6'/>`,
    `<path d='M0 0H200V150H0Z' fill='#4d3c51'/><path d='M46 94V56a22 22 0 0 1 44 0V94Z' fill='#8a6d84'/><path d='M51 89V56a17 17 0 0 1 34 0V89Z' fill='#1f3a42'/><circle cx='74' cy='56' r='6' fill='#f0e8d0'/><g fill='#f0e8d0'><circle cx='59' cy='50' r='1.2'/><circle cx='61' cy='70' r='1.2'/><circle cx='78' cy='76' r='1.2'/></g><path d='M68 39V89M51 66H85' stroke='#8a6d84' stroke-width='2.4'/><path d='M124 0V38' stroke='#2c2230' stroke-width='2'/><path class='tm-glow' d='M106 57H142L174 122H74Z' fill='#e9b878' fill-opacity='.32'/><path d='M103 57C105 43 115 37 124 37C133 37 143 43 145 57Z' fill='#e8955a'/><ellipse cx='124' cy='58' rx='9' ry='4' fill='#fff2cf'/><path d='M0 120H200V150H0Z' fill='#7c4c30'/><path d='M0 116H200V123H0Z' fill='#a9714a'/><path d='M60 128H166L172 138H54Z' fill='#b04a2e'/><g transform='translate(0 18)'><path d='M121 104L107 93L112 90L125 97Z' fill='#4e7565'/><path d='M149 95C163 91 164 111 149 109' fill='none' stroke='#4e7565' stroke-width='4' stroke-linecap='round'/><path d='M122 114C112 99 122 89 136 89C150 89 160 99 150 114Z' fill='#4e7565'/><path d='M127 90C128 84 144 84 145 90Z' fill='#2f5d50'/><circle cx='136' cy='83' r='2.6' fill='#dcb04e'/><path d='M119 102H153' stroke='#dcb04e' stroke-width='2'/><ellipse cx='83' cy='114' rx='19' ry='3.4' fill='#dccbb0'/><path d='M95 101C105 99 104 111 92 110' fill='none' stroke='#f3ecdf' stroke-width='3'/><path d='M69 98H97C97 109 91 114 83 114C75 114 69 109 69 98Z' fill='#f3ecdf'/><ellipse cx='83' cy='98' rx='14' ry='3' fill='#c98b55'/><path class='tm-steam' d='M78 91C73 85 83 80 78 72M89 91C84 85 94 80 89 74' fill='none' stroke='#f3ecdf' stroke-width='2.4' stroke-linecap='round' opacity='.6'/></g>`,
    `<path d='M0 0H200V150H0Z' fill='#f0d6ae'/><path d='M56 112V62C56 39 77 28 100 28C123 28 144 39 144 62V112Z' fill='#fffaf0'/><path d='M62 108V62C62 44 80 34 100 34C120 34 138 44 138 62V108Z' fill='#b5d3d1'/><g class='tm-rise'><circle cx='100' cy='71' r='17' fill='#e8955a'/></g><path d='M62 108V90C78 82 92 90 104 90S126 83 138 89V108Z' fill='#87a08a'/><path d='M62 108V99C84 92 116 102 138 97V108Z' fill='#4e7565'/><path d='M100 34V108M62 66H138' stroke='#fffaf0' stroke-width='3'/><path d='M30 20H82C80 52 68 82 48 114H30Z' fill='#cf7f5e'/><path d='M170 20H118C120 52 132 82 152 114H170Z' fill='#cf7f5e'/><path d='M46 20C48 54 46 84 38 112M64 20C64 50 58 72 48 92M154 20C152 54 154 84 162 112M136 20C136 50 142 72 152 92' fill='none' stroke='#b76a4b' stroke-width='2'/><path d='M22 20H178' stroke='#7c4c30' stroke-width='4' stroke-linecap='round'/><path d='M0 111H200V118H0Z' fill='#fffaf0'/><path d='M0 118H200V150H0Z' fill='#dfbd8b'/><path d='M76 100C64 93 63 82 68 76C75 82 79 91 76 100C75 88 82 80 90 79C91 90 85 98 76 100Z' fill='#4e7565'/><path d='M68 112L65 98H87L84 112Z' fill='#2f5d50'/><g class='tm-clock'><path d='M114 109L111 113M130 109L133 113' stroke='#5b2417' stroke-width='3' stroke-linecap='round'/><circle cx='113' cy='87' r='5' fill='#8d3a23'/><circle cx='131' cy='87' r='5' fill='#8d3a23'/><circle cx='122' cy='98' r='14' fill='#b04a2e'/><circle cx='122' cy='98' r='10.500' fill='#fffaf0'/><path d='M122 91V98L127 101' fill='none' stroke='#2a1f1c' stroke-width='2' stroke-linecap='round' stroke-linejoin='round'/></g><path d='M0 150V135C44 123 156 123 200 135V150Z' fill='#7f9fc0'/><path d='M0 142C44 130 156 130 200 142' fill='none' stroke='#f3ecdf' stroke-width='2.6'/>`,
    `<path d='M0 0H200V150H0Z' fill='#a9cfd2'/><path d='M150 80a8 8 0 0 1 14-5a10 10 0 0 1 18 5ZM62 40a7 7 0 0 1 12-5a9 9 0 0 1 17 5Z' fill='#f7f3e6'/><path d='M0 96C40 80 80 92 116 88S176 78 200 88V150H0Z' fill='#9db57f'/><path d='M0 112C50 100 130 112 200 104V150H0Z' fill='#6f9460'/><path d='M88 150L102 116H140L166 150Z' fill='#d9c08a'/><g class='tm-kite'><path d='M133 60C130 80 104 84 90 104' fill='none' stroke='#fffaf0' stroke-width='1.4'/><path d='M130 24L151 43L133 62L112 41Z' fill='#b04a2e'/><path d='M130 24L133 62L112 41Z' fill='#e8955a'/><path d='M133 61L126 70L133 68L139 71Z' fill='#dcb04e'/></g><path d='M50 124C53 106 52 96 50 82H60C60 98 60 110 64 124Z' fill='#6b4a31'/><circle cx='40' cy='78' r='16' fill='#2f5d50'/><circle cx='69' cy='77' r='15' fill='#2f5d50'/><circle cx='54' cy='66' r='19' fill='#4e7565'/><path d='M113 129V99M121 129V99M129 129V99' stroke='#fffaf0' stroke-width='3.4' stroke-linecap='round'/><path d='M112 97H130' stroke='#b04a2e' stroke-width='2.4' stroke-linecap='round'/><g transform='translate(140 133) rotate(-16)'><rect x='-4.500' y='-30' width='9' height='30' rx='3' fill='#e0a45c'/><rect x='-1.800' y='-43' width='3.600' height='15' rx='1.800' fill='#8d3a23'/></g><circle cx='100' cy='134' r='4.500' fill='#b04a2e'/><path d='M0 150V140C30 134 58 138 84 150Z' fill='#4e7565'/>`,
  ].map((e) => ({ __html: e })),
  StTick = ({ on: e }: any) => (
    <span aria-hidden="true" className={`st-tick ${e ? 'is-on' : ''}`}>
      <motion.span initial={false} animate={{ scale: e ? 1 : 0 }} transition={{ type: 'spring', stiffness: 380, damping: 18 }}>
        <Check size={14} strokeWidth={3} />
      </motion.span>
    </span>
  ),
  StAct = ({ on, set, own: r, children: a0 }: any) => (
    <motion.button
      variants={stIn}
      whileTap={{ scale: 0.98 }}
      type="button"
      aria-pressed={on}
      onClick={() => {
        set(), buzz('tick')
      }}
      className={`st-row ${on ? 'st-on' : ''}`}
      style={{ '--own': stOwn[r.k][0], '--own-ink': stOwn[r.k][1] } as any}
    >
      <span className="st-disc" aria-hidden="true">
        <Ico n={r.g} size={21} />
      </span>
      <span className="st-txt serif">{a0}</span>
      <StTick on={on} />
    </motion.button>
  ),
  StSky = ({ k: e }: any) => (
    <span className="st-view" aria-hidden="true">
      <svg viewBox="0 0 200 150" preserveAspectRatio="xMidYMax slice" dangerouslySetInnerHTML={stScenes[e]} />
    </span>
  ),
  StTime = ({ on: e, set: t, k: r, children: a0 }: any) => (
    <motion.button
      variants={stIn}
      whileTap={{ scale: 0.97 }}
      type="button"
      aria-pressed={e}
      onClick={() => {
        t(), buzz('tick')
      }}
      className={`st-time ${e ? 'is-on' : ''}`}
      style={{ '--own': stHours[r][0], '--own-ink': stHours[r][1] } as any}
    >
      <StSky k={r} />
      <span className="st-when">
        <span className="serif">{a0}</span>
        <StTick on={e} />
      </span>
    </motion.button>
  ),
  H = ({ children }: any) => (
    <motion.h2 variants={stIn} className="text-[1.9rem] leading-tight sm:text-[2.4rem]">
      {children}
    </motion.h2>
  ),
  P = ({ children }: any) => (
    <motion.p variants={stIn} className="mt-3 text-[1.08rem]">
      {children}
    </motion.p>
  )
var stPlanCss =
    '.st-plan{position:relative;isolation:isolate;margin-top:1.5rem;overflow:hidden;border-radius:1.75rem;background:#1c3a33;color:#f3ecdf}.st-plan-sun{position:absolute;bottom:40px;inset-inline-end:1.75rem;width:112px;height:112px}.st-plan-halo{position:absolute;inset:8px;border-radius:50%;background:rgba(232,149,90,.2);box-shadow:0 0 0 24px rgba(232,149,90,.15),0 0 0 54px rgba(232,149,90,.08)}.st-plan-words{position:relative;min-width:0;padding:1.5rem 1.35rem 10.5rem}.st-plan-kept{display:flex;align-items:center;gap:.85rem;margin-top:1.15rem;padding:.8rem .95rem;border-radius:1.25rem;background:#2b4840}.st-plan-kept>span:last-child{min-width:0;overflow-wrap:anywhere}.st-plan-top{display:flex;align-items:center;gap:.75rem}.st-plan-disc{display:grid;place-items:center;flex:none;width:2.75rem;height:2.75rem;border-radius:50%}.st-plan-act{margin-top:.95rem;font-size:1.75rem;line-height:1.2;overflow-wrap:anywhere;text-wrap:balance}.st-plan-go{margin-top:1.25rem;display:flex;flex-wrap:wrap;gap:.5rem}.st-plan-go .btn{flex:1 1 auto}.st-plan.is-done .st-plan-act{margin-top:0}.urdu .st-plan-act{line-height:1.75}@media (min-width:40rem){.st-plan-sun{inset-inline-end:3.25rem}.st-plan-words{max-width:calc(100% - 12.5rem);padding:2rem 0 6.5rem;padding-inline-start:2rem}.st-plan-act{font-size:2.1rem}.st-plan-go .btn{flex:0 1 auto}}',
  StPlan = ({ p: e, children: t }: any) => {
    let r = MATTERS.find((t) => t.acts.includes(e.act)),
      a = useReducedMotion(),
      o = !!e.done,
      q = a ? { duration: 0 } : { duration: 1.6, ease: EXHALE },
      u = (
        <span aria-hidden="true" className="st-plan-disc" style={r ? { background: stOwn[r.k][0], color: stOwn[r.k][1] } : { background: '#e8955a', color: '#2a1f1c' }}>
          <Ico n={r ? r.g : 'hope'} size={21} />
        </span>
      )
    return (
      <motion.div variants={stIn} className={`st-plan ${o ? 'is-done' : ''}`}>
        <LandFoot far="#244a41" near="none" className="h-28" />
        <motion.div className="st-plan-sun" aria-hidden="true" initial={a ? false : { y: o ? 72 : 96 }} animate={{ y: o ? 0 : 52 }} transition={q}>
          <motion.span className="st-plan-halo" initial={false} animate={{ opacity: o ? 1 : 0.4, scale: o ? 1 : 0.8 }} transition={q} />
          <span style={{ position: 'relative', display: 'block' }}>
            <BuddyFace size={112} still exact force={o ? 'joy' : 'calm'} />
          </span>
        </motion.div>
        <LandFoot far="none" mid="#2f5d50" near="#4e7565" className="h-28" />
        <div className="st-plan-words" aria-live="polite">
          {!o && (
            <div className="st-plan-top">
              {u}
              <p className="opacity-85">Last time you planned:</p>
            </div>
          )}
          <p className="st-plan-act serif">{o ? 'You did what you planned. That is how it starts.' : e.act}</p>
          {o ? (
            <div className="st-plan-kept">
              {u}
              <span>{e.act}</span>
            </div>
          ) : (
            e.when && <p className="mt-2 opacity-85">{e.when}</p>
          )}
          {!o && t}
        </div>
      </motion.div>
    )
  }
/** Fifteen minutes, on your own, finished in one go. */
export default function Sitting() {
  let { open: e } = useHelp(),
    reduce = useReducedMotion(),
    h = useTheme().theme === 'night',
    last = useRef(local.get<Saved | null>('sitting', null)),
    [prev, setPrev] = useState(last.current),
    [step, setStep] = useState(0),
    [dir, setDir] = useState(1),
    [before, setBefore] = useState(5),
    [after, setAfter] = useState(5),
    [cares, setCares] = useState<string[]>([]),
    [act, setAct] = useState(''),
    [own, setOwn] = useState(''),
    [when, setWhen] = useState(''),
    [block, setBlock] = useState(-1),
    [note, setNote] = useState(''),
    [kept, setKept] = useState(false),
    [copied, setCopied] = useState(false),
    top = useRef<any>(null),
    thing = own.trim() || act,
    plan = `${when}: ${thing}`,
    go = (n: any) => {
      setDir(n > step ? 1 : -1), setStep(n), buzz(n > step ? 'latch' : 'tick'), n === 7 && (local.set('sitting', { at: Date.now(), act: thing, when }), setAfter(before), markShowedUp('program'))
    },
    first = useRef(true)
  ;useEffect(() => {
    first.current ? (first.current = false) : top.current?.scrollIntoView({ behavior: reduce ? 'auto' : 'smooth', block: 'start' })
  }, [step, reduce])
  let can = step === 4 ? cares.length > 0 : step !== 5 || (!!thing && !!when),
    keep = () => {
      let box = local.get('hope-box', [])
      local.set('hope-box', [{ id: crypto.randomUUID?.() ?? String(Date.now()), kind: 'words', text: note.trim().slice(0, 200) }, ...box]), setKept(true), buzz('done')
    },
    picked = MATTERS.filter((m) => cares.includes(m.k))
  return (
    <div className="zone min-h-full">
      <style>{stCss + stPlanCss}</style>
      <div ref={top} className="scroll-mt-4">
        {step === 0 && (
          <section data-tone={h ? 'dark' : 'light'} className="os-card os-open">
            <motion.div className="os-words" initial={{ opacity: 0, y: reduce ? 0 : 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 1, ease: EXHALE }}>
              <h1 className="text-[3.4rem] leading-none sm:text-[5rem] lg:text-[6.5rem]">
                {'One '}
                <span className="ital text-accent">sitting</span>
              </h1>
              <p className="mt-5 max-w-[46ch] text-[1.15rem]">
                Fifteen quiet minutes. Read a little, choose one small thing, and leave with a plan. Nobody else sees it, and you never have to come back.
              </p>
              <button type="button" onClick={() => go(1)} className="btn btn-accent mt-7 h-14 px-9 text-base">
                {'Begin '}
                <ArrowRight size={17} className="rtl:rotate-180" />
              </button>
            </motion.div>
            <SitScene />
          </section>
        )}
        <div className={`mx-auto max-w-[44rem] px-5 pb-16 ${step ? 'pt-28 sm:pt-36' : 'pt-2'}`}>
          {step > 0 && (
            <>
              <Lamp u={Math.min(1, step / 7 + 0.08)} k={step} dir={dir} />
              {step <= STEPS && <StTrail k={step} />}
            </>
          )}
          {step > 0 && step <= STEPS && <p className="label mt-5 text-center">{`step ${step} of ${STEPS}`}</p>}
          <AnimatePresence mode="wait" custom={reduce ? 0 : dir}>
            <motion.div key={step} custom={reduce ? 0 : dir} variants={stStep} initial="sOff" animate="sOn" exit="sOut" className="mt-7">
              {step === 0 && (
                <>
                  {prev && (
                    <StPlan p={prev}>
                      <div className="st-plan-go">
                        <button
                          type="button"
                          onClick={() => {
                            let e = { ...prev, done: true }
                            local.set('sitting', e), setPrev(e), buzz('done'), markShowedUp('habit')
                          }}
                          className="btn"
                          style={{ background: '#f3ecdf', color: '#1c3a33' }}
                        >
                          <Check size={16} />I did it
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            setPrev(null), buzz('tick')
                          }}
                          className="btn border border-current"
                        >
                          Not yet, and that’s okay
                        </button>
                      </div>
                    </StPlan>
                  )}
                  <div className="mt-6 space-y-3 text-[0.97rem] text-muted">
                    <p>
                      {
                        'Short sessions like this were tested with 2,452 teenagers in the United States. Three months later, their low mood had eased a little more than in the group that did something else. '
                      }
                      <SourceTag ids={['ssiTrial', 'shamiriOne']} />
                    </p>
                    <p>This one was written for Serene, using the same ideas. It has not been tested itself, and it does not replace a doctor or a counsellor.</p>
                    <p>
                      {'If you are thinking about ending your life, please don’t start here. '}
                      <button type="button" onClick={e} className="font-semibold text-alert underline underline-offset-4">
                        Get help now
                      </button>
                    </p>
                  </div>
                </>
              )}
              {step === 1 && (
                <>
                  <H>How heavy does today feel?</H>
                  <P>There is no right answer. It only helps you notice, and we’ll ask once more at the end.</P>
                  <motion.div variants={stIn} className="card mt-6 p-6 text-center">
                    <StHang v={before} />
                    <p className="serif mt-2 text-[2.6rem] leading-none">
                      <motion.span
                        key={before}
                        className="inline-block"
                        initial={reduce ? false : { opacity: 0, y: -14 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ type: 'spring', stiffness: 420, damping: 20 }}
                      >
                        {before}
                      </motion.span>
                      <span className="text-[1.2rem] text-muted">{' / 10'}</span>
                    </p>
                    <StBars v={before} />
                    <input
                      type="range"
                      min={0}
                      max={10}
                      step={1}
                      value={before}
                      onChange={(e) => setBefore(+e.target.value)}
                      aria-label="How heavy does today feel, from 0 to 10"
                      className="st-range"
                      style={{ '--v': before } as any}
                      data-noswipe
                    />
                    <p className="mt-1 flex justify-between text-[0.88rem] text-muted">
                      <span>light</span>
                      <span>very heavy</span>
                    </p>
                  </motion.div>
                  {before >= 9 && (
                    <motion.p
                      initial={{ opacity: 0, y: reduce ? 0 : 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.5, ease: EXHALE }}
                      className="mt-4 rounded-2xl border border-alert/40 p-4"
                    >
                      {'That is a lot to carry alone. You can go on with this, and you can also talk to a person today. '}
                      <button type="button" onClick={e} className="font-semibold text-alert underline underline-offset-4">
                        See who to call
                      </button>
                    </motion.p>
                  )}
                </>
              )}
              {step === 2 && (
                <>
                  <H>Why everything shrinks</H>
                  <P>When mood drops, we stop doing things. We skip the roof, the friends, the prayer, the game. It feels like rest. But with less of what matters in the day, mood drops again.</P>
                  <Turn />
                  <P>
                    {
                      'You can’t order yourself to feel better. But you can turn this loop from the doing side. One small act comes first, and the feeling follows later. Across 26 trials, small steps like this were an effective treatment for depression. '
                    }
                    <SourceTag ids={['activation']} />
                  </P>
                </>
              )}
              {step === 3 && (
                <>
                  <H>Someone in the same place</H>
                  <motion.div variants={stCard} className="card mt-6 space-y-4 p-6 text-[1.1rem] leading-relaxed sm:p-8">
                    <StRoof />
                    <motion.p variants={stIn}>
                      Areeba is 17 and lives in Multan. After her results she stopped going up to the roof, where she used to feed the pigeons with her little brother. She told everyone she was tired.
                    </motion.p>
                    <motion.p variants={stIn}>For three weeks she waited to feel like herself again. She didn’t.</motion.p>
                    <motion.p variants={stIn}>
                      Then one evening after Asr she took the bowl of bajra and went up. She didn’t want to. The first five minutes were awkward. Her brother talked about a cartoon. A pigeon stood on
                      her shoe.
                    </motion.p>
                    <motion.p variants={stIn}>Nothing was solved that day. Her results were the same. But she slept a little better, and the next day the stairs were easier.</motion.p>
                  </motion.div>
                  <motion.p variants={stIn} className="mt-3 text-[0.92rem] text-muted">
                    Areeba is made up. The way it went for her is common.
                  </motion.p>
                  <P>Her roof was not a cure. It was a place that mattered to her, and she went back to it before she felt ready.</P>
                </>
              )}
              {step === 4 && (
                <>
                  <H>What matters to you?</H>
                  <P>Not what should matter. What does, even now, even quietly. Choose one or two.</P>
                  <motion.div variants={stGroup} className="mt-6 grid grid-cols-2 gap-2 sm:gap-3">
                    {MATTERS.map((m) => {
                      let on = cares.includes(m.k)
                      return (
                        <motion.button
                          key={m.k}
                          type="button"
                          aria-pressed={on}
                          variants={stIn}
                          whileTap={{ scale: 0.96 }}
                          onClick={() => {
                            setCares((c) => (on ? c.filter((x) => x !== m.k) : [...c.slice(-1), m.k])), buzz('tick')
                          }}
                          className={`${
                            on ? 'st-on ' : ''
                          }st-own relative overflow-hidden flex min-h-[5.2rem] flex-col justify-between rounded-[1.4rem] border p-4 text-start transition-colors duration-300`}
                          style={{ '--own': stOwn[m.k][0], '--own-ink': stOwn[m.k][1] } as any}
                        >
                          <motion.span
                            aria-hidden="true"
                            style={{ position: 'absolute', width: 150, height: 150, insetInlineEnd: -48, top: -62, borderRadius: '50%', background: 'currentColor', pointerEvents: 'none' }}
                            initial={false}
                            animate={{ scale: on ? 1 : 0, opacity: on ? 0.13 : 0 }}
                            transition={reduce ? { duration: 0 } : { duration: 0.6, ease: EXHALE }}
                          />
                          <motion.span
                            aria-hidden="true"
                            style={{ position: 'absolute', top: 16, insetInlineEnd: 16 }}
                            initial={false}
                            animate={{ scale: on ? 1 : 0, rotate: on ? 0 : -60 }}
                            transition={reduce ? { duration: 0 } : { type: 'spring', stiffness: 360, damping: 15 }}
                          >
                            <Check size={18} />
                          </motion.span>
                          <motion.span
                            className="st-ico"
                            style={{ display: 'block', width: 22 }}
                            initial={false}
                            animate={on && !reduce ? { y: [0, -9, 0], rotate: [0, -12, 0] } : { y: 0, rotate: 0 }}
                            transition={{ duration: 0.5, ease: 'easeOut' }}
                          >
                            <Ico n={m.g} size={22} className="shrink-0" />
                          </motion.span>
                          <span className="font-semibold leading-tight">{m.t}</span>
                        </motion.button>
                      )
                    })}
                  </motion.div>
                </>
              )}
              {step === 5 && (
                <>
                  <H>One small thing</H>
                  <P>So small that you could do it on a bad day. Pick one, or write your own.</P>
                  <motion.div variants={stGroup} className="st-acts mt-6">
                    {picked.flatMap((e) =>
                      e.acts.map((t) => (
                        <StAct
                          key={t}
                          own={e}
                          on={!own.trim() && act === t}
                          set={() => {
                            setAct(t), setOwn('')
                          }}
                        >
                          {t}
                        </StAct>
                      ))
                    )}
                  </motion.div>
                  <motion.input
                    variants={stIn}
                    value={own}
                    onChange={(e) => setOwn(e.target.value)}
                    maxLength={120}
                    placeholder="Or write your own"
                    aria-label="Your own small thing"
                    className={`st-write serif ${own.trim() ? 'is-on' : ''}`}
                  />
                  {detectCrisis(own) && (
                    <div className="mt-4">
                      <CrisisCard />
                    </div>
                  )}
                  <motion.h3 variants={stIn} className="mt-10 text-[1.7rem] leading-tight">
                    When will you do it?
                  </motion.h3>
                  <motion.div variants={stGroup} className="st-times mt-4">
                    {WHENS.map((w, t) => (
                      <StTime key={w} k={t} on={when === w} set={() => setWhen(w)}>
                        {w}
                      </StTime>
                    ))}
                  </motion.div>
                  <motion.h3 variants={stIn} className="mt-10 text-[1.7rem] leading-tight">
                    What might get in the way?
                  </motion.h3>
                  <motion.div variants={stIn} className="st-list mt-4">
                    {BLOCKS.map((b, i) => (
                      <div key={b.t}>
                        <button
                          type="button"
                          className="st-ask"
                          aria-pressed={block === i}
                          onClick={() => {
                            setBlock(block === i ? -1 : i), buzz('tick')
                          }}
                        >
                          <span className="st-txt serif">{b.t}</span>
                          <StTick on={block === i} />
                        </button>
                        <AnimatePresence initial={false}>
                          {block === i && (
                            <motion.div
                              key={'plan'}
                              style={{ overflow: 'hidden' }}
                              initial={{ height: 0, opacity: 0 }}
                              animate={{ height: 'auto', opacity: 1 }}
                              exit={{ height: 0, opacity: 0 }}
                              transition={reduce ? { duration: 0 } : { duration: 0.4, ease: EXHALE }}
                            >
                              <p className="st-then">
                                <span className="block text-[0.9rem] text-muted">Then:</span>
                                {b.plan}
                              </p>
                            </motion.div>
                          )}
                        </AnimatePresence>
                      </div>
                    ))}
                  </motion.div>
                </>
              )}
              {step === 6 && (
                <>
                  <H>What would you tell them?</H>
                  <P>Somewhere in Pakistan, someone feels the way you did when you opened this page. What would you want them to know? Sometimes the words we give to others are the ones we needed.</P>
                  <motion.textarea
                    variants={stIn}
                    value={note}
                    onChange={(e) => {
                      setNote(e.target.value), setKept(false)
                    }}
                    rows={5}
                    maxLength={400}
                    placeholder="You don’t have to write it well."
                    aria-label="Your words for someone else"
                    className="mt-5 w-full rounded-[1.5rem] border border-line bg-surface p-5 text-[16px] leading-relaxed focus:border-accent focus:outline-none"
                  />
                  {detectCrisis(note) ? (
                    <div className="mt-4">
                      <CrisisCard />
                    </div>
                  ) : (
                    note.trim().length > 3 && (
                      <motion.div initial={{ opacity: 0, y: reduce ? 0 : 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.45, ease: EXHALE }} className="mt-3 flex flex-wrap gap-2">
                        <button type="button" onClick={keep} disabled={kept} className={`btn btn-ghost ${kept ? 'st-on ' : ''}disabled:opacity-70`}>
                          <Ico n="hope" size={17} />
                          {kept ? 'In your hope box' : 'Keep it for my own hard days'}
                        </button>
                      </motion.div>
                    )
                  )}
                  <motion.p variants={stIn} className="mt-3 text-[0.92rem] text-muted">
                    You can skip this. Whatever you write stays on this device.
                  </motion.p>
                </>
              )}
              {step > STEPS && (
                <Done title="You have a plan." line="Do it before you feel ready. If it doesn’t happen, make it smaller and try again.">
                  <div className="w-full space-y-5 text-start">
                    <motion.div
                      initial={reduce ? false : { opacity: 0, y: 28, scale: 0.93 }}
                      animate={{ opacity: 1, y: 0, scale: 1 }}
                      transition={{ type: 'spring', stiffness: 150, damping: 14, delay: 1.1 }}
                      className="rounded-[1.5rem] bg-accent p-6 text-on-accent"
                    >
                      <p className="opacity-80">{when}</p>
                      <p className="serif mt-1 text-[1.7rem] leading-snug">{thing}</p>
                      {block >= 0 && <p className="mt-3 text-[0.97rem] opacity-90">{BLOCKS[block].plan}</p>}
                    </motion.div>
                    <div>
                      <p>And how heavy does it feel now?</p>
                      <div className="mt-2 flex items-center gap-4">
                        <BuddyFace size={58} still exact force={face(after)} />
                        <input
                          type="range"
                          min={0}
                          max={10}
                          value={after}
                          onChange={(e) => setAfter(+e.target.value)}
                          aria-label="How heavy does it feel now, from 0 to 10"
                          className="st-range"
                          style={{ '--v': after } as any}
                          data-noswipe
                        />
                        <span className="font-mono">{after}</span>
                      </div>
                      <p className="mt-2 text-[0.95rem] text-muted">
                        {after < before
                          ? 'A little lighter. Even one point counts.'
                          : after >= 8
                          ? 'Still heavy, and that is not your fault. Please talk to someone today as well.'
                          : 'It may not shift today. The change usually comes after the doing.'}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      navigator.clipboard
                        ?.writeText(plan)
                        .then(() => {
                          setCopied(true), buzz('done')
                        })
                        .catch(() => {})
                    }}
                    className="btn btn-accent"
                  >
                    <Copy size={16} />
                    {copied ? 'Copied' : 'Copy my plan'}
                  </button>
                  {after >= 8 ? (
                    <button type="button" onClick={e} className="btn btn-alert">
                      Talk to someone
                    </button>
                  ) : (
                    <Link to="/community" className="btn btn-ghost no-underline">
                      Leave a lantern for someone
                    </Link>
                  )}
                </Done>
              )}
            </motion.div>
          </AnimatePresence>
          {step > 0 && step <= STEPS && (
            <div className="mt-8 flex items-center justify-between">
              <button type="button" onClick={() => go(step - 1)} className="btn btn-ghost st-back">
                <ChevronLeft size={16} className="rtl:rotate-180" />
                Back
              </button>
              <button type="button" onClick={() => go(step + 1)} disabled={!can} className="btn btn-accent st-go h-12 px-7 disabled:opacity-40">
                {step === STEPS ? 'See my plan' : 'Go on'}
                <ArrowRight size={16} className="rtl:rotate-180" />
              </button>
            </div>
          )}
        </div>
      </div>
      <NextRoom from="/sitting" />
    </div>
  )
}
