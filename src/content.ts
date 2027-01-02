import type { ServiceId } from "./contentCore.ts";
export {
  AUDIENCES,
  BOOK_EXTERNAL,
  BOOK_HREF,
  CALENDLY_URL,
  EMAIL,
  LINKS,
  SERVICE_SUMMARIES,
  type ServiceId,
  type ServiceSummary,
} from "./contentCore.ts";

export type AiLabDemoId = "reels" | "adpack" | "sop";
export type AiLabSandboxId =
  | "n8n-linter"
  | "ticket-triage"
  | "wbr-generator"
  | "kb-qa"
  | "seo-benchmark"
  | "kb-auditor"
  | "roi-calc";

export type AiLabDemoMeta = {
  id: AiLabDemoId;
  num: string;
  sticker: string;
  category: string;
  title: string;
  time: string;
  tagline: string;
  doneForYou: string;
  cta: string;
  botSummary: string;
};

export type AiLabSandboxMeta = {
  id: AiLabSandboxId;
  badge: string;
  category: string;
  title: string;
  time: string;
  tagline: string;
  doneForYou: string;
  cta: string;
  botSummary: string;
};

export const AI_LAB_DEMOS: AiLabDemoMeta[] = [
  {
    id: "reels",
    num: "01",
    sticker: "🎬",
    category: "Video engine",
    title: "AI Reels Engine",
    time: "~2 min",
    tagline: "Paste your URL or product photo and get a ready-to-post 9:16 Reel with native sound.",
    doneForYou: "Monthly Reels pipeline wired directly to your store or content calendar.",
    cta: "Try 1 free Reel",
    botSummary:
      "Paste a website URL, short brief, or product photo to generate 3 scroll-stopping hooks, a shot plan, social caption, and an 8-second 9:16 MP4 Reel with native audio.",
  },
  {
    id: "adpack",
    num: "02",
    sticker: "📸",
    category: "Creative suite",
    title: "Photo → Ad Pack",
    time: "~90 sec",
    tagline: "Drop one plain product photo and unlock studio creatives, a vertical video ad, and copy.",
    doneForYou: "Auto-generates full ad packs for every new product in Shopify or Sheets.",
    cta: "Unlock free Ad Pack",
    botSummary:
      "Upload one plain product photo to generate 3 studio/lifestyle ad creatives, ad headlines and primary copy, plus a 9:16 vertical video ad.",
  },
  {
    id: "sop",
    num: "03",
    sticker: "📄",
    category: "Docs engine",
    title: "Voice & Video → SOP",
    time: "~15 sec",
    tagline: "Turn any screen recording, voice note, or rough notes into a polished Help Center guide.",
    doneForYou: "Turns Loom, Zoom, or Slack updates into live Notion, Guru, or Help Center docs.",
    cta: "Generate free SOP",
    botSummary:
      "Upload a short screen recording or voice note (up to 8 MB / ~60s) or paste rough process notes (or click \"Use a sample\") to generate a polished Help Center article, Internal SOP, or Onboarding Guide with edge-case FAQs and 1-click Markdown copy in ~15 seconds.",
  },
];

export const AI_LAB_SANDBOXES: AiLabSandboxMeta[] = [
  {
    id: "n8n-linter",
    badge: "FREE · 100% LOCAL",
    category: "n8n DevSecOps Engine",
    title: "n8n Workflow Security Linter",
    time: "Instant",
    tagline:
      "Drop any exported n8n .json blueprint to audit hardcoded secrets, SSRF risks, wildcard CORS, missing retries, and broken node refs in-browser.",
    doneForYou: "Hardened Docker / Cloud n8n builds, CI linting gates & Zapier migrations.",
    cta: "Lint an n8n workflow",
    botSummary:
      "Free, 100% in-browser static security & production-readiness linter for n8n workflow JSONs (zero upload; powered by open-source github.com/SulejmanL/n8n-workflow-lint). Checks 13 rules across hardcoded API keys, SSRF, Webhook CORS, spoofable IP headers, retries/timeouts, broken $('Node') refs, and pinData leaks, with 1-click Git-safe JSON sanitizer and multi-sheet .xlsx audit export.",
  },
  {
    id: "ticket-triage",
    badge: "LIVE n8n · GUARDRAILED",
    category: "SupportOps Triage Router",
    title: "Support Ticket Triage & SLA Router",
    time: "~2 sec",
    tagline:
      "Scrub leaked API keys & PII pre-LLM, route P1–P4 SLAs, block prompt injections, and preview grounded replies, Slack escalations & Jira bug cards.",
    doneForYou: "5-layer triage & escalation pipelines wired into Zendesk, Intercom, Slack & ClickUp.",
    cta: "Test live ticket triage",
    botSummary:
      "Interactive 5-layer B2B SaaS SupportOps triage sandbox backed by a live n8n + Gemini Flash-Lite/Flash failover webhook (and 52/52 CI evaluation suite at github.com/SulejmanL/ai-supportops-eval-engine). Scrubs API keys, Luhn payment cards, JWTs, and emails before LLM inference, enforces deterministic P1–P4 SLAs and 14-day refund guardrails, and previews customer macros, Slack #escalations cards, and ClickUp/Jira bug reports.",
  },
  {
    id: "wbr-generator",
    badge: "FREE · ZERO UPLOAD",
    category: "SupportOps WBR Analytics",
    title: "CSV → Executive WBR Generator",
    time: "Instant",
    tagline:
      "Upload an Intercom, Zendesk, or Jira ticket CSV locally to compute P50/P90 FRT & TTR, SLA breaches, WoW deltas, and a 4-sheet .xlsx WBR.",
    doneForYou: "Automated Monday WBR pipelines across Intercom, Zendesk, ClickUp & Google Sheets.",
    cta: "Generate WBR from CSV",
    botSummary:
      "Free, 100% browser-local Weekly Business Review (WBR) generator. Parses Intercom, Zendesk, Freshdesk, or Jira CSV exports without uploading customer data to compute P50/P90 First Response & Resolution times, priority SLA attainment, Week-over-Week trends, Tier-1 AI deflection candidates, Slack/Notion Markdown briefs, and a 4-sheet .xlsx executive workbook.",
  },
  {
    id: "kb-qa",
    badge: "FREE · NO EMAIL",
    category: "Support & Docs Engine",
    title: "Website Knowledge Base Q&A",
    time: "~5 sec",
    tagline:
      "Crawl up to 12 public pages (or upload .txt / .md notes) and test an AI support assistant grounded strictly in your docs.",
    doneForYou: "Full help center assistant wired to Intercom, Zendesk, Slack, or your site.",
    cta: "Test KB bot on your site",
    botSummary:
      "Free, no-email browser sandbox (also available from /services -> \"Test on your site\"). Crawl up to 12 public website or Help Center pages (or paste/upload .txt or .md notes) and ask questions answered strictly from those docs with zero guessing.",
  },
  {
    id: "seo-benchmark",
    badge: "FREE · NO EMAIL",
    category: "Technical SEO & Web Engine",
    title: "cURL SEO & Peer Benchmark",
    time: "~3 sec",
    tagline:
      "Inspect raw HTML meta tags, Schema JSON-LD, and security headers — or benchmark side-by-side against 1–10 competitors.",
    doneForYou: "Direct code fixes for SPA prerendering, Schema JSON-LD, Core Web Vitals & headers.",
    cta: "Launch SEO & Peer Benchmark",
    botSummary:
      "Free, no-email technical SEO auditor. Inspects raw server/cURL HTML meta tags, headings, Schema.org JSON-LD, Core Web Vitals, and HTTP security headers, or benchmarks a site side-by-side against 1 to 10 competitors (with auto-find peers, CSV, and multi-sheet .xlsx Excel report export).",
  },
  {
    id: "kb-auditor",
    badge: "FREE · NO EMAIL",
    category: "Knowledge Base Hygiene",
    title: "Help Center & RAG Auditor",
    time: "~5 sec",
    tagline:
      "Scan up to 12 docs articles (or Markdown cards) for H2/H3 RAG chunking, thin stubs, and search meta gaps before AI rollout.",
    doneForYou: "Zero-loss Guru/Zendesk/Intercom migrations + Slack-to-KB auto-draft bots.",
    cta: "Audit your Help Center",
    botSummary:
      "Free, no-email knowledge base AI-readiness auditor. Scans up to 12 public Help Center articles (or pasted/uploaded Markdown cards) for H2/H3 RAG chunk structure, thin stub articles, and search metadata gaps before rolling out AI agents, with multi-sheet .xlsx Excel audit export.",
  },
  {
    id: "roi-calc",
    badge: "INSTANT · ZERO HYPE",
    category: "SupportOps & n8n Planner",
    title: "SupportOps & n8n ROI Calculator",
    time: "Instant",
    tagline:
      "Model monthly team hours and SaaS spend reclaimed via Tier-1 KB deflection, automated WBR reporting, and self-hosted n8n.",
    doneForYou: "End-to-end Intercom/Zendesk triage, live WBR dashboards & Docker n8n pipelines.",
    cta: "Calculate your ROI",
    botSummary:
      "Instant interactive planner with no email required. Models monthly support hours and SaaS spend saved through Tier-1 knowledge base ticket deflection, automated WBR reporting, and migrating Zapier tasks to self-hosted or cloud n8n, with downloadable multi-sheet .xlsx Excel ROI model.",
  },
];

export type AgentSkillKitMeta = {
  title: string;
  version: string;
  marketplace: string;
  category: string;
  priceLabel: string;
  trustBadge: string;
  href: string;
  tagline: string;
  highlights: string[];
  packageFiles: string[];
  doneForYou: string;
  cta: string;
  botSummary: string;
};

export const AGENSI_AFFILIATE_HREF = "https://www.agensi.io/r/SULEJMANLEKOVIC";

export const AGENT_SKILL_KITS: AgentSkillKitMeta[] = [
  {
    title: "n8n Production Chatbot Kit",
    version: "v1.0.0",
    marketplace: "Agensi",
    category: "Workflow Automation · SKILL.md",
    priceLabel: "Free · Open Skill",
    trustBadge: "Security Scan Passed",
    href: "https://www.agensi.io/skills/n8n-production-chatbot-kit",
    tagline:
      "Get a security-scanned, production-ready n8n website chatbot package that answers strictly from a grounded knowledge base, enforces daily per-visitor spend limits, fails over across AI providers, and captures leads safely.",
    highlights: [
      "Ready-to-import n8n support & lead workflow",
      "Grounded live website KB crawler (zero guessing)",
      "Lightweight 1-line embeddable chat widget",
      "Automatic daily per-visitor AI spend caps",
      "Malicious-link SSRF & bot abuse protection",
      "Automatic backup AI provider failover",
    ],
    packageFiles: [
      "SKILL.md",
      "assets/support-chatbot-workflow.json",
      "assets/kb-live-crawler-workflow.json",
      "assets/chat-widget.js",
      "assets/bot-knowledge.example.txt",
      "references/CUSTOMIZATION_GUIDE.md",
    ],
    doneForYou:
      "Want this wired directly into your live Help Center, Intercom/Zendesk, Slack escalations, and custom domain? We deploy and maintain it end-to-end.",
    cta: "Get free kit on Agensi",
    botSummary:
      "Free, security-scanned SKILL.md & n8n starter kit published by Sulejman Lekovic on Agensi (v1.0.0, compatible with Claude Code, Cursor, Codex, OpenClaw and 30+ AI agents). Includes ready-to-import n8n chatbot & live KB crawler workflows, 1-line chat-widget.js, daily per-visitor spending limits, SSRF/bot abuse protection, and automatic backup AI provider failover.",
  },
  {
    title: "n8n Workflow Security Kit",
    version: "v1.0.0",
    marketplace: "Agensi",
    category: "Security & Audit · SKILL.md",
    priceLabel: "Free · Open Skill",
    trustBadge: "Security Scan Passed",
    href: "https://www.agensi.io/skills/n8n-workflow-security-kit",
    tagline:
      "Scan exported n8n workflow files offline for 13 security and reliability risks, scrub hardcoded tokens and private test data in one command, and add automated GitHub checks.",
    highlights: [
      "13 static security & reliability checks",
      "1-click secret & pinned-data scrubber",
      "Hardened webhook & central error blueprints",
      "GitHub Actions folder audit template",
    ],
    packageFiles: [
      "SKILL.md",
      "scripts/lint-n8n-workflow.mjs",
      "assets/hardened-webhook-workflow.json",
      "assets/error-handler-workflow.json",
      "assets/github-actions-n8n-lint.yml",
    ],
    doneForYou:
      "Need a full security audit and hardening sprint across your live n8n instance? We review, patch, and add CI gates for your whole team.",
    cta: "Get free kit",
    botSummary:
      "Free, offline n8n workflow security linter and sanitizer on Agensi (13 SEC/OPS rules, hardened webhook & error-handler blueprints, GitHub Actions CI template).",
  },
  {
    title: "Website Technical SEO & AI Search Audit Kit",
    version: "v1.0.0",
    marketplace: "Agensi",
    category: "Technical SEO & GEO · SKILL.md",
    priceLabel: "Free · Open Skill",
    trustBadge: "Security Scan Passed",
    href: "https://www.agensi.io/skills/website-technical-seo-ai-search-audit-kit",
    tagline:
      "Audit local React/Vite builds or live HTTPS URLs for blank SPA shells, canonical meta tags, AI crawler readiness (llms.txt), structured facts, and six HTTP security headers.",
    highlights: [
      "Dual-mode local dist/ & live HTTPS audit",
      "AI search & llms.txt citation checks",
      "Six production security header checks",
      "Static prerender & _headers templates",
    ],
    packageFiles: [
      "SKILL.md",
      "scripts/audit-seo-and-geo.mjs",
      "assets/llms.txt.template",
      "assets/prerender-vite-routes.example.mjs",
      "assets/_headers.security.example",
    ],
    doneForYou:
      "Want your React or Vite site prerendered, Schema-tagged, and hardened for Google and AI search citations? We implement it end-to-end.",
    cta: "Get free kit",
    botSummary:
      "Free dual-mode Technical SEO, SPA prerender, GEO/llms.txt, and HTTP security header audit kit on Agensi.",
  },
  {
    title: "Support Ticket Triage & Privacy Guardrail Kit",
    version: "v1.0.0",
    marketplace: "Agensi",
    category: "Support Ops & AI Safety · SKILL.md",
    priceLabel: "Free · Open Skill",
    trustBadge: "Security Scan Passed",
    href: "https://www.agensi.io/skills/support-ticket-triage-privacy-guardrail-kit",
    tagline:
      "Mask customer emails, payment cards, and tokens before AI sees a ticket, route urgent incidents safely, pass a 12-case offline eval suite, and draft weekly ops briefs.",
    highlights: [
      "Pre-AI privacy & secret redaction engine",
      "12-case offline triage evaluation suite",
      "Two 100/100 hardened n8n workflows",
      "Weekly CSV executive report builder",
    ],
    packageFiles: [
      "SKILL.md",
      "scripts/supportops-guardrails-and-eval.mjs",
      "assets/n8n-ticket-triage-workflow.json",
      "assets/n8n-slack-to-kb-draft-workflow.json",
      "assets/eval-dataset.template.json",
    ],
    doneForYou:
      "Ready to deploy safe AI ticket triage and weekly SLA reporting inside Intercom, Zendesk, or Slack? We wire and evaluate it on your real queues.",
    cta: "Get free kit",
    botSummary:
      "Free 100% offline SupportOps guardrail, PII redaction, 12-case eval suite, and weekly WBR brief kit with two hardened n8n workflows on Agensi.",
  },
];

export const AGENT_SKILL_KIT: AgentSkillKitMeta = AGENT_SKILL_KITS[0];

export type ApifyMcpActorMeta = {
  id: "seo-geo" | "n8n-sec" | "supportops" | "europe-travel";
  title: string;
  category: string;
  pricingLabel: string;
  storeHref: string;
  mcpEndpoint: string;
  glamaHref: string;
  githubHref: string;
  tagline: string;
  mcpTools: string[];
  botSummary: string;
};

export const APIFY_PROFILE_HREF = "https://apify.com/sulejmanl";
export const GLAMA_AUTHOR_HREF = "https://glama.ai/mcp/servers?query=SulejmanL";

export const APIFY_MCP_ACTORS: ApifyMcpActorMeta[] = [
  {
    id: "seo-geo",
    title: "Technical SEO, SPA Prerender & GEO Auditor",
    category: "SEO & AI Search · Actor + MCP",
    pricingLabel: "Free · Pay per usage",
    storeHref: "https://apify.com/sulejmanl/spa-seo-and-geo-auditor",
    mcpEndpoint: "https://sulejmanl--spa-seo-and-geo-auditor.apify.actor/mcp",
    glamaHref: "https://glama.ai/mcp/servers/SulejmanL/spa-seo-and-geo-mcp",
    githubHref: "https://github.com/SulejmanL/spa-seo-and-geo-mcp",
    tagline:
      "Audits live URLs, XML sitemaps, or raw HTML for empty SPA client shells (<65 SSR words), /llms.txt, AI crawler rules (GPTBot, ClaudeBot, PerplexityBot), Schema.org JSON-LD, and 6 HTTP security headers.",
    mcpTools: ["audit_live_urls_seo_geo", "inspect_raw_html_seo_geo"],
    botSummary:
      "Public Apify Store Actor & Standby HTTP/stdio MCP Server (apify.com/sulejmanl/spa-seo-and-geo-auditor, open-source at github.com/SulejmanL/spa-seo-and-geo-mcp) auditing Technical SEO, SPA prerendering, /llms.txt, AI bot rules, JSON-LD, and HTTP security headers.",
  },
  {
    id: "n8n-sec",
    title: "n8n Security Auditor, JSON Sanitizer & Chatbot Verifier",
    category: "n8n DevSecOps · Actor + MCP",
    pricingLabel: "Free · Pay per usage",
    storeHref: "https://apify.com/sulejmanl/n8n-security-and-chatbot-auditor",
    mcpEndpoint: "https://sulejmanl--n8n-security-and-chatbot-auditor.apify.actor/mcp",
    glamaHref: "https://glama.ai/mcp/servers/SulejmanL/n8n-security-and-chatbot-mcp",
    githubHref: "https://github.com/SulejmanL/n8n-security-and-chatbot-mcp",
    tagline:
      "Scans exported n8n workflow blueprints across 13 static security and reliability rules (SEC-001..007, OPS-001..006), scrubs pinData/tokens into Git-safe JSON, and verifies chatbot knowledge bases.",
    mcpTools: ["audit_n8n_workflow", "sanitize_n8n_workflow", "verify_n8n_chatbot_bundle"],
    botSummary:
      "Public Apify Store Actor & Standby HTTP/stdio MCP Server (apify.com/sulejmanl/n8n-security-and-chatbot-auditor, open-source at github.com/SulejmanL/n8n-security-and-chatbot-mcp) providing 13-rule n8n security auditing, Git JSON sanitization, and chatbot pre-launch verification.",
  },
  {
    id: "supportops",
    title: "SupportOps PII Redactor, Triage Guardrails & WBR Analytics",
    category: "SupportOps Safety · Actor + MCP",
    pricingLabel: "Free · Pay per usage",
    storeHref: "https://apify.com/sulejmanl/supportops-triage-guardrails",
    mcpEndpoint: "https://sulejmanl--supportops-triage-guardrails.apify.actor/mcp",
    glamaHref: "https://glama.ai/mcp/servers/SulejmanL/supportops-guardrails-mcp",
    githubHref: "https://github.com/SulejmanL/supportops-guardrails-mcp",
    tagline:
      "Scrubs Luhn credit cards, API keys, JWTs, and emails before LLM calls, blocks prompt injections, routes P1–P4 tickets against verified KB cards, drafts Slack-to-KB docs, and parses Helpdesk WBR CSVs.",
    mcpTools: [
      "redact_pii_and_secrets",
      "triage_support_ticket",
      "synthesize_slack_to_kb",
      "generate_wbr_from_csv",
    ],
    botSummary:
      "Public Apify Store Actor & Standby HTTP/stdio MCP Server (apify.com/sulejmanl/supportops-triage-guardrails, open-source at github.com/SulejmanL/supportops-guardrails-mcp) for pre-LLM PII/Luhn scrubbing, 5-layer ticket triage, Slack-to-KB synthesis, and WBR CSV SLA percentiles.",
  },
  {
    id: "europe-travel",
    title: "Europe Budget Trip & True Door-to-Door Cost Calculator",
    category: "Travel Intelligence · Actor + MCP",
    pricingLabel: "Free · Pay per usage",
    storeHref: "https://apify.com/sulejmanl/europe-trip-true-cost-calculator",
    mcpEndpoint: "https://sulejmanl--europe-trip-true-cost-calculator.apify.actor/mcp",
    glamaHref: "https://glama.ai/mcp/servers/SulejmanL/europe-trip-true-cost-mcp",
    githubHref: "https://github.com/SulejmanL/europe-trip-true-cost-mcp",
    tagline:
      "Exposes hidden European travel costs across 25 airports and 6 carrier fee models: secondary-airport shuttle transfers, 10kg/20kg bag fees, local transit passes, municipal hotel taxes, and daily spend tiers.",
    mcpTools: [
      "lookup_europe_airport_transit",
      "calculate_trip_true_cost",
      "compare_trip_options",
    ],
    botSummary:
      "Public Apify Store Actor & Standby HTTP/stdio MCP Server (apify.com/sulejmanl/europe-trip-true-cost-calculator, open-source at github.com/SulejmanL/europe-trip-true-cost-mcp) calculating door-to-door European flight, transfer, baggage, and city-tax costs.",
  },
];

export type ServiceFaq = {
  q: string;
  a: string;
};

export type ProcessStep = {
  step: string;
  title: string;
  text: string;
};

export type Service = {
  id: ServiceId;
  anchor: string;
  path: string;
  legacyPaths?: string[];
  num: string;
  title: string;
  shortTitle?: string;
  h1: string;
  seoTitle: string;
  seoDescription: string;
  accent: string;
  pitch: string;
  intro: string;
  theme: "light" | "tint" | "dark" | "navy";
  subs: { title: string; text: string }[];
  serviceSteps: ProcessStep[];
  faqs: ServiceFaq[];
  bestFor: string;
  tools: string[];
};

export const SERVICES: Service[] = [
  {
    id: "ai",
    anchor: "ai-automation",
    path: "/ai-automations",
    num: "01",
    title: "AI Automations",
    h1: "AI & n8n Workflow Automation Services",
    seoTitle: "n8n & AI Workflow Automation Services for SaaS | Pixelflow",
    seoDescription:
      "Custom n8n workflow automation, docs-grounded AI support agents, Slack bots and Zapier-to-n8n migrations built directly for SaaS and ops teams.",
    accent: "Automations",
    pitch: "Turn repetitive manual work into n8n and AI workflows that run reliably on their own.",
    intro:
      "We design and build production automations with n8n, webhooks, REST APIs and LLMs, so your team stops copy-pasting across tabs and focuses on work that actually needs human judgment.",
    theme: "dark",
    subs: [
      {
        title: "Workflow automation",
        text: "Cloud or self-hosted n8n pipelines for data syncing, CRM & helpdesk hand-offs, lead enrichment, alerts and Zapier-to-n8n migrations.",
      },
      {
        title: "AI support assistants",
        text: "RAG chatbots and internal copilots grounded strictly in your verified docs, with session memory, audit logs and clean human escalation.",
      },
      {
        title: "Slack bots & internal tools",
        text: "Slash commands, thread triggers and interactive approvals that move ticketing, QA and ops actions straight into your Slack channels.",
      },
      {
        title: "Automated reporting",
        text: "Scheduled pipelines that pull Intercom, ClickUp, CRM and billing metrics into live Google Sheets or WBR dashboards automatically.",
      },
      {
        title: "AI Reels & short video",
        text: "Growth creative pipelines that turn product URLs or photos into ready-to-post 9:16 Reels and ad assets for Instagram, TikTok and Meta.",
      },
    ],
    serviceSteps: [
      {
        step: "01",
        title: "Audit triggers & APIs",
        text: "We map every manual hand-off, webhook payload, rate limit and failure mode across your current tools before writing a single node.",
      },
      {
        step: "02",
        title: "Build modular n8n flows",
        text: "We wire clean, versioned workflows with retries, error alerts and strict prompt guardrails in an isolated staging environment.",
      },
      {
        step: "03",
        title: "Replay real edge cases",
        text: "Every AI prompt and webhook branch is stress-tested against real historical tickets and malformed inputs before going live.",
      },
      {
        step: "04",
        title: "Deploy & document",
        text: "You get full ownership of your n8n workflows, credentials setup, monitoring alerts and a clear runbook your team can extend.",
      },
    ],
    faqs: [
      {
        q: "Should our team use self-hosted n8n, n8n Cloud, or stay on Zapier?",
        a: "Zapier works for simple two-step triggers, but costs spike quickly at SaaS volume. We migrate high-volume multi-step pipelines and AI agents to n8n (Cloud or Docker self-hosted on your own infrastructure), cutting per-task bills while giving you full data control, branching logic and error recovery.",
      },
      {
        q: "How do you stop AI support chatbots from hallucinating answers?",
        a: "We ground every assistant strictly in your approved knowledge base using retrieval guardrails. If the verified answer is not in your documentation or confidence drops below threshold, the bot declines to guess and escalates the full conversation context to your team in Slack or your helpdesk.",
      },
      {
        q: "Who owns the workflows, API keys and prompts once you ship?",
        a: "You own 100% of the workflows, prompts and infrastructure. We build inside your workspace (or hand over container configs and exported JSON blueprints) with zero vendor lock-in, or can maintain and tune the pipelines for you on an ongoing basis.",
      },
      {
        q: "How long does a typical n8n or AI workflow engagement take?",
        a: "A focused single-workflow build (such as a Slack escalation bot, automated WBR report or Zapier migration) typically ships in 1 to 2 weeks, while multi-system AI support assistants with knowledge base cleanup take 2 to 4 weeks.",
      },
    ],
    bestFor: "SaaS support, RevOps and growth teams losing 10–25+ hours a week to repetitive cross-tool tasks.",
    tools: ["n8n", "OpenAI / Gemini", "Slack API", "Webhooks", "Google Sheets", "Docker"],
  },
  {
    id: "web",
    anchor: "web-design",
    path: "/web-design",
    num: "02",
    title: "Web Design",
    h1: "SaaS Web Design & Fast React Websites",
    seoTitle: "SaaS Web Design & Fast React / 3D Websites | Pixelflow",
    seoDescription:
      "High-converting B2B & SaaS web design built with React, Vite, Tailwind and tasteful 3D motion, tuned for fast Core Web Vitals and organic search.",
    accent: "Design",
    pitch: "Fast, modern marketing websites built to convert buyers and pass Core Web Vitals.",
    intro:
      "From visual identity to technical launch: crisp Swiss-grid UI built with modern React tooling, responsive on every device, and wired with clean SEO, analytics and lead capture from day one.",
    theme: "light",
    subs: [
      {
        title: "Brand & UI design",
        text: "Logo refinement, typography, color tokens and a cohesive component system so your marketing site feels as sharp as your product.",
      },
      {
        title: "Marketing & portfolio sites",
        text: "High-speed single-page and multi-page sites built with React, TypeScript and Vite, or clean WordPress builds when editors need a familiar CMS.",
      },
      {
        title: "Interactive & 3D experiences",
        text: "Tasteful Canvas, Three.js or Spline visuals and product simulators that explain what you do without tanking mobile load times.",
      },
      {
        title: "Launch & care",
        text: "Cloudflare or Netlify edge deployment, DNS, security headers, Turnstile spam-protected forms, GA4 analytics and post-launch updates.",
      },
    ],
    serviceSteps: [
      {
        step: "01",
        title: "Positioning & wireframe",
        text: "We clarify your buyer journey, core conversion actions and page hierarchy before designing visual components.",
      },
      {
        step: "02",
        title: "Component & motion build",
        text: "We code responsive React + Tailwind layouts and GPU-friendly interactive stages you can test live on a preview link.",
      },
      {
        step: "03",
        title: "Vitals & SEO hardening",
        text: "Every route is prerendered, compressed and audited against mobile Core Web Vitals, accessibility contrast and security headers.",
      },
      {
        step: "04",
        title: "Edge launch & handover",
        text: "We connect your domain, forms, analytics and Search Console, then hand over a clean codebase or handle ongoing updates.",
      },
    ],
    faqs: [
      {
        q: "Why build a B2B marketing site in React and Vite instead of a heavy page builder?",
        a: "Template builders often ship megabytes of unused scripts and plugins that hurt mobile Core Web Vitals. A lean React + Vite build with static route prerendering loads almost instantly on mobile, supports custom interactive product demos, and stays effortless to maintain.",
      },
      {
        q: "Do interactive visuals or 3D scenes hurt mobile PageSpeed scores?",
        a: "Not when built properly. We lazy-load heavy assets, throttle off-screen animations, serve next-gen WebP artwork and respect reduced-motion preferences so mobile LCP and Total Blocking Time stay fast.",
      },
      {
        q: "Are technical SEO, Schema markup and security headers included at launch?",
        a: "Yes. Every site ships with static HTML prerendering, per-page metadata, Open Graph cards, Schema.org JSON-LD, XML sitemaps, strict Content-Security-Policy headers and Cloudflare Turnstile form protection.",
      },
      {
        q: "Can you redesign our existing site without losing current Google rankings?",
        a: "Yes. Before launch we map every indexed URL, preserve high-performing copy intent, and configure 301 permanent redirects so existing search equity transfers cleanly to your new pages.",
      },
    ],
    bestFor: "SaaS founders, technical studios and growing SMBs that have outgrown slow, generic templates.",
    tools: ["React", "Vite", "Tailwind", "TypeScript", "Three.js", "WordPress"],
  },
  {
    id: "kb",
    anchor: "knowledge-base",
    path: "/knowledge-base",
    num: "03",
    title: "Knowledge Base Systems",
    shortTitle: "Knowledge Base",
    h1: "Knowledge Base Migration & AI-Synced Docs",
    seoTitle: "Knowledge Base Migration & Help Center Systems | Pixelflow",
    seoDescription:
      "SaaS knowledge base audits, zero-loss migrations (Guru, Zendesk, Intercom, Notion) and Slack-to-KB AI draft automation that keeps help centers accurate.",
    accent: "Knowledge Base",
    pitch: "Search-ready documentation your customers, support agents and AI bots can actually trust.",
    intro:
      "Help centers rot the moment product releases outpace documentation, and outdated docs poison AI chatbots at scale. We audit, migrate and restructure your knowledge base, then automate keeping it current.",
    theme: "navy",
    subs: [
      {
        title: "Audit & cleanup",
        text: "Review every existing card or article, verify technical accuracy against the live product, merge duplicates and retire stale guides.",
      },
      {
        title: "Platform migration",
        text: "Zero-loss migrations across Guru, Zendesk, Intercom, Notion or custom help centers, preserving formatting, media and URL redirects.",
      },
      {
        title: "Structure & templates",
        text: "Clear category taxonomy, repeatable SOP/article templates and a consistent editorial voice so answers are fast to write and find.",
      },
      {
        title: "AI-powered updates",
        text: "Slack and release-note bots that turn finished engineering threads into structured draft knowledge cards ready for one-click review.",
      },
    ],
    serviceSteps: [
      {
        step: "01",
        title: "Content & taxonomy audit",
        text: "We inventory every article, ticket driver and broken link, designing a clean category architecture mapped to real customer questions.",
      },
      {
        step: "02",
        title: "Migrate & standardize",
        text: "We migrate cards, screenshots and metadata into your target platform, applying consistent templates and URL redirect maps.",
      },
      {
        step: "03",
        title: "Validate every article",
        text: "Each migrated guide is checked for accuracy, internal links and AI-retrieval readiness before switching public traffic over.",
      },
      {
        step: "04",
        title: "Wire release-to-docs sync",
        text: "We connect Slack or release channels to an automated AI drafting pipeline so new product changes turn into doc drafts immediately.",
      },
    ],
    faqs: [
      {
        q: "Which knowledge base platforms do you migrate from and to?",
        a: "We handle migrations across Guru, Zendesk Guide, Intercom Articles, Notion, Confluence and custom Markdown or internal documentation systems. That includes cleaning legacy HTML, re-hosting images and validating every card.",
      },
      {
        q: "Will migrating our public Help Center hurt our organic SEO traffic?",
        a: "Only if URL changes go unmapped. We export your full legacy URL inventory, map 1-to-1 301 redirects, preserve title/heading search intent and submit updated sitemaps so public help articles keep their rankings.",
      },
      {
        q: "How does automated Slack-to-Knowledge-Base drafting work in practice?",
        a: "When an engineering and support thread resolves in Slack (or a release note posts), our n8n + LLM workflow extracts the product change, formats it into your exact article template and posts a draft card for human approval, with zero blank-page writing.",
      },
      {
        q: "Why audit our knowledge base before launching an AI support agent?",
        a: "Every modern AI agent (Zendesk AI, Intercom Fin or custom RAG) pulls answers directly from your help center. Fixing contradictory or outdated articles first is the single highest-leverage way to raise AI resolution accuracy.",
      },
    ],
    bestFor: "SaaS product and support teams whose help center falls behind every release or blocks AI rollout.",
    tools: ["Guru", "Notion", "Zendesk", "Intercom", "n8n", "Slack"],
  },
  {
    id: "cs",
    anchor: "support-operations",
    path: "/support-operations",
    legacyPaths: ["/cs-operations"],
    num: "04",
    title: "Customer Support Operations",
    shortTitle: "Support Operations",
    h1: "Customer Support Operations Consulting",
    seoTitle: "Customer Support Operations & Helpdesk Consulting | Pixelflow",
    seoDescription:
      "SaaS customer support operations (SupportOps) consulting: Zendesk & Intercom triage, SLA escalation workflows, WBR dashboards and team enablement.",
    accent: "Support Ops",
    pitch: "Support workflows, triage rules and helpdesk tooling that stay fast as ticket volume grows.",
    intro:
      "Seven-plus years inside B2B SaaS technical support taught us exact points where queues, escalations and reporting break. We fix the operational process first, then wire Zendesk, Intercom, ClickUp and Slack around it.",
    theme: "navy",
    subs: [
      {
        title: "Process & escalation design",
        text: "Clear Tier-1 to Tier-3 triage, bug-reproduction checklists and SLA escalation paths so tickets reach engineering with full context.",
      },
      {
        title: "Tooling setup & integration",
        text: "Configure and connect Intercom, Zendesk, Salesforce, ClickUp and Slack so customer context flows automatically without double entry.",
      },
      {
        title: "Metrics & reporting",
        text: "First Response Time, resolution speed, backlog and CSAT consolidated from helpdesk and task tools into live WBR dashboards.",
      },
      {
        title: "Team enablement",
        text: "Practical playbooks, high-empathy macros and onboarding SOPs that cut new-hire ramp time and keep responses consistent.",
      },
    ],
    serviceSteps: [
      {
        step: "01",
        title: "Queue & SLA diagnosis",
        text: "We review ticket tags, backlog bottlenecks, Tier-2/3 escalations and reporting gaps inside your live helpdesk.",
      },
      {
        step: "02",
        title: "Redesign routing & tools",
        text: "We rebuild triage rules, intake forms, macros and bi-directional Slack/ClickUp integrations in small, safe iterations.",
      },
      {
        step: "03",
        title: "Pilot with live agents",
        text: "Workflows and automated WBR dashboards are validated alongside your support leads during real shift traffic.",
      },
      {
        step: "04",
        title: "Playbooks & handover",
        text: "We deliver clear SOPs, macro libraries and dashboard ownership so your team runs the upgraded operation effortlessly.",
      },
    ],
    faqs: [
      {
        q: "Is this Customer Support Operations (SupportOps) or Customer Success management?",
        a: "Our core focus is Technical & Customer Support Operations (SupportOps): helpdesk architecture, ticket triage, Tier-1 to engineering escalations, self-service deflection, SLA reporting and AI readiness. Getting those foundations right directly protects retention and Customer Success outcomes.",
      },
      {
        q: "Which helpdesks and project management stacks do you work with?",
        a: "We work hands-on across Intercom, Zendesk, Salesforce Service Cloud, ClickUp, Asana, Slack, Google Sheets and Power BI, connecting them via native integrations, webhooks and custom n8n automations.",
      },
      {
        q: "Can you automate our Weekly Business Review (WBR) support reporting?",
        a: "Yes. Instead of leads spending 1–2 hours every Monday exporting CSVs from Intercom, ClickUp and spreadsheets, we build automated pipelines and live dashboards that keep FRT, resolution volume and SLA trends ready in minutes.",
      },
      {
        q: "How do we lower response times without immediately hiring more agents?",
        a: "Most queue slowdowns come from three leaks: repeated Tier-1 questions missing from the KB, incomplete escalations bouncing between support and engineering, and manual context lookup. Fixing triage, macros and docs-grounded AI removes those leaks first.",
      },
    ],
    bestFor: "Growing SaaS teams scaling support quality and SLA speed without simply adding headcount.",
    tools: ["Intercom", "Zendesk", "Salesforce", "ClickUp", "Asana", "Slack"],
  },
  {
    id: "seo",
    anchor: "technical-seo",
    path: "/technical-seo",
    legacyPaths: ["/seo"],
    num: "05",
    title: "Technical SEO & GEO",
    shortTitle: "SEO & GEO",
    h1: "Technical SEO & GEO (AI Search) Foundations",
    seoTitle: "Technical SEO & GEO (AI Search) Audits for SaaS | Pixelflow",
    seoDescription:
      "Technical SEO audits, GEO & AI Search (AIS) visibility tracking across ChatGPT, Gemini, Claude & Perplexity via SEOmonitor, SPA prerendering and Schema.org.",
    accent: "Technical SEO & GEO",
    pitch: "A fast, crawlable, schema-rich site tracked across Google and AI answer engines.",
    intro:
      "Not a bloated content treadmill, just high-leverage technical, on-page and Generative Engine Optimization (GEO) foundations. We fix indexation leaks, SPA rendering, Schema.org entities and help center discoverability — then track your rankings and AI Search (AIS) citations across Google, ChatGPT, Gemini, Claude and Perplexity.",
    theme: "light",
    subs: [
      {
        title: "Technical SEO audit",
        text: "Deep crawlability, indexation, SPA rendering, redirect chains, canonical tags and mobile Core Web Vitals audit with a prioritized fix list.",
      },
      {
        title: "On-page foundations",
        text: "Search-intent keyword mapping, high-CTR titles and meta descriptions, semantic H1–H3 hierarchy, internal linking and Schema.org JSON-LD.",
      },
      {
        title: "Site structure & hygiene",
        text: "Clean XML sitemaps, robots.txt, llms.txt, 404/301 hygiene and URL architecture that focus crawl budget on your highest-value commercial pages.",
      },
      {
        title: "Search-ready help centers",
        text: "Optimize public documentation and FAQs so prospects and customers discover verified answers on Google and AI search before opening tickets.",
      },
      {
        title: "GEO & AI Search (AIS) tracking",
        text: "Track brand mentions vs. cited domain links across ChatGPT, Gemini, Claude and Perplexity alongside Google SERP keyword groups in SEOmonitor, wired to automated n8n visibility digests.",
      },
    ],
    serviceSteps: [
      {
        step: "01",
        title: "Crawl & Search Console audit",
        text: "We inspect raw HTML rendering, Search Console coverage, AI crawler access, Core Web Vitals bottlenecks and keyword intent gaps across every route.",
      },
      {
        step: "02",
        title: "Fix code & GEO structure",
        text: "We patch canonicals, prerendering, llms.txt, redirects, image/bundle weight, Schema.org JSON-LD and page-level keyword headings directly.",
      },
      {
        step: "03",
        title: "Verify Vitals & Rich Results",
        text: "Every page is validated against PageSpeed Insights, Schema markup validators and clean crawl simulations before deployment.",
      },
      {
        step: "04",
        title: "SEO & AI Search (AIS) tracking",
        text: "We submit updated sitemaps in Search Console and set up ongoing Google + multi-LLM AI Search tracking in SEOmonitor so ranking and citation gains stay measurable.",
      },
    ],
    faqs: [
      {
        q: "What is included in a Pixelflow Technical SEO & GEO Audit?",
        a: "We audit raw HTML crawlability (especially React/SPA client-side rendering traps), AI bot access (GPTBot, ClaudeBot, PerplexityBot, llms.txt), Search Console indexation, canonicals and redirects, mobile Core Web Vitals, Schema.org structured data, internal linking and commercial keyword mapping, delivered with exact code fixes.",
      },
      {
        q: "Do you actually implement the technical SEO fixes in code, or just hand over a PDF?",
        a: "Both options work, though most teams hire us because we implement the fixes directly in React, Vite, WordPress, Netlify or Cloudflare instead of just handing over a generic 60-page automated export.",
      },
      {
        q: "How do you optimize and track visibility in ChatGPT, Perplexity, Gemini and Claude (GEO / AIS)?",
        a: "First, we make your site effortlessly readable and citable by AI engines via static HTML prerendering, clean llms.txt indexes, explicit FAQ/Entity JSON-LD and structured documentation. Then we track real AI Search (AIS) performance in SEOmonitor alongside your Google keyword groups — distinguishing plain brand mentions from linked domain citations across ChatGPT, Gemini, Claude and Perplexity, with optional automated n8n digests.",
      },
      {
        q: "Why optimize a SaaS Help Center or Knowledge Base for SEO and GEO?",
        a: "Public help articles capture high-intent long-tail questions from both buyers comparing capabilities (integrations, security, migrations) and LLMs grounding their product recommendations. Optimizing your docs drives qualified organic discovery while deflecting repetitive Tier-1 support tickets.",
      },
    ],
    bestFor: "SaaS sites, SPA/redesign launches and B2B teams measuring visibility across both Google SERPs and AI answer engines.",
    tools: ["SEOmonitor (SEO & AIS)", "Search Console", "Semrush", "PageSpeed Insights", "Schema.org"],
  },
];

export type Project = {
  title: string;
  tag: string;
  services: ServiceId[];
  metric: string;
  text: string;
  link?: {
    label: string;
    href: string;
  };
  stack: string[];
  note: string;
};

export const PROJECTS: Project[] = [
  {
    title: "Knowledge base migration & Slack auto-draft bot",
    tag: "Knowledge Base · AI Automation",
    services: ["kb", "ai"],
    metric: "~600 cards migrated · Instant Slack → KB drafts",
    text: "Migrated and individually validated ~600 SaaS support cards from Guru into an internal knowledge base with zero lost context. Then built an AI Slack bot that generates structured draft knowledge cards immediately after a dev-and-support Slack thread concludes.",
    stack: ["Guru", "Slack API", "AI", "Internal KB"],
    note: "Client Case · SEOmonitor",
  },
  {
    title: "Containerized Slack support & ops automations",
    tag: "AI Automations · Support Ops",
    services: ["ai", "cs"],
    metric: "4 core workflows · ~20 hrs/week saved",
    text: "Automated four recurring ticketing and task-routing workflows directly inside Slack via slash commands, webhook triggers and interactive alerts on containerized Docker + n8n cloud infrastructure, saving roughly 20 hours a week of manual cross-tool updates.",
    link: {
      label: "Inspect open-source n8n Security Linter & GitHub Action",
      href: "https://github.com/SulejmanL/n8n-workflow-lint",
    },
    stack: ["n8n", "Webhooks", "Docker", "Slack API"],
    note: "NDA Client · B2B SaaS",
  },
  {
    title: "Unified WBR reporting & support operations dashboard",
    tag: "Support Ops · Web",
    services: ["cs", "web"],
    metric: "3 live sources · WBR prep cut 90 min → 10 min",
    text: "Consolidated Intercom reports, ClickUp reports and Google Sheets into a unified React and TypeScript operations dashboard, cutting Weekly Business Review (WBR) preparation from 90 minutes of manual spreadsheet merging down to under 10 minutes.",
    link: {
      label: "Inspect 52-case SupportOps Eval Engine on GitHub",
      href: "https://github.com/SulejmanL/ai-supportops-eval-engine",
    },
    stack: ["React", "TypeScript", "Intercom", "ClickUp", "Google Sheets"],
    note: "NDA Client · SaaS Ops",
  },
  {
    title: "Docs-grounded AI customer support assistant",
    tag: "AI Automations · Support Ops",
    services: ["ai", "cs"],
    metric: "< 10s response · Grounded answers + Slack hand-off",
    text: "Production AI support assistant built on n8n and LLM APIs (powering live assistants like Flo on this site). Answers recurring Tier-1 questions strictly from verified documentation, keeps multi-turn context, logs to Google Sheets and escalates complex requests to a human in Slack.",
    link: {
      label: "Get free n8n Chatbot Kit on Agensi",
      href: "https://www.agensi.io/skills/n8n-production-chatbot-kit",
    },
    stack: ["n8n", "OpenAI / Gemini", "Slack", "Google Sheets"],
    note: "Production System · Pixelflow",
  },
  {
    title: "WanderCheap — fast travel & transit guide",
    tag: "Web Design · Technical SEO",
    services: ["web", "seo"],
    metric: "Live production site · Fast Core Web Vitals & Schema",
    text: "An independent travel and transit guide I built from scratch and still run day-to-day. It's where I put clean URL architecture, structured data, and fast page performance into practice in real search results — keeping routes, transit tips, and real EUR prices easy to find.",
    link: {
      label: "Visit WanderCheap",
      href: "https://wandercheap.com/",
    },
    stack: ["Technical SEO", "Schema.org", "Core Web Vitals", "Content Ops"],
    note: "In-House Build · Live",
  },
];

export const TESTIMONIALS = [
  {
    quote:
      "He also did standout work with AI. Sulejman led the migration of our knowledge base from Guru into our internal system.",
    name: "Anastasiia Shpitko",
    role: "Heading the Revenue department at SEOmonitor",
  },
  {
    quote:
      "His contributions working the PBi tool have been exceptional, on top of the default technical support and gentle customer care approach he's taken with our user base.",
    name: "Katarina Arsenijević",
    role: "Chief Growth & Strategy Officer at Launch Control",
  },
];

export const PROCESS: ProcessStep[] = [
  {
    step: "01",
    title: "Map",
    text: "We walk through your live workflow, tools and bottlenecks directly, without account managers, and define clear success metrics.",
  },
  {
    step: "02",
    title: "Build",
    text: "We design and build in small, reviewable milestones, working directly with the founder from day one.",
  },
  {
    step: "03",
    title: "Verify",
    text: "Every automation, migration card and page is tested against real edge cases before touching your customers or team.",
  },
  {
    step: "04",
    title: "Hand over",
    text: "You get clean documentation, monitoring and a live walkthrough so your team owns and runs the system with confidence.",
  },
];

export const EXPERIENCE_HIGHLIGHTS = [
  {
    org: "Pixelflow",
    role: "Founder · AI, Web & Support Ops",
    summary:
      "Designing and building n8n automations, docs-grounded AI assistants, knowledge base migrations, fast React websites and technical SEO & GEO (AI Search) systems for SaaS and SMB teams.",
  },
  {
    org: "SEOmonitor",
    role: "Knowledge Base & AI Ops",
    summary:
      "Led a ~600-card Guru-to-internal knowledge base migration and built an AI Slack bot generating draft knowledge cards immediately from dev-support threads.",
  },
  {
    org: "Semrush",
    role: "Technical Support & SEO Diagnostics",
    summary:
      "Supported global SaaS teams across Intercom and Salesforce at 95%+ CSAT, resolving complex site-audit, crawling and indexation issues and reproducing REST API bugs via cURL and Postman.",
  },
];

export const CORE_STACK = [
  "n8n",
  "OpenAI / Gemini",
  "React & Vite",
  "Intercom",
  "Zendesk",
  "Guru & Notion",
  "Slack API",
  "SEOmonitor & Semrush",
];

export type PrivacySection = {
  title: string;
  paragraphs?: string[];
  items?: string[];
};

export const PRIVACY_UPDATED = "December 18, 2026";

export const PRIVACY_SECTIONS: PrivacySection[] = [
  {
    title: "Who we are",
    paragraphs: [
      "Pixelflow is a studio operating from Serbia and is the controller of the personal data collected through pixelflow.cloud.",
      "You can reach us about anything in this policy at sulejman@pixelflow.cloud.",
    ],
  },
  {
    title: "What we collect and why",
    items: [
      "Contact form: your name, work email, company (optional), the service you are interested in and your message. We use it to reply to your inquiry. Legal basis: steps you request before a contract, and our legitimate interest in answering business inquiries.",
      "Chat assistant: the messages you type, and your name, email and message if you choose to send us a message through the chat. Messages are processed by Google's AI to generate replies and may be used by Google to improve it, so please do not share sensitive information.",
      "Booking: the Book a call buttons open Calendly, which collects your details under its own privacy policy.",
      "Analytics, only with your consent: pages viewed, device and browser type, approximate location and referrer, collected with Google Analytics 4 and cookies. Legal basis: your consent, which you can withdraw at any time.",
      "Spam protection: Cloudflare Turnstile checks that form submissions come from a real visitor and may process your IP address and browser signals. Legal basis: our legitimate interest in keeping the site secure.",
      "Fonts: the site loads fonts from Google Fonts, so Google receives your IP address and browser information when a page loads.",
    ],
  },
  {
    title: "Who we share data with",
    paragraphs: [
      "We only share data with the providers needed to run the site and answer you:",
    ],
    items: [
      "Cloudflare and Netlify, for hosting, delivery and spam protection.",
      "Hostinger, which hosts the automation server (n8n) that receives contact form submissions and chat messages.",
      "Google, for Analytics (with consent), the AI model behind the chat assistant, and Google Fonts.",
      "Calendly, if you book a call.",
    ],
  },
  {
    title: "International transfers",
    paragraphs: [
      "Some of these providers process data outside your country, including in the United States. They apply their own safeguards for such transfers, and we only use providers that publish their data protection terms.",
    ],
  },
  {
    title: "Cookies and browser storage",
    items: [
      "pf_analytics_consent (local storage): remembers your cookie choice.",
      "pixelflow_chat_v1 (session storage): keeps the chat conversation until you close the tab.",
      "_ga and _ga_* (cookies, Google Analytics): only set after you accept analytics, valid for up to 2 years.",
      "Cloudflare Turnstile may use limited browser storage on the contact page to protect the form from spam.",
    ],
    paragraphs: [
      "You can change your choice at any time using Cookie settings in the footer.",
    ],
  },
  {
    title: "How long we keep data",
    paragraphs: [
      "We keep contact form submissions and chat messages for up to 12 months and then delete them, unless we need them longer for an ongoing engagement or a legal obligation.",
      "Google Analytics data is kept according to our retention setting in Google Analytics, never longer than 14 months.",
    ],
  },
  {
    title: "Your rights",
    paragraphs: [
      "You can ask us to access, correct or delete your personal data, restrict or object to its processing, receive a copy of it, or withdraw your consent at any time. Email sulejman@pixelflow.cloud and we will respond within 30 days.",
      "You also have the right to complain to a data protection authority. In Serbia this is the Commissioner for Information of Public Importance and Personal Data Protection, and in the EU it is the authority in your country.",
    ],
  },
  {
    title: "Children",
    paragraphs: [
      "This site is aimed at businesses and is not directed at children.",
    ],
  },
  {
    title: "Changes to this policy",
    paragraphs: [
      "If we change how the site handles personal data, we will update this page and its date.",
    ],
  },
];
