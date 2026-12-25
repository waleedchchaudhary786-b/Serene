import { useEffect } from 'react'
import { useReducedMotion } from 'motion/react'
import { motion } from '../../utils/loop'
import { buzz } from '../../native'
import { markShowedUp } from '../../services/care'
import { Lantern } from './Lantern'
import { EXHALE } from '../../utils/motion'

/** Finishing a tool: a small lantern of light rises, sparks drift up, and the day counts as one you showed up. */
export function Done({ title, line, children }: { title: string; line?: string; children?: React.ReactNode }) {
  const reduce = useReducedMotion()
  useEffect(() => { buzz('done'); markShowedUp('tool') }, [])
  return (
    <motion.div initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.7, ease: EXHALE }} className="relative overflow-hidden rounded-[1.75rem] border border-line bg-surface p-6 text-center sm:p-10">
      <Lantern still={reduce} />
      <motion.h3 initial={{ opacity: 0, filter: 'blur(6px)' }} animate={{ opacity: 1, filter: 'blur(0px)' }} transition={{ delay: 0.5, duration: 0.8 }} className="mt-4 text-[2rem]">{title}</motion.h3>
      {line && <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.8 }} className="mx-auto mt-2 max-w-[46ch] text-muted">{line}</motion.p>}
      {children && <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1 }} className="mt-5 flex flex-wrap justify-center gap-2">{children}</motion.div>}
    </motion.div>
  )
}
