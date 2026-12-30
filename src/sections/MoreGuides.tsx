import { Link } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { TOPICS } from '../data/topics'
import { ARTICLES } from '../data/articles'
import { ArticleRow } from '../pages/Articles'
import { TopicCard } from '../pages/Topics'
import { Reveal } from '../utils/motion'

/** The shelf of deeper guides, at the end of Understand. */
export function MoreGuides() {
  return (
    <section data-silent className="mx-auto max-w-[84rem] px-5 pb-20" aria-labelledby="mg-h">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="mg-h" className="text-[2rem] sm:text-[2.8rem]">When it has another name</h2>
        <Link to="/care" className="btn btn-ghost no-underline">Your first visit<ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" /></Link>
      </div>
      <Reveal stagger={0.07} className="mt-6 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">{TOPICS.map((t, i) => <TopicCard key={t.id} t={t} i={i} small />)}</Reveal>
      <div className="mt-16 flex flex-wrap items-end justify-between gap-3 sm:mt-24">
        <h2 className="text-[2rem] sm:text-[2.8rem]">Questions with no easy place to ask</h2>
        <Link to="/articles" className="btn btn-ghost no-underline">All ten articles<ArrowRight size={16} aria-hidden="true" className="rtl:rotate-180" /></Link>
      </div>
      <div className="mt-4">{ARTICLES.filter((a) => a.g === 'now').map((a) => <ArticleRow key={a.id} a={a} />)}</div>
    </section>
  )
}
