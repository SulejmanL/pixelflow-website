# AGENTS.md — websites/pixelflow

**Stack:** React 19, TypeScript, Vite 8, Tailwind CSS v4 (`@tailwindcss/vite`), Lucide React, static SSR prerender (`scripts/prerender-radar.mjs`), Cloudflare Workers Static Assets (`wrangler.jsonc`, `public/_headers`, `public/_redirects`) + `netlify.toml` parity, `.stitch/DESIGN.md`, and `bot/`.

## General Development Principles
- Preserve the existing React 19 + Vite static SSR prerender architecture, `.stitch/DESIGN.md` design system, and header parity across `public/_headers` and `netlify.toml`.
- Prefer minimal, targeted changes; avoid unnecessary refactoring.
- Reuse existing components (`LabModalShell`, `PageHero`, `RouteMeta`, `src/lib/router.tsx`) and lightweight `src/contentCore.ts` constants.
- Avoid adding dependencies without justification, especially heavy 3D/bundle-size packages.
- Never modify unrelated files (including `archive/`, `.stitch/`, or `bot/` unless specifically tasked).

## Before Implementation
- Run `git pull --rebase --autostash origin master` at the start of implementation work (n8n commits Weekly Radar updates directly to `origin/master`).
- Inspect only the relevant files in `src/`, `public/`, or `netlify.toml`.
- Check SEO tags, 3D scene performance impact, and route dependencies before editing.
- Create a short plan for multi-file tasks; ask only when essential details are missing.

## Implementation
- Write clean, typed, modular React components following established naming conventions.
- Maintain responsive layouts, accessibility, and SEO metadata (`title`, meta descriptions, canonical/OG tags).
- Guard 3D/Spline scenes and async operations against runtime errors and layout shift.
- **SSR Hydration & JSON-LD:** Keep top-level prerendered pages (`HomePage`, `WorkPage`, `ServicesPage`, `AILabPage`, `AboutPage`, `ContactPage`, `PrivacyPage`) eagerly imported so initial navigation never flashes a blank `<Suspense>` fallback. Use `useSyncExternalStore` for client-only DOM/script checks (`TurnstileWidget`), and clear prerendered `script[type="application/ld+json"][data-prerendered]` nodes before injecting dynamic JSON-LD (`ServiceDetailPage`, `RadarPage`).
- **Turnstile Retry & Modal Accessibility:** Increment `resetSignal` on `TurnstileWidget` whenever a form submission fails validation or network checks (`SopDemoModal`, `ReelDemoModal`, `AdPackDemoModal`, `Contact`) so single-use tokens never lock users out. Wrap modals in `LabModalShell` for focus trapping, `Escape` handling, and focus restoration.
- **Overlay Z-Index & WCAG Contrast:** Keep floating UI layers non-overlapping (`CookieBanner` `z-[45]` < `pixelbot` bubble `z-[48]` < `pixelbot` chat box `z-[65]` < mobile `Nav` drawer `z-[70]`; `Footer` `pb-28 sm:pb-24` and `sm:mr-20`). Maintain WCAG AA tokens (`--color-ink-muted: #94a3b8`, `--color-border-hairline: rgba(255, 255, 255, 0.16)`) in sync with `.stitch/DESIGN.md`.
- **CWV & Data Exports:** Never link oversized `512x512` PNGs as `<link rel="icon">` or hide mobile LCP hero preloads behind desktop-only `media="(min-width: 1024px)"`. In `src/lib/xlsxExport.ts`, apply the leading `'` formula-injection guard on `-`/`+` only when followed by another character (never corrupt bare `"-"` cells into `'-`). In `src/lib/n8nWorkflowLint.ts`, use bounded/line-scoped matching instead of greedy multi-line `[\s\S]*?` regexes across whole JSON payloads.

## Verification & Cloudflare Deployment
- Run `npm test` (`node --test tests/*.test.ts`), `npm run lint` (`eslint .`), `npm run build` (`tsc -b && vite build && vite build --ssr ... && node scripts/prerender-radar.mjs`), and `npm run verify:prerender` after changes.
- **Cloudflare Workers Static Assets `_redirects` Rule (`[code: 100324]`):** `public/_redirects` MUST contain **only relative source paths** (e.g., `/cs-operations /support-operations 301`). Never put absolute source URLs (`https://www.pixelflow.cloud/*`) in `public/_redirects` — `wrangler deploy` fails with `[code: 100324]`. Domain-level `www.pixelflow.cloud` → `https://pixelflow.cloud` (`301`) lives in Cloudflare Zone Redirect Rules (`http_request_dynamic_redirect`) so `pixelflow-website` remains a zero-invocation static-assets Worker.
- **Post-Push Build Verification:** After `git push origin master`, always verify via `cloudflare_cloudflare` MCP (`/accounts/{account_id}/builds/workers/{tag}/builds`) that the latest `pixelflow-website` Workers Build finished with `build_outcome: "success"` before reporting deployment complete.
- Verify `public/_headers` and `netlify.toml` remain in parity whenever headers/CSP change (including `https://static.cloudflareinsights.com` in `script-src` and `https://cloudflareinsights.com https://*.cloudflareinsights.com` in `connect-src`).
- Do not repeat passing checks; never claim unverified features work.

## AI Efficiency
- Exclude `node_modules/`, `dist/`, and `archive/` from searches.
- Avoid redundant file reads and verbose progress reports.
- Prioritize correctness and bundle/runtime stability over unrequested tweaks.

## Security & Workflow Standards
- **Secrets:** Never commit API keys, Turnstile secrets, `.env*`, `.dev.vars*`, or GCP service-account JSON files; preserve `.gitignore` rules.
- **Headers & XSS:** Keep security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) intact in `public/_headers` and `netlify.toml`. Update CSP `connect-src`/`script-src`/`frame-src` whenever adding external origins. Escape dynamic HTML, use `noopener,noreferrer` on external `window.open`/links, and keep Turnstile + honeypot protection on public forms.
- **n8n Workflows (`bot/` & live `n8n-skills_n8n-mcp`):**
  - Manage live workflows exclusively through `n8n-skills_n8n-mcp` (following `using-n8n-skills-official`), never the unauthenticated legacy `n8n-mcp` server.
  - Set `allowedOrigins` strictly to production domains (`https://pixelflow.cloud,https://www.pixelflow.cloud`) — never leave `*`, `localhost`, or retired `netlify.app` URLs.
  - Use `crypto.randomUUID()` (never `Math.random()`) for job/request IDs, and configure `retryOnFail: true, maxTries: 3, waitBetweenTries: 5000` + `onError: "continueErrorOutput"` wired to a `5xx` `Respond to Webhook` branch on external email/API nodes.
  - Never trust spoofable `cf-connecting-ip` unless n8n is behind Cloudflare Proxy; derive client IP from the proxy-appended tail of `x-forwarded-for` or `x-real-ip`.
  - Any URL fetcher/scraper must block non-80/443 ports, resolve DNS and reject private/loopback/metadata/VPS IPs, and set `followRedirect: false` with per-hop domain validation (SSRF protection).
  - Never return raw Google/upstream API error messages (`error.message`) to clients; return generic user-friendly errors, and never read/print/overwrite live Turnstile or API secrets.
- **Pre-Push:** Verify `npm test`, `npm run lint`, `npm run build`, `npm run verify:prerender`, and check `npm audit --omit=dev` after dependency changes.
