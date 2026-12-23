# Pixelflow Lessons Learned

Running log of real issues, fixes, and user corrections so future sessions never repeat the same mistakes.
Format: `YYYY-MM-DD · Area · Issue → Rule`

## Baseline (from repo history)

- **Git sync · Weekly Radar conflicts** — n8n commits Weekly Radar updates directly to `origin/master`. → Always run `npm run sync` (`git pull --rebase --autostash origin master`) before starting implementation work.
- **Git on Windows sandbox** — Commands that write `.git/index.lock` (like `git add` / `git commit`) may fail with `Permission denied` inside the sandbox. → Retry only that git command outside the sandbox when needed.
- **SEO · Duplicate `<h1>` from `<noscript>`** — Leaving the body `<noscript>` fallback in prerendered HTML creates a second `<h1>` for crawlers. → Keep `<noscript>` stripped in `scripts/prerender-radar.mjs` so every route has exactly one `<h1>`.
- **SEO · Prerender & sitemap drift** — Adding a page (like `/privacy`) without updating `scripts/prerender-radar.mjs` / `sitemap.xml` / `public/llms.txt` leaves it missing from crawlers and AI agents. → Mirror every new indexable route in `src/App.tsx`, `scripts/prerender-radar.mjs`, `sitemap.xml`, and (for major sections) `public/llms.txt`.
- **Performance · Render-blocking CSS & JS entry size** — External CSS round-trips hurt mobile LCP. → Keep inline CSS injection (`<style id="pf-inline-css">`) and React SSR + `hydrateRoot` intact in `scripts/prerender-radar.mjs`.
- **CSP · GA4 / Google Analytics blocked** — Incomplete CSP caused GA4 console errors; un-deferred `gtag.js` hurt performance. → Keep all GA4/GTM/DoubleClick/Google origins in both `public/_headers` and `netlify.toml`, and keep `gtag.js` deferred and gated behind cookie consent (`CookieBanner.tsx`).
- **Favicon caching** — Aggressive icon caching and missing multi-size `.ico` prevented updated favicons from showing. → Keep multi-size `public/favicon.ico`, cache-busted icon links when changing icons, and short cache TTL (`max-age=86400`) for favicons/touch icons.
- **Mobile layout · Grid card overflow** — Wide inner content caused horizontal overflow inside CSS grid cards on narrow viewports. → Always test/guard grid children (`min-w-0`, responsive padding/wrapping) across all pages.
- **AI Lab · Burning AI/Turnstile credits on offline checks** — Calling full generation endpoints just to check if a workflow is online wastes credits. → Always use the lightweight `isLabEndpointPaused()` status ping (`{ action: "status", jobId: "ping" }`) and show `LabPausedNotice.tsx` when paused.
- **n8n security · Origin, IP, SSRF & errors** — `localhost`/retired `netlify.app` in `allowedOrigins`, trusting spoofable `cf-connecting-ip`, following unchecked redirects on URL fetchers, or leaking raw Google/upstream API errors create security holes. → Enforce all rules in [n8n-and-security.md](./n8n-and-security.md) on every workflow edit.
- **Bundles · Avoid heavy Excel libraries** — Spreadsheet exports don't need bulky dependencies. → Reuse the zero-dependency multi-sheet `.xlsx` helper in `src/lib/xlsxExport.ts`.

## New Corrections & Lessons

<!-- Append new entries below as we build and fix things together. -->
