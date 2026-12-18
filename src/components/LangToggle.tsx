import { AnimatePresence, motion } from 'motion/react'
import { useLang } from '../i18n/lang'
import { EXHALE } from '../utils/motion'

/** English ⇄ اردو. Shows the language you can switch to, written in that language. */
export function LangToggle({ wide = false }: { wide?: boolean }) {
  const { lang, toggle } = useLang()
  const ur = lang === 'ur'
  return (
    <button type="button" onClick={toggle} data-no-tr lang={ur ? 'en' : 'ur'}
      className={`tap relative inline-flex items-center justify-center rounded-full border border-line text-ink hover:border-accent hover:text-accent ${wide ? 'gap-2 px-4' : 'min-w-11 px-2.5'}`}
      aria-label={ur ? 'Switch to English' : 'اردو میں پڑھیں'} title={ur ? 'English' : 'اردو'}>
      <AnimatePresence mode="wait" initial={false}>
        <motion.span key={lang} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: 0.35, ease: EXHALE }}
          className={ur ? 'font-sans text-[0.85rem] font-semibold' : 'font-urdu text-[1rem] leading-none'}>
          {ur ? (wide ? 'Read in English' : 'EN') : wide ? 'اردو میں پڑھیں' : 'اردو'}
        </motion.span>
      </AnimatePresence>
    </button>
  )
}
