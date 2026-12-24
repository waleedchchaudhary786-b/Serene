import { Ico, type IcoName } from '../components/Ico'
import { useState } from 'react'
import { AnimatePresence, motion, type Variants } from 'motion/react'
import { Link } from 'react-router-dom'
import { Shuffle, Trash2, Plus } from 'lucide-react'
import { local } from '../services/store'
import { EXHALE, LIQUID } from '../utils/motion'
import { SourceTag } from '../components/SourceTag'

type Kind = 'reason' | 'person' | 'memory' | 'words'
type Item = { id: string; kind: Kind; text: string }
const KINDS: { k: Kind; t: string; hint: string; c: string; g: IcoName }[] = [
  { k: 'reason', t: 'A reason to stay', hint: 'Something I want to see, do or finish…', c: '#2f5d50', g: 'morning' },
  { k: 'person', t: 'Someone who cares', hint: 'A person, or a pet, who would miss me…', c: '#b04a2e', g: 'heart' },
  { k: 'memory', t: 'A good memory', hint: 'A moment I felt safe, proud or happy…', c: '#d49a4a', g: 'photo' },
  { k: 'words', t: 'Words that help', hint: 'A line, a prayer, something someone said…', c: '#1d2b45', g: 'quote' },
]

/** A private box of reasons, people and memories, dealt out one card at a time. Stays on this device. */
export function HopeBox() {
  const [items, setItems] = useState<Item[]>(() => local.get('hope-box', []))
  const [kind, setKind] = useState<Kind>('reason')
  const [text, setText] = useState('')
  const [shown, setShown] = useState<Item | null>(null)
  const [deal, setDeal] = useState(0)
  const save = (n: Item[]) => { setItems(n); local.set('hope-box', n) }
  const add = () => { if (!text.trim()) return; save([{ id: crypto.randomUUID(), kind, text: text.trim().slice(0, 200) }, ...items]); setText('') }
  const draw = () => { if (!items.length) return; let n = items[Math.floor(Math.random() * items.length)]; if (items.length > 1) while (n.id === shown?.id) n = items[Math.floor(Math.random() * items.length)]; setShown(n); setDeal((d) => d + 1) }
  const K = (k: Kind) => KINDS.find((x) => x.k === k)!

  return (
    <div className="grid grid-cols-[minmax(0,1fr)] gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1fr)]">
      <div>
        <h2 id="hope-h" className="text-[2.2rem] sm:text-[2.8rem]">Things worth <span className="ital text-accent">holding on to.</span></h2>
        <p className="mt-3 text-[1.05rem]">Fill this on a calmer day. On a hard one, open it and let it deal you a card. A “hope box” is a technique therapists use, and in a randomised trial a digital version helped people cope with distress. <SourceTag ids={['hopeBox']} /></p>
        <div className="mt-6 flex flex-wrap gap-2">
          {KINDS.map((x) => (
            <button key={x.k} onClick={() => setKind(x.k)} aria-pressed={kind === x.k} className={`tap relative rounded-full border px-4 text-[0.9rem] transition-colors duration-500 ${kind === x.k ? 'border-transparent text-[#fff6ec]' : 'border-line'}`}>
              {kind === x.k && <motion.span layoutId="hk" className="absolute inset-0 rounded-full" style={{ background: x.c }} transition={LIQUID} />}
              <span className="relative"><Ico n={x.g} lead />{x.t}</span>
            </button>
          ))}
        </div>
        <div className="mt-4 flex gap-2">
          <input value={text} onChange={(e) => setText(e.target.value)} onKeyDown={(e) => e.key === 'Enter' && add()} placeholder={K(kind).hint}
            className="h-12 flex-1 rounded-full border border-line bg-surface px-5 placeholder:text-muted/70 focus:border-accent focus:outline-none" />
          <button onClick={add} disabled={!text.trim()} className="btn btn-accent h-12 disabled:opacity-40" aria-label="Add to hope box"><Plus size={18} /></button>
        </div>
        <ul className="mt-5 max-h-64 space-y-2 overflow-y-auto pr-1" data-lenis-prevent>
          <AnimatePresence initial={false}>
            {items.map((it) => (
              <motion.li key={it.id} layout initial={{ opacity: 0, x: -12, height: 0 }} animate={{ opacity: 1, x: 0, height: 'auto' }} exit={{ opacity: 0, x: 20, height: 0 }} transition={{ duration: 0.45, ease: EXHALE }}
                className="flex items-center gap-3 rounded-2xl border border-line bg-surface px-4 py-2.5">
                <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full text-[0.8rem] text-[#fff6ec]" style={{ background: K(it.kind).c }}><Ico n={K(it.kind).g} size={15} /></span>
                <span dir="auto" data-no-tr className="flex-1 text-[0.95rem]">{it.text}</span>
                <button onClick={() => save(items.filter((x) => x.id !== it.id))} className="tap inline-flex items-center justify-center text-muted hover:text-alert" aria-label="Remove"><Trash2 size={15} /></button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>
        <p className="mt-3 text-[0.85rem] text-muted">Nothing here leaves your device.</p>
      </div>

      <div className="flex flex-col items-center justify-center">
        <div className="relative h-[22rem] w-[calc(100%-1.25rem)] max-w-[21rem] [perspective:1400px]">
          {[2, 1].map((k) => <div key={k} className="absolute inset-0 rounded-[2rem] border border-line bg-surface" style={{ transform: `translate(${k * 8}px, ${k * 8}px) rotate(${k * 2}deg)`, opacity: 0.6 - k * 0.15 }} />)}
          <AnimatePresence mode="wait">
            <motion.div key={deal} initial={{ rotateY: -110, x: -60, opacity: 0 }} animate={{ rotateY: 0, x: 0, opacity: 1 }} exit={{ rotateY: 90, x: 60, opacity: 0 }} transition={{ duration: 0.8, ease: EXHALE }}
              className="absolute inset-0 flex flex-col justify-between rounded-[2rem] p-7 text-[#fff6ec] shadow-[0_30px_60px_-30px_rgba(20,25,22,0.6)]"
              style={{ background: shown ? `radial-gradient(circle at 30% 20%, ${K(shown.kind).c}dd, ${K(shown.kind).c})` : 'linear-gradient(160deg,#2f5d50,#1f3a33)' }}>
              <span className="font-mono text-[0.72rem] tracking-[0.16em] uppercase opacity-80">{shown ? K(shown.kind).t : 'your hope box'}</span>
              <p className="serif text-[1.8rem] leading-snug">{shown ? shown.text : items.length ? 'Ready when you are.' : 'Add a few things, then open the box.'}</p>
              <Ico n={shown ? K(shown.kind).g : 'hope'} size={48} stroke={1.4} className="opacity-50" />
            </motion.div>
          </AnimatePresence>
        </div>
        <button onClick={draw} disabled={!items.length} className="btn btn-accent mt-8 h-14 px-8 text-base disabled:opacity-40"><Shuffle size={18} />{shown ? 'Another card' : 'Open the box'}</button>
      </div>
    </div>
  )
}

/** On the "I'm not safe" page: the cards someone put away on a better day, dealt one at a time. Quiet when the box is empty. */
export function HopeCards({ className = '', variants }: { className?: string; variants?: Variants }) {
  const [items] = useState<Item[]>(() => local.get('hope-box', []))
  const [i, setI] = useState(0)
  const it = items[i % Math.max(1, items.length)]
  return (
    <motion.section variants={variants} className={className} aria-labelledby="safe-hope">
      <h2 id="safe-hope" className="text-[1.5rem]">Your hope box</h2>
      {it ? (<>
        <div className="mt-4 min-h-[7.5rem] [perspective:1200px]" aria-live="polite">
          <AnimatePresence mode="wait">
            <motion.div key={i} initial={{ rotateY: -80, opacity: 0 }} animate={{ rotateY: 0, opacity: 1 }} exit={{ rotateY: 70, opacity: 0 }} transition={{ duration: 0.55, ease: EXHALE }}
              className="rounded-[1.4rem] p-5 text-[#fff6ec]" style={{ background: KINDS.find((x) => x.k === it.kind)?.c }}>
              <span className="block text-[0.85rem] opacity-80">{KINDS.find((x) => x.k === it.kind)?.t}</span>
              <span dir="auto" data-no-tr className="serif mt-1 block text-[1.5rem] leading-snug">{it.text}</span>
            </motion.div>
          </AnimatePresence>
        </div>
        {items.length > 1 && <button type="button" onClick={() => setI((n) => n + 1)} className="btn mt-3 border border-white/20 text-[#ece6d2]"><Shuffle size={16} />Another card</button>}
      </>) : <p className="mt-2 text-[#ece6d2]/70">It is empty for now. On a calmer day, fill it with reasons, people and memories, and they will be waiting here. <Link to="/mirror#hope" className="text-[#f6c08f] underline">See the box →</Link></p>}
    </motion.section>
  )
}
