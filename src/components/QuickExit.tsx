import { useEffect } from 'react'
import { LogOut } from 'lucide-react'
import { isNative, nativeQuickExit, SYNTHETIC } from '../native'
import { forget, isShared } from '../services/shared'

const SAFE_URL = 'https://www.google.com'

/** Leave immediately. replace() means Back will not return here. */
export function quickExit() {
  if (isShared()) forget()
  if (isNative) { void nativeQuickExit(); return }
  try { sessionStorage.clear() } catch { /* ignore */ }
  document.title = 'Google'
  document.body.style.visibility = 'hidden'
  window.location.replace(SAFE_URL)
}

/** Esc pressed twice within 700 ms anywhere on the site. */
export function useQuickExitShortcut() {
  useEffect(() => {
    let last = 0
    const onKey = (e: KeyboardEvent) => {
      if (e.key !== 'Escape' || (e as unknown as Record<string, boolean>)[SYNTHETIC]) return
      const now = performance.now()
      if (now - last < 700) quickExit()
      last = now
    }
    window.addEventListener('keydown', onKey, true)
    return () => window.removeEventListener('keydown', onKey, true)
  }, [])
}

export function QuickExitButton({ variant = 'full', className = '' }: { variant?: 'full' | 'compact'; className?: string }) {
  return (
    <button type="button" onClick={quickExit}
      className={`btn btn-exit ${variant === 'compact' ? 'px-4 text-[0.85rem]' : ''} ${className}`}
      aria-label="Quick exit. Leaves this site immediately. Shortcut: press Escape twice.">
      <LogOut size={16} aria-hidden="true" />
      <span>Quick exit</span>
      {variant === 'full' && <kbd className="font-mono text-[0.7rem] opacity-80">Esc ×2</kbd>}
    </button>
  )
}
