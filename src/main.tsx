import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter } from 'react-router-dom'
import '@fontsource-variable/fraunces/full.css'
import '@fontsource-variable/plus-jakarta-sans'
import '@fontsource-variable/jetbrains-mono'
import '@fontsource/noto-nastaliq-urdu/400.css'
import './index.css'
import App from './App'
import { ThemeProvider } from './theme/ThemeProvider'

// Restore a deep link that came through public/404.html
try {
  const r = sessionStorage.getItem('sukoon-redirect')
  if (r) { sessionStorage.removeItem('sukoon-redirect'); history.replaceState(null, '', r) }
} catch { /* storage unavailable */ }

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter basename={import.meta.env.BASE_URL}>
      <ThemeProvider>
        <App />
      </ThemeProvider>
    </BrowserRouter>
  </StrictMode>,
)
