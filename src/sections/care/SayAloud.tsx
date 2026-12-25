import { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'motion/react'
import { SourceTag } from '../../components/SourceTag'
import { EXHALE } from '../../utils/motion'
import { buzz, holdAwake } from '../../native'
import { markShowedUp } from '../../services/care'

/* For people who find writing hard, or are tired of typing: say it to a lantern, then let the lantern go. Nothing is ever
   recorded. If the phone allows the microphone, only its loudness is read, live, to make the flame lean and brighten. */
type Step = 'idle' | 'on' | 'gone'
const clock = (s: number) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`

export function SayAloud() {
  const [step, setStep] = useState<Step>('idle'), [t, setT] = useState(0), [mic, setMic] = useState(false)
  const art = useRef<HTMLDivElement>(null), off = useRef<() => void>(() => {}), still = useReducedMotion()
  const stop = () => { off.current(); off.current = () => {}; holdAwake(false); art.current?.style.setProperty('--loud', '0') }
  useEffect(() => stop, []) // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => { if (step !== 'on') return; const i = setInterval(() => setT((x) => x + 1), 1000); return () => clearInterval(i) }, [step])

  const begin = async () => {
    setT(0); setStep('on'); setMic(false); holdAwake(true); buzz('latch')
    try {
      const s = await navigator.mediaDevices.getUserMedia({ audio: true }), C = window.AudioContext || (window as any).webkitAudioContext, ctx = new C(), an = ctx.createAnalyser()
      an.fftSize = 512; ctx.createMediaStreamSource(s).connect(an); setMic(true)
      const d = new Uint8Array(an.fftSize); let id = 0, v = 0
      const tick = () => { an.getByteTimeDomainData(d); let m = 0; for (const x of d) m += (x - 128) ** 2; v += (Math.min(1, Math.sqrt(m / d.length) / 26) - v) * 0.18; art.current?.style.setProperty('--loud', v.toFixed(3)); id = requestAnimationFrame(tick) }
      tick(); off.current = () => { cancelAnimationFrame(id); s.getTracks().forEach((k) => k.stop()); void ctx.close() }
    } catch { /* no microphone here: the lantern still listens in its own way */ }
  }
  const letGo = () => { stop(); setStep('gone'); buzz('done'); markShowedUp('journal') }
  return (
    <section id="say-h" className="mx-auto max-w-[84rem] scroll-mt-28 px-5 py-14" aria-labelledby="aloud-h">
      <div className="sa" data-step={step}>
        <div ref={art} className="sa-art" aria-hidden="true">
          <svg viewBox="0 0 400 300" preserveAspectRatio="xMidYMax slice">
            {[[40, 40], [92, 74], [138, 28], [262, 46], [318, 82], [360, 34], [214, 20], [22, 104], [386, 112]].map(([x, y], i) => <circle key={x} cx={x} cy={y} r={i % 3 ? 1.2 : 1.9} fill="#f3ead2" opacity=".75" />)}
            <path d="M-700 236C-520 176 -300 252 0 214C60 186 128 198 190 210S310 200 400 182C560 150 760 210 1000 186V300H-700Z" fill="#2c3c60" />
            <g className="sa-lamp"><circle className="sa-glow" cx="200" cy="160" r="84" fill="#f7c873" /><circle className="sa-glow sa-g2" cx="200" cy="160" r="52" fill="#f7c873" />
              <path d="M170 196C164 168 152 146 156 124C159 106 178 100 200 100S241 106 244 124C248 146 236 168 230 196Q200 204 170 196Z" fill="#f0a262" /><path d="M184 101C173 112 170 150 184 198M216 101C227 112 230 150 216 198" fill="none" stroke="#a8562c" strokeWidth="1.500" opacity=".5" />
              <ellipse cx="200" cy="197" rx="30" ry="5" fill="#7c4323" /><path className="sa-flame" d="M200 156C210 170 211 186 200 192C189 186 190 170 200 156Z" fill="#fff0c9" /></g>
            <path d="M-700 262C-480 214 -260 276 0 250C80 226 150 246 222 240S330 226 400 236C600 256 780 220 1000 240V300H-700Z" fill="#17223c" />
            {/* someone sitting on the hill with it */}
            <g className="sa-me"><path d="M96 250C94 232 104 222 118 222S142 232 140 250Q118 256 96 250Z" fill="#e8955a" /><circle cx="118" cy="211" r="11" fill="#2a1f1c" /></g>
          </svg>
        </div>
        <div className="sa-in">
          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={step} initial={{ opacity: 0, y: still ? 0 : 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, transition: { duration: 0.15 } }} transition={{ duration: 0.5, ease: EXHALE }}>
              {step === 'idle' && <>
                <h2 id="aloud-h">Rather say it than write it?</h2>
                <p>Tell the lantern, in any language, as quietly as you need to. Then let it go. Nothing is recorded.</p>
                <button type="button" onClick={begin} className="btn sa-go">Start talking to it</button>
                <p className="sa-src">Across 146 studies, putting hard things into words helped a little on average. Most asked people to write. <SourceTag ids={['disclosure']} tone="inherit" /></p>
              </>}
              {step === 'on' && <>
                <h2 id="aloud-h" aria-live="polite">{t < 6 ? 'It’s listening.' : t < 45 ? 'Take your time.' : 'Say all of it, or stop here.'}</h2>
                <p>{mic ? 'The flame moves with your voice. Your words are not kept.' : 'Speak or whisper. Nothing is recorded.'}</p>
                <div className="flex items-center gap-4"><button type="button" onClick={letGo} className="btn sa-go">Let it go</button><span className="sa-t" data-no-tr aria-hidden="true">{clock(t)}</span></div>
              </>}
              {step === 'gone' && <>
                <h2 id="aloud-h">It’s out of your chest now.</h2>
                <p>Nothing was kept. If it still feels heavy, a person can carry some of it with you.</p>
                <div className="flex flex-wrap gap-2"><button type="button" onClick={begin} className="btn sa-go">There’s more</button><button type="button" onClick={() => setStep('idle')} className="btn sa-end">That’s enough</button></div>
              </>}
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
