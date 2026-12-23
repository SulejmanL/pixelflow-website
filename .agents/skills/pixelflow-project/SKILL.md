---
name: pixelflow-project
description: >-
  Full project context, architecture map, security/SEO/performance conventions,
  n8n workflow standards, and sync-to-verify runbook for the Pixelflow website
  (pixelflow.cloud). Activate when planning, building, debugging, reviewing, or
  pushing any change in the pixelflow repository (React frontend, AI Lab demos,
  Flo chat widget, Weekly Radar, SSR prerender/SEO, Cloudflare/Netlify headers,
  or n8n workflows in bot/).
---

# Pixelflow Project Skill

Single source of truth for working safely and consistently in `pixelflow.cloud`.
Read the detailed references only when the task touches those areas:

- [architecture.md](./references/architecture.md) — routes, components, AI Lab tools, `xlsxExport`, SSR prerender & sitemap, hosting, and visual/brand conventions.
- [n8n-and-security.md](./references/n8n-and-security.md) — `bot/` workflows, Flo widget, Turnstile/rate-limit/paused-state patterns, SSRF rules, CSP/security headers, cache TTLs, and privacy/GA4 consent.
- [lessons-learned.md](./references/lessons-learned.md) — chronological log of past bugs, fixes, user corrections, and pitfalls to avoid repeating. **Read before making changes.**

## Standard Workflow

1. **Sync first** — n8n commits Weekly Radar updates directly to `origin/master`:
   `npm run sync` (runs `git pull --rebase --autostash origin master`).
2. **Inspect only what's needed** — exclude `node_modules/`, `dist/`, `dist-ssr/`, and `archive/`. Do not touch `archive/`, `.stitch/`, or `bot/` unless explicitly asked.
3. **Preserve existing architecture & single sources of truth**:
   - Site copy, services, AI Lab tools (`AI_LAB_DEMOS`, `AI_LAB_SANDBOXES`), case studies, links, and booking URL live in `src/contentCore.ts` (entry-critical summaries only!) and `src/content.ts` (lazy-loaded full copy — keep bulky metadata here so entry JS stays slim).
   - Routes and per-route SEO metadata live in `src/App.tsx` and are mirrored in `scripts/prerender-radar.mjs` (which also auto-generates `public/bot-knowledge.txt` for Flo and `public/llms.txt` for external AI crawlers on every `npm run build`).
   - Security and cache headers MUST stay in sync between `public/_headers` (Cloudflare Workers static assets) and `netlify.toml`.
4. **Build & verify** before finishing or pushing:
   - `npm run lint` (`eslint .`)
   - `npm run build` (`tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender-radar.mjs`)
   - Run `npm audit --omit=dev` whenever dependencies change.
   - Do not repeat already-passing checks, and never claim unverified features work.
5. **Learn & keep this skill current** — after every bug fix, user correction, or push that changes routes, AI Lab tools, `bot/` workflows, hosting, headers, or conventions:
   - Append the root cause and prevention rule to [lessons-learned.md](./references/lessons-learned.md) so the same mistake is never repeated.
   - Update the matching section in `SKILL.md`, `references/architecture.md`, or `references/n8n-and-security.md` in the same change.

## Continuous Learning Rule

Whenever the user corrects an approach, flags a regression, or asks to fix something in this repo:
- Fix the issue first and verify with `npm run lint` / `npm run build`.
- Record a short, actionable entry in [lessons-learned.md](./references/lessons-learned.md) (`Date · Area · Mistake/Issue · Fix & Rule`).
- Do not duplicate rules already documented; refine an existing entry if it applies.

## Non-Negotiable Rules

- **Secrets:** Never commit API keys, Turnstile secrets, `.env*`, `.dev.vars*`, or GCP service-account JSON files. All AI calls execute server-side in n8n.
- **No unnecessary bloat:** Avoid heavy new dependencies (especially 3D/bundle-size packages). Reuse `clsx`/`tailwind-merge`, `lucide-react`, existing modal shells (`LabModalShell.tsx`), and `src/lib/xlsxExport.ts` for spreadsheet exports.
- **SEO & Core Web Vitals:** Keep exactly one `<h1>` per prerendered route, inline CSS prerender intact, canonical/OG/Schema.org JSON-LD accurate, and mobile grids free of horizontal overflow. Use `noindex` only for 404/error routes.
- **External links & HTML:** Use `rel="noopener noreferrer"` on external links / `window.open`, and escape any dynamically interpolated HTML (especially in `scripts/prerender-radar.mjs` and `public/pixelbot.js`).
- **Public forms & AI demos:** Keep Cloudflare Turnstile (`TurnstileWidget.tsx`) and honeypot fields intact, keep the zero-cost `isLabEndpointPaused` status ping before running demos, and keep `LabPausedNotice.tsx` fallback behavior.
- **Origin & SSRF safety (`bot/`):** Restrict `allowedOrigins` strictly to `https://pixelflow.cloud,https://www.pixelflow.cloud` (no `localhost` or retired `netlify.app`). Never return raw upstream/Google API errors to clients. Follow full SSRF checklist in [n8n-and-security.md](./references/n8n-and-security.md).
