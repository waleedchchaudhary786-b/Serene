import { Link } from 'react-router-dom'
import { Wordmark } from './Wordmark'
import { QuickExitButton } from './QuickExit'
import { NAV } from './nav'

export function Footer() {
  return (
    <footer className="zone mt-auto">
      <div className="mx-auto grid max-w-[84rem] gap-10 px-5 py-12 md:grid-cols-[1.4fr_1fr_1fr] lg:py-16">
        <div className="space-y-4">
          <Wordmark />
          <p className="max-w-[40ch] text-[0.95rem] text-muted">
            An open space for understanding anxiety, sleep and heavy thoughts. Sukoon is not a medical or emergency service.
          </p>
          <QuickExitButton />
        </div>
        <nav aria-label="Sections">
          <p className="label mb-3">§ Read & regulate</p>
          <ul className="space-y-1">
            {NAV.map((n) => <li key={n.to}><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to={n.to}>{n.label}</Link></li>)}
          </ul>
        </nav>
        <nav aria-label="Site information">
          <p className="label mb-3">§ Help & site</p>
          <ul className="space-y-1">
            <li><Link className="tap inline-flex items-center font-semibold text-exit-ink no-underline hover:underline" to="/helplines">Crisis helplines</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/companion">Support companion</Link></li>
            <li><Link className="tap inline-flex items-center text-ink no-underline hover:text-accent" to="/about">About & safety policy</Link></li>
          </ul>
        </nav>
      </div>
      <div className="border-t border-line">
        <p className="mx-auto max-w-[84rem] px-5 py-4 font-mono text-[0.7rem] text-muted">
          Sukoon · سکون · made with care in Lahore · press Esc twice to leave quickly
        </p>
      </div>
    </footer>
  )
}
