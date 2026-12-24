/** The shared "go on" hover used by big link tiles (next room, helpline rows).
    The parent needs the `group` class and `onPointerMove={glow}`. On hover a soft light follows the pointer,
    and the arrow slides out while a fresh one slides in on a circle that fills. */

export function glow(e: React.PointerEvent<HTMLElement>) {
  const r = e.currentTarget.getBoundingClientRect()
  e.currentTarget.style.setProperty('--mx', `${e.clientX - r.left}px`)
  e.currentTarget.style.setProperty('--my', `${e.clientY - r.top}px`)
}

export function GlowLight({ color, size = '28rem' }: { color: string; size?: string }) {
  return (
    <span aria-hidden="true" className="glow-light pointer-events-none absolute inset-0 opacity-0 transition-opacity duration-700 group-hover:opacity-100 group-focus-visible:opacity-100"
      style={{ background: `radial-gradient(${size} circle at var(--mx, 70%) var(--my, 50%), color-mix(in oklab, ${color} 16%, transparent), transparent 70%)` }} />
  )
}

export function Underline({ color }: { color: string }) {
  return <span aria-hidden="true" className="absolute -bottom-2 left-0 h-[2px] w-full origin-left scale-x-0 transition-transform duration-700 ease-[var(--ease-exhale)] group-hover:scale-x-100 group-focus-visible:scale-x-100" style={{ background: color }} />
}

/** fg draws the ring and the resting arrow, then fills the circle. bg is the arrow that arrives on top of the fill. */
export function ArrowCircle({ fg, bg, size = 80, className = '' }: { fg: string; bg: string; size?: number; className?: string }) {
  const a = Math.round(size * 0.375)
  const shift = 'group-hover:translate-x-12 group-focus-visible:translate-x-12'
  return (
    <span className={`relative grid shrink-0 place-items-center overflow-hidden rounded-full border rtl:-scale-x-100 ${className}`} style={{ borderColor: fg, width: size, height: size }} aria-hidden="true">
      <span className="absolute inset-0 scale-0 rounded-full transition-transform duration-500 ease-[var(--ease-exhale)] group-hover:scale-100 group-focus-visible:scale-100" style={{ background: fg }} />
      <Arrow px={a} className={`absolute transition-all duration-500 ease-[var(--ease-exhale)] ${shift} group-hover:opacity-0 group-focus-visible:opacity-0`} color={fg} />
      <Arrow px={a} className="absolute -translate-x-12 opacity-0 transition-all delay-100 duration-500 ease-[var(--ease-exhale)] group-hover:translate-x-0 group-hover:opacity-100 group-focus-visible:translate-x-0 group-focus-visible:opacity-100" color={bg} />
    </span>
  )
}

function Arrow({ className, color, px }: { className: string; color: string; px: number }) {
  return (
    <svg viewBox="0 0 24 24" width={px} height={px} className={className} aria-hidden="true">
      <path d="M4 12h15M13 6l6 6-6 6" fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  )
}
