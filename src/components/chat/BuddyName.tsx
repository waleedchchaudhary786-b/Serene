import { AnimatePresence, motion } from 'motion/react'
import type { NAMES } from '../../services/buddyName'
import { useLang } from '../../i18n/lang'

type Who = (typeof NAMES)[keyof typeof NAMES]

/** The companion's name with its Urdu beside it. When the theme changes, the old name sinks and the new one rises, like the sun and moon. */
export function BuddyName({ who, className = '', as: Tag = 'p' }: { who: Who; className?: string; as?: 'p' | 'h1' }) {
  const { lang } = useLang()
  return (
    <Tag className={`serif relative flex items-baseline gap-2 overflow-hidden leading-none ${className}`} title={`${who.name} means ${who.means}`}>
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span key={who.name} className="inline-flex items-baseline gap-2"
          initial={{ y: '110%', opacity: 0 }} animate={{ y: 0, opacity: 1 }} exit={{ y: '-110%', opacity: 0 }} transition={{ type: 'spring', stiffness: 260, damping: 26 }}>
          {lang === 'ur' ? <span lang="ur">{who.ur}</span> : <>{who.name}<span lang="ur" dir="rtl" className="font-urdu text-[0.7em] text-muted">{who.ur}</span></>}
        </motion.span>
      </AnimatePresence>
    </Tag>
  )
}
