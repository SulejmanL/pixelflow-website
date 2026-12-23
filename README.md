# Pixelflow — pixelflow.cloud

Website for **[Pixelflow](https://pixelflow.cloud)**, a founder-led studio by [Sulejman Leković](https://github.com/SulejmanL) that builds n8n and AI workflow automations, knowledge base systems, support operations tooling and fast React websites for B2B SaaS teams.

The site is a working showcase as well as a marketing site. Its AI features run on live n8n workflows, which are published in **[n8n-support-workflows](https://github.com/SulejmanL/n8n-support-workflows)**.

## Live AI features

| Feature | Where | Backend |
| :--- | :--- | :--- |
| **Flo** — website support and lead-capture assistant | Chat widget on every page (`public/pixelbot.js`) | [`flo-ai-support-assistant.json`](https://github.com/SulejmanL/n8n-support-workflows/blob/main/workflows/flo-ai-support-assistant.json): grounded prompt, Gemini Flash-Lite with Flash fallback, lead capture |
| **Website KB Q&A sandbox** — paste any public docs URL, then ask questions answered only from that site | [/ai-lab](https://pixelflow.cloud/ai-lab) & [/services](https://pixelflow.cloud/services) → **Test on your site** (`src/components/KbDemoModal.tsx`) | [`kb-live-crawler-qa-bot.json`](https://github.com/SulejmanL/n8n-support-workflows/blob/main/workflows/kb-live-crawler-qa-bot.json): SSRF guard, per-IP limits, prioritized crawler, anti-bot detection, dual-model failover |
| **AI Lab** — Voice & Video → SOP, Photo → Ad Pack, AI Reels Engine | [/ai-lab](https://pixelflow.cloud/ai-lab) (`src/pages/AILabPage.tsx`, `src/lib/lab.ts`) | Live n8n webhooks ([`voice-video-to-sop-generator.json`](https://github.com/SulejmanL/n8n-support-workflows/blob/main/workflows/voice-video-to-sop-generator.json) + multimodal image/Veo pipelines) with automatic on-request fallback when paused (`LabPausedNotice.tsx`) |
| **Weekly Radar** — weekly brief on AI, n8n and Google Search changes | [/radar](https://pixelflow.cloud/radar) | `src/data/radar.json`, prerendered per issue |

### Cost and abuse controls

- Before running a demo, the AI Lab sends a lightweight `status` ping (`isLabEndpointPaused`) so the health check does not spend AI or Turnstile credits.
- Cloudflare Turnstile (`TurnstileWidget.tsx`) protects the AI Lab demos and the contact form.
- The KB sandbox limits knowledge text to 16,000 characters on both the client and the server, and n8n enforces daily per-IP scan and question budgets.

## Stack

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Framer Motion, React Router v7, React Helmet Async
- **Visuals:** Interactive canvas "neural constellation" (`ConstellationScene.tsx`) and Evervault-style section backgrounds
- **SEO and agent readiness:** Static prerender of every route with canonicals, Open Graph and Schema.org JSON-LD (`scripts/prerender-radar.mjs`), generated `sitemap.xml`, and `public/llms.txt`
- **Hosting:** Cloudflare Workers static assets (`wrangler.jsonc`, custom domains `pixelflow.cloud` and `www.pixelflow.cloud`). Security and cache headers are in `public/_headers`.
- **Automation backend:** Self-hosted n8n (webhooks), Google Gemini API

## Project structure

```
src/
  App.tsx              Route switch (/, /services, /ai-lab, /radar, /work, /about, /contact, /privacy)
  content.ts           Site copy, services, case studies (single source of truth)
  components/          UI sections, demo modals (KB, Reels, Ad Pack, SOP), consent banner
  pages/               Route pages
  lib/                 Router, lab API client, consent, radar helpers
  data/radar.json      Weekly Radar issues
  entry-server.tsx     SSR entry used by the prerenderer
public/
  pixelbot.js          Flo chat widget
  llms.txt, robots.txt, sitemap.xml, _headers, _redirects
scripts/
  prerender-radar.mjs  Post-build static prerender + sitemap generator
```

## Commands

| Command | What it does |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Vite dev server |
| `npm run build` | Type check, client build, SSR build and static prerender into `dist/` |
| `npm run lint` | ESLint |
| `npm run preview` | Serve the production build locally |

## Security

This repository contains no API keys or credentials. AI calls run server-side in n8n. The frontend only calls public, rate-limited webhook endpoints. The KB sandbox webhook, for example, accepts only `pixelflow.cloud` origins.
