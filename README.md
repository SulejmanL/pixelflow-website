# Pixelflow — pixelflow.cloud

[![CI — Lint, Test, SSR Prerender & Security Gate](https://github.com/SulejmanL/pixelflow-website/actions/workflows/ci.yml/badge.svg)](https://github.com/SulejmanL/pixelflow-website/actions/workflows/ci.yml)
[![Live Site](https://img.shields.io/badge/Live-pixelflow.cloud-1448ff)](https://pixelflow.cloud)
[![AI Lab](https://img.shields.io/badge/Playground-pixelflow.cloud%2Fai--lab-10b981)](https://pixelflow.cloud/ai-lab)

Website and interactive engineering playground for **[Pixelflow](https://pixelflow.cloud)**, a founder-led studio by [Sulejman Leković](https://github.com/SulejmanL) that builds n8n and AI workflow automations, knowledge base systems, customer support operations (SupportOps) tooling, fast React websites, and technical SEO & GEO (AI Search) systems for B2B SaaS teams.

The site doubles as a live working showcase: visitors can test real n8n + Gemini pipelines and zero-upload DevSecOps / SupportOps sandboxes directly in their browser, backed by companion open-source repositories:

- **[n8n-workflow-lint](https://github.com/SulejmanL/n8n-workflow-lint)** — Zero-dependency 13-rule static security & production-readiness linter, Git-safe JSON sanitizer, CLI, and GitHub Action for n8n blueprints.
- **[ai-supportops-eval-engine](https://github.com/SulejmanL/ai-supportops-eval-engine)** — 5-layer SupportOps ticket triage, pre-LLM PII/secret redactor, Slack-to-KB synthesizer, and **52/52 CI hallucination & prompt-injection evaluation gate**.
- **[n8n-support-workflows](https://github.com/SulejmanL/n8n-support-workflows)** — Sanitized production n8n workflow blueprints (Flo assistant, SSRF-safe live KB crawler, Slack slash-command ops, SOP generator & reporting).

---

## Live AI features & diagnostic sandboxes

| Feature | Where | Architecture / Backend |
| :--- | :--- | :--- |
| **n8n Workflow Security Linter** | [/ai-lab](https://pixelflow.cloud/ai-lab), [/services](https://pixelflow.cloud/services), [/ai-automations](https://pixelflow.cloud/ai-automations) (`N8nLinterModal.tsx`) | 100% browser-local (`src/lib/n8nWorkflowLint.ts`): 13 rules across hardcoded secrets, SSRF, Webhook CORS, spoofed IP headers, retries & broken `$('Node')` refs + Git-safe `.json` sanitizer & `.xlsx` export |
| **Support Ticket Triage & SLA Router** | [/ai-lab](https://pixelflow.cloud/ai-lab), [/services](https://pixelflow.cloud/services), [/support-operations](https://pixelflow.cloud/support-operations) (`TicketTriageModal.tsx`) | Live n8n `/ticket-triage` webhook (Gemini Flash-Lite -> Flash failover) + deterministic pre-LLM PII/Luhn secret scrubber (`src/lib/ticketTriage.ts`), P1–P4 SLA timers, Slack escalation preview & Jira/ClickUp bug cards |
| **CSV → Executive WBR Generator** | [/ai-lab](https://pixelflow.cloud/ai-lab), [/services](https://pixelflow.cloud/services), [/support-operations](https://pixelflow.cloud/support-operations) (`WbrGeneratorModal.tsx`) | 100% browser-local RFC-4180 CSV analytics (`src/lib/wbrCsvEngine.ts`): P50/P90 FRT & TTR, priority SLA attainment, WoW trends, Pareto AI deflection drivers, Slack/Notion Markdown brief & 4-sheet `.xlsx` WBR |
| **Website KB Q&A Sandbox** | [/ai-lab](https://pixelflow.cloud/ai-lab), [/services](https://pixelflow.cloud/services) (`KbDemoModal.tsx`) | Live n8n crawler & grounded Q&A (`kb-live-crawler-qa-bot.json`): DNS/IP SSRF guard, per-IP budgets, dual-model failover, zero guessing |
| **cURL SEO & Peer Benchmark** | [/ai-lab](https://pixelflow.cloud/ai-lab), [/technical-seo](https://pixelflow.cloud/technical-seo) (`SeoAuditDemoModal.tsx`) | Raw HTML meta/heading/JSON-LD, `llms.txt` / AI crawler checks, HTTP security headers & 1–10 competitor matrix with `.xlsx` export |
| **Help Center & RAG Auditor** | [/ai-lab](https://pixelflow.cloud/ai-lab), [/knowledge-base](https://pixelflow.cloud/knowledge-base) (`KbAuditDemoModal.tsx`) | Crawls up to 12 docs pages (or Markdown cards) for H2/H3 RAG chunking, stub articles & search metadata gaps with `.xlsx` export |
| **SupportOps & n8n ROI Calculator** | [/ai-lab](https://pixelflow.cloud/ai-lab), [/support-operations](https://pixelflow.cloud/support-operations) (`RoiCalculatorModal.tsx`) | Models monthly hours & SaaS spend saved across Tier-1 KB deflection, automated WBRs & self-hosted Docker n8n with `.xlsx` export |
| **Generative AI Lab** (AI Reels, Photo → Ad Pack, Voice & Video → SOP) | [/ai-lab](https://pixelflow.cloud/ai-lab) (`AILabPage.tsx`) | Multimodal n8n + Gemini/Veo webhooks with zero-cost `status` health pings (`isLabEndpointPaused`) and Cloudflare Turnstile |
| **Flo** — website support & lead assistant | Every page (`public/pixelbot.js`) | Grounded in build-generated `public/bot-knowledge.txt` (15-min n8n static cache), dual-Gemini failover & lead capture |
| **Weekly Radar** | [/radar](https://pixelflow.cloud/radar) | Automated n8n weekly brief committed to `src/data/radar.json` and statically prerendered per issue |

---

## Stack & CI Quality Gates

- **Frontend:** React 19, TypeScript, Vite 8, Tailwind CSS v4, Framer Motion, React Router v7, React Helmet Async
- **Zero-dependency exports & engines:** Standards-compliant multi-sheet OpenXML `.xlsx` generator (`src/lib/xlsxExport.ts`), static n8n linter, RFC-4180 WBR analytics engine, and 5-layer SupportOps guardrail engine
- **SEO & AI agent readiness:** Post-build static SSR prerender (`scripts/prerender-radar.mjs`) with inlined critical CSS, single-`<h1>` enforcement, Open Graph, Schema.org JSON-LD, `sitemap.xml`, `public/llms.txt`, and `public/bot-knowledge.txt`
- **CI/CD (`.github/workflows/ci.yml`):** Automated ESLint, `node:test` unit suite (`tests/*.test.ts`), SSR prerender + single-`<h1>` / JSON-LD / CSP header parity audit (`scripts/verify-prerender.mjs`), `npm audit`, and Gitleaks secret scanning
- **Hosting:** Cloudflare Workers static assets (`wrangler.jsonc`) on `pixelflow.cloud` with strict CSP, HSTS, `X-Frame-Options: DENY`, and `nosniff` headers mirrored across `public/_headers` and `netlify.toml`

---

## Project structure

```text
src/
  App.tsx                  Route switch (/, /services, /ai-lab, /radar, /work, /about, /contact, /privacy)
  contentCore.ts           Slim entry-critical route & service summaries
  content.ts               Lazy-loaded full copy, services, AI Lab tools & case studies
  components/              UI sections, interactive sandbox & generative demo modals
  pages/                   Route pages
  lib/                     Router, xlsxExport, n8nWorkflowLint, ticketTriage, wbrCsvEngine, lab API
  data/radar.json          Weekly Radar issues
  entry-server.tsx         SSR entry used by the static prerenderer
public/
  pixelbot.js              Flo chat widget
  llms.txt, bot-knowledge.txt, robots.txt, sitemap.xml, _headers, _redirects
scripts/
  prerender-radar.mjs      Post-build static SSR prerender + sitemap/llms.txt/bot-knowledge generator
  verify-prerender.mjs     CI assertion gate for single-H1, JSON-LD, CSP parity & secret hygiene
tests/
  n8nWorkflowLint.test.ts  Unit tests for 13-rule n8n static analyzer & Git sanitizer
  ticketTriage.test.ts     Unit tests for PII/Luhn secret redactor & 5-layer triage guardrails
  wbrCsvEngine.test.ts     Unit tests for RFC-4180 CSV parser, P50/P90 percentiles & WBR metrics
```

---

## Commands

| Command | What it does |
| :--- | :--- |
| `npm install` | Install dependencies |
| `npm run dev` | Start Vite dev server |
| `npm test` | Run native Node TypeScript unit tests (`tests/*.test.ts`) |
| `npm run lint` | Run ESLint static analysis |
| `npm run build` | Type check, client build, SSR build & static prerender into `dist/` |
| `npm run verify:prerender` | Verify prerendered HTML, single-`<h1>`, JSON-LD, CSP header parity & zero leaked secrets |
| `npm run preview` | Preview production build locally |

## Security

This repository contains zero API keys or credentials. Server-side AI calls execute inside self-hosted n8n behind strict `pixelflow.cloud` CORS locks, Cloudflare Turnstile verification, DNS/IP SSRF guards, pre-LLM PII scrubbing, and daily per-IP spend budgets.
