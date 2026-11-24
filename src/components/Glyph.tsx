/* Quiet typographic punctuation. Defined once, used everywhere. */
const GLYPHS = {
  anchor: '✦',  // section anchor
  pause: '◌',   // breathing / pause cue
  note: '§',    // clinical or educational note
  next: '→',    // next step
  save: '♡',    // save / bookmark
} as const

export type GlyphName = keyof typeof GLYPHS

export function Glyph({ name, tone = 'accent', className = '' }: { name: GlyphName; tone?: 'accent' | 'glow' | 'muted'; className?: string }) {
  const color = tone === 'glow' ? 'text-glow-ink' : tone === 'muted' ? 'text-muted' : 'text-accent'
  return <span aria-hidden="true" className={`${color} ${className}`}>{GLYPHS[name]}</span>
}
