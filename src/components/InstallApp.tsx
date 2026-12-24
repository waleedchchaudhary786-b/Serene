import { useState } from 'react'
import { AnimatePresence, motion } from 'motion/react'
import { Download, PlusSquare, X } from 'lucide-react'
import { useInstall, promptInstall } from '../services/install'
import { buzz } from '../native'

/** The Share icon as Safari draws it, so the step matches what they see on their screen. */
const ShareGlyph = () => (
  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
    <path d="M12 3v12" /><path d="m7.5 7.5 4.5-4.5 4.5 4.5" /><path d="M8 11H6.5A1.5 1.5 0 0 0 5 12.5v7A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-7a1.5 1.5 0 0 0-1.5-1.5H16" />
  </svg>
)

/**
 * "Install Serene": on Android and desktop Chrome it opens the browser's own install prompt,
 * on iPhone and iPad it opens a short guide to Add to Home Screen. Hidden once installed, and in the store apps.
 */
export function InstallApp({ look = 'card' }: { look?: 'card' | 'link' }) {
  const s = useInstall()
  const [guide, setGuide] = useState(false)
  if (s.done || (!s.canPrompt && !s.ios)) return null

  const go = () => { buzz('tick'); if (s.canPrompt) void promptInstall(); else setGuide(true) }

  const Wrap = look === 'link' ? 'li' : 'div'
  return (
    <Wrap>
      {look === 'link' ? (
        <button type="button" onClick={go} className="tap inline-flex items-center gap-2 text-start text-ink hover:text-accent">
          Install the app <Download size={15} aria-hidden />
        </button>
      ) : (
        <div className="mt-4 flex items-center gap-4 rounded-2xl border border-line bg-surface p-4">
          <img src={`${import.meta.env.BASE_URL}icons/icon-96.webp`} alt="" width={48} height={48} className="size-12 shrink-0 rounded-[0.9rem] shadow-sm" />
          <div className="min-w-0 flex-1">
            <p className="font-medium">Serene on your home screen</p>
            <p className="text-[0.88rem] text-muted">Opens like an app, and the helplines work even without signal.</p>
          </div>
          <button type="button" onClick={go} className="btn btn-accent h-10 min-h-0 shrink-0 px-4 text-[0.88rem]">{s.canPrompt ? 'Install' : 'How to'}</button>
        </div>
      )}

      <AnimatePresence>
        {guide && (
          <motion.div className="fixed inset-0 z-[80] flex items-end justify-center sm:items-center" initial="shut" animate="open" exit="shut">
            <motion.div className="absolute inset-0 bg-[#070a09]/45" onClick={() => setGuide(false)}
              variants={{ shut: { opacity: 0 }, open: { opacity: 1 } }} transition={{ duration: 0.35 }} />
            <motion.div role="dialog" aria-modal="true" aria-label="Add Serene to your home screen"
              variants={{
                shut: { transform: 'translateY(100%)', transition: { duration: 0.38, ease: [0.4, 0, 0.8, 0.4] } },
                open: { transform: 'translateY(0%)', transition: { duration: 0.6, ease: [0.22, 0.9, 0.24, 1] } },
              }}
              className="relative w-full max-w-md rounded-t-[1.75rem] border-t border-line bg-bg px-6 pt-6 pb-[calc(1.5rem+env(safe-area-inset-bottom))] sm:rounded-[1.75rem] sm:border">
              <button type="button" onClick={() => setGuide(false)} aria-label="Close" className="tap absolute top-3 right-3 grid size-10 place-items-center rounded-full text-muted hover:text-ink"><X size={18} /></button>
              <p className="label">Add to home screen</p>
              <h2 className="serif mt-2 text-[1.6rem] leading-tight">Keep Serene <span className="ital text-accent">one tap away.</span></h2>
              <ol className="mt-5 space-y-4">
                {[
                  { icon: <ShareGlyph />, t: <>Tap <b>Share</b> in Safari’s toolbar.</>, s: 'At the bottom of the screen on iPhone, at the top on iPad.' },
                  { icon: <PlusSquare size={20} aria-hidden />, t: <>Choose <b>Add to Home Screen</b>.</>, s: 'Scroll the list down a little if you don’t see it.' },
                  { icon: <span className="text-[0.95rem] font-semibold">Add</span>, t: <>Tap <b>Add</b>, top right.</>, s: 'Serene appears with your apps and opens full screen.' },
                ].map((x, i) => (
                  <motion.li key={i} className="flex gap-4" initial={{ opacity: 0, transform: 'translateY(10px)' }} animate={{ opacity: 1, transform: 'translateY(0px)' }} transition={{ delay: 0.25 + i * 0.1, duration: 0.5 }}>
                    <span className="grid size-11 shrink-0 place-items-center rounded-2xl border border-line bg-surface text-accent">{x.icon}</span>
                    <span className="min-w-0 pt-0.5"><span className="block">{x.t}</span><span className="block text-[0.88rem] text-muted">{x.s}</span></span>
                  </motion.li>
                ))}
              </ol>
              <p className="mt-5 text-[0.84rem] text-muted">Using Chrome on iPhone? The Share button is in the address bar there.</p>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Wrap>
  )
}
