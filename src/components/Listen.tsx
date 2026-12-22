import { useEffect, useRef, useState, type RefObject } from 'react'
import { Volume2, Square } from 'lucide-react'
import { useLang } from '../i18n/lang'

/* Read this page to me: for tired eyes, for people who find reading hard, and for the dark.
   It uses the voice already on the phone, so it is free and nothing is sent by Serene. The part being read glows softly.
   The button only appears when the phone has a voice for the language on screen. */
const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
const PARTS = 'h1, h2, h3, p, li'
const SKIP = '[aria-hidden="true"], [data-silent], nav, .label, .font-mono, dialog, button, a[title]'

/** Long passages are read a sentence or two at a time; some phones go silent in the middle of a long one. */
function pieces(s: string) {
  const out: string[] = []
  for (const part of s.match(/[^.!?۔؟]+[.!?۔؟”’"]*\s*/g) ?? [s]) {
    if (out.length && (out[out.length - 1] + part).length < 170) out[out.length - 1] += part
    else out.push(part)
  }
  return out.map((x) => x.trim()).filter(Boolean)
}
function words(el: Element) {
  const c = el.cloneNode(true) as Element
  c.querySelectorAll(SKIP).forEach((x) => x.remove())
  return (c.textContent ?? '').replace(/[§✦◌→←↑↓☏]/g, '').replace(/\s+/g, ' ').trim()
}

export function Listen({ target, resetKey, className = '' }: { target: RefObject<HTMLElement | null>; resetKey?: string; className?: string }) {
  const { lang } = useLang()
  const [voices, setVoices] = useState<SpeechSynthesisVoice[]>(() => synth?.getVoices() ?? [])
  const [on, setOn] = useState(false)
  const run = useRef(0)
  useEffect(() => {
    if (!synth) return
    const f = () => setVoices(synth.getVoices())
    f(); synth.addEventListener?.('voiceschanged', f)
    return () => synth.removeEventListener?.('voiceschanged', f)
  }, [])
  const stop = () => { run.current++; synth?.cancel(); document.querySelectorAll('.reading').forEach((e) => e.classList.remove('reading')); setOn(false) }
  useEffect(() => stop, [lang, resetKey]) // leaving, or changing language or guide, always ends it

  const mine = voices.filter((v) => v.lang.toLowerCase().startsWith(lang === 'ur' ? 'ur' : 'en'))
  if (!synth || !mine.length) return null
  const voice = mine.find((v) => v.localService && v.default) ?? mine.find((v) => /en[-_](GB|IN)/i.test(v.lang) && v.localService) ?? mine.find((v) => v.localService) ?? mine[0]

  const play = async () => {
    const box = target.current
    if (!box) return
    synth.cancel(); setOn(true)
    const id = ++run.current
    const parts = [...box.querySelectorAll<HTMLElement>(PARTS)].filter((e) => !e.closest(SKIP) && !e.parentElement?.closest('li, p') && e.offsetParent && e.getClientRects().length)
    // start from what is on screen now, not always from the top
    const from = Math.max(0, parts.findIndex((e) => e.getBoundingClientRect().bottom > 90))
    for (const el of parts.slice(from)) {
      const text = words(el)
      if (!/\p{L}{2}/u.test(text)) continue // section numbers and symbols say nothing
      if (run.current !== id) return
      el.classList.add('reading')
      const r = el.getBoundingClientRect()
      if (r.top < 90 || r.bottom > innerHeight - 110) el.scrollIntoView({ behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth', block: 'center' })
      for (const p of pieces(text)) {
        if (run.current !== id) break
        await new Promise<void>((ok) => {
          const u = new SpeechSynthesisUtterance(p)
          u.voice = voice; u.lang = voice.lang; u.rate = 0.94
          u.onend = () => ok(); u.onerror = () => ok()
          synth.speak(u)
        })
      }
      el.classList.remove('reading')
    }
    if (run.current === id) setOn(false)
  }

  return (
    <button type="button" onClick={on ? stop : play} aria-pressed={on} data-silent className={`btn btn-ghost bg-surface ${className}`}>
      {on ? <Square size={14} aria-hidden="true" /> : <Volume2 size={17} aria-hidden="true" />}
      <span>{on ? 'Stop reading' : 'Read this to me'}</span>
      {on && <span className="listen-bars" aria-hidden="true"><i /><i /><i /><i /></span>}
    </button>
  )
}
