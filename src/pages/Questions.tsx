import { useEffect, useState } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { ChevronDown, Phone } from 'lucide-react'
import { PageHeader } from '../components/PageHeader'
import { SourceTag } from '../components/SourceTag'
import { NextRoom } from '../components/NextRoom'
import { ASKED, questionId } from '../data/faq'
import { Reveal } from '../utils/motion'
import { buzz } from '../native'

/* The questions people bring most, answered on one page. The same answers the companion gives, so they always agree.
   Each one has its own address (/questions#how-do-i-handle-exam-stress) and opens when someone arrives by it. */
export default function Questions() {
  const { hash } = useLocation(), asked = decodeURIComponent(hash.slice(1))
  const [open, setOpen] = useState<string[]>(asked ? [asked] : [])
  useEffect(() => {
    if (!asked) return
    setOpen((o) => (o.includes(asked) ? o : [...o, asked]))
    const t = setTimeout(() => document.getElementById(asked)?.scrollIntoView({ behavior: 'smooth', block: 'center' }), 700)
    return () => clearTimeout(t)
  }, [asked])
  const turn = (id: string) => { buzz('tick'); setOpen((o) => (o.includes(id) ? o.filter((x) => x !== id) : [...o, id])) }
  return (
    <div className="zone min-h-full">
      <PageHeader art="questions" label="Questions people ask" title="Straight answers, kindly said"
        purpose="Short answers about anxiety, sleep, exams, family, therapy and medicine in Pakistan. General information, not a diagnosis, and the sources are beside each one." />
      <div className="mx-auto max-w-[84rem] px-5 pb-16">
        <div className="flex flex-wrap items-center gap-3">
          <a href="tel:1122" className="btn btn-alert no-underline"><Phone size={17} aria-hidden="true" />In danger now? Call 1122</a>
          <Link to="/helplines" className="btn btn-ghost no-underline">All helplines</Link>
        </div>
        {ASKED.map((g) => (
          <section key={g.k} aria-labelledby={`q-${g.k}`} className="qa-group">
            <h2 id={`q-${g.k}`} className="text-[2rem] leading-tight sm:text-[2.6rem] lg:sticky lg:top-32 lg:self-start">{g.t}</h2>
            <Reveal className="space-y-3">
              {g.items.map((f) => {
                const id = questionId(f.q), on = open.includes(id)
                return (
                  <article key={id} id={id} className="card scroll-mt-32 overflow-hidden">
                    <h3>
                      <button type="button" aria-expanded={on} onClick={() => turn(id)} className="flex w-full items-center gap-4 px-5 py-4 text-start sm:px-6">
                        <span className="serif min-w-0 flex-1 text-[1.2rem] leading-snug sm:text-[1.35rem]">{f.q}</span>
                        <ChevronDown size={20} aria-hidden="true" className={`shrink-0 text-muted transition-transform duration-500 ${on ? 'rotate-180' : ''}`} />
                      </button>
                    </h3>
                    <div className={`grid transition-[grid-template-rows] duration-700 ease-[var(--ease-exhale)] ${on ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'}`} inert={!on}>
                      <div className="min-h-0 overflow-hidden">
                        <div className="space-y-4 px-5 pb-5 sm:px-6 sm:pb-6">
                          <p className="max-w-[64ch] text-[1.04rem] leading-[1.7]">{f.a}</p>
                          {(f.chips || f.src) && (
                            <div className="flex flex-wrap items-center gap-2">
                              {f.chips?.map((c) => <Link key={c.label} to={c.to} state={c.state} className="btn btn-ghost no-underline">{c.label}</Link>)}
                              {f.src && <SourceTag ids={f.src} />}
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  </article>
                )
              })}
            </Reveal>
          </section>
        ))}
      </div>
      <NextRoom from="/helplines" />
    </div>
  )
}
