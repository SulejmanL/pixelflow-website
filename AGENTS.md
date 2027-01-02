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

## Verification
- Run `npm run lint` (`eslint .`) and `npm run build` (`tsc -b && vite build`) after changes.
- Verify `netlify.toml` redirects/headers remain intact if deployment config is touched.
- Do not repeat passing checks; never claim unverified features work.

## AI Efficiency
- Exclude `node_modules/`, `dist/`, and `archive/` from searches.
- Avoid redundant file reads and verbose progress reports.
- Prioritize correctness and bundle/runtime stability over unrequested tweaks.

## Security & Workflow Standards
- **Secrets:** Never commit API keys, Turnstile secrets, `.env*`, `.dev.vars*`, or GCP service-account JSON files; preserve `.gitignore` rules.
- **Headers & XSS:** Keep security headers (`Content-Security-Policy`, `Strict-Transport-Security`, `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `Permissions-Policy`) intact in `public/_headers` and `netlify.toml`. Update CSP `connect-src`/`script-src`/`frame-src` whenever adding external origins. Escape dynamic HTML, use `noopener,noreferrer` on external `window.open`/links, and keep Turnstile + honeypot protection on public forms.
- **n8n Workflows (`bot/`):**
  - Set `allowedOrigins` strictly to production domains (`https://pixelflow.cloud,https://www.pixelflow.cloud`) — never leave `localhost` or retired `netlify.app` URLs.
  - Never trust spoofable `cf-connecting-ip` unless n8n is behind Cloudflare Proxy; derive client IP from the proxy-appended tail of `x-forwarded-for` or `x-real-ip`.
  - Any URL fetcher/scraper must block non-80/443 ports, resolve DNS and reject private/loopback/metadata/VPS IPs, and set `followRedirect: false` with per-hop domain validation (SSRF protection).
  - Never return raw Google/upstream API error messages to clients; return generic user-friendly errors.
- **Pre-Push:** Verify `npm run lint`, `npm run build`, and check `npm audit --omit=dev` after dependency changes.
