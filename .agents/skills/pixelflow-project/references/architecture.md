# Pixelflow Architecture & Conventions

## Stack & Hosting
- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Framer Motion, React Router v7, React Helmet Async, `lucide-react`, `clsx` + `tailwind-merge`.
- **Visuals:** Interactive canvas "neural constellation" (`src/components/ConstellationScene.tsx`), Evervault-style backgrounds (`EvervaultBackground.tsx`), MovingBorder cards (`MovingBorderCard.tsx`), plus Spline/Three.js packages available where guarded.
- **Hosting:** Primary hosting is **Cloudflare Workers static assets** (`wrangler.jsonc`, serving `./dist` with `drop-trailing-slash` and `404-page`, custom domains `pixelflow.cloud` and `www.pixelflow.cloud`). `netlify.toml` is kept aligned with the same redirects/headers.
- **Contact:** `sulejman@pixelflow.cloud`, Calendly `https://calendly.com/sulejman-lekovic/30min`.
- **Automation backend:** Self-hosted n8n at `https://n8n.srv1528732.hstgr.cloud/webhook` (proxied locally in dev via `/__n8n_webhook`).

## Brand & Design System
- **Identity:** Editorial light/dark Swiss-grid clarity paired with obsidian/orange accents and custom P-wave logo (`src/components/Logo.tsx`, `public/favicon.svg`, multi-size `public/favicon.ico`, `public/pflow-emblem*.webp`).
- **Palette:** `paper` `#f8f9fb`, `paper-2` `#eef1f8`, obsidian `#050810`, deep navy `#0b1122`, cobalt `#1448ff`, periwinkle `#92b6ff`, orange `#f97316`.
- **Typography:** `Inter` + italic `Instrument Serif` (`accent-serif`) + `JetBrains Mono` uppercase eyebrows. Preloaded Google Fonts in `index.html`.
- **Layout & mobile:** Homepage places `About` between `Weekly Radar` and `Contact`. Always prevent grid card overflow on mobile viewports across all pages.

## Routes (`src/App.tsx`)
All routes except `/` are lazy-loaded with `React.lazy` + `<Suspense>`:
- `/` — `HomePage`
- `/services` — `ServicesPage`
- `/ai-automations` — `ServiceDetailPage` (`id: "ai"`)
- `/web-design` — `ServiceDetailPage` (`id: "web"`)
- `/knowledge-base` — `ServiceDetailPage` (`id: "kb"`)
- `/support-operations` — `ServiceDetailPage` (`id: "cs"`, legacy redirect from `/cs-operations`)
- `/technical-seo` — `ServiceDetailPage` (`id: "seo"`, legacy redirect from `/seo`)
- `/ai-lab` — `AILabPage`
- `/radar` & `/radar/:slug` — `RadarPage` / `RadarIssueRoute` (source: `src/data/radar.json`)
- `/work` — `WorkPage` (includes WanderCheap SEO & Web showcase card, KB migration, Slack bots, WBR dashboards)
- `/about` — `AboutPage`
- `/contact` — `ContactPage`
- `/privacy` — `PrivacyPage`
- `*` — `NotFoundPage` (`noindex`)

Single source of truth for entry-critical service summaries, SEO titles/descriptions, paths, legacy paths, and audiences is `src/contentCore.ts`; detailed service copy, `AI_LAB_DEMOS`, `AI_LAB_SANDBOXES`, `AGENT_SKILL_KIT` (verified `n8n Production Chatbot Kit` on Agensi), case studies (`PROJECTS`), process steps (`PROCESS`), and privacy sections live in `src/content.ts` (lazy-loaded so the homepage entry bundle stays ~64 kB).

## Live AI Lab & Interactive Sandboxes
Built around shared modal shell `src/components/LabModalShell.tsx` and client helpers in `src/lib/lab.ts`:
- **n8n Workflow Security & Production Linter** (`N8nLinterModal.tsx`, engine `src/lib/n8nWorkflowLint.ts`, companion CLI/GitHub Action repo `SulejmanL/n8n-workflow-lint`) — 100% browser-local 13-rule security & reliability audit with Git-safe `.json` sanitizer and `.xlsx` export.
- **Support Ticket Triage & SLA Router** (`TicketTriageModal.tsx`, engine `src/lib/ticketTriage.ts`, live webhook `/ticket-triage` + instant deterministic fallback, companion 52-case benchmark repo `SulejmanL/ai-supportops-eval-engine`) — pre-LLM PII/secret scrubbing, P1–P4 SLA routing, Slack `#escalations` preview, Jira/ClickUp bug cards, and `.xlsx` export.
- **CSV → Executive WBR Generator** (`WbrGeneratorModal.tsx`, engine `src/lib/wbrCsvEngine.ts`) — 100% browser-local RFC-4180 CSV parser computing P50/P90 FRT & TTR, priority SLA attainment, WoW deltas, Pareto Tier-1 AI deflection drivers, Slack/Notion Markdown brief, and 4-sheet `.xlsx` WBR workbook.
- **Website KB Q&A sandbox** (`KbDemoModal.tsx`) — paste a public docs URL, ask questions answered only from that site (16,000 char cap client & server).
- **Live SEO & Competitor Benchmark** (`SeoAuditDemoModal.tsx`) — live audit with Excel export.
- **KB AI-Readiness Auditor** (`KbAuditDemoModal.tsx`) — audits KB readiness for AI agents with Excel export.
- **SupportOps ROI Calculator** (`RoiCalculatorModal.tsx`) — interactive ROI sandbox with Excel export.
- **AI Reels Engine** (`ReelDemoModal.tsx`) — endpoint `/reel-demo`.
- **Photo → Ad Pack** (`AdPackDemoModal.tsx`) — endpoint `/ad-pack-demo`.
- **Voice & Video → SOP** (`SopDemoModal.tsx`) — endpoint `/sop-demo`.
- **Verified Agent Skill / Free Starter Kit** (`#starter-kit` in `AILabPage.tsx`) — featured split-stage card linking to the security-scanned `n8n Production Chatbot Kit` and 3 companion kits on Agensi (`https://www.agensi.io/skills/n8n-production-chatbot-kit`), also linked on the Founder card (`/about`).
- **Live Apify Store Actors & Standby MCP Servers** (`#mcp-servers` in `AILabPage.tsx`, `APIFY_MCP_ACTORS` in `src/content.ts`) — 4 public cloud Actors & open-source Streamable HTTP (`/mcp`) / `stdio` MCP servers (`spa-seo-and-geo-auditor`, `n8n-security-and-chatbot-auditor`, `supportops-triage-guardrails`, `europe-trip-true-cost-calculator`) on `https://apify.com/sulejmanl` and `github.com/SulejmanL/*-mcp`, auto-indexed into `public/bot-knowledge.txt` and `public/llms.txt` on build.
- **Exports:** Zero-dependency multi-sheet Excel (`.xlsx`) generator in `src/lib/xlsxExport.ts` used by the SEO, KB audit, and ROI tools.

## Build, SSR Prerendering & SEO Pipeline
`npm run build` executes:
1. `tsc -b`
2. `vite build` (outputs client bundle to `dist/`)
3. `vite build --ssr src/entry-server.tsx --outDir dist-ssr`
4. `node scripts/prerender-radar.mjs`

What `scripts/prerender-radar.mjs` does:
- Strips the body `<noscript>` fallback to preserve the single-`<h1>` rule.
- Inlines Vite's compiled CSS (`<style id="pf-inline-css">`) into `<head>` ahead of JSON-LD/scripts to eliminate render-blocking CSS round-trips on mobile.
- Renders every static route, every `/radar/:slug` issue, and `404.html` using `renderRoute` from `dist-ssr/entry-server.js` (hydrated via `hydrateRoot` in `src/main.tsx`).
- Injects exact `<title>`, meta description, canonical URL, Open Graph/Twitter cards, and Schema.org JSON-LD (`BreadcrumbList`, etc.).
- Generates `sitemap.xml` (remember to keep `/privacy` and any new indexable routes included).
- Auto-generates `public/bot-knowledge.txt` (and `dist/bot-knowledge.txt`) + `public/llms.txt` (and `dist/llms.txt`) directly from `src/content.ts` (`SERVICES`, `PROJECTS`, `PROCESS`, `AI_LAB_DEMOS`, `AI_LAB_SANDBOXES`) and the latest issue in `src/data/radar.json`, so Flo (`Pixelflow Bot`) and external AI answer engines learn every site update automatically on deploy.
