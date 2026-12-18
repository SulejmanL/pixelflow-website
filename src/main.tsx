import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
import './index.css'
import App from './App.tsx'

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: (...args: unknown[]) => void
  }
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)

// Defer non-critical third-party analytics & floating chat until after LCP / first user interaction.
function schedulePostPaintServices() {
  // Buffer initial page_view in dataLayer immediately so GA4 misses zero visits
  window.dataLayer = window.dataLayer || []
  function gtag(...args: unknown[]) {
    window.dataLayer!.push(args)
  }
  window.gtag = gtag
  gtag('js', new Date())
  gtag('config', 'G-GQVXWWF0L9')

  let botLoaded = false
  let gaLoaded = false

  const mountBot = () => {
    if (botLoaded) return
    botLoaded = true
    const s = document.createElement('script')
    s.src = '/pixelbot.js?v=9'
    s.async = true
    document.body.appendChild(s)
  }

  const mountGa = () => {
    if (gaLoaded) return
    gaLoaded = true
    const s = document.createElement('script')
    s.src = 'https://www.googletagmanager.com/gtag/js?id=G-GQVXWWF0L9'
    s.async = true
    document.head.appendChild(s)
  }

  const onFirstInteraction = () => {
    mountBot()
    mountGa()
    window.removeEventListener('pointerdown', onFirstInteraction)
    window.removeEventListener('keydown', onFirstInteraction)
    window.removeEventListener('scroll', onFirstInteraction)
    window.removeEventListener('touchstart', onFirstInteraction)
  }

  window.addEventListener('pointerdown', onFirstInteraction, { passive: true })
  window.addEventListener('keydown', onFirstInteraction, { passive: true })
  window.addEventListener('scroll', onFirstInteraction, { passive: true })
  window.addEventListener('touchstart', onFirstInteraction, { passive: true })

  const onReady = () => {
    if ('requestIdleCallback' in window) {
      window.requestIdleCallback(mountBot, { timeout: 2200 })
    } else {
      globalThis.setTimeout(mountBot, 1500)
    }
    // Load 184 KB gtag.js after mobile LCP & TBT settle (or immediately on interaction above)
    globalThis.setTimeout(mountGa, 3800)
  }

  if (document.readyState === 'complete') onReady()
  else window.addEventListener('load', onReady, { once: true })
}

schedulePostPaintServices()
