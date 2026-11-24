import { Link } from 'react-router-dom'
import { BookUser, MessageCircleHeart } from 'lucide-react'

/** Thumb-reach bar on phones: helplines and the companion, always one tap away. */
export function MobileSafetyBar() {
  return (
    <div className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg/92 backdrop-blur-md lg:hidden" style={{ paddingBottom: 'env(safe-area-inset-bottom)' }}>
      <div className="mx-auto flex max-w-xl items-center gap-2 px-3 py-2">
        <Link to="/helplines" className="btn btn-ghost flex-1 no-underline"><BookUser size={17} aria-hidden="true" />Helplines</Link>
        <Link to="/companion" className="btn btn-accent flex-1 no-underline"><MessageCircleHeart size={17} aria-hidden="true" />Talk</Link>
      </div>
    </div>
  )
}
