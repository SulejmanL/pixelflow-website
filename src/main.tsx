import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'
import { initConsent } from './lib/consent'

const rootEl = document.getElementById('root')!
const app = (
  <StrictMode>
    <App />
  </StrictMode>
)

// Reuse SSR-prerendered DOM nodes on hydration so Chromium preserves the initial 0.9s LCP candidate.
if (rootEl.hasChildNodes()) {
  hydrateRoot(rootEl, app)
} else {
  createRoot(rootEl).render(app)
}

// Google Analytics only starts for visitors who accepted it earlier (see lib/consent.ts).
initConsent()

// Defer the floating chat assistant until after load/idle so LCP & TBT stay unblocked.
function schedulePixelbot() {
  let loaded = false
  const mount = () => {
    if (loaded) return
    loaded = true
    const s = document.createElement('script')
    s.src = '/pixelbot.js?v=9'
    s.async = true
    document.body.appendChild(s)
  }

  const onReady = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(mount, { timeout: 2200 })
    } else {
      globalThis.setTimeout(mount, 1500)
    }
  }

  window.addEventListener('pointerdown', mount, { once: true, passive: true })
  window.addEventListener('keydown', mount, { once: true, passive: true })
  window.addEventListener('scroll', mount, { once: true, passive: true })

  if (document.readyState === 'complete') onReady()
  else window.addEventListener('load', onReady, { once: true })
}

schedulePixelbot()
