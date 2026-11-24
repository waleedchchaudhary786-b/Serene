import { Link } from 'react-router-dom'
import { PageHeader } from '../components/PageHeader'

/** Phase 1 placeholder so every nav link resolves. Replaced in Phase 2–4. */
export default function Soon({ index, label, title, purpose }: { index: string; label: string; title: string; purpose: string }) {
  return (
    <PageHeader index={index} label={label} title={title} purpose={purpose}>
      <p className="mt-8 font-mono text-[0.8rem] text-muted">◌ this room is still being built ·{' '}
        <Link to="/helplines" className="text-exit-ink">helplines are open now →</Link></p>
    </PageHeader>
  )
}
