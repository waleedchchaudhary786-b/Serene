import { motion, useSpring } from 'motion/react'
import { useScroll } from '../utils/scroll'

/** Thin line under the navbar that fills as you read. */
export function ReadProgress() {
  const { scrollYProgress } = useScroll()
  const x = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })
  return <motion.div aria-hidden className="fixed inset-x-0 top-0 z-[60] h-[3px] origin-left bg-glow" style={{ scaleX: x }} />
}
