import { useHashSpot } from '../utils/hash'
import { Jump } from '../components/Jump'
import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { PageArt } from '../sections/PageArt'
import { PageHeader } from '../components/PageHeader'
import { DangerDoors, HelplineRow } from '../components/HelplineCard'
import { getHelplines } from '../services/store'
import { HELPLINES, type Helpline } from '../data/helplines'
import { Reveal } from '../utils/motion'
import { CityDirectory } from '../sections/CityDirectory'
import { WhoToCall } from '../sections/care/WhoToCall'
import { LockScreen } from '../sections/care/LockScreen'
import { AwakeNow } from '../sections/care/AwakeNow'
import { MyPeople, SayIt } from '../components/People'

export default function Helplines() {
  useHashSpot()
  const [list, setList] = useState<Helpline[]>(HELPLINES)
  useEffect(() => { getHelplines().then(setList) }, [])
  return (
    <div className="zone min-h-full">
      <PageHeader art="helplines" label="Directory" title="Helplines and care in Pakistan"
        purpose="Free, confidential lines you can call today, and places across Pakistan where you can be seen in person or online." />
      <Jump className="pb-9" items={[['who-h', 'Who to call'], ['lines', 'All helplines'], ['mine-h', 'My people'], ['say-h', 'What to say'], ['lock-h', 'For your lock screen'], ['cities-h', 'Care near you']]} />
      <div className="mx-auto max-w-[84rem] space-y-12 px-5 pb-16">
        <AwakeNow list={list} />
        <WhoToCall />
        <section id="lines" className="scroll-mt-28">
          <Reveal><h2 className="text-[2rem] leading-tight sm:text-[2.4rem]">If you are in danger</h2></Reveal>
          <Reveal className="mt-4"><DangerDoors list={list.filter((h) => h.kind === 'emergency')} /></Reveal>
        </section>
        <section>
          <Reveal><h2 className="text-[2rem] leading-tight sm:text-[2.4rem]">Talk to someone</h2><p className="mt-1.5 text-muted">Tap a name for hours and details, or the button to call.</p></Reveal>
          <Reveal className="mt-4"><ul className="hr-list">{list.filter((h) => h.kind !== 'emergency').map((h) => <HelplineRow key={h.id} h={h} />)}</ul></Reveal>
        </section>
        <Reveal stagger={0.1} className="grid gap-4 lg:grid-cols-2">
          <section className="card p-5 sm:p-7" aria-labelledby="mine-h">
            <h2 id="mine-h" className="text-[1.8rem]">My people</h2>
            <p className="mt-1 text-muted">Two or three people you could call. Saved only on this phone.</p>
            <div className="mt-4"><MyPeople tone="page" /></div>
          </section>
          <section className="card p-5 sm:p-7" aria-labelledby="say-h">
            <h2 id="say-h" className="text-[1.8rem]">Hard to find the words?</h2>
            <p className="mt-1 text-muted">Pick a message, change it if you like, and send it.</p>
            <div className="mt-4"><SayIt tone="page" initial="call" /></div>
          </section>
        </Reveal>
        <Reveal><LockScreen /></Reveal>
        <Reveal><Link to="/care" className="card group flex items-center gap-4 p-5 text-ink no-underline sm:p-7">
          <span className="size-16 shrink-0 sm:size-24"><PageArt kind="care" /></span>
          <span className="min-w-0 flex-1"><span className="serif block text-[1.5rem] leading-[1.15] sm:text-[2rem]">First time seeing someone?</span><span className="mt-1.5 block text-muted">Who does what, seven fair questions, and a note to take with you.</span></span>
          <ArrowRight size={20} aria-hidden="true" className="shrink-0 transition-transform duration-500 group-hover:translate-x-1.5 rtl:rotate-180 rtl:group-hover:-translate-x-1.5" />
        </Link></Reveal>
        <Reveal><CityDirectory /></Reveal>
        <Reveal><p className="card measure p-5 text-[0.95rem] text-muted">
          <strong className="text-ink">A note on hours.</strong> Hours come from each service, and they change. Tele-Tabeeb 1123 says it is open day and night. If you are not safe, call 1122 or 115, or go to the nearest hospital emergency department. If a number here does not work, please tell us through the About page.
        </p></Reveal>
      </div>
    </div>
  )
}
