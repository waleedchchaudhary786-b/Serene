/* Kiran's note: a small speech bubble above the corner button. At most one a visit, a few seconds after arriving,
   and never on the crisis page, the staff page, during the arrival check-in or when things feel very heavy. */
import { useEffect, useState } from 'react'
import { useLocation, useNavigate } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { X } from 'lucide-react'
import { BuddyFace } from './Face'
import { flashFace, useMood } from '../../services/buddyMood'
import type { Note } from '../../services/kiran'
import { useHelp } from '../HelpContext'
import { buzz } from '../../native'
import { useFling } from '../../utils/fling'
import { EXHALE } from '../../utils/motion'

const QUIET = ['/safe', '/staff', '/companion', '/helplines', '/someone', '/understand/suicidal-thoughts']
const SESSION = 'sukoon-kiran-note'

export function KiranNote({ chatOpen }: { chatOpen: boolean }) {
  const { pathname } = useLocation()
  const nav = useNavigate()
  const { reset } = useHelp()
  const mood = useMood()
  const [note, setNote] = useState<Note | null>(null)

  useEffect(() => {
    if (QUIET.includes(pathname) || pathname.startsWith('/articles/') || chatOpen) return
    let said = false
    try { said = !!sessionStorage.getItem(SESSION) } catch { /* private mode */ }
    if (said) return
    // wait until the arrival check-in is answered, then a little longer, so the note never talks over anything
    const t = setInterval(() => {
      let asked = true
      try { asked = !!sessionStorage.getItem('sukoon-asked') } catch { /* ignore */ }
      if (!asked || document.querySelector('[role=dialog]')) return
      clearInterval(t)
      setTimeout(async () => {
        const { markSeen, noteNow } = await import('../../services/kiran')
        if (mood.crisis || (mood.level ?? 0) >= 9) return
        const n = noteNow(); if (!n) return
        try { sessionStorage.setItem(SESSION, '1') } catch { /* ignore */ }
        markSeen(n.id); setNote(n); flashFace(n.e, 4000); buzz('tick')
      }, 6500)
    }, 800)
    return () => clearInterval(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname, chatOpen])
  useEffect(() => { if (!note) return; const t = setTimeout(() => setNote(null), 14000); return () => clearTimeout(t) }, [note])
  useEffect(() => { if (chatOpen) setNote(null) }, [chatOpen])

  const away = useFling<HTMLDivElement>(['left', 'right', 'down'], () => setNote(null), 60)
  const act = () => {
    if (!note) return
    if (note.act === 'reset') reset()
    else if (note.to) nav(note.to, note.state ? { state: note.state } : undefined)
    setNote(null)
  }

  return (
    <AnimatePresence>
      {note && (
        <motion.div ref={away.ref} {...away.drag} role="status" aria-live="polite"
          className="kiran-note pointer-events-auto absolute bottom-[calc(100%+0.9rem)] end-0 w-[min(19rem,calc(100vw-2rem))] origin-bottom-right rtl:origin-bottom-left rounded-[1.5rem] border border-line bg-surface/95 p-4 pe-10 shadow-[0_24px_60px_-24px_rgba(20,25,22,0.55)] backdrop-blur-md"
          initial={{ opacity: 0, transform: 'translateY(14px) scale(0.9)' }} animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
          exit={{ opacity: 0, transform: 'translateY(8px) scale(0.95)' }} transition={{ duration: 0.5, ease: EXHALE }}>
          <div className="flex gap-3">
            <span className="shrink-0"><BuddyFace size={34} force={note.e} still /></span>
            <div>
              <p className="text-[0.95rem] leading-snug text-ink">{note.text}</p>
              {note.label && <button type="button" onClick={act} className="mt-2.5 rounded-full bg-accent px-3.5 py-1.5 text-[0.85rem] text-on-accent">{note.label}</button>}
            </div>
          </div>
          <button type="button" onClick={() => setNote(null)} aria-label="Close" className="absolute end-2.5 top-2.5 grid size-7 place-items-center rounded-full text-muted hover:text-ink"><X size={15} /></button>
          {/* the tail points down at Kiran */}
          <span aria-hidden className="absolute -bottom-[7px] end-6 size-3.5 rotate-45 border-b border-r border-line bg-surface" />
        </motion.div>
      )}
    </AnimatePresence>
  )
}
