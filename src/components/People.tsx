import { useEffect, useState } from 'react'
import { useLang } from '../i18n/lang'
import { AnimatePresence, motion } from 'motion/react'
import { Phone, MessageCircle, Plus, X, Copy, Check, Share2, MessageSquareText, UserRound } from 'lucide-react'
import { EXHALE } from '../utils/motion'
import { usePeople, savePeople, telHref, waHref, smsHref, SCRIPTS, type Person } from '../services/care'
import { shareText, buzz } from '../native'

/** The people you would want to hear from on a hard day. Kept on this phone only. */
export function MyPeople({ tone = 'page', compact }: { tone?: 'page' | 'night'; compact?: boolean }) {
  const people = usePeople()
  const [adding, setAdding] = useState(people.length === 0 && !compact)
  const [name, setName] = useState(''), [phone, setPhone] = useState('')
  const night = tone === 'night'
  const field = `w-full rounded-2xl border px-4 py-3 text-[16px] outline-none transition-colors focus:border-accent ${night ? 'border-white/20 bg-white/5 text-[#ece6d2] placeholder:text-[#ece6d2]/40' : 'border-line bg-surface placeholder:text-muted'}`
  const add = () => {
    if (!name.trim() || phone.replace(/\D/g, '').length < 4) return
    savePeople([...people, { id: crypto.randomUUID(), name: name.trim().slice(0, 40), phone: phone.trim().slice(0, 24) }])
    setName(''); setPhone(''); setAdding(false); buzz('done')
  }
  return (
    <div>
      <ul className="space-y-2">
        <AnimatePresence initial={false}>
          {people.map((p, i) => (
            <motion.li key={p.id} layout initial={{ opacity: 0, y: 12, scale: 0.97 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, x: -30, transition: { duration: 0.25 } }}
              transition={{ duration: 0.5, delay: i * 0.05, ease: EXHALE }}
              className={`flex items-center gap-3 rounded-2xl border p-3 ${night ? 'border-white/15 bg-white/5' : 'border-line bg-surface'}`}>
              <span className={`grid size-11 shrink-0 place-items-center rounded-full font-serif text-lg ${night ? 'bg-[#e8955a]/25 text-[#f6c08f]' : 'bg-accent/15 text-accent'}`} aria-hidden="true">{p.name.slice(0, 1).toUpperCase()}</span>
              <span className="min-w-0 flex-1">
                <span className="block truncate font-semibold">{p.name}</span>
                <span className={`block font-mono text-[0.78rem] ${night ? 'text-[#ece6d2]/60' : 'text-muted'}`}>{p.phone}</span>
              </span>
              <a href={telHref(p.phone)} aria-label={`Call ${p.name}`} className={`tap grid size-11 place-items-center rounded-full ${night ? 'bg-[#e8955a] text-[#1b120c]' : 'bg-accent text-on-accent'}`}><Phone size={18} /></a>
              <a href={waHref('', p.phone)} target="_blank" rel="noopener noreferrer" aria-label={`WhatsApp ${p.name}`} className={`tap grid size-11 place-items-center rounded-full border ${night ? 'border-white/25' : 'border-line'}`}><MessageCircle size={18} /></a>
              {!compact && <button type="button" onClick={() => savePeople(people.filter((x) => x.id !== p.id))} aria-label={`Remove ${p.name}`} className="tap grid size-9 place-items-center rounded-full opacity-60 hover:opacity-100"><X size={16} /></button>}
            </motion.li>
          ))}
        </AnimatePresence>
      </ul>
      <AnimatePresence initial={false} mode="wait">
        {adding ? (
          <motion.div key="form" initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: 'auto' }} exit={{ opacity: 0, height: 0 }} transition={{ duration: 0.45, ease: EXHALE }} className="overflow-hidden">
            <div className="mt-3 grid gap-2 sm:grid-cols-[1fr_1fr_auto]">
              <input className={field} placeholder="Name (e.g. Ammi, Sara)" value={name} onChange={(e) => setName(e.target.value)} autoComplete="off" aria-label="Their name" />
              <input className={field} placeholder="Phone number" inputMode="tel" value={phone} onChange={(e) => setPhone(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} aria-label="Their phone number" />
              <button type="button" onClick={add} className={`btn ${night ? 'bg-[#e8955a] text-[#1b120c]' : 'btn-accent'}`}><Check size={16} />Save</button>
            </div>
            <p className={`mt-2 text-[0.82rem] ${night ? 'text-[#ece6d2]/55' : 'text-muted'}`}>Saved only on this phone. Nobody is contacted unless you tap.</p>
          </motion.div>
        ) : (
          <motion.button key="add" type="button" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setAdding(true)}
            className={`btn mt-3 ${night ? 'border border-white/20 text-[#ece6d2]' : 'btn-ghost'}`}><Plus size={16} />{people.length ? 'Add someone' : 'Add someone you trust'}</motion.button>
        )}
      </AnimatePresence>
    </div>
  )
}

/** Ready-made words for reaching out, editable, sent the way the person chooses. Nothing is ever sent automatically. */
export function SayIt({ tone = 'page', initial = 'call' }: { tone?: 'page' | 'night'; initial?: string }) {
  const people = usePeople()
  const { lang, ready, t } = useLang()
  const [k, setK] = useState<string>(initial)
  const [text, setText] = useState<string>(SCRIPTS.find((s) => s.k === initial)?.text ?? SCRIPTS[0].text)
  // the words start in the language the page is in, and can still be changed freely
  useEffect(() => { setText(t(SCRIPTS.find((s) => s.k === k)?.text ?? SCRIPTS[0].text)) }, [lang, ready]) // eslint-disable-line react-hooks/exhaustive-deps
  const [to, setTo] = useState<Person | null>(null)
  const [done, setDone] = useState('')
  const night = tone === 'night'
  const pick = (s: (typeof SCRIPTS)[number]) => { setK(s.k); setText(t(s.text)); buzz('tick') }
  const flash = (v: string) => { setDone(v); setTimeout(() => setDone(''), 1800) }
  const chip = (on: boolean) => `tap shrink-0 rounded-full border px-4 text-[0.9rem] transition-colors ${on ? (night ? 'border-[#e8955a] bg-[#e8955a]/20' : 'border-accent bg-accent/10') : (night ? 'border-white/15' : 'border-line')}`
  return (
    <div>
      <div className="-mx-1 flex gap-2 overflow-x-auto px-1 pb-2 [scrollbar-width:none]" data-noswipe>
        {SCRIPTS.map((s) => <button key={s.k} type="button" onClick={() => pick(s)} aria-pressed={k === s.k} className={chip(k === s.k)}>{s.t}</button>)}
      </div>
      <motion.textarea key={k} initial={{ opacity: 0.4, y: 6 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.4, ease: EXHALE }}
        value={text} onChange={(e) => setText(e.target.value)} rows={3} aria-label="Your message" dir="auto"
        className={`mt-2 w-full resize-none rounded-2xl border p-4 text-[16px] leading-relaxed outline-none focus:border-accent ${night ? 'border-white/20 bg-white/5 text-[#ece6d2]' : 'border-line bg-surface'}`} />
      {people.length > 0 && (
        <div className="mt-2 flex flex-wrap items-center gap-2" role="radiogroup" aria-label="Send to">
          <span className={`text-[0.85rem] ${night ? 'text-[#ece6d2]/60' : 'text-muted'}`}>To:</span>
          {people.map((p) => (
            <button key={p.id} type="button" role="radio" aria-checked={to?.id === p.id} onClick={() => setTo(to?.id === p.id ? null : p)} className={chip(to?.id === p.id)}>
              <UserRound size={14} className="mr-1 inline" aria-hidden="true" />{p.name}
            </button>
          ))}
        </div>
      )}
      <div className="mt-3 flex flex-wrap gap-2">
        <a href={waHref(text, to?.phone)} target="_blank" rel="noopener noreferrer" onClick={() => buzz('tick')} className={`btn no-underline ${night ? 'bg-[#e8955a] text-[#1b120c]' : 'btn-accent'}`}><MessageCircle size={16} />WhatsApp</a>
        <a href={smsHref(text, to?.phone)} onClick={() => buzz('tick')} className={`btn no-underline ${night ? 'border border-white/20 text-[#ece6d2]' : 'btn-ghost'}`}><MessageSquareText size={16} />Text</a>
        <button type="button" onClick={async () => { const r = await shareText('A message', text); if (r !== 'failed') flash(r) }} className={`btn ${night ? 'border border-white/20 text-[#ece6d2]' : 'btn-ghost'}`}>
          {done === 'shared' ? <><Check size={16} />Shared</> : <><Share2 size={16} />Share</>}
        </button>
        <button type="button" onClick={async () => { try { await navigator.clipboard.writeText(text); flash('copied') } catch { /* blocked */ } }} className={`btn ${night ? 'border border-white/20 text-[#ece6d2]' : 'btn-ghost'}`}>
          {done === 'copied' ? <><Check size={16} className="pop-in" />Copied</> : <><Copy size={16} />Copy</>}
        </button>
      </div>
    </div>
  )
}
