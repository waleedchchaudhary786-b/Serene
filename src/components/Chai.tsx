import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, animate, motion, useMotionValue, useReducedMotion, useTransform, type AnimationPlaybackControls, type MotionValue } from 'motion/react'
import { Link } from 'react-router-dom'
import { Sheet } from './Sheet'
import { SourceTag } from './SourceTag'
import { CrisisCard } from './CrisisCard'
import { EXHALE } from '../utils/motion'
import { buzz, holdAwake } from '../native'
import { local } from '../services/store'
import { practise } from '../services/practice'

/* One cup of chai: ten minutes between an urge and what you do about it. The milk rises in the pan the way an urge rises,
   and drops when the flame is turned down. If it boils over, nothing is lost: it settles, as they do. */
type Stage = { at: number; k: 'water' | 'patti' | 'milk' | 'boil' | 'pour' | 'sip'; t: string; d: string; act?: string }
const STAGES: Stage[] = [
  { at: 0, k: 'water', t: 'Put the water on.', d: 'You don’t have to decide anything yet. Only this.', act: 'Pour the water' },
  { at: 50, k: 'patti', t: 'Add the leaves.', d: 'Watch the colour spread. Notice where in your body the urge is sitting.', act: 'Add the leaves' },
  { at: 130, k: 'milk', t: 'Pour in the milk.', d: 'Slowly. Let your breath out for as long as you pour.', act: 'Pour the milk' },
  { at: 210, k: 'boil', t: 'Here it comes, rising.', d: 'So does the urge. You don’t have to fight it. Turn the flame down, and watch it drop.', act: 'Turn the flame down' },
  { at: 470, k: 'pour', t: 'Pour it out.', d: 'Hold the cup in both hands. Feel how warm it is.', act: 'Fill the cup' },
  { at: 520, k: 'sip', t: 'Small sips.', d: 'Look back over the last few minutes. It was here the whole time, and so were you.' },
]
const TOTAL = 600
const WHAT = ['A smoke or a vape', 'A message I’ll regret', 'Shouting at someone', 'Spending or scrolling', 'Something else', 'Hurting myself'] as const
const MEANWHILE = ['Put it in another room', 'Stand at the open door', 'Wash the cups in the sink', 'Say a line or a dua you love', 'Message one person “hi”']

function Kitchen({ stage, rise, low, still, onTurn }: { stage: number; rise: MotionValue<number>; low: boolean; still: boolean; onTurn: () => void }) {
  const tea = ['#a9c9c9', '#a9c9c9', '#9a4a22', '#c08552', '#c08552', '#c08552'][stage] ?? '#c08552', full = stage >= 5
  const foamY = useTransform(rise, [0, 1], [0.05, 1]), foamO = useTransform(rise, [0, 0.12, 1], [0, 0.95, 1])
  const go = (duration = 1.4) => (still ? { duration: 0 } : { duration, ease: EXHALE })
  return (
    <svg viewBox="0 0 340 262" className={`block w-full ${still ? '' : 'ch-on'}`} aria-hidden="true">
      <rect width="340" height="262" fill="#c98f62" /><path d="M0 0H340V26H0Z" fill="#b57c51" />
      <clipPath id="ch-w"><path d="M26 132V74C26 48 46 38 64 24C82 38 102 48 102 74V132Z" /></clipPath>
      <g clipPath="url(#ch-w)"><motion.rect x="20" y="16" width="90" height="124" initial={false} animate={{ fill: ['#e9a56f', '#d98c62', '#a8675e', '#66506a', '#3d4263', '#2c3654'][stage] }} transition={go(6)} />
        <motion.circle cx="76" r="12" fill="#fbe3b8" initial={false} animate={{ cy: 64 + stage * 13 }} transition={go(6)} /><motion.g fill="#fff6e4" initial={false} animate={{ opacity: stage > 2 ? 0.9 : 0 }} transition={go(3)}><circle cx="44" cy="60" r="1.5" /><circle cx="62" cy="46" r="1.2" /><circle cx="88" cy="70" r="1.4" /><circle cx="52" cy="84" r="1" /></motion.g>
        <path d="M14 116C36 102 60 112 78 108S104 102 116 106V140H14Z" fill="#2f5d50" /></g>
      <path d="M26 132V74C26 48 46 38 64 24C82 38 102 48 102 74V132Z" fill="none" stroke="#f3e2c4" strokeWidth="5" strokeLinejoin="round" /><path d="M18 134H110" stroke="#f3e2c4" strokeWidth="6" strokeLinecap="round" />
      {/* the shelf: leaves, sugar, cardamom */}
      <path d="M208 74H324" stroke="#8a5a2b" strokeWidth="7" strokeLinecap="round" />
      {([[222, '#7a3426'], [252, '#f3ecdf'], [282, '#4e7565']] as const).map(([x, c]) => <g key={x}><rect x={x} y="40" width="22" height="30" rx="5" fill="#fff6e4" fillOpacity=".55" /><rect x={x + 2} y="52" width="18" height="16" rx="3" fill={c} /><rect x={x + 1} y="34" width="20" height="8" rx="3" fill="#8f3f27" /></g>)}
      {/* counter and stove */}
      <rect y="206" width="340" height="56" fill="#8a5a2b" /><rect y="206" width="340" height="7" fill="#a8723c" /><rect x="94" y="192" width="152" height="40" rx="9" fill="#2b3a36" /><path d="M118 190H222" stroke="#1a2421" strokeWidth="6" strokeLinecap="round" />
      {[136, 154, 170, 186, 204].map((x, i) => <motion.g key={x} initial={false} animate={{ scale: low ? 0.5 : 1 }} transition={go(0.6)} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }}><path className="ch-flame" style={{ animationDelay: `${i * -0.23}s` }} d={`M${x} 190q-7 -7 0 -19q7 12 0 19z`} fill={i % 2 ? '#f6a862' : '#fbd38f'} /></motion.g>)}
      {/* the knob does the same as the button */}
      <g onClick={onTurn} className="cursor-pointer"><circle cx="170" cy="215" r="22" fill="transparent" /><circle cx="170" cy="213" r="10" fill="#f3ecdf" /><g transform="translate(170 213)"><motion.path d="M0 0V-8" stroke="#b04a2e" strokeWidth="3.4" strokeLinecap="round" initial={false} animate={{ rotate: low ? -70 : 40 }} transition={go(0.5)} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }} /></g></g>
      {/* the pan */}
      <g><path d="M226 134q34 -5 40 3" fill="none" stroke="#5b3b2a" strokeWidth="8" strokeLinecap="round" /><path d="M112 126C112 164 124 172 170 172S228 164 228 126Z" fill="#8fa09a" /><path d="M126 134C128 160 138 166 160 167" fill="none" stroke="#c9d3c6" strokeWidth="5" strokeLinecap="round" opacity=".7" />
        <ellipse cx="170" cy="126" rx="58" ry="13" fill="#6f807a" /><motion.ellipse cx="170" cy="128" rx="52" ry="9.5" initial={false} animate={{ fill: tea, opacity: stage > 0 ? 1 : 0, scale: full ? 0.8 : 1 }} transition={go(2)} style={{ transformBox: 'fill-box', transformOrigin: '50% 50%' }} />
        <motion.path d="M116 130C112 104 122 92 138 94C144 78 164 74 174 84C190 72 208 82 208 96C222 96 228 110 224 130C206 140 134 140 116 130Z" fill="#f1dcc0" style={{ scaleY: foamY, opacity: foamO, transformBox: 'fill-box', transformOrigin: '50% 100%' }} />
        <path d="M112 126C112 134 138 139 170 139S228 134 228 126" fill="none" stroke="#a9b8b2" strokeWidth="4" />
      </g>
      <g fill="none" stroke="#fff6e4" strokeWidth="4" strokeLinecap="round" opacity={stage > 1 ? 0.65 : 0} className="transition-opacity duration-1000">{[148, 170, 192].map((x, i) => <path key={x} className="ch-steam" style={{ animationDelay: `${i * -1.3}s` }} d={`M${x} 92q-8 -11 0 -22t0 -22`} />)}</g>
      {/* the cup */}
      <g transform="translate(272 172)"><ellipse cx="22" cy="37" rx="30" ry="5" fill="#f3e2c4" /><path d="M4 4H40L35 32Q34 35 30 35H14Q10 35 9 32Z" fill="#fff8ea" /><path d="M39 10q13 0 11 10q-2 8 -14 7" fill="none" stroke="#fff8ea" strokeWidth="4" /><motion.path d="M7 9H37L34 20H10Z" fill="#c08552" initial={false} animate={{ scaleY: full ? 1 : 0 }} transition={go(2)} style={{ transformBox: 'fill-box', transformOrigin: '50% 100%' }} />
        {full && <g fill="none" stroke="#fff6e4" strokeWidth="3" strokeLinecap="round" opacity=".7"><path className="ch-steam" d="M16 -4q-6 -8 0 -16" /><path className="ch-steam" style={{ animationDelay: '-1.5s' }} d="M28 -4q-6 -8 0 -16" /></g>}</g>
    </svg>
  )
}

function Strength({ v, set, label }: { v: number; set: (n: number) => void; label: string }) {
  return (
    <label className="block"><span className="flex items-baseline justify-between gap-3"><span>{label}</span><span className="serif text-[1.6rem] tabular-nums text-[#f6c890]">{v}/10</span></span>
      <input type="range" min={0} max={10} value={v} onChange={(e) => set(+e.target.value)} className="mt-1 w-full accent-[#e8955a]" /></label>
  )
}

export function Chai({ open, onClose }: { open: boolean; onClose: () => void }) {
  const reduce = !!useReducedMotion()
  const [step, setStep] = useState<'ask' | 'brew' | 'end'>('ask')
  const [what, setWhat] = useState<number | null>(null)
  const [before, setBefore] = useState(7), [after, setAfter] = useState<number | null>(null)
  const [sec, setSec] = useState(0), [stage, setStage] = useState(0)
  const [low, setLow] = useState(false), [spilt, setSpilt] = useState(0), [did, setDid] = useState<string[]>([])
  const rise = useMotionValue(0), run = useRef<AnimationPlaybackControls | null>(null), began = useRef(0), wait = useRef(0)
  const hurt = what === 5, S = STAGES[stage]

  useEffect(() => { if (open) { setStep('ask'); setWhat(null); setBefore(7); setAfter(null); setSec(0); setStage(0); setDid([]); setSpilt(0); setLow(false); rise.set(0) } }, [open, rise])
  // the clock goes by the time of day, so it stays right when the phone is locked or another app is open
  useEffect(() => {
    if (!open || step !== 'brew') return
    const f = () => { const s = Math.min(TOTAL, (Date.now() - began.current) / 1000); setSec(s); if (s >= TOTAL) finish() }
    f(); const id = setInterval(f, 500); holdAwake(true)
    return () => { clearInterval(id); holdAwake(false) }
  }, [open, step]) // eslint-disable-line react-hooks/exhaustive-deps
  // each stage comes when it is time, or sooner if you do it yourself
  const due = STAGES.reduce((n, s, i) => (sec >= s.at ? i : n), 0)
  useEffect(() => { if (step === 'brew' && due > stage) { setStage(due); buzz('nudge') } }, [due]) // eslint-disable-line react-hooks/exhaustive-deps
  // the milk comes up by itself, every time
  const climb = () => { run.current?.stop(); setLow(false); run.current = animate(rise, 1, { duration: reduce ? 0.01 : 24, ease: [0.5, 0, 0.9, 0.7], onComplete: () => { setSpilt((n) => n + 1); buzz('heart'); drop(false) } }) }
  const drop = (mine: boolean) => { run.current?.stop(); clearTimeout(wait.current); setLow(true); if (mine) buzz('out'); run.current = animate(rise, 0.06, { duration: reduce ? 0.01 : 2.2, ease: EXHALE }); wait.current = window.setTimeout(climb, 9000) }
  const boiling = open && step === 'brew' && S.k === 'boil'
  useEffect(() => {
    if (!boiling) { run.current?.stop(); clearTimeout(wait.current); if (rise.get() > 0) animate(rise, 0, { duration: 1.2 }); return }
    climb(); return () => { run.current?.stop(); clearTimeout(wait.current) }
  }, [boiling]) // eslint-disable-line react-hooks/exhaustive-deps

  const begin = () => { began.current = Date.now(); setSec(0); setStage(0); setStep('brew'); buzz('in') }
  const act = () => { if (S.k === 'boil') { drop(true); return } if (stage < STAGES.length - 1) { setStage(stage + 1); buzz('latch') } }
  const finish = () => { setStep('end'); buzz('done'); practise('tool'); local.set('chai-cups', local.get('chai-cups', 0) + 1) }
  const left = Math.max(0, TOTAL - sec), clock = `${Math.floor(left / 60)}:${String(Math.floor(left % 60)).padStart(2, '0')}`
  const ghost = 'btn border border-[#ece6d2]/30 text-[#ece6d2]'

  return (
    <Sheet open={open} onClose={onClose} id="chai" tone="night" bare label={<>Ten minutes, one urge</>} title={step === 'end' ? <>You <span className="ital">stayed.</span></> : <>One cup of <span className="ital">chai.</span></>}>
      <AnimatePresence mode="wait" initial={false}>
        {step === 'ask' && (
          <motion.div key="ask" exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.3 }}>
            <p className="text-[1.05rem] text-[#ece6d2]/85">About to do something you may regret? Don’t say no to it. Say “after this cup.” Most cravings last only a few minutes. <SourceTag ids={['nhsCravings', 'urgeSurf']} tone="inherit" /></p>
            <p className="mt-5 font-semibold">What are you sitting out?</p>
            <div className="mt-2 flex flex-wrap gap-2">{WHAT.map((w, i) => <button key={w} type="button" aria-pressed={what === i} onClick={() => { setWhat(i); buzz('tick') }} className={`tap rounded-full border px-4 py-2 text-[0.97rem] transition-colors duration-300 ${what === i ? 'border-[#e8955a] bg-[#e8955a] text-[#1b120c]' : 'border-[#ece6d2]/25'}`}>{w}</button>)}</div>
            <AnimatePresence>{hurt && <motion.div key="c" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} className="overflow-hidden"><div className="pt-4 text-ink"><CrisisCard /></div><p className="mt-3 text-[1rem]">Please don’t sit with this one alone. Call or message someone first, and keep this open beside you while you do.</p></motion.div>}</AnimatePresence>
            <div className="mt-5"><Strength v={before} set={setBefore} label="How strong is it right now?" /></div>
            <button type="button" onClick={begin} className="btn mt-5 h-14 w-full bg-[#e8955a] text-base text-[#1b120c]">Put the pan on</button>
          </motion.div>
        )}
        {step === 'brew' && (
          <motion.div key="brew" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.5 }}>
            <div className="overflow-hidden rounded-[1.4rem]"><Kitchen stage={stage} rise={rise} low={low} still={reduce} onTurn={() => S.k === 'boil' && act()} /></div>
            <div className="mt-3 flex items-center gap-3" aria-hidden="true"><span className="h-1.5 flex-1 overflow-hidden rounded-full bg-[#ece6d2]/15"><span className="block h-full origin-left rounded-full bg-[#e8955a] rtl:origin-right" style={{ transform: `scaleX(${sec / TOTAL})`, transition: 'transform .5s linear' }} /></span><span className="font-mono text-[0.85rem] tabular-nums text-[#ece6d2]/75">{clock}</span></div>
            <div className="min-h-[7.4rem] pt-3 pb-3" aria-live="polite">
              <AnimatePresence mode="wait"><motion.div key={stage} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.45, ease: EXHALE }}>
                <p className="serif text-[1.6rem] leading-tight">{S.t}</p><p className="mt-1.5 text-[1.02rem] text-[#ece6d2]/85">{S.d}</p>
              </motion.div></AnimatePresence>
            </div>
            {S.act && <button type="button" onClick={act} className="btn h-14 w-full bg-[#e8955a] text-base text-[#1b120c]">{S.act}</button>}
            {S.k === 'boil' && <>
              <p className="mt-2 min-h-[1.5rem] text-center text-[0.92rem] text-[#ece6d2]/70">{spilt > 0 ? 'It boiled over. That happens. See, it settles anyway.' : ''}</p>
              <p className="mt-2 text-[0.95rem] font-semibold">While it simmers</p>
              <div className="mt-2 flex flex-wrap gap-2">{MEANWHILE.map((m) => { const on = did.includes(m); return <button key={m} type="button" aria-pressed={on} onClick={() => { setDid((d) => (on ? d.filter((x) => x !== m) : [...d, m])); buzz('snap') }} className={`tap rounded-full border px-4 py-2 text-[0.93rem] transition-colors duration-300 ${on ? 'border-[#8fb5a0] bg-[#2f5d50]' : 'border-[#ece6d2]/25'}`}>{on ? '✓ ' : ''}<span>{m}</span></button> })}</div>
            </>}
            <div className="mt-4 flex flex-wrap justify-between gap-2">
              {hurt ? <Link to="/safe" onClick={onClose} className="btn btn-alert no-underline">Reach someone now</Link> : <Link to="/helplines" onClick={onClose} className={`${ghost} no-underline`}>I’d rather talk to someone</Link>}
              <button type="button" onClick={finish} className={ghost}>It has passed</button>
            </div>
          </motion.div>
        )}
        {step === 'end' && (
          <motion.div key="end" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, ease: EXHALE }}>
            <div className="overflow-hidden rounded-[1.4rem]"><Kitchen stage={5} rise={rise} low still={reduce} onTurn={() => {}} /></div>
            <div className="mt-4"><Strength v={after ?? before} set={setAfter} label="And how strong is it now?" /></div>
            <p className="serif mt-4 text-[1.4rem] leading-snug" aria-live="polite">{after === null ? 'Move the dot to where it is.' : after < before ? 'It came down, and you didn’t have to win. You only had to wait.' : 'It is still here. That’s all right. Make another cup, or let a person sit with you.'}</p>
            {hurt && <div className="mt-4 text-ink"><CrisisCard /></div>}
            <div className="mt-5 flex flex-wrap gap-2"><button type="button" onClick={onClose} className="btn bg-[#e8955a] text-[#1b120c]">Done</button><button type="button" onClick={() => { setBefore(after ?? before); setAfter(null); begin() }} className={ghost}>Another cup</button>{after !== null && after >= before && <Link to="/helplines" onClick={onClose} className={`${ghost} no-underline`}>Talk to someone</Link>}</div>
          </motion.div>
        )}
      </AnimatePresence>
    </Sheet>
  )
}
