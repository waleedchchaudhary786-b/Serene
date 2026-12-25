import { useSyncExternalStore } from 'react'
import { motion } from '../../utils/loop'
import { Bookmark } from 'lucide-react'
import { EXHALE } from '../../utils/motion'
import { local } from '../../services/store'

/* threads this visitor saved; the list stays on their own phone */
let saved: string[] = local.get<string[]>('forum-saved', [])
const savedL = new Set<() => void>()

export const useSaved = () =>
    useSyncExternalStore(
      (e: any) => (savedL.add(e), () => savedL.delete(e)),
      () => saved
    )

const toggleSaved = (e: any) => {
    ;(saved = saved.includes(e) ? saved.filter((t) => t !== e) : [...saved, e]), local.set('forum-saved', saved), savedL.forEach((e) => e())
  }

export function SaveThread({ id: e, className: t = '' }: any) {
  let n = useSaved().includes(e)
  return (
    <button
      type="button"
      onClick={(t) => {
        t.stopPropagation(), toggleSaved(e)
      }}
      aria-pressed={n}
      aria-label={n ? 'Remove from saved' : 'Save thread'}
      className={`tap inline-flex items-center justify-center rounded-full transition-colors duration-300 ${n ? 'text-accent' : 'text-muted hover:text-ink'} ${t}`}
    >
      <motion.span className="inline-flex" initial={false} animate={{ scale: n ? [1, 1.3, 1] : 1 }} transition={{ duration: 0.4, ease: EXHALE }}>
        <Bookmark size={18} fill={n ? 'currentColor' : 'none'} />
      </motion.span>
    </button>
  )
}
