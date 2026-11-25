import { useEffect, useState } from 'react'
import { PageHeader } from '../components/PageHeader'
import { HelplineCard } from '../components/HelplineCard'
import { getHelplines } from '../services/store'
import { HELPLINES, type Helpline } from '../data/helplines'
import { Reveal } from '../utils/motion'
import { CityDirectory } from '../sections/CityDirectory'

export default function Helplines() {
  const [list, setList] = useState<Helpline[]>(HELPLINES)
  useEffect(() => { getHelplines().then(setList) }, [])
  const groups: [string, Helpline['kind'][]][] = [
    ['Emergency · if you are in danger', ['emergency']],
    ['Talk to someone', ['counselling', 'referral']],
    ['Outside Pakistan', ['directory']],
  ]
  return (
    <div className="zone min-h-full">
      <PageHeader index="§" label="Directory" title="Helplines & care"
        purpose="Free, confidential lines you can call today, and places across Pakistan where you can be seen in person or online." />
      <div className="mx-auto max-w-[84rem] space-y-12 px-5 pb-16">
        {groups.map(([title, kinds]) => (
          <section key={title}>
            <h2 className="label mb-4">{title}</h2>
            <Reveal stagger={0.06} className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
              {list.filter((h) => kinds.includes(h.kind)).map((h) => <HelplineCard key={h.id} h={h} />)}
            </Reveal>
          </section>
        ))}
        <CityDirectory />
        <p className="card measure p-5 text-[0.95rem] text-muted">
          <strong className="text-ink">A note on hours.</strong> We could not confirm a Pakistani mental health line that is open
          around the clock right now. If it is late and you are not safe, call 1122 or 115, or go to the nearest hospital
          emergency department. We check these numbers regularly. If one does not work, please tell us through the About page.
        </p>
      </div>
    </div>
  )
}
