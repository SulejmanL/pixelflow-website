import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Defer floating chat assistant until after initial load/idle so LCP & TBT stay unblocked.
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
      window.requestIdleCallback(mount, { timeout: 2000 })
    } else {
      globalThis.setTimeout(mount, 1200)
    }
  }

  if (document.readyState === 'complete') onReady()
  else window.addEventListener('load', onReady, { once: true })
}

schedulePixelbot()
