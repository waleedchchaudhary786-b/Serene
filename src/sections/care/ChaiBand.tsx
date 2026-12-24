import { useHelp } from '../../components/HelpContext'
import { Reveal } from '../../utils/motion'
import { buzz } from '../../native'

/** The door to "One cup of chai" (components/Chai.tsx): for the ten minutes before something you may regret. */
export function ChaiBand({ className = '' }: { className?: string }) {
  const { chai } = useHelp()
  return (
    <Reveal className={className}>
      <button type="button" onClick={() => { chai(); buzz('latch') }} data-cursor="stay" className="cut-art chai-band group relative grid w-full items-end overflow-hidden rounded-[2rem] bg-[#8f3f27] text-start text-[#fff3e6] sm:grid-cols-[1fr_20rem]">
        <span className="block p-6 pb-2 sm:p-9">
          <span className="serif block text-[1.8rem] leading-tight sm:text-[2.4rem]">About to do something <span className="ital">you may regret?</span></span>
          <span className="mt-3 block max-w-[44ch] text-[1.05rem] opacity-90">Stay for one cup of chai first. Ten minutes, for the smoke, the message, the shouting. You decide after.</span>
          <span className="btn mt-5 bg-[#fff3e6] text-[#5a2415]">Put the pan on</span>
        </span>
        <svg viewBox="0 0 320 210" className="ch-on block h-44 w-full sm:h-full sm:min-h-52" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
          <circle cx="170" cy="104" r="86" fill="#b9603c" /><circle cx="170" cy="104" r="60" fill="#d98c62" />
          <path d="M-60 176C40 160 130 172 210 168S330 160 400 168V220H-60Z" fill="#6d2c1b" />
          <g transform="translate(118 84)"><ellipse cx="50" cy="96" rx="74" ry="11" fill="#f3d6b4" /><path d="M6 12H94L82 84Q80 92 70 92H30Q20 92 18 84Z" fill="#fff8ea" /><path d="M91 28q32 0 27 24q-5 20 -36 16" fill="none" stroke="#fff8ea" strokeWidth="9" /><path d="M12 24H88L86 34H14Z" fill="#c08552" /><path d="M20 40L25 80" stroke="#f3e2c4" strokeWidth="5" strokeLinecap="round" /></g>
          <g fill="none" stroke="#fff3e6" strokeWidth="5" strokeLinecap="round" opacity=".75">{[146, 168, 190].map((x, i) => <path key={x} className="ch-steam" style={{ animationDelay: `${i * -1.3}s` }} d={`M${x} 86q-11 -15 0 -30t0 -30`} />)}</g>
        </svg>
      </button>
    </Reveal>
  )
}
