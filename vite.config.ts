import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'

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

// base can be set to '/<repo>/' for GitHub Pages project sites via VITE_BASE
export default defineConfig({
  base: process.env.VITE_BASE || '/',
  plugins: [react(), tailwindcss(), preloadFirstFonts()],
  build: {
    rollupOptions: {
      output: {
        // The animation library changes less often than the app, so phones can keep it cached between updates.
        manualChunks: (id) => (id.includes('node_modules/motion') || id.includes('node_modules/framer-motion') ? 'motion' : undefined),
      },
    },
  },
})
