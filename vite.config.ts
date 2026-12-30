import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { readdirSync, statSync } from 'node:fs'
import { join, relative } from 'node:path'
import { createHash } from 'node:crypto'

/** Fetch the two fonts the first screen uses straight away, so headings do not jump when the font arrives on a slow phone connection. */
function preloadFirstFonts(): Plugin {
  const wanted = [/fraunces-latin-full-normal-.*\.woff2$/, /plus-jakarta-sans-latin-wght-normal-.*\.woff2$/]
  return {
    name: 'preload-first-fonts',
    transformIndexHtml: {
      order: 'post',
      handler(_html, ctx) {
        if (!ctx.bundle) return []
        return Object.keys(ctx.bundle).filter((f) => wanted.some((w) => w.test(f))).map((f) => ({
          tag: 'link', injectTo: 'head' as const,
          attrs: { rel: 'preload', as: 'font', type: 'font/woff2', crossorigin: '', href: `${process.env.VITE_BASE || '/'}${f}` },
        }))
      },
    },
  }
}

/** Writes sw.js, the small background script that keeps a copy of the site on the phone, so it opens without signal.
    It lists every file of this build, and its name changes with each build, so phones fetch the new version on their next visit. */
function offlineCopy(): Plugin {
  const publicFiles = (dir: string, root = dir): string[] => readdirSync(dir).flatMap((f) => {
    const p = join(dir, f)
    return statSync(p).isDirectory() ? publicFiles(p, root) : [relative(root, p).split('\\').join('/')]
  })
  return {
    name: 'offline-copy',
    apply: 'build',
    generateBundle(_o, bundle) {
      // older .woff fonts are only for very old browsers; every phone that can install the app uses .woff2
      // and the site is only in English and Urdu, so fonts for other alphabets are left out (fetched only if ever needed)
      const built = Object.keys(bundle).filter((f) => !f.endsWith('.woff') && !f.endsWith('.map') && !/(cyrillic|greek|vietnamese)/.test(f))
      const files = [...new Set(['./', 'index.html', ...built, ...publicFiles('public').filter((f) => f !== '404.html' && !f.startsWith('_') && !f.startsWith('shots/'))])]
      const version = createHash('sha1').update(files.join('|')).digest('hex').slice(0, 10)
      const source = `// Serene offline copy, generated at build time. Version ${version}.
const CACHE = 'serene-${version}'
const FILES = ${JSON.stringify(files)}

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => Promise.allSettled(FILES.map((f) => c.add(f)))).then(() => self.skipWaiting()))
})
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k.startsWith('serene-') && k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()))
})
self.addEventListener('fetch', (e) => {
  const req = e.request
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return
  // pages: try the network for the freshest version, fall back to the saved copy when offline
  if (req.mode === 'navigate') {
    e.respondWith(fetch(req).catch(() => caches.match('index.html', { ignoreSearch: true, ignoreVary: true }).then((r) => r || caches.match('./'))))
    return
  }
  // files: the saved copy first, it is instant; anything new is saved as it arrives
  e.respondWith(caches.match(req, { ignoreSearch: true, ignoreVary: true }).then((hit) => hit || fetch(req).then((res) => {
    if (res.ok && res.type === 'basic') { const copy = res.clone(); caches.open(CACHE).then((c) => c.put(req, copy)) }
    return res
  })))
})

// notifications the person turned on in Your space. The words come from Serene's server and are always neutral.
self.addEventListener('push', (e) => {
  let d = {}
  try { d = e.data ? e.data.json() : {} } catch (_) { d = {} }
  const kind = ['checkin', 'reply', 'helped'].includes(d.kind) ? d.kind : 'checkin'
  const body = typeof d.body === 'string' && d.body ? d.body : 'A quiet minute for yourself?'
  const url = typeof d.url === 'string' ? d.url : (kind === 'checkin' ? 'progress' : 'community')
  // one tag per kind, so a new alert replaces the last one instead of stacking up
  e.waitUntil(self.registration.showNotification(d.title || 'Serene', {
    body, tag: 'serene-' + kind, icon: 'icons/apple-touch-icon.png', badge: 'icons/icon-96.webp', data: { url },
  }))
})
self.addEventListener('notificationclick', (e) => {
  e.notification.close()
  // only ever open a page of this site
  let target = self.registration.scope
  try { const u = new URL((e.notification.data && e.notification.data.url) || '', self.registration.scope); if (u.href.startsWith(self.registration.scope)) target = u.href } catch (_) { /* keep the home page */ }
  e.waitUntil(self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then((list) => {
    const open = list.find((c) => c.url.startsWith(self.registration.scope))
    if (open) return open.focus().then((c) => (c && 'navigate' in c ? c.navigate(target) : c))
    return self.clients.openWindow(target)
  }))
})
`
      this.emitFile({ type: 'asset', fileName: 'sw.js', source })
    },
  }
}

/** Two things a page may use only in a browser, stood in for while the search pages are written (tools/seo):
    pop-ups, which are drawn into the page body, are left out, and stored settings answer with their starting value. */
function forSearchPages(): Plugin {
  return {
    name: 'for-search-pages', enforce: 'pre',
    transform(code, id, opts) {
      if (!opts?.ssr || !id.includes('/src/') || !/createPortal|useSyncExternalStore/.test(code)) return
      let out = code
      if (/import \{[^}]*\bcreatePortal\b[^}]*\} from 'react-dom'/.test(out)) out = out.replace(/(import \{[^}]*)\bcreatePortal\b([^}]*\} from 'react-dom')/, '$1createPortal as _portal$2') + '\nfunction createPortal(..._: any[]): any { return null }\n'
      if (/import \{[^}]*\buseSyncExternalStore\b[^}]*\} from 'react'/.test(out)) out = out.replace(/(import \{[^}]*)\buseSyncExternalStore\b([^}]*\} from 'react')/, '$1useSyncExternalStore as _store$2') + '\nfunction useSyncExternalStore(s: any, g: any): any { return _store(s, g, g) }\n'
      return { code: out, map: null }
    },
  }
}

// base can be set to '/<repo>/' for GitHub Pages project sites via VITE_BASE
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [forSearchPages(), react(), tailwindcss(), preloadFirstFonts(), offlineCopy()],
  build: {
    rollupOptions: {
      output: {
        // The animation library changes less often than the app, so phones can keep it cached between updates.
        manualChunks: (id) => (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion') ? 'motion' : undefined),
      },
    },
  },
})
