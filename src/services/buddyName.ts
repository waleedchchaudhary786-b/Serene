import { useTheme } from '../theme/ThemeProvider'

/* The companion has two names, one for each face.
   By day it is Kiran (کرن, a ray of sunlight); after dark it becomes Mahtab (ماہتاب, moonlight). */
export const NAMES = {
  day: { name: 'Kiran', ur: 'کرن', means: 'a ray of sunlight' },
  night: { name: 'Mahtab', ur: 'ماہتاب', means: 'moonlight' },
} as const

export const nameFor = (night: boolean) => (night ? NAMES.night : NAMES.day)
export const useBuddyName = () => nameFor(useTheme().theme === 'night')
export const isNightNow = () => typeof document !== 'undefined' && document.documentElement.dataset.serene === 'night'
