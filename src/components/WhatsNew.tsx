import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { AnimatePresence, motion } from 'motion/react'
import { Megaphone, X } from 'lucide-react'
import { supabase } from '../services/supabase'
import { useFling } from '../utils/fling'
import { local } from '../services/store'

/* The newest update the owners posted from /staff, shown once as a small note under the navbar.
   Closing it (or opening its link) hides that update for good on this device. Never on the crisis or staff pages. */
type Update = { id: string; title: string; body: string; link: string | null }
const HIDE = new Set(['/safe', '/staff', '/understand/suicidal-thoughts', '/articles/friend-talking-about-suicide', '/articles/panic-attack-or-heart-attack'])

export function WhatsNew() {
  const { pathname } = useLocation()
  const [u, setU] = useState<Update | null>(null)

  useEffect(() => {
    if (!supabase) return
    let live = true
    const t = setTimeout(async () => {
      const { data } = await supabase!.from('site_updates').select('id,title,body,link').eq('published', true).order('created_at', { ascending: false }).limit(1).maybeSingle()
      if (live && data && local.get<string>('update-seen', '') !== data.id) setU(data as Update)
    }, 1500)
    return () => { live = false; clearTimeout(t) }
  }, [])

  const away = useFling<HTMLDivElement>(['up', 'left', 'right'], () => close(), 60)
  const close = () => { if (u) local.set('update-seen', u.id); setU(null) }
  const show = !!u && !HIDE.has(pathname)

  return (
    <AnimatePresence>
      {show && u && (
        <motion.div ref={away.ref} {...away.drag} role="status" aria-live="polite"
          initial={{ opacity: 0, transform: 'translateY(-14px) scale(0.97)' }} animate={{ opacity: 1, transform: 'translateY(0px) scale(1)' }}
          exit={{ opacity: 0, transform: 'translateY(-10px) scale(0.98)', transition: { duration: 0.25 } }}
          transition={{ duration: 0.6, ease: [0.22, 0.9, 0.24, 1] }}
          className="fixed inset-x-3 top-[calc(5.25rem+env(safe-area-inset-top))] z-[45] mx-auto max-w-xl rounded-[1.4rem] border border-line bg-surface/95 p-3.5 pr-12 shadow-[0_18px_50px_-24px_rgba(20,25,22,0.5)] backdrop-blur-md sm:top-24">
          <div className="flex items-start gap-3">
            <span className="grid size-9 shrink-0 place-items-center rounded-full bg-accent/12 text-accent"><Megaphone size={17} aria-hidden /></span>
            <div className="min-w-0">
              <p className="font-mono text-[0.7rem] tracking-[0.14em] text-muted uppercase">What’s new</p>
              <p className="font-medium leading-snug">{u.title}</p>
              {u.body && <p className="mt-0.5 text-[0.9rem] text-muted">{u.body}</p>}
              {u.link && <Link to={u.link} onClick={close} className="mt-1.5 inline-block text-[0.9rem] text-accent underline underline-offset-4">Take a look</Link>}
            </div>
          </div>
          <button type="button" onClick={close} aria-label="Close" className="tap absolute top-2 right-2 grid size-9 place-items-center rounded-full text-muted hover:text-ink"><X size={16} /></button>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
