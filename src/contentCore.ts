export const EMAIL = "sulejman@pixelflow.cloud";

/** Booking link. Empty = buttons scroll to the contact form. */
export const CALENDLY_URL = "https://calendly.com/sulejman-lekovic/30min";
export const BOOK_HREF = CALENDLY_URL || "#contact";
export const BOOK_EXTERNAL = Boolean(CALENDLY_URL);

export const LINKS = {
  linkedin: "https://www.linkedin.com/in/ai-automation-and-support-operations-specialist/",
  github: "https://github.com/SulejmanL",
  portfolio: "https://sulejmanlekovic.netlify.app/",
};

export type ServiceId = "ai" | "web" | "kb" | "cs" | "seo";

export type ServiceSummary = {
  id: ServiceId;
  anchor: string;
  path: string;
  legacyPaths?: string[];
  num: string;
  title: string;
  shortTitle?: string;
  seoTitle: string;
  seoDescription: string;
  pitch: string;
  subCount: number;
  tools: string[];
};

export const SERVICE_SUMMARIES: ServiceSummary[] = [
  {
    id: "ai",
    anchor: "ai-automation",
    path: "/ai-automations",
    num: "01",
    title: "AI Automations",
    seoTitle: "n8n & AI Workflow Automation Services for SaaS | Pixelflow",
    seoDescription:
      "Custom n8n workflow automation, docs-grounded AI support agents, Slack bots and Zapier-to-n8n migrations built directly for SaaS and ops teams.",
    pitch: "Turn repetitive manual work into n8n and AI workflows that run reliably on their own.",
    subCount: 5,
    tools: ["n8n", "OpenAI / Gemini", "Slack API", "Webhooks", "Google Sheets", "Docker"],
  },
  {
    id: "web",
    anchor: "web-design",
    path: "/web-design",
    num: "02",
    title: "Web Design",
    seoTitle: "SaaS Web Design & Fast React / 3D Websites | Pixelflow",
    seoDescription:
      "High-converting B2B & SaaS web design built with React, Vite, Tailwind and tasteful 3D motion, tuned for fast Core Web Vitals and organic search.",
    pitch: "Fast, modern marketing websites built to convert buyers and pass Core Web Vitals.",
    subCount: 4,
    tools: ["React", "Vite", "Tailwind", "TypeScript", "Three.js", "WordPress"],
  },
  {
    id: "kb",
    anchor: "knowledge-base",
    path: "/knowledge-base",
    num: "03",
    title: "Knowledge Base Systems",
    shortTitle: "Knowledge Base",
    seoTitle: "Knowledge Base Migration & Help Center Systems | Pixelflow",
    seoDescription:
      "SaaS knowledge base audits, zero-loss migrations (Guru, Zendesk, Intercom, Notion) and Slack-to-KB AI draft automation that keeps help centers accurate.",
    pitch: "Search-ready documentation your customers, support agents and AI bots can actually trust.",
    subCount: 4,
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
    seoTitle: "Customer Support Operations & Helpdesk Consulting | Pixelflow",
    seoDescription:
      "SaaS customer support operations (SupportOps) consulting: Zendesk & Intercom triage, SLA escalation workflows, WBR dashboards and team enablement.",
    pitch: "Support workflows, triage rules and helpdesk tooling that stay fast as ticket volume grows.",
    subCount: 4,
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
    seoTitle: "Technical SEO & GEO (AI Search) Audits for SaaS | Pixelflow",
    seoDescription:
      "Technical SEO audits, GEO & AI Search (AIS) visibility tracking across ChatGPT, Gemini, Claude & Perplexity via SEOmonitor, SPA prerendering and Schema.org.",
    pitch: "A fast, crawlable, schema-rich site tracked across Google and AI answer engines.",
    subCount: 5,
    tools: ["SEOmonitor (SEO & AIS)", "Search Console", "Semrush", "PageSpeed Insights", "Schema.org"],
  },
];

export const AUDIENCES = [
  { label: "B2B SaaS teams", note: "Automations, docs & SupportOps" },
  { label: "SEO & digital agencies", note: "n8n pipelines, audits & reporting" },
  { label: "Growing SMBs", note: "Fast React sites & AI workflows" },
  { label: "Ops leaders adopting AI", note: "Production systems, zero hype" },
];
