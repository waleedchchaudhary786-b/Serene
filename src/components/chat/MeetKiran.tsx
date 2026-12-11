/* Meet Kiran: who the companion is, in a sheet. Tap the face to see its expressions, read what the names mean,
   and a few small things Kiran does around the site, along with what it is not. */
import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Sheet } from '../Sheet'
import { Accented } from '../Accented'
import { BuddyFace } from './Face'
import { NAMES } from '../../services/buddyName'
import type { Expression } from '../../services/buddyMood'
import { buzz } from '../../native'
import { EXHALE } from '../../utils/motion'

const FACES: { e: Expression; t: string }[] = [
  { e: 'happy', t: 'Glad you came' }, { e: 'curious', t: 'Wondering with you' }, { e: 'listening', t: 'Listening while you type' },
  { e: 'thinking', t: 'Finding the words' }, { e: 'caring', t: 'Here with you on a heavy day' }, { e: 'joy', t: 'When you finish something' },
  { e: 'surprised', t: 'When a reply arrives' }, { e: 'sleepy', t: 'Late at night, or left alone' }, { e: 'wink', t: 'Just being friendly' },
]
const HABITS = [
  'Notices the time. Late at night Kiran gets a little sleepy, and so should you.',
  'Hops when you finish a practice, and lights up when your garden grows.',
  'Dozes off if you leave the page alone for a while, and wakes with a start.',
  'Says one small thing now and then, never more than once a visit.',
  'Turns gold on lighter days and deeper orange when things feel heavy.',
  'Becomes Mahtab, the moon, when you switch to night mode.',
]

export function MeetKiran({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [k, setK] = useState(0)
  const f = FACES[k]
  return (
    <Sheet open={open} onClose={onClose} id="meet-kiran" label="☼ The companion" title={<Accented text="Meet" accent="Kiran." className="ital" />}>
      <div className="grid items-center gap-6 sm:grid-cols-[auto_1fr]">
        <button type="button" onClick={() => { setK((x) => (x + 1) % FACES.length); buzz('tick') }} aria-label="Show another expression"
          className="mx-auto grid size-48 place-items-center rounded-full bg-[radial-gradient(closest-side,rgba(249,181,46,0.25),transparent)]">
          <BuddyFace size={150} force={f.e} />
        </button>
        <div>
          <AnimatePresence mode="wait">
            <motion.p key={f.e} initial={{ opacity: 0, transform: 'translateY(6px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} exit={{ opacity: 0 }} transition={{ duration: 0.35, ease: EXHALE }}
              className="serif text-[1.5rem] leading-snug">{f.t}</motion.p>
          </AnimatePresence>
          <p className="mt-1 text-[0.88rem] text-muted">{`Tap the face to see another of Kiran’s ${FACES.length} expressions.`}</p>
          <div className="mt-3 flex gap-1.5" aria-hidden>{FACES.map((_, n) => <span key={n} className={`h-1.5 rounded-full transition-all duration-500 ${n === k ? 'w-6 bg-accent' : 'w-1.5 bg-line'}`} />)}</div>
        </div>
      </div>

      <div className="mt-8 grid gap-3 sm:grid-cols-2">
        {[NAMES.day, NAMES.night].map((n, i) => (
          <div key={n.name} className={`rounded-2xl p-5 ${i ? 'bg-[#1d2b45] text-[#eef2fb]' : 'bg-[#f7aa50]/15'}`}>
            <p className="font-mono text-[0.72rem] uppercase tracking-[0.16em] opacity-70">{i ? 'by night' : 'by day'}</p>
            <p className="serif mt-1 text-[1.8rem] leading-none">{n.name} <span className="ml-1 text-[1.4rem] opacity-80" lang="ur">{n.ur}</span></p>
            <p className="mt-2 opacity-85">{`Means ${n.means}.`}</p>
          </div>
        ))}
      </div>

      <h3 className="label mt-8">a few things about Kiran</h3>
      <ul className="mt-3 space-y-2.5">
        {HABITS.map((h, n) => (
          <motion.li key={h} initial={{ opacity: 0, transform: 'translateX(-8px)' }} animate={{ opacity: 1, transform: 'translateX(0px)' }} transition={{ delay: 0.1 + n * 0.06 }}
            className="flex gap-3"><span className="mt-2 size-1.5 shrink-0 rounded-full bg-[#f0a04b]" />{h}</motion.li>
        ))}
      </ul>
      <div className="mt-8 rounded-2xl border border-line p-5 text-[0.95rem]">
        <p className="font-semibold">What Kiran is not</p>
        <p className="mt-1 text-muted">Kiran is automated, not a person, a therapist or an emergency service. It cannot see you or call anyone. If you are not safe, please reach a helpline or someone you trust.</p>
      </div>
    </Sheet>
  )
}
