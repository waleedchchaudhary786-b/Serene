import { LandFoot, Sitter } from '../../components/LandFoot'
import type { Guide } from './Parts'

const House = ({ x, y, s = 1, wall, roof, lit = '#f7c873' }: { x: number; y: number; s?: number; wall: string; roof: string; lit?: string }) => (
  <g transform={`translate(${x} ${y}) scale(${s})`}><path d="M-22 0V-32L0 -50L22 -32V0Z" fill={wall} /><path d="M-28 -28L0 -53L28 -28Z" fill={roof} /><rect x="-7" y="-26" width="14" height="16" rx="2" fill={lit} /></g>
)

/** Where each of the four long guides takes place. */
export function CoverLand({ g }: { g: Guide }) {
  // a dark road that does lead somewhere: a house with its light on
  if (g === 'thoughts') return (
    <LandFoot far="#22372f" mid="#1c2f29" near="#122320"><circle className="cl-glow" cx="712" cy="112" r="62" fill="#e9b48c" opacity=".22" /><House x={712} y={146} s={1.05} wall="#2f4c42" roof="#0f1c19" />
      <path d="M704 146C690 158 640 156 612 168S560 188 540 206H596C610 194 640 184 672 172S716 156 716 146Z" fill="#e9b48c" opacity=".3" /><Sitter x={500} y={186} s={0.82} seat="#2f5d50" /></LandFoot>
  )
  // rain over grey hills, one umbrella, and the grey thinning at the far edge
  if (g === 'low') return (
    <LandFoot far="#3d4f5e" mid="#33434f" near="#212d38"><g stroke="#223039" strokeWidth="5" strokeLinecap="round" fill="none"><path d="M742 148V104M742 122L722 104M742 116L764 96M742 108L734 88" /></g>
      <Sitter x={560} y={186} s={0.86} shirt="#c9d3c6" seat="#4e6473" /><path className="cl-brolly" d="M560 70C520 70 500 96 498 116C508 108 520 108 530 116C540 108 552 108 560 116C568 108 580 108 590 116C600 108 612 108 622 116C620 96 600 70 560 70Z" fill="#d49a4a" /><path d="M560 70V64" stroke="#d49a4a" strokeWidth="4" strokeLinecap="round" /></LandFoot>
  )
  // a bell on its frame above the roofs, still ringing
  if (g === 'anxiety') return (
    <LandFoot far="#c25f3d" mid="#96391f" near="#7a2c17"><House x={500} y={150} s={0.9} wall="#b9522f" roof="#6a2512" lit="#f9dcae" /><House x={778} y={146} s={1.05} wall="#a9482a" roof="#6a2512" lit="#f9dcae" />
      <path d="M602 190V92H678V190M592 92H688" fill="none" stroke="#5a1f10" strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /><path d="M590 90L640 58L690 90Z" fill="#6a2512" />
      <g className="cl-bell"><path d="M640 96V104" stroke="#5a1f10" strokeWidth="5" /><path d="M640 102C624 102 620 116 619 132L612 142H668L661 132C660 116 656 102 640 102Z" fill="#f2b47e" /><circle cx="640" cy="148" r="6" fill="#fbe3b8" /></g>
      <g className="cl-ring" fill="none" stroke="#fbe3b8" strokeWidth="4" strokeLinecap="round"><path d="M590 112Q580 124 590 138M574 104Q558 124 574 148" /><path d="M690 112Q700 124 690 138M706 104Q722 124 706 148" /></g></LandFoot>
  )
  // roofs at night, a charpai, and one window that is still awake
  return (
    <LandFoot far="#2c3f63" mid="#24355a" near="#131f38"><path d="M380 190V140H440V120H500V150H548V126H590V190ZM700 190V134H752V112A22 22 0 0 1 796 112V142H850V126H900V190Z" fill="#1a2947" />
      {[[404, 154], [462, 136], [724, 148], [866, 142]].map(([x, y]) => <rect key={x} x={x} y={y} width="9" height="14" rx="4.500" fill="#3a5080" />)}<rect className="cl-glow" x="768" y="128" width="12" height="18" rx="6" fill="#f7c873" />
      <g><path d="M600 178H690M606 178V196M684 178V196" stroke="#8a5a2b" strokeWidth="6" strokeLinecap="round" /><path d="M606 174C612 160 640 158 652 166C668 160 684 164 686 174Z" fill="#6f80b0" /><ellipse cx="618" cy="168" rx="12" ry="7" fill="#e8ecf4" /></g></LandFoot>
  )
}
