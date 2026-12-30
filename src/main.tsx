import './services/shared'
import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { MemoryRouter } from 'react-router-dom'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/noto-nastaliq-urdu/400.css'
import '@fontsource/caveat/500.css'
import '@fontsource/caveat/700.css'
import './index.css'
import App from './App'
import { ThemeProvider } from './theme/ThemeProvider'
import { LangProvider } from './i18n/lang'
import { SiteRouter } from './i18n/address'
import { initPrefs } from './services/prefs'
import { initRipple } from './utils/ripple'
import { initTilt } from './utils/tilt'
import { initSleep } from './utils/sleep'
import { initInstall } from './services/install'
import { initHaptics } from './native'

initPrefs()
initRipple()
initTilt(); initSleep()
initInstall()
initHaptics()

// Restore a deep link that came through public/404.html
try {
  const r = sessionStorage.getItem('sukoon-redirect')
  if (r) { sessionStorage.removeItem('sukoon-redirect'); history.replaceState(null, '', r) }
} catch { /* storage unavailable */ }

document.documentElement.classList.add('app-up') // the page is ours now (see index.html)
try { sessionStorage.removeItem('srn-again') } catch { /* private mode */ }
createRoot(document.getElementById('root')!).render(
  <StrictMode>
    {import.meta.env.VITE_ROUTER === 'memory' ? (
      // Preview hosts that cannot serve deep links keep navigation in memory.
      <MemoryRouter><ThemeProvider><LangProvider><App /></LangProvider></ThemeProvider></MemoryRouter>
    ) : (
      <SiteRouter><ThemeProvider><LangProvider><App /></LangProvider></ThemeProvider></SiteRouter>
    )}
  </StrictMode>,
)

// Remember how the person is moving around: keyboard shows focus rings, pointer and touch hide them.
addEventListener('keydown', (e) => { if ((e.target as HTMLElement)?.closest?.('input, textarea, [contenteditable]') && e.key !== 'Tab') return; if (e.key === 'Tab' || e.key.startsWith('Arrow') || e.key === 'Enter' || e.key === ' ') document.documentElement.classList.add('kbd') }, true)
addEventListener('pointerdown', () => document.documentElement.classList.remove('kbd'), true)
