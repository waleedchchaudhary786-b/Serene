/* Calming sound, made live with Web Audio: no files, no data. It lives here and not in the toolkit page, so it carries on
   while you read another room, and it introduces itself to the phone: the lock screen, the notification shade, and on an
   iPhone the Dynamic Island, can all show it, pause it and change it. */
import { useSyncExternalStore } from 'react'
import { t } from '../i18n/translate'

export type Mode = 'rain' | 'waves' | 'brown'
export const MODES: Record<Mode, { t: string; s: string }> = {
  rain: { t: 'Soft rain', s: 'Steady, bright and gentle. Masks traffic and voices.' },
  waves: { t: 'Slow waves', s: 'Rises and falls about every eight seconds. Breathe with it.' },
  brown: { t: 'Deep hum', s: 'Low and warm, like a distant fan. Good for sleep.' },
}
const ORDER = Object.keys(MODES) as Mode[]

/** `live`: a sound has been started and not closed; `on`: it can be heard right now; `end`: when the sleep timer stops it. */
export type Sound = { mode: Mode; live: boolean; on: boolean; vol: number; timer: number; end: number }
let s: Sound = { mode: 'rain', live: false, on: false, vol: 0.5, timer: 0, end: 0 }
const subs = new Set<() => void>()
const set = (p: Partial<Sound>) => { s = { ...s, ...p }; tellPhone(); subs.forEach((f) => f()) }
export const getSound = () => s
export const useSound = () => useSyncExternalStore((f) => { subs.add(f); return () => subs.delete(f) }, () => s, () => s)

let ctx: AudioContext | null = null
let n: { src: AudioBufferSourceNode; master: GainNode; lfo?: OscillatorNode; an: AnalyserNode } | null = null
let clock = 0
const FADE = 30 // the last half minute of the sleep timer, in seconds

/** How loud each band is now, for the moving bars. */
export function levels(into: Uint8Array<ArrayBuffer>) { if (!n) return false; n.an.getByteFrequencyData(into); return true }

/** Sets the loudness now, and writes the fade at the end of the sleep timer straight into the sound itself, so it still
    happens on time when the phone is asleep and the page's own clocks are slowed down. */
function shape(ease = 0.25) {
  if (!n || !ctx) return
  const now = ctx.currentTime, g = n.master.gain
  g.cancelScheduledValues(now); g.setTargetAtTime(s.vol, now, ease)
  if (s.end) { const left = Math.max(0, (s.end - Date.now()) / 1000); g.setTargetAtTime(0, now + Math.max(0, left - FADE), Math.min(FADE, left) / 4) }
}

function make(m: Mode) {
  const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
  if (!ctx) ctx = new AC()
  const c = ctx; c.resume()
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
  src.start()
  return { src, master, lfo, an }
}
function hush(slow = 0.4) {
  const old = n; n = null
  if (!old || !ctx) return
  const now = ctx.currentTime
  old.master.gain.cancelScheduledValues(now); old.master.gain.setTargetAtTime(0, now, slow)
  setTimeout(() => { try { old.src.stop(); old.lfo?.stop(); old.an.disconnect() } catch { /* already stopped */ } }, slow * 4000)
}

export function play(mode: Mode = s.mode) {
  hush()
  n = make(mode)
  // a paused sleep timer starts its count again from the top
  set({ mode, live: true, on: true, end: s.timer ? (s.end > Date.now() ? s.end : Date.now() + s.timer * 60000) : 0 })
  shape(0.6); anchor(true)
  clearInterval(clock); clock = window.setInterval(() => { if (s.end && Date.now() >= s.end) close() }, 1000)
}
export function pause() { hush(); clearInterval(clock); set({ on: false, end: 0 }); anchor(false) }
export function close() { hush(); clearInterval(clock); set({ on: false, live: false, end: 0, timer: 0 }); anchor(false) }
export const toggle = () => (s.on ? pause() : play())
export const step = (d: number) => pick(ORDER[(ORDER.indexOf(s.mode) + d + ORDER.length) % ORDER.length])
export function pick(mode: Mode) { if (s.on) play(mode); else set({ mode }) }
export function setVol(vol: number) { set({ vol }); shape() }
export function setTimer(timer: number) { set({ timer, end: timer && s.on ? Date.now() + timer * 60000 : 0 }); shape() }

/* ── telling the phone ─────────────────────────────────────
   Phones only offer their own controls to a real audio element, not to Web Audio. So a silent one plays alongside,
   carrying the name of the sound and its buttons. */
let tag: HTMLAudioElement | null = null
function anchor(on: boolean) {
  try {
    if (!tag) {
      if (!on) return
      const rate = 8000, len = rate * 12, b = new Uint8Array(44 + len).fill(128), v = new DataView(b.buffer)
      const word = (at: number, w: string) => [...w].forEach((c, i) => v.setUint8(at + i, c.charCodeAt(0)))
      word(0, 'RIFF'); v.setUint32(4, 36 + len, true); word(8, 'WAVEfmt '); v.setUint32(16, 16, true); v.setUint16(20, 1, true); v.setUint16(22, 1, true)
      v.setUint32(24, rate, true); v.setUint32(28, rate, true); v.setUint16(32, 1, true); v.setUint16(34, 8, true); word(36, 'data'); v.setUint32(40, len, true)
      tag = new Audio(URL.createObjectURL(new Blob([b], { type: 'audio/wav' }))); tag.loop = true
      // iPhones: this is sound to listen to, so it may carry on with the screen off
      const a = (navigator as Navigator & { audioSession?: { type: string } }).audioSession; if (a) a.type = 'playback'
    }
    if (on) tag.play().catch(() => {}); else tag.pause()
  } catch { /* the sound itself still plays */ }
}
function tellPhone() {
  if (typeof navigator === 'undefined' || !('mediaSession' in navigator)) return
  const m = navigator.mediaSession
  try {
    if (!s.live) { m.metadata = null; m.playbackState = 'none'; return }
    const say = (x: string) => (document.documentElement.lang === 'ur' && t(x)) || x
    const icon = (file: string, size: number) => ({ src: new URL(`${import.meta.env.BASE_URL}icons/${file}`, document.baseURI).href, sizes: `${size}x${size}`, type: file.endsWith('png') ? 'image/png' : 'image/webp' })
    m.metadata = new MediaMetadata({ title: say(MODES[s.mode].t), artist: 'Serene', artwork: [icon('apple-touch-icon.png', 180), icon('icon-512.webp', 512)] })
    m.playbackState = s.on ? 'playing' : 'paused'
    const on = (a: MediaSessionAction, f: () => void) => { try { m.setActionHandler(a, f) } catch { /* not on this phone */ } }
    on('play', () => play()); on('pause', pause); on('stop', close); on('nexttrack', () => step(1)); on('previoustrack', () => step(-1))
    // with a sleep timer, the phone draws how far through the night you are
    if (s.end) { const d = s.timer * 60; m.setPositionState({ duration: d, playbackRate: 1, position: Math.min(d, Math.max(0, d - (s.end - Date.now()) / 1000)) }) } else m.setPositionState()
  } catch { /* an older browser: the page's own controls are enough */ }
}
