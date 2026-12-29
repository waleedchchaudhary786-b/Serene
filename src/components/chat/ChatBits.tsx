import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { motion } from 'motion/react'
import { Heart, Languages, Square, Volume2 } from 'lucide-react'
import { local } from '../../services/store'
import { buzz } from '../../native'
import { isRoman } from '../../utils/roman'
import { useLang } from '../../i18n/lang'
import type { Faq } from '../../data/faq'
import { SourceTag } from '../SourceTag'
import type { Msg } from '../../utils/companion'
import { useEasyUrdu } from '../../services/easyUrdu'

/** The words of one message. A reply can be read in easy Urdu, whatever language it was written in. */
export function Say({ m, auto }: { m: Msg; auto?: boolean }) {
  const u = useEasyUrdu(m, auto)
  return u.show
    ? <p key="ur" className="cb-say cb-ur" lang="ur" dir="rtl" data-no-tr>{u.text}</p>
    : <p key="said" className="cb-say" dir={m.from === 'me' || m.ai ? 'auto' : undefined}>{m.text}</p>
}

/** Under a reply: read it in Urdu and back, hear it, keep it. */
export function Acts({ m, listen = true }: { m: Msg; listen?: boolean }) {
  const u = useEasyUrdu(m), { lang } = useLang()
  return (
    <>
      {u.can && (
        <button type="button" data-no-tr onClick={() => { u.toggle(); buzz('tick') }} disabled={u.busy} aria-pressed={u.show} aria-label={!u.show ? 'اردو میں پڑھیں' : lang === 'ur' ? 'اصل الفاظ دکھائیں' : 'Show the original words'}
          className="tap inline-flex items-center gap-1.5 rounded-full px-2 text-[0.78rem] text-muted hover:text-accent">
          <Languages size={15} aria-hidden="true" className={u.busy ? 'animate-pulse' : ''} />
          {u.show ? <span>{isRoman(m.text) ? 'Roman Urdu' : 'English'}</span> : <span lang="ur" className="cb-urw">{u.busy ? 'ایک لمحہ…' : u.failed ? 'دوبارہ کوشش کریں' : 'اردو'}</span>}
        </button>
      )}
      {listen && <SayIt key={u.show ? 'ur' : 'said'} say={u.show ? 'ur' : undefined} />}<SaveToHope key={`k${m.id}`} text={u.text} />
    </>
  )
}

/** Under a reply: where it comes from, and where to go next. */
export function BotExtras({ m, onSay, small = false }: { m: Msg; onSay?: (s: string) => void; small?: boolean }) {
  if (!m.src?.length && !m.chips?.length) return null
  return (
    <div className="mt-2 space-y-2">
      {m.src?.length ? <SourceTag ids={m.src} /> : null}
      {m.chips?.length ? (
        <div className="flex flex-wrap gap-1.5">
          {m.chips.map((c) => c.to
            ? <Link key={c.label} to={c.to} state={c.state} className={`rounded-full border border-line bg-bg/60 px-3 py-1.5 no-underline hover:border-accent ${small ? 'text-[0.78rem]' : 'text-[0.85rem]'}`}>{c.label}<span aria-hidden="true" className="ms-1.5 inline-block rtl:-scale-x-100">→</span></Link>
            : <button key={c.label} type="button" onClick={() => onSay?.(c.say!)} className={`rounded-full border border-line bg-bg/60 px-3 py-1.5 hover:border-accent ${small ? 'text-[0.78rem]' : 'text-[0.85rem]'}`}>{c.label}</button>)}
        </div>
      ) : null}
    </div>
  )
}

export const faqMsgs = (f: Faq): Msg[] => [
  { id: crypto.randomUUID(), from: 'me', text: f.q },
  { id: crypto.randomUUID(), from: 'bot', text: f.a, chips: f.chips, src: f.src, faq: true },
]

/** Keeps a kind sentence for a hard day. */
export function SaveToHope({ text }: { text: string }) {
  const [saved, setSaved] = useState(false)
  return (
    <button type="button" aria-label="Keep this in my hope box" title="Keep this in my hope box" onClick={() => {
      if (saved) return
      const items = local.get<{ id: string; kind: string; text: string }[]>('hope-box', [])
      local.set('hope-box', [{ id: crypto.randomUUID(), kind: 'words', text }, ...items]); setSaved(true); buzz('done')
    }} className="tap inline-flex items-center gap-1.5 rounded-full px-2 text-[0.78rem] text-muted hover:text-accent">
      <motion.span animate={saved ? { scale: [1, 1.5, 1] } : {}} transition={{ duration: 0.5 }} className="inline-flex"><Heart size={14} fill={saved ? 'currentColor' : 'none'} className={saved ? 'text-alert' : ''} /></motion.span>
      {saved ? 'In your hope box' : 'Keep'}
    </button>
  )
}

const synth = typeof window !== 'undefined' && 'speechSynthesis' in window ? window.speechSynthesis : null
/** Reads one reply out loud with the voice already on the phone. Only there when the phone has a voice for this language. */
export function SayIt({ say }: { say?: 'ur' }) {
  const site = useLang().lang, lang = say ?? site
  const [voices, setVoices] = useState(() => synth?.getVoices() ?? []), [on, setOn] = useState(false)
  useEffect(() => { if (!synth) return; const f = () => setVoices(synth.getVoices()); f(); synth.addEventListener?.('voiceschanged', f); return () => { synth.removeEventListener?.('voiceschanged', f); synth.cancel() } }, [])
  const mine = voices.filter((v) => v.lang.toLowerCase().startsWith(lang)), voice = mine.find((v) => v.localService) ?? mine[0]
  if (!synth || !voice) return null
  const go = (e: React.MouseEvent) => {
    synth.cancel(); if (on) { setOn(false); return }
    // what is on screen is read, so the Urdu page is read in Urdu
    const u = new SpeechSynthesisUtterance((e.currentTarget.closest('[data-msg]')?.querySelector('.cb-say') as HTMLElement | null)?.innerText ?? '')
    u.voice = voice; u.lang = voice.lang; u.rate = 0.92; u.onend = u.onerror = () => setOn(false); setOn(true); buzz('tick'); synth.speak(u)
  }
  return <button type="button" onClick={go} aria-pressed={on} className="tap inline-flex items-center gap-1.5 rounded-full px-2 text-[0.78rem] text-muted hover:text-accent">{on ? <Square size={12} fill="currentColor" /> : <Volume2 size={15} />}{on ? 'Stop' : 'Listen'}</button>
}
