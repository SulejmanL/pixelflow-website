# n8n Workflows, Flo Widget & Security Standards

## n8n Workflows in `bot/`
Do not modify `bot/*.json` unless explicitly tasked. Current workflows tracked in repo:
- `bot/pixelbot-workflow.json` — Flo website support & lead-capture chat assistant (`public/pixelbot.js`).
- `bot/contact-form-workflow.json` — Contact form submission webhook.
- `bot/kb-demo-workflow.json` — Website KB Q&A live crawler & QA bot.
- `bot/kb-audit-workflow.json` — KB AI-readiness auditor.
- `bot/seo-audit-workflow.json` — SEO & competitor benchmark auditor.
- `bot/ad-pack-demo-workflow.json` — Photo → Ad Pack demo pipeline.
- `bot/reel-demo-workflow.json` — AI Reels demo pipeline.
- `bot/sop-demo-workflow.json` — Voice & Video → SOP generator.
- `bot/ticket-triage-workflow.json` — 5-layer SupportOps Ticket Triage & SLA Router (`POST /webhook/ticket-triage`).
- `bot/weekly-radar-workflow.json` — Automated Weekly Radar publisher (commits directly to `origin/master`).

## n8n Security Rules
- **Allowed origins:** Set `allowedOrigins` strictly to `https://pixelflow.cloud,https://www.pixelflow.cloud` — never leave `localhost` or retired `netlify.app` URLs.
- **Client IP detection:** Never trust spoofable `cf-connecting-ip` unless n8n is behind Cloudflare Proxy; derive client IP from the proxy-appended tail of `x-forwarded-for` or `x-real-ip`.
- **SSRF protection (for any URL fetcher/crawler/scraper):**
  - Block non-80/443 ports.
  - Resolve DNS and reject private, loopback, link-local, metadata, and VPS IPs.
  - Set `followRedirect: false` with per-hop domain validation.
- **Error handling:** Never return raw Google/upstream API error messages to clients; return generic user-friendly errors.
- **Cost & abuse controls:**
  - Use `isLabEndpointPaused()` (`{ action: "status", jobId: "ping" }` with 5s timeout) before running AI Lab demos so health checks spend zero AI or Turnstile credits.
  - Treat HTTP `404` or `>= 500` (or network/timeout error) as paused (`LabOfflineError`), showing `LabPausedNotice.tsx` with contact/call fallback.
  - Enforce knowledge text caps (16,000 chars) on both client and server and daily per-IP scan/question budgets in n8n.

## Flo Chat Widget (`public/pixelbot.js` & `bot/pixelbot-workflow.json`)
- Loaded across all pages; styled to match Pixelflow's AI-Lab/cobalt/obsidian palette with themed chat stickers and `/pixelbot-avatar.jpg`.
- Served with `Cache-Control: public, max-age=0, must-revalidate` so updates propagate immediately.
- Escape any dynamic HTML rendered in messages and use `noopener,noreferrer` for external links.
- **Auto-updating knowledge (`Znanje` node):** Fetches `https://pixelflow.cloud/bot-knowledge.txt` (with `followRedirect: false`, 4s timeout, and `"COMPANY: Pixelflow"` prefix check) and caches it in `$getWorkflowStaticData('global')` (`s.kbText`, `s.kbFetchedAt`) for 15 minutes (60s backoff on fetch failure), falling back to an embedded `FALLBACK` string. Add any new AI Lab tools, services, or case studies to `src/content.ts` so `npm run build` updates `bot-knowledge.txt` and `llms.txt` automatically.

## Security Headers & CSP (`public/_headers` & `netlify.toml`)
Keep both files aligned whenever updating headers, redirects, or external origins:
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Permissions-Policy: camera=(), microphone=(), geolocation=(), payment=()`
- `Strict-Transport-Security: max-age=31536000; includeSubDomains; preload`
- `Content-Security-Policy` allows:
  - `script-src`: `'self' 'unsafe-inline'`, `https://challenges.cloudflare.com`, `https://www.googletagmanager.com`
  - `style-src`: `'self' 'unsafe-inline'`, `https://fonts.googleapis.com`
  - `font-src`: `'self' data:`, `https://fonts.gstatic.com`
  - `img-src`: `'self' data: blob:` + GA4/Google/DoubleClick domains
  - `media-src`: `'self' blob: data:`, `https://n8n.srv1528732.hstgr.cloud`
  - `connect-src`: `'self'`, `https://n8n.srv1528732.hstgr.cloud`, `https://challenges.cloudflare.com`, GA4/GTM/DoubleClick/Google, `https://*.spline.design`
  - `frame-src`: `https://challenges.cloudflare.com`
  - `worker-src`: `'self' blob:`
  - `object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'; upgrade-insecure-requests`
- Whenever adding a new external API, CDN, or iframe origin, update **both** `public/_headers` and `netlify.toml`.

## Cache TTLs
- `/assets/*` and `/pflow-emblem*`: `public, max-age=31536000, immutable`
- `/pixelbot-avatar.jpg`: `public, max-age=31536000`
- `/og-image.png`: `public, max-age=2592000, stale-while-revalidate=2592000`
- `/logo-*.png`: `public, max-age=86400, stale-while-revalidate=86400`
- `/apple-touch-icon.png`, `/favicon.ico`, `/favicon.svg`: `public, max-age=86400`
- `/bot-knowledge.txt`, `/llms.txt`: `public, max-age=300, stale-while-revalidate=300`
- `/pixelbot.js`: `public, max-age=0, must-revalidate`

## Privacy, Analytics & Consent
- GA4 (`gtag.js`) is deferred and gated behind cookie consent (`src/components/CookieBanner.tsx`, `src/lib/consent.ts`).
- Keep `src/pages/PrivacyPage.tsx` and `/privacy` in `sitemap.xml` accurate whenever data collection, third-party tools, or chat/form handling changes.
