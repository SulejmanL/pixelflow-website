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

export type Service = {
  id: ServiceId;
  anchor: string;
  path: string;
  num: string;
  title: string;
  accent: string;
  pitch: string;
  intro: string;
  theme: "light" | "tint" | "dark" | "navy";
  subs: { title: string; text: string }[];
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
    accent: "Automations",
    pitch: "Turn repetitive manual work into workflows that run on their own.",
    intro:
      "We design and build automations with n8n, webhooks, APIs and LLMs, so your team stops copy-pasting between tools and starts handling the work that actually needs a human.",
    theme: "dark",
    subs: [
      {
        title: "Workflow automation",
        text: "n8n pipelines that connect your apps: triggers, data syncing, notifications, lead capture and hand-offs between tools.",
      },
      {
        title: "AI support assistants",
        text: "Chatbots and assistants with context memory, answers grounded in your docs, and a clear escalation to a human when it matters.",
      },
      {
        title: "Slack bots & internal tools",
        text: "Slash commands, message triggers and interactive alerts that bring your tickets, tasks and updates into the channels your team already uses.",
      },
      {
        title: "Automated reporting",
        text: "Pull data from several sources into live Google Sheets or dashboards, replacing the weekly manual report.",
      },
      {
        title: "AI Reels & short video",
        text: "Automated vertical video for Instagram, TikTok and Facebook: concept, hooks and a ready-to-post Reel generated from your site or product photo.",
      },
    ],
    bestFor: "Support, ops and growth teams that lose hours to repetitive, error-prone tasks.",
    tools: ["n8n", "OpenAI", "Slack API", "Webhooks", "Google Sheets", "Zapier"],
  },
  {
    id: "web",
    anchor: "web-design",
    path: "/web-design",
    num: "02",
    title: "Web Design",
    accent: "Design",
    pitch: "Fast, modern websites that look like your brand and convert.",
    intro:
      "From identity to launch: a clean design, built with modern tooling, responsive on every screen, and set up so you can actually find it, update it and measure it.",
    theme: "light",
    subs: [
      {
        title: "Brand & UI design",
        text: "Logo direction, color and type system, and a consistent component style so the site feels like one product.",
      },
      {
        title: "Marketing & portfolio sites",
        text: "Single-page and multi-page sites built with React and Vite, or WordPress when your team needs a familiar editor.",
      },
      {
        title: "Interactive & 3D experiences",
        text: "Tasteful motion, Spline or Three.js scenes and micro-interactions that add personality without slowing the page down.",
      },
      {
        title: "Launch & care",
        text: "Domain and DNS setup, contact forms, analytics, deployment and handover, plus small updates after you go live.",
      },
    ],
    bestFor: "Founders, small businesses and studios that have outgrown a template.",
    tools: ["React", "Vite", "Tailwind", "Three.js", "Spline", "WordPress"],
  },
  {
    id: "kb",
    anchor: "knowledge-base",
    path: "/knowledge-base",
    num: "03",
    title: "Knowledge Base Systems",
    accent: "Knowledge Base",
    pitch: "Documentation your team and your customers can trust.",
    intro:
      "Knowledge bases go stale the moment the product moves faster than the docs. We audit, restructure and migrate them, then automate the part that usually breaks: keeping them current.",
    theme: "navy",
    subs: [
      {
        title: "Audit & cleanup",
        text: "Review every article, keep what is accurate, fix what is outdated and retire what is no longer needed.",
      },
      {
        title: "Platform migration",
        text: "Move content between tools (for example Guru to an internal system) without losing the knowledge that matters.",
      },
      {
        title: "Structure & templates",
        text: "A clear taxonomy, article templates and a consistent tone so answers are easy to write and easy to find.",
      },
      {
        title: "AI-powered updates",
        text: "Bots that turn product and developer updates into draft knowledge cards, so support gets new information without chasing it.",
      },
    ],
    bestFor: "SaaS and support teams whose docs fall behind every release.",
    tools: ["Guru", "Notion", "Help centers", "n8n", "Slack", "OpenAI"],
  },
  {
    id: "cs",
    anchor: "cs-operations",
    path: "/cs-operations",
    num: "04",
    title: "CS Operations",
    accent: "Operations",
    pitch: "Support processes that stay fast and consistent as you grow.",
    intro:
      "Years inside SaaS support taught us where queues, hand-offs and tooling usually break. We help you fix the process first, then tune the tools around it.",
    theme: "navy",
    subs: [
      {
        title: "Process & escalation design",
        text: "Clear triage, tiering and escalation paths so every ticket reaches the right person with the right context.",
      },
      {
        title: "Tooling setup & integration",
        text: "Configure and connect your helpdesk, task manager and chat so information flows without manual re-entry.",
      },
      {
        title: "Metrics & reporting",
        text: "Response time, workload and satisfaction tracked in one place, ready for weekly business reviews.",
      },
      {
        title: "Team enablement",
        text: "Playbooks, macros and onboarding material so new teammates become productive quickly.",
      },
    ],
    bestFor: "Growing SaaS teams that want better support without simply adding headcount.",
    tools: ["Intercom", "Zendesk", "Salesforce", "ClickUp", "Asana", "Slack"],
  },
  {
    id: "seo",
    anchor: "seo",
    path: "/seo",
    num: "05",
    title: "Foundational SEO",
    accent: "SEO",
    pitch: "A technically healthy site search engines can crawl and understand.",
    intro:
      "Not a content treadmill: the essential groundwork. We make sure your pages are indexable, fast, well structured and clearly described, so good content has a chance to rank.",
    theme: "light",
    subs: [
      {
        title: "Technical SEO audit",
        text: "Crawl, indexation, redirects, broken links, mobile usability and Core Web Vitals, with a prioritized fix list.",
      },
      {
        title: "On-page foundations",
        text: "Titles, meta descriptions, heading structure, internal links and structured data for your key pages.",
      },
      {
        title: "Site structure & hygiene",
        text: "Sitemap, robots rules, canonical tags and URL structure that keep search engines focused on what matters.",
      },
      {
        title: "Search-ready help centers",
        text: "Make your knowledge base and docs discoverable so customers find answers before they open a ticket.",
      },
    ],
    bestFor: "New or redesigned sites, and teams that want a solid base before investing in content.",
    tools: ["Semrush", "Search Console", "Schema.org", "Core Web Vitals"],
  },
];

export const AUDIENCES = [
  { label: "SaaS companies", note: "Support, docs and ops" },
  { label: "SEO companies & agencies", note: "Audits, tooling, reporting" },
  { label: "Small & medium businesses", note: "Websites and automation" },
  { label: "Teams adopting AI", note: "Practical, not hype" },
];

export type Project = {
  title: string;
  tag: string;
  services: ServiceId[];
  text: string;
  stack: string[];
  note: string;
};

export const PROJECTS: Project[] = [
  {
    title: "Knowledge base migration & auto-update bot",
    tag: "Knowledge Base · AI",
    services: ["kb", "ai"],
    text: "Migrated a SaaS support knowledge base from Guru into an internal system, validating every card. Then built a bot that turns developer updates in Slack into draft knowledge cards.",
    stack: ["Guru", "Slack", "AI", "Internal KB"],
    note: "Real project · SEOmonitor",
  },
  {
    title: "AI customer support chatbot",
    tag: "AI Automations",
    services: ["ai", "cs"],
    text: "A support assistant built on n8n and the OpenAI API. It handles common questions, keeps conversation context, logs to Google Sheets and escalates complex requests to a human in Slack.",
    stack: ["n8n", "OpenAI", "Slack", "Google Sheets"],
    note: "Private build",
  },
  {
    title: "Slack bot automations",
    tag: "AI Automations · CS Ops",
    services: ["ai", "cs"],
    text: "Slash commands, message triggers and interactive notifications piped from ticketing and task tools into Slack, running on containerised cloud infrastructure.",
    stack: ["n8n", "Webhooks", "Docker", "Slack API"],
    note: "Private build",
  },
  {
    title: "Reporting & operations dashboards",
    tag: "CS Ops · Web",
    services: ["cs", "web"],
    text: "Frontend dashboards for weekly business reviews, ClickUp integrations and update tracking, consolidating several data sources into live operational metrics.",
    stack: ["React", "TypeScript", "GitHub Actions", "ClickUp"],
    note: "Private build",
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
      "One of Sulejman's most outstanding qualities is his eagerness to learn and develop his skills. He actively sought out opportunities for growth and improvement, whether through additional training programs, attending relevant workshops, or undertaking self-directed learning. Sulejman consistently sought feedback from his colleagues and supervisors, displaying a genuine desire to further refine his abilities and contribute at a higher level.",
    name: "Mickovski Nenad",
    role: "Senior Compliance and Fraud Analyst",
  },
  {
    quote:
      "His contributions working the PBi tool have been exceptional, on top of the default technical support and gentle customer care approach he's taken with our user base.",
    name: "Katarina Arsenijević",
    role: "Chief Growth & Strategy Officer at Launch Control",
  },
];

export const PROCESS = [
  { step: "01", title: "Map", text: "We walk through the current process, tools and pain points, and agree on what success looks like." },
  { step: "02", title: "Build", text: "We design and build in small, reviewable steps, so you see working results early." },
  { step: "03", title: "Verify", text: "Everything is tested against real cases before it touches your customers or your team." },
  { step: "04", title: "Hand over", text: "Clear documentation and a walkthrough, so your team can run and evolve it independently." },
];

export const EXPERIENCE_HIGHLIGHTS = [
  {
    org: "Pixelflow",
    role: "Founder · AI, Web & Ops",
    summary:
      "Designing n8n automations, AI support assistants, fast websites, knowledge bases and foundational SEO for SaaS and SMB teams.",
  },
  {
    org: "SEOmonitor",
    role: "Knowledge Base & AI Ops",
    summary:
      "Led the Guru-to-internal knowledge base migration and built an AI Slack bot turning developer updates into draft knowledge cards.",
  },
  {
    org: "Launch Control",
    role: "Technical Support & Reporting",
    summary:
      "Technical customer care, Power BI operational reporting and scalable support workflows for a fast-growing SaaS user base.",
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
  "Semrush",
];
