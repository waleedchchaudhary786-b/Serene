import { LIQUID } from '../utils/motion'
import { useEffect, useRef, useState } from 'react'
import { motion } from 'motion/react'
import { Play, Pause } from 'lucide-react'

type Mode = 'rain' | 'waves' | 'brown'
const MODES: Record<Mode, { t: string; s: string }> = {
  rain: { t: 'Soft rain', s: 'Steady, bright and gentle. Masks traffic and voices.' },
  waves: { t: 'Slow waves', s: 'Rises and falls about every eight seconds. Breathe with it.' },
  brown: { t: 'Deep hum', s: 'Low and warm, like a distant fan. Good for sleep.' },
}
const TIMERS = [0, 15, 30, 60]

/** Calming sound made live in the browser with Web Audio. No files, no data. */
export function Soundscape() {
  const [mode, setMode] = useState<Mode>('rain')
  const [on, setOn] = useState(false)
  const [vol, setVol] = useState(0.5)
  const [timer, setTimer] = useState(0)
  const [left, setLeft] = useState(0)
  const ctx = useRef<AudioContext | null>(null)
  const nodes = useRef<{ src: AudioBufferSourceNode; gain: GainNode; master: GainNode; lfo?: OscillatorNode; an: AnalyserNode } | null>(null)
  const bars = useRef<HTMLDivElement>(null)

  const stop = () => {
    const n = nodes.current; if (!n || !ctx.current) return
    const t = ctx.current.currentTime
    n.master.gain.cancelScheduledValues(t); n.master.gain.setTargetAtTime(0, t, 0.4)
    setTimeout(() => { try { n.src.stop(); n.lfo?.stop() } catch { /* already stopped */ } }, 1500)
    nodes.current = null; setOn(false)
  }

  const start = (m: Mode) => {
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!ctx.current) ctx.current = new AC()
    const c = ctx.current; c.resume()
    const len = c.sampleRate * 4, buf = c.createBuffer(2, len, c.sampleRate)
    for (let ch = 0; ch < 2; ch++) {
      const d = buf.getChannelData(ch); let last = 0
      for (let i = 0; i < len; i++) {
        const w = Math.random() * 2 - 1
        if (m === 'rain') d[i] = w * 0.5 + (Math.random() < 0.0009 ? (Math.random() - 0.5) * 1.4 : 0)
        else { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.4 }
      }
    }
    const src = c.createBufferSource(); src.buffer = buf; src.loop = true
    const filter = c.createBiquadFilter()
    filter.type = m === 'rain' ? 'bandpass' : 'lowpass'; filter.frequency.value = m === 'rain' ? 1800 : m === 'waves' ? 700 : 420; filter.Q.value = m === 'rain' ? 0.4 : 0.7
    const gain = c.createGain(); gain.gain.value = 1
    const master = c.createGain(); master.gain.value = 0
    const an = c.createAnalyser(); an.fftSize = 64
    src.connect(filter).connect(gain).connect(master).connect(an).connect(c.destination)
    let lfo: OscillatorNode | undefined
    if (m === 'waves') {
      lfo = c.createOscillator(); lfo.frequency.value = 0.12
      const depth = c.createGain(); depth.gain.value = 0.7
      lfo.connect(depth).connect(gain.gain); gain.gain.value = 0.85; lfo.start()
    }
    src.start(); master.gain.setTargetAtTime(vol, c.currentTime, 0.6)
    nodes.current = { src, gain, master, lfo, an }; setOn(true)
  }

  useEffect(() => { if (nodes.current && ctx.current) nodes.current.master.gain.setTargetAtTime(vol, ctx.current.currentTime, 0.2) }, [vol])
  useEffect(() => () => { stop(); ctx.current?.close() }, [])

  // live visualiser
  useEffect(() => {
    if (!on) return
    let id = 0
    const data = new Uint8Array(32)
    const tick = () => {
      const n = nodes.current; const el = bars.current
      if (n && el) { n.an.getByteFrequencyData(data); [...el.children].forEach((b, i) => { (b as HTMLElement).style.transform = `scaleY(${0.08 + (data[i % 16] / 255) * 1.1})` }) }
      id = requestAnimationFrame(tick)
    }
    id = requestAnimationFrame(tick)
    return () => cancelAnimationFrame(id)
  }, [on])

  // sleep timer with a slow fade
  useEffect(() => {
    if (!on || !timer) { setLeft(0); return }
    const end = Date.now() + timer * 60000
    const id = setInterval(() => {
      const r = Math.max(0, end - Date.now()); setLeft(r)
      if (r <= 30000 && nodes.current && ctx.current) nodes.current.master.gain.setTargetAtTime(0, ctx.current.currentTime, 8)
      if (r === 0) stop()
    }, 1000)
    return () => clearInterval(id)
  }, [on, timer])

  const pickMode = (m: Mode) => { setMode(m); if (on) { stop(); setTimeout(() => start(m), 600) } }

  return (
    <div className="grid items-center gap-10 lg:grid-cols-[1fr_1.1fr]">
      <div>
        <div className="grid gap-2">
          {(Object.keys(MODES) as Mode[]).map((m) => (
            <button key={m} onClick={() => pickMode(m)} aria-pressed={mode === m}
              className={`tap relative overflow-hidden rounded-2xl border px-5 py-3 text-left transition-colors duration-500 ${mode === m ? 'border-transparent text-on-accent' : 'border-line bg-surface'}`}>
              {mode === m && <motion.span layoutId="snd" className="absolute inset-0 bg-accent" transition={LIQUID} />}
              <span className="relative block font-semibold">{MODES[m].t}</span><span className="relative block text-[0.9rem] opacity-80">{MODES[m].s}</span>
            </button>
          ))}
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-4">
          <button onClick={() => (on ? stop() : start(mode))} className="btn btn-accent h-14 px-7">{on ? <><Pause size={18} />Pause</> : <><Play size={18} />Play</>}</button>
          <label className="flex flex-1 items-center gap-3 text-[0.9rem] text-muted">volume
            <input type="range" min={0} max={1} step={0.05} value={vol} onChange={(e) => setVol(+e.target.value)} className="flex-1 accent-[var(--accent)]" /></label>
        </div>
        <div className="mt-5 flex flex-wrap items-center gap-2">
          <span className="label mr-1">sleep timer</span>
          {TIMERS.map((t) => <button key={t} onClick={() => setTimer(t)} className={`tap rounded-full border px-3 text-[0.88rem] ${timer === t ? 'border-accent bg-accent/15' : 'border-line'}`}>{t ? `${t} min` : 'off'}</button>)}
          {left > 0 && <span className="font-mono text-[0.85rem] text-muted">fades out in {Math.ceil(left / 60000)} min</span>}
        </div>
        <p className="mt-4 text-[0.9rem] text-muted">Made live in your browser. Headphones sound best.</p>
      </div>
      <div className="relative grid aspect-[4/3] w-full place-items-center overflow-hidden rounded-[2rem] bg-[#122321]">
        <motion.div className="absolute inset-0" animate={{ opacity: on ? 1 : 0.4 }} transition={{ duration: 1.5 }}
          style={{ background: 'radial-gradient(60% 60% at 50% 60%, rgba(127,181,163,.35), transparent 70%)' }} />
        <div ref={bars} className="relative flex h-40 items-center gap-1.5">
          {Array.from({ length: 28 }).map((_, i) => (
            <span key={i} className="block h-full w-1.5 origin-center rounded-full bg-[#cfe3da] transition-transform duration-100" style={{ transform: 'scaleY(0.08)', opacity: 0.4 + (1 - Math.abs(i - 13.5) / 14) * 0.6 }} />
          ))}
        </div>
        <p className="serif ital absolute bottom-6 text-[1.4rem] text-[#e6efe9]">{on ? MODES[mode].t : 'Press play'}</p>
      </div>
    </div>
  )
}
