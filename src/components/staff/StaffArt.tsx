import type { ReactNode } from 'react'
import { motion } from '../../utils/loop'

/* The staff room's own drawings: one painted window for each part of the work, and the lodge whose windows light up. */
const f = (d: string, c: string) => <path d={d} fill={c} />
const l = (d: string, c: string, w = 4) => <path d={d} stroke={c} strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" fill="none" />
const o = (x: number, y: number, r: number, c: string) => <circle cx={x} cy={y} r={r} fill={c} />
type Art = [sky: string, far: string, near: string, draw: ReactNode]
const ART = {
  // people on the path, more each day
  traffic: ['#8fb0a4', '#5f8570', '#2f5d50', <>{o(114, 58, 19, '#f7cf95')}{f('M34 118H52V160H34ZM62 98H80V160H62ZM90 108H108V160H90ZM118 78H136V160H118Z', '#f3ecdf')}{l('M43 100L71 80L99 90L127 58', '#b04a2e', 5)}{o(43, 100, 5, '#b04a2e')}{o(71, 80, 5, '#b04a2e')}{o(99, 90, 5, '#b04a2e')}{o(127, 58, 5, '#b04a2e')}</>],
  // a letter in the box, waiting to be read
  waiting: ['#f2b47e', '#d58a5c', '#a5603c', <>{f('M74 118H86V176H74Z', '#5e3a28')}{f('M38 122V88A24 24 0 0 1 62 64H112A20 20 0 0 1 132 84V122Z', '#2f5d50')}{f('M38 122V88A22 22 0 0 1 82 88V122Z', '#1f3a33')}{f('M46 78H86L80 108H40Z', '#fff6e4')}{l('M47 80L62 95L85 80', '#d49a4a', 3.4)}{f('M116 40H136V54H122V84H116Z', '#b04a2e')}</>],
  // words kept under an umbrella until someone answers
  held: ['#4a5f86', '#33466c', '#1d2947', <>{l('M34 40L30 52M60 24L56 36M112 22L108 34M136 44L132 56M20 84L16 96M146 88L142 100', '#a9bbdc', 3.4)}{f('M28 98A52 52 0 0 1 132 98C122 90 112 90 104 98C96 90 88 90 80 98C72 90 64 90 56 98C48 90 38 90 28 98Z', '#c4603f')}{f('M56 98A40 52 0 0 1 80 46A40 52 0 0 1 104 98C96 90 88 90 80 98C72 90 64 90 56 98Z', '#e8955a')}{l('M80 46V38M80 98V112', '#f3ecdf', 4)}{f('M54 118H106A10 10 0 0 1 116 128V146A10 10 0 0 1 106 156H70L56 168V156H54A10 10 0 0 1 44 146V128A10 10 0 0 1 54 118Z', '#fff6e4')}{l('M58 131H102M58 143H86', '#8a7a68', 4)}</>],
  // a small flag someone planted
  reports: ['#e9cfa0', '#c98b6b', '#8f5138', <>{o(116, 60, 16, '#e8955a')}{l('M60 46V166', '#4a2b20', 6)}{f('M62 48C78 40 92 58 124 48L114 72L126 96C94 104 80 86 62 96Z', '#b04a2e')}{f('M62 48C70 44 78 46 86 50V95C78 91 70 92 62 96Z', '#93381f')}</>],
  // notes pinned to a line
  wall: ['#b9ccb0', '#87a08a', '#4e7565', <>{l('M8 56C50 76 110 76 152 52', '#4a2b20', 3)}{f('M26 64L62 71L56 112L20 105Z', '#fff6e4')}{f('M70 73H106V114H70Z', '#f7cf95')}{f('M114 69L146 60L154 98L122 107Z', '#fff6e4')}{l('M32 80L52 84M30 91L46 94M78 86H98M78 97H90M124 80L140 76M126 91L138 88', '#8a6a50', 3)}{o(43, 67, 3.6, '#b04a2e')}{o(88, 73, 3.6, '#2f5d50')}{o(130, 64, 3.6, '#b04a2e')}</>],
  // a kite with news on its tail
  updates: ['#7fa3bb', '#5f8570', '#2f5d50', <>{o(34, 50, 14, '#f7cf95')}{f('M100 28L136 66L92 112L66 62Z', '#e8955a')}{f('M100 28L136 66L66 62Z', '#c4603f')}{f('M66 62L136 66L92 112Z', '#f2b47e')}{l('M100 28L92 112M66 62L136 66', '#fff6e4', 2.6)}{l('M92 112C84 128 104 134 92 148S66 158 58 176', '#fff6e4', 3)}{f('M84 124L98 118L100 132ZM88 144L104 140L100 154Z', '#b04a2e')}</>],
  // the keys to the lodge
  settings: ['#d49a4a', '#a8743a', '#6b4a2c', <>{l('M56 34H104', '#4a2b20', 7)}{l('M80 34V48', '#4a2b20', 5)}{l('M62 66A18 18 0 1 0 98 66A18 18 0 1 0 62 66', '#fff6e4', 7)}<g transform="rotate(14 72 82)">{l('M70 84V150M70 134H86M70 148H82', '#fff6e4', 8)}</g><g transform="rotate(-16 90 82)">{l('M92 84V138M92 124H106M92 136H103', '#f3d49a', 8)}</g></>],
  // the lodge's log book, open
  activity: ['#5b3b46', '#472c36', '#2f1c24', <>{o(118, 48, 15, '#f7e7b6')}{o(125, 43, 13, '#5b3b46')}{f('M18 90C40 78 62 80 80 92V160C62 148 40 148 18 158Z', '#fff6e4')}{f('M142 90C120 78 98 80 80 92V160C98 148 120 148 142 158Z', '#ead9bb')}{l('M30 100C44 94 58 95 70 101M30 116C44 110 58 111 70 117M30 132C44 126 58 127 70 133M90 101C102 95 116 94 130 100M90 117C102 111 116 110 130 116', '#a5603c', 3.4)}{f('M104 76L112 72V118L108 112L104 120Z', '#b04a2e')}</>],
  // nothing to do: a cup of chai on the step
  quiet: ['#f7cf95', '#a9c0ab', '#5f8570', <>{o(80, 78, 30, '#f2b47e')}{l('M66 100C60 90 72 86 66 74M84 100C78 90 90 86 84 74', '#fff6e4', 4)}{f('M48 112H104V136A22 22 0 0 1 82 158H70A22 22 0 0 1 48 136Z', '#b04a2e')}{l('M104 120H112A10 10 0 0 1 112 142H102', '#b04a2e', 7)}{f('M36 160H116C112 168 104 170 96 170H56C48 170 40 168 36 160Z', '#fff6e4')}</>],
} satisfies Record<string, Art>
export type StaffArtKind = keyof typeof ART

export function StaffWindow({ k, className = '' }: { k: StaffArtKind; className?: string }) {
  const [sky, far, near, draw] = ART[k] as Art
  return (
    <span className={`sr-win ${className}`} aria-hidden="true">
      <svg viewBox="0 0 160 190" preserveAspectRatio="xMidYMax slice">
        {f('M0 0H160V190H0Z', sky)}{f('M0 134C34 112 66 124 98 129S142 116 160 120V190H0Z', far)}{draw}{f('M0 172C44 160 100 176 160 165V190H0Z', near)}
      </svg>
    </span>
  )
}

/** The lodge. `lit` lights its four windows (waiting, held, reports, wall), `open` opens the door, `sent` posts the letter. */
export function Lodge({ lit = [], open, sent }: { lit?: (boolean | 'red')[]; open?: boolean; sent?: boolean }) {
  const on = (i: number) => lit[i] === 'red' ? 'red' : lit[i] ? '' : undefined
  const Pane = ({ x, i }: { x: number; i: number }) => <><path d={`M${x} 158V130a13 13 0 0 1 26 0V158Z`} className="sr-pane" data-lit={on(i)} /><path d={`M${x + 13} 118V158M${x} 139H${x + 26}`} className="sr-trim" /></>
  return (
    <svg viewBox="0 0 320 210" aria-hidden="true">
      {[0, 1, 2].map((i) => <motion.circle key={i} cx="236" cy="30" r={7 + i * 2} fill="#fff6e4" initial={{ opacity: 0 }} animate={{ y: [0, -34], x: [0, 14], opacity: [0, 0.5, 0] }} transition={{ duration: 5.4, delay: i * 1.8, repeat: Infinity, ease: 'easeOut' }} />)}
      <path d="M226 36H248V84H226Z" className="sr-roof" />
      <path d="M36 96H284V206H36Z" className="sr-wall" />
      <path d="M20 102L78 46H242L300 102Z" className="sr-roof" />
      <path d="M44 172H276" className="sr-trim" />
      <Pane x={54} i={0} /><Pane x={94} i={1} /><Pane x={200} i={2} /><Pane x={240} i={3} />
      <path d="M138 206V144a22 22 0 0 1 44 0V206Z" className="sr-pane" data-lit={open ? '' : undefined} />
      <path d="M138 206V144a22 22 0 0 1 44 0V206Z" className="sr-door" data-open={open || undefined} />
      {!open && <circle cx="173" cy="172" r="3.2" fill="#f7cf95" />}
      <path d="M138 206H182L214 232H92Z" className="sr-spill" data-lit={open || undefined} />
      {/* the lantern by the door is always on */}
      <motion.circle cx="190" cy="126" r="12" fill="#f7c873" animate={{ opacity: [0.28, 0.46, 0.28] }} transition={{ duration: 3.4, repeat: Infinity, ease: 'easeInOut' }} /><path d="M185 118h10v13a5 5 0 0 1-10 0Z" fill="#ffd98f" /><path d="M190 112v6" stroke="#7a4a32" strokeWidth="3" strokeLinecap="round" />
      {/* the letter box, and the letter with the sign-in link */}
      <path d="M12 166V208" stroke="#7a4a32" strokeWidth="6" strokeLinecap="round" /><path d="M-6 170V152a11 11 0 0 1 11-11H22a10 10 0 0 1 10 10V170Z" fill="#c4603f" />
      {sent && <motion.g initial={{ x: 150, y: 20, rotate: 24, opacity: 0 }} animate={{ x: [150, 90, 0], y: [20, -70, 0], rotate: [24, -14, 0], opacity: [0, 1, 1] }} transition={{ duration: 1.5, times: [0, 0.5, 1], ease: [0.35, 0, 0.2, 1] }}><path d="M-2 124H28V144H-2Z" fill="#fff6e4" /><path d="M-1 125L13 136L27 125" fill="none" stroke="#c4603f" strokeWidth="2.4" strokeLinejoin="round" /></motion.g>}
    </svg>
  )
}
