import type { ReactNode } from 'react'
import { Sitter } from '../components/LandFoot'

/* One small window for each kind of habit, in the ground colour that kind already has. It is dusk in the window until the
   habit is ticked; then the light comes up (see .hab-win in index.css). */
const DRAW: Record<string, ReactNode> = {
  // a bedroom window with its curtains drawn back
  Light: <><circle cx="40" cy="52" r="15" fill="#fdeab4" /><path d="M0 74C22 62 52 70 80 60V100H0Z" fill="#c08434" /><path d="M0 0H20C20 40 12 66 2 92H0ZM80 0H60C60 40 68 66 78 92H80Z" fill="#fff3e2" /><path d="M8 6C9 34 6 58 2 78M72 6C71 34 74 58 78 78" stroke="#e3c79c" strokeWidth="2" fill="none" /></>,
  // a path going up and over the hill, and a few steps on it already
  Move: <><circle cx="58" cy="32" r="9" fill="#fdeab4" /><path d="M0 62C24 40 52 48 80 40V100H0Z" fill="#a84c30" /><path d="M0 84C26 70 54 78 80 68V100H0Z" fill="#7f3320" /><path d="M26 100C30 84 54 82 48 68S34 58 42 46" fill="none" stroke="#f7dcb8" strokeWidth="5" strokeLinecap="round" /><path d="M43 71C42 58 53 58 52 71Z" fill="#2f5d50" /><circle cx="47.500" cy="55" r="4" fill="#2a1f1c" /></>,
  // someone sitting still under the moon
  Mind: <><circle cx="40" cy="36" r="17" fill="#f4ecd6" opacity=".3" /><circle cx="40" cy="36" r="11" fill="#f4ecd6" /><path d="M0 74C24 62 54 70 80 62V100H0Z" fill="#456b5c" /><Sitter x={40} y={92} s={0.72} shirt="#f7cf95" seat="#2f4f43" /></>,
  // two cups, close together
  Connect: <><circle cx="40" cy="34" r="13" fill="#fdeab4" /><path d="M0 72C24 62 56 70 80 62V100H0Z" fill="#a8643a" /><path d="M15 62H37L34 86H18ZM43 62H65L62 86H46Z" fill="#fff3e2" /><path d="M15 62H37L36.400 67H15.600ZM43 62H65L64.400 67H43.600Z" fill="#b04a2e" /><path d="M23 54q-3 -4 0 -8M30 54q-3 -4 0 -8M51 54q-3 -4 0 -8M58 54q-3 -4 0 -8" stroke="#fff3e2" strokeWidth="2" fill="none" strokeLinecap="round" /></>,
  // a matka and a glass of water
  Body: <><circle cx="58" cy="30" r="9" fill="#fdeab4" /><path d="M0 76C24 66 56 74 80 66V100H0Z" fill="#5b7549" /><path d="M20 52H40V57C52 62 52 84 40 90H20C8 84 8 62 20 57Z" fill="#b9633c" /><path d="M17 47H43V53H17Z" fill="#d98a5c" /><path d="M13 70H47" stroke="#f3c79c" strokeWidth="2.400" strokeDasharray="3 3" /><path d="M54 66H70L68 90H56Z" fill="#eaf3ef" opacity=".7" /><path d="M54.800 74H69.200L68 90H56Z" fill="#8fc0c9" /></>,
  // a charpai with a pillow, in the shade
  Rest: <><circle cx="56" cy="28" r="10" fill="#f4ecd6" /><path d="M0 70C24 58 56 66 80 58V100H0Z" fill="#5c6290" /><path d="M12 92V70M68 92V70" stroke="#e0a673" strokeWidth="4" strokeLinecap="round" /><path d="M10 74H70V82H10Z" fill="#f3e2c4" /><path d="M14 74L22 82M26 74L34 82M38 74L46 82M50 74L58 82" stroke="#c98a5a" strokeWidth="1.600" /><path d="M12 74C12 64 28 64 30 74Z" fill="#fff6e4" /><path d="M32 74C36 66 60 66 68 74Z" fill="#b04a2e" /></>,
  // the lamp turned low, and the phone face down
  'Wind-down': <><path d="M46 18a12 12 0 1 0 16 15a10 10 0 0 1 -16 -15z" fill="#f4ecd6" /><path d="M0 76H80V100H0Z" fill="#3a4468" /><path d="M0 76H80V80H0Z" fill="#4f5a86" /><circle cx="26" cy="54" r="20" fill="#f7c873" opacity=".28" /><path d="M18 46H34L40 60H12Z" fill="#f7c873" /><path d="M26 60V75M19 76H33" stroke="#e0a673" strokeWidth="3" strokeLinecap="round" /><rect x="46" y="71" width="24" height="5" rx="2.500" fill="#1d2744" /></>,
}
const SKY: Record<string, [string, string]> = { Light: ['#e9b05a', '#fbe3b0'], Move: ['#d9764f', '#f6c79a'], Mind: ['#3f6a5c', '#a9c9b4'], Connect: ['#d98a5a', '#f8d9ae'], Body: ['#8fae78', '#e6ebc4'], Rest: ['#6b71a0', '#d5c9dc'], 'Wind-down': ['#2f3a60', '#8d86ae'] }

export function HabitArt({ cat, on }: { cat: string; on: boolean }) {
  const [a, b] = SKY[cat] ?? SKY.Mind
  return (
    <span aria-hidden="true" className="hab-win" data-on={on || undefined} style={{ background: `linear-gradient(${a}, ${b} 80%)` }}>
      <svg viewBox="0 0 80 100" preserveAspectRatio="xMidYMax slice">{DRAW[cat]}</svg>
    </span>
  )
}
