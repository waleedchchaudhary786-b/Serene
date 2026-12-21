import { useEffect, useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { WifiOff, Wifi } from 'lucide-react'
import { EXHALE } from '../utils/motion'

/** A quiet note when the connection drops: almost everything keeps working, so say so. */
export function OfflineNote() {
  const [state, setState] = useState<'online' | 'offline' | 'back'>(() => (navigator.onLine === false ? 'offline' : 'online'))
  useEffect(() => {
    let t = 0
    const off = () => { clearTimeout(t); setState('offline') }
    const on = () => { setState((s) => (s === 'offline' ? 'back' : s)); t = window.setTimeout(() => setState('online'), 3500) }
    addEventListener('offline', off); addEventListener('online', on)
    return () => { removeEventListener('offline', off); removeEventListener('online', on); clearTimeout(t) }
  }, [])
  return (
    <AnimatePresence>
      {state !== 'online' && (
        <motion.div role="status" initial={{ y: -20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: -20, opacity: 0 }} transition={{ duration: 0.5, ease: EXHALE }}
          className="fixed inset-x-3 top-[calc(4.6rem+env(safe-area-inset-top))] z-[60] mx-auto flex max-w-md items-start gap-3 rounded-2xl border border-line bg-surface/95 p-3 text-[0.9rem] shadow-lg backdrop-blur sm:top-[calc(5.5rem+env(safe-area-inset-top))]">
          {state === 'offline' ? <WifiOff size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" /> : <Wifi size={18} className="mt-0.5 shrink-0 text-accent" aria-hidden="true" />}
          <p>{state === 'offline'
            ? <>You are offline. Calm tools, your journal and helpline numbers still work. Calls need signal, not internet.</>
            : <>Back online.</>}</p>
        </motion.div>
      )}
    </AnimatePresence>
  )
}
