import type { ReactNode } from 'react'
import { Sitter } from '../components/LandFoot'

/* One small window for every habit, so no two look alike. The sky still says what kind of habit it is (light, movement, people,
   rest); what stands in front of it is the thing itself. It is dusk in the window until the habit is ticked; then the light
   comes up (see .hab-win in index.css). */
/** Someone standing, seen from behind. */
const Stander = ({ x, y, s = 1, shirt = '#2f5d50' }: { x: number; y: number; s?: number; shirt?: string }) => <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-6 0V-18H6V0Z" fill="#3b3a4a" /><path d="M-9 -14C-11 -32 -8 -38 0 -38C8 -38 11 -32 9 -14Z" fill={shirt} /><circle cy="-45" r="6.500" fill="#2a1f1c" /></g>
const DRAW: Record<string, ReactNode> = {
  // a bedroom window with its curtains drawn back
  curtain: <><circle cx="40" cy="52" r="15" fill="#fdeab4" /><path d="M0 74C22 62 52 70 80 60V100H0Z" fill="#c08434" /><path d="M0 0H20C20 40 12 66 2 92H0ZM80 0H60C60 40 68 66 78 92H80Z" fill="#fff3e2" /><path d="M8 6C9 34 6 58 2 78M72 6C71 34 74 58 78 78" stroke="#e3c79c" strokeWidth="2" fill="none" /></>,
  // a path going up and over the hill, and a few steps on it already
  walk10: <><circle cx="58" cy="32" r="9" fill="#fdeab4" /><path d="M0 62C24 40 52 48 80 40V100H0Z" fill="#a84c30" /><path d="M0 84C26 70 54 78 80 68V100H0Z" fill="#7f3320" /><path d="M26 100C30 84 54 82 48 68S34 58 42 46" fill="none" stroke="#f7dcb8" strokeWidth="5" strokeLinecap="round" /><path d="M43 71C42 58 53 58 52 71Z" fill="#2f5d50" /><circle cx="47.500" cy="55" r="4" fill="#2a1f1c" /></>,
  // someone sitting still under the moon
  breath: <><circle cx="40" cy="36" r="17" fill="#f4ecd6" opacity=".3" /><circle cx="40" cy="36" r="11" fill="#f4ecd6" /><path d="M0 74C24 62 54 70 80 62V100H0Z" fill="#456b5c" /><Sitter x={40} y={92} s={0.72} shirt="#f7cf95" seat="#2f4f43" /></>,
  // two cups, close together
  friend: <><circle cx="40" cy="34" r="13" fill="#fdeab4" /><path d="M0 72C24 62 56 70 80 62V100H0Z" fill="#a8643a" /><path d="M15 62H37L34 86H18ZM43 62H65L62 86H46Z" fill="#fff3e2" /><path d="M15 62H37L36.400 67H15.600ZM43 62H65L64.400 67H43.600Z" fill="#b04a2e" /><path d="M23 54q-3 -4 0 -8M30 54q-3 -4 0 -8M51 54q-3 -4 0 -8M58 54q-3 -4 0 -8" stroke="#fff3e2" strokeWidth="2" fill="none" strokeLinecap="round" /></>,
  // a matka and a glass of water
  water: <><circle cx="58" cy="30" r="9" fill="#fdeab4" /><path d="M0 76C24 66 56 74 80 66V100H0Z" fill="#5b7549" /><path d="M20 52H40V57C52 62 52 84 40 90H20C8 84 8 62 20 57Z" fill="#b9633c" /><path d="M17 47H43V53H17Z" fill="#d98a5c" /><path d="M13 70H47" stroke="#f3c79c" strokeWidth="2.400" strokeDasharray="3 3" /><path d="M54 66H70L68 90H56Z" fill="#eaf3ef" opacity=".7" /><path d="M54.800 74H69.200L68 90H56Z" fill="#8fc0c9" /></>,
  // a charpai with a pillow, in the shade
  nap: <><circle cx="56" cy="28" r="10" fill="#f4ecd6" /><path d="M0 70C24 58 56 66 80 58V100H0Z" fill="#5c6290" /><path d="M12 92V70M68 92V70" stroke="#e0a673" strokeWidth="4" strokeLinecap="round" /><path d="M10 74H70V82H10Z" fill="#f3e2c4" /><path d="M14 74L22 82M26 74L34 82M38 74L46 82M50 74L58 82" stroke="#c98a5a" strokeWidth="1.600" /><path d="M12 74C12 64 28 64 30 74Z" fill="#fff6e4" /><path d="M32 74C36 66 60 66 68 74Z" fill="#b04a2e" /></>,
  // the lamp turned low, and the phone face down
  phone: <><path d="M46 18a12 12 0 1 0 16 15a10 10 0 0 1 -16 -15z" fill="#f4ecd6" /><path d="M0 76H80V100H0Z" fill="#3a4468" /><path d="M0 76H80V80H0Z" fill="#4f5a86" /><circle cx="26" cy="54" r="20" fill="#f7c873" opacity=".28" /><path d="M18 46H34L40 60H12Z" fill="#f7c873" /><path d="M26 60V75M19 76H33" stroke="#e0a673" strokeWidth="3" strokeLinecap="round" /><rect x="46" y="71" width="24" height="5" rx="2.500" fill="#1d2744" /></>,
  // arms up in the first light, still sitting on the mat
  'stretch-bed': <><circle cx="40" cy="34" r="20" fill="#fdeab4" /><path d="M0 72C22 62 54 70 80 60V100H0Z" fill="#a84c30" /><path d="M27 68L15 34M53 68L65 34" fill="none" stroke="#f3ecdf" strokeWidth="6.500" strokeLinecap="round" /><path d="M15 34L13.500 29M65 34L66.500 29" stroke="#b97a58" strokeWidth="5" strokeLinecap="round" /><Sitter x={40} y={92} s={0.72} shirt="#f3ecdf" seat="#7f3320" /></>,
  // a phone with one message on its way
  text: <><path d="M0 74C24 64 54 72 80 64V100H0Z" fill="#a8643a" /><g transform="rotate(-8 32 66)"><rect x="17" y="40" width="30" height="52" rx="5" fill="#2a1f1c" /><rect x="20" y="45" width="24" height="41" rx="2" fill="#fff3e2" /><path d="M24 52H36M24 58H40" stroke="#d9b48c" strokeWidth="3" strokeLinecap="round" /><path d="M29 66H41" stroke="#b04a2e" strokeWidth="3" strokeLinecap="round" /></g><path d="M44 16H66a7 7 0 0 1 7 7V33a7 7 0 0 1 -7 7H55L47 47V40H44a7 7 0 0 1 -7 -7V23a7 7 0 0 1 7 -7Z" fill="#fff6e4" /><path d="M55 35C46 29 48 22 52 22Q54.500 22 55 25Q55.500 22 58 22C62 22 64 29 55 35Z" fill="#b04a2e" /></>,
  // three things, each one ringed as it is noticed
  notice: <><path d="M0 74C24 62 54 70 80 62V100H0Z" fill="#456b5c" /><path d="M21 80V60" stroke="#6a4430" strokeWidth="4" /><circle cx="21" cy="52" r="11" fill="#2f5d50" /><path d="M48 86V73L59 64L70 73V86Z" fill="#f3ecdf" /><path d="M45 74L59 62L73 74Z" fill="#b04a2e" /><path d="M56 86V79a3 3 0 0 1 6 0V86Z" fill="#f7c873" /><path d="M40 26q5 -6 9 0q5 -6 9 0" fill="none" stroke="#1f3a33" strokeWidth="2.600" strokeLinecap="round" /><g fill="none" stroke="#fff6e4" strokeWidth="1.800" strokeDasharray="3 4" strokeLinecap="round"><circle cx="21" cy="56" r="17" /><circle cx="59" cy="75" r="17" /><circle cx="49" cy="25" r="13" /></g></>,
  // out through the open door, into the light
  outside: <><path d="M0 0H80V100H0Z" fill="#b9793f" /><path d="M16 100V44a24 24 0 0 1 48 0V100Z" fill="#fdeab4" /><circle cx="40" cy="44" r="13" fill="#f2b04e" /><path d="M16 80C30 72 50 78 64 72V100H16Z" fill="#8fae78" /><path d="M31 100L36 86H46L56 100Z" fill="#f3ecdf" opacity=".8" /><Stander x={41} y={92} s={0.78} /><path d="M16 100V44C16 36 20 30 25 26V100Z" fill="#2f5d50" /></>,
  // water put out for the birds
  kind: <><circle cx="24" cy="30" r="10" fill="#fdeab4" /><path d="M0 76C24 68 56 74 80 68V100H0Z" fill="#a8643a" /><path d="M0 84H80V100H0Z" fill="#7f3f22" /><path d="M10 68H44C43 79 37 84 27 84C17 84 11 79 10 68Z" fill="#fff3e2" /><ellipse cx="27" cy="68" rx="17" ry="3.400" fill="#8fc0c9" /><path d="M56 84V78M61 84V78" stroke="#c4603f" strokeWidth="2" strokeLinecap="round" /><path d="M76 70C70 80 52 82 47 70C45 64 47 60 45 56L52 57C58 57 60 64 66 66Z" fill="#5f7f94" /><path d="M45 57L38 60L46 62Z" fill="#f2b04e" /><circle cx="49" cy="60" r="1.400" fill="#1d2320" /><path d="M56 68C62 66 70 68 74 71C68 76 60 77 56 68Z" fill="#47636f" /></>,
  // stumps, a bat and a ball: a game in the street
  walk: <><circle cx="60" cy="26" r="9" fill="#fdeab4" /><path d="M0 66C24 54 56 62 80 54V100H0Z" fill="#a84c30" /><path d="M0 84C26 76 54 82 80 76V100H0Z" fill="#7f3320" /><path d="M18 88V52M26 88V52M34 88V52" stroke="#f3e2c4" strokeWidth="3.600" strokeLinecap="round" /><path d="M16 51H36" stroke="#f7c873" strokeWidth="3" strokeLinecap="round" /><g transform="rotate(20 58 70)"><path d="M55 44H61V58H55Z" fill="#2f5d50" /><path d="M52 57H64V84a6 6 0 0 1 -12 0Z" fill="#f3c98f" /></g><circle cx="42" cy="86" r="4.600" fill="#d9432f" /></>,
  // an open book, and something growing out of it
  learn: <><circle cx="40" cy="34" r="15" fill="#f4ecd6" opacity=".35" /><path d="M0 76C24 66 54 74 80 66V100H0Z" fill="#456b5c" /><path d="M40 72V40" stroke="#1f3a33" strokeWidth="3" strokeLinecap="round" /><path d="M40 54C28 54 22 46 22 38C34 38 40 44 40 54ZM40 46C40 36 46 28 58 28C58 38 52 46 40 46Z" fill="#f7cf95" /><path d="M40 74C32 66 20 66 10 69V90C20 87 32 87 40 94C48 87 60 87 70 90V69C60 66 48 66 40 74Z" fill="#fff6e4" /><path d="M40 74V94" stroke="#cbb892" strokeWidth="2" /><path d="M17 75C23 74 29 75 34 78M17 81C23 80 29 81 34 84M63 75C57 74 51 75 46 78M63 81C57 80 51 81 46 84" fill="none" stroke="#c9b78f" strokeWidth="1.600" strokeLinecap="round" /></>,
  // the last cup, with the afternoon sun still high and the clock on the wall
  caffeine: <><path d="M0 74H80V100H0Z" fill="#3a4468" /><path d="M0 74H80V79H0Z" fill="#4f5a86" /><circle cx="54" cy="32" r="15" fill="#f4ecd6" /><circle cx="54" cy="32" r="15" fill="none" stroke="#e0a673" strokeWidth="3" /><path d="M54 32V22M54 32L61 28" stroke="#1d2744" strokeWidth="2.600" strokeLinecap="round" /><path d="M42 56C52 54 52 69 40 67" fill="none" stroke="#fff3e2" strokeWidth="3.600" /><path d="M14 52H43C43 68 39 76 28.500 76C18 76 14 68 14 52Z" fill="#fff3e2" /><ellipse cx="28.500" cy="52" rx="14.500" ry="3.200" fill="#6b3f28" /><path d="M23 45q-3 -5 0 -9M32 45q-3 -5 0 -9" fill="none" stroke="#f4ecd6" strokeWidth="2" strokeLinecap="round" opacity=".7" /></>,
  // the tangle goes in, and the notebook is tied shut
  worry: <><path d="M24 34C14 20 38 10 42 22S24 38 34 40S58 26 48 18S30 26 40 34S60 40 56 30" fill="none" stroke="#f4ecd6" strokeWidth="2.600" strokeLinecap="round" /><path d="M0 78C24 70 54 76 80 70V100H0Z" fill="#456b5c" /><rect x="17" y="52" width="46" height="38" rx="4" fill="#b04a2e" /><path d="M17 56a4 4 0 0 1 4 -4H25V90H21a4 4 0 0 1 -4 -4Z" fill="#7f3320" /><path d="M20 90H60" stroke="#fff6e4" strokeWidth="2.400" /><path d="M50 52V90" stroke="#f7cf95" strokeWidth="3.600" /><path d="M50 70C44 62 38 68 50 71C62 68 56 62 50 70Z" fill="none" stroke="#f7cf95" strokeWidth="2.400" /></>,
  // the same hour every morning, with the sun behind it
  wake: <><circle cx="40" cy="48" r="26" fill="#fdeab4" /><path d="M0 74C22 64 52 72 80 62V100H0Z" fill="#c08434" /><path d="M28 90L24 96M52 90L56 96" stroke="#7a3f28" strokeWidth="4" strokeLinecap="round" /><circle cx="40" cy="74" r="20" fill="#b04a2e" /><circle cx="40" cy="74" r="14.500" fill="#fff6e4" /><path d="M40 74V65M40 74L46 77" stroke="#2a1f1c" strokeWidth="2.600" strokeLinecap="round" /><path d="M22 58a8 8 0 0 1 11 -7ZM58 58a8 8 0 0 0 -11 -7Z" fill="#7a3f28" /><path d="M40 52V48" stroke="#7a3f28" strokeWidth="3" strokeLinecap="round" /></>,
}
const SKY: Record<string, [string, string]> = { Light: ['#e9b05a', '#fbe3b0'], Move: ['#d9764f', '#f6c79a'], Mind: ['#3f6a5c', '#a9c9b4'], Connect: ['#d98a5a', '#f8d9ae'], Body: ['#8fae78', '#e6ebc4'], Rest: ['#6b71a0', '#d5c9dc'], 'Wind-down': ['#2f3a60', '#8d86ae'] }

export function HabitArt({ id, cat, on }: { id: string; cat: string; on: boolean }) {
  const [a, b] = SKY[cat] ?? SKY.Mind
  return (
    <span aria-hidden="true" className="hab-win" data-on={on || undefined} style={{ background: `linear-gradient(${a}, ${b} 80%)` }}>
      <svg viewBox="0 0 80 100" preserveAspectRatio="xMidYMax slice">{DRAW[id]}</svg>
    </span>
  )
}
