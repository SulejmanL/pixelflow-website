import { Fragment, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Download,
  ExternalLink,
  Gauge,
  Globe,
  Info,
  Loader2,
  RotateCcw,
  Search,
  ShieldCheck,
  Sparkles,
  Wrench,
  XCircle,
} from "lucide-react";
import { LAB_API_BASE } from "../lib/lab";
import { downloadXlsx } from "../lib/xlsxExport";
import { LabModalShell } from "./LabModalShell";

const SEO_AUDIT_API = `${LAB_API_BASE}/seo-audit`;
const STORAGE_URL_KEY = "pf_seo_last_url";

type TabMode = "audit" | "compare";
type PillarFilter = "all" | "On-Page" | "Technical" | "AI & Schema" | "Security";
type StatusFilter = "all" | "issues" | "pass";

type AuditCheck = {
  status: "fail" | "warn" | "pass";
  category: string;
  label: string;
  detail: string;
  recommendation: string;
};

type SecurityHeadersMap = {
  https?: boolean;
  hsts?: boolean;
  csp?: boolean;
  xfo?: boolean;
  nosniff?: boolean;
  referrer?: boolean;
};

type SiteSnapshot = {
  domain: string;
  url: string;
  finalUrl?: string;
  reachable: boolean;
  blockedReason?: string;
  isTarget?: boolean;
  status: number;
  redirects?: number;
  ttfbMs: number;
  overallScore: number;
  scores?: {
    onPage: number;
    technical: number;
    aiSchema: number;
    security: number;
  };
  title?: string;
  titleLength?: number;
  metaDescription?: string;
  metaDescriptionLength?: number;
  h1Count?: number;
  h1Text?: string;
  h2Count?: number;
  h3Count?: number;
  h2Texts?: string[];
  h3Texts?: string[];
  wordCount?: number;
  isSpaTrap?: boolean;
  canonical?: string;
  canonicalStatus?: string;
  hasNoindex?: boolean;
  imagesTotal?: number;
  imagesWithAlt?: number;
  missingAltSamples?: string[];
  altCoveragePct?: number;
  internalLinks?: number;
  externalLinks?: number;
  ogCount?: number;
  ogImage?: boolean;
  ogTags?: {
    title?: string;
    description?: string;
    image?: string;
    twitterCard?: string;
  };
  schemaTypes?: string[];
  hasRobotsTxt?: boolean;
  robotsPreview?: string[];
  hasSitemap?: boolean;
  sitemapUrlsCount?: number;
  hasLlmsTxt?: boolean;
  aiBotsBlocked?: string[];
  googlebotBlocked?: boolean;
  securityHeadersCount?: number;
  securityHeaders?: SecurityHeadersMap;
  checks?: AuditCheck[];
};

type PsiSnapshot = {
  performance: number;
  seo: number;
  lcp: string;
  cls: string;
  tbt: string;
  fcp: string;
} | null;

type CompareResponse = {
  ok: boolean;
  error?: string;
  summary: {
    yourRank: number | null;
    totalRanked: number;
    competitorAverageScore: number;
    insights: string[];
  };
  target: SiteSnapshot;
  competitors: SiteSnapshot[];
};

type CheckGuide = {
  why: string;
  steps: string[];
  snippetLabel?: string;
  snippet?: string;
};

const COMPARE_PRESETS = [
  {
    label: "Pixelflow vs. Automation tools",
    url: "https://pixelflow.cloud",
    competitors: ["n8n.io", "zapier.com", "make.com", "pipedream.com", "tray.ai"],
  },
  {
    label: "Helpdesk SaaS benchmark",
    url: "https://www.intercom.com",
    competitors: ["zendesk.com", "helpscout.com", "freshdesk.com", "front.com", "crisp.chat"],
  },
];

const SECURITY_HEADER_META: {
  key: keyof SecurityHeadersMap;
  name: string;
  purpose: string;
}[] = [
  { key: "https", name: "HTTPS / TLS", purpose: "Encrypts traffic & acts as a Google ranking signal" },
  { key: "hsts", name: "Strict-Transport-Security", purpose: "Forces browsers onto HTTPS & blocks downgrade attacks" },
  { key: "csp", name: "Content-Security-Policy", purpose: "Restricts scripts/connect origins to stop XSS injection" },
  { key: "xfo", name: "X-Frame-Options", purpose: "Prevents external sites from clickjacking pages in iframes" },
  { key: "nosniff", name: "X-Content-Type-Options", purpose: "Stops MIME-type sniffing of uploaded/static assets" },
  { key: "referrer", name: "Referrer-Policy", purpose: "Controls URL data leaked in outbound link clicks" },
];

function scoreTone(score: number) {
  if (score >= 80) {
    return {
      badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800",
      bar: "bg-emerald-500",
      stroke: "#10b981",
      word: "Strong",
    };
  }
  if (score >= 55) {
    return {
      badge: "border-amber-500/35 bg-amber-500/10 text-amber-800",
      bar: "bg-amber-500",
      stroke: "#f59e0b",
      word: "Needs Tuning",
    };
  }
  return {
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-800",
    bar: "bg-rose-500",
    stroke: "#e11d48",
    word: "Critical Gaps",
  };
}

function ScoreRing({ score, size = 68 }: { score: number; size?: number }) {
  const tone = scoreTone(score);
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (Math.max(0, Math.min(100, score)) / 100) * circ;

  return (
    <div className="relative inline-flex shrink-0 items-center justify-center" style={{ width: size, height: size }}>
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-rule/70"
        />
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke={tone.stroke}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={circ}
          strokeDashoffset={offset}
          className="transition-all duration-500"
        />
      </svg>
      <span className="absolute font-mono text-lg font-bold tracking-tight text-ink">{score}</span>
    </div>
  );
}

function parseCompetitorInput(raw: string): string[] {
  return Array.from(
    new Set(
      raw
        .split(/[\n,;]+/)
        .map((s) => s.trim())
        .filter(Boolean),
    ),
  ).slice(0, 10);
}

function safeHttpUrl(raw?: string): string | null {
  const s = String(raw || "").trim();
  return /^https?:\/\/[^\s<>"']+$/i.test(s) ? s : null;
}

/** Build detailed context, why-it-matters, and copy-ready code snippet for any check item. */
function buildCheckGuide(check: AuditCheck, site: SiteSnapshot): CheckGuide {
  const l = check.label.toLowerCase();
  const url = site.finalUrl || site.url || `https://${site.domain}/`;

  if (l.includes("title")) {
    const trimmed = (site.title || `${site.domain} — Primary Product or Service`).slice(0, 58).trim();
    return {
      why: "The <title> tag is the strongest single on-page keyword signal and forms the clickable headline in Google Search, Slack unfurls, and browser tabs. Titles over ~60 characters (~580px) get truncated or rewritten by Google.",
      steps: [
        "Place your primary commercial keyword near the front of the title.",
        "Keep total length between 35 and 60 characters including your brand suffix.",
        "Give every indexable route its own unique <title>.",
      ],
      snippetLabel: "HTML <head>",
      snippet: `<title>${trimmed}</title>`,
    };
  }

  if (l.includes("meta description")) {
    const rawDesc =
      site.metaDescription ||
      `Explore ${site.domain} — fast, reliable workflows and solutions tailored for modern teams. See pricing, live demos, and get started in minutes.`;
    const ideal = rawDesc.length > 155 ? `${rawDesc.slice(0, 152).replace(/\s+\S*$/, "")}.` : rawDesc;
    return {
      why: "Google and AI search previews use your meta description as the 2-line pitch beneath your link. Descriptions longer than ~158 characters get cut off mid-sentence on desktop and mobile SERPs.",
      steps: [
        "Trim filler words so the full value proposition + call-to-action fits inside 120–155 characters.",
        "Include the core buyer problem or outcome naturally (Google bolds matching search terms).",
        "Avoid duplicating the exact same meta description across sub-pages.",
      ],
      snippetLabel: `Trimmed ${ideal.length}-char <meta> tag`,
      snippet: `<meta name="description" content="${ideal.replace(/"/g, "&quot;")}" />`,
    };
  }

  if (l.includes("h1")) {
    const h1Sample = site.h1Text || "Clear Primary Value Proposition Matching Search Intent";
    return {
      why: "A single clear <h1> anchors the semantic hierarchy of the page for both screen readers and search/AI parsers. Missing or multiple competing <h1> tags dilute what the page is primarily about.",
      steps: [
        "Ensure exactly one visible <h1> renders per page.",
        "Demote decorative hero badges or secondary section titles to <p>, <span>, or <h2>.",
        "Nest subsections sequentially (<h1> -> <h2> -> <h3>).",
      ],
      snippetLabel: "Semantic heading hierarchy",
      snippet: `<h1>${h1Sample}</h1>\n<h2>Core Capabilities</h2>\n<h3>How It Works</h3>`,
    };
  }

  if (l.includes("spa") || l.includes("prerendered") || l.includes("raw html")) {
    return {
      why: "Pure client-side React/Vue SPAs ship an empty <div id=\"root\"></div> shell in raw cURL HTML. While Googlebot eventually renders JS in a second queue, ChatGPT, Claude, Perplexity, and social crawlers do NOT execute complex client bundles — seeing an empty page.",
      steps: [
        "Add build-time static prerendering (SSG) for all public marketing and docs routes.",
        "Inject route-specific <title>, <meta name=\"description\">, canonical, and JSON-LD into each prerendered HTML file.",
        "Verify with `curl -sL " + url + " | grep -i '<h1'` after deploying.",
      ],
      snippetLabel: "Vite build-time prerender pipeline",
      snippet: `"scripts": {\n  "build": "tsc -b && vite build && vite build --ssr src/entry-server.tsx --outDir dist-ssr && node scripts/prerender.mjs"\n}`,
    };
  }

  if (l.includes("canonical")) {
    return {
      why: "Without a self-referencing canonical tag, tracking parameters (?utm_source=..., ?ref=...), trailing slashes, or http/www variants can split ranking equity across duplicate URLs.",
      steps: [
        "Render a self-referencing <link rel=\"canonical\"> inside <head> on every indexable route.",
        "Always use the exact final HTTPS production URL (no query strings).",
      ],
      snippetLabel: "HTML <head>",
      snippet: `<link rel="canonical" href="${url}" />`,
    };
  }

  if (l.includes("robots.txt") || l.includes("sitemap")) {
    return {
      why: "robots.txt guides search and AI crawlers away from private/junk endpoints while pointing directly to your XML sitemap so new or updated pages get indexed fast.",
      steps: [
        "Serve /robots.txt at the root domain with Content-Type: text/plain.",
        "Generate an automated /sitemap.xml listing every canonical 200-OK route during your build.",
        "Submit the sitemap URL inside Google Search Console.",
      ],
      snippetLabel: "public/robots.txt",
      snippet: `User-agent: *\nAllow: /\n\nSitemap: https://${site.domain}/sitemap.xml`,
    };
  }

  if (l.includes("schema") || l.includes("json-ld")) {
    return {
      why: "Schema.org JSON-LD turns unstructured copy into machine-verified entities (Organization, Service, Product, FAQPage), unlocking rich results in Google and boosting direct brand citations in AI Overviews and Perplexity.",
      steps: [
        "Embed an Organization + WebSite JSON-LD graph on the homepage.",
        "Add Service / Product + FAQPage JSON-LD on commercial landing pages.",
        "Validate markup using Google's Rich Results Test.",
      ],
      snippetLabel: "JSON-LD Structured Data",
      snippet: `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Organization",\n  "name": "${site.domain}",\n  "url": "${url}"\n}\n</script>`,
    };
  }

  if (l.includes("ai search") || l.includes("ai answer")) {
    return {
      why: "Blocking GPTBot, ClaudeBot, or PerplexityBot in robots.txt prevents AI answer engines from reading and citing your public product pages when buyers ask for vendor comparisons.",
      steps: [
        "Allow AI search crawlers on public marketing and help center paths in robots.txt.",
        "Optionally publish a concise /llms.txt index summarizing your core services and canonical URLs.",
      ],
      snippetLabel: "AI-friendly robots.txt rules",
      snippet: `User-agent: GPTBot\nAllow: /\n\nUser-agent: ClaudeBot\nAllow: /\n\nUser-agent: PerplexityBot\nAllow: /`,
    };
  }

  if (l.includes("open graph") || l.includes("social")) {
    return {
      why: "Open Graph and Twitter Card tags control how your links render when shared in Slack, LinkedIn, WhatsApp, or X — lifting click-through rates on dark-social shares.",
      steps: [
        "Define og:title, og:description, og:url, and a 1200×630px og:image.",
        "Add twitter:card=\"summary_large_image\" for wide preview cards.",
      ],
      snippetLabel: "Social preview tags",
      snippet: `<meta property="og:title" content="${(site.title || site.domain).replace(/"/g, "&quot;")}" />\n<meta property="og:description" content="${(site.metaDescription || "").slice(0, 150).replace(/"/g, "&quot;")}" />\n<meta property="og:image" content="https://${site.domain}/og-image.png" />\n<meta name="twitter:card" content="summary_large_image" />`,
    };
  }

  if (l.includes("alt text")) {
    return {
      why: "Descriptive alt attributes make visuals accessible to screen-reader users, satisfy WCAG accessibility audits, and allow product diagrams/screenshots to rank in Google Images.",
      steps: [
        "Add concise, natural alt descriptions to informational <img> tags.",
        "Use empty alt=\"\" with aria-hidden=\"true\" strictly for purely decorative background shapes.",
      ],
      snippetLabel: "Accessible image markup",
      snippet: `<img src="/product-workflow.webp" alt="Automated Slack to Zendesk escalation workflow diagram" loading="lazy" />`,
    };
  }

  if (l.includes("security")) {
    return {
      why: "Edge HTTP security headers protect visitors against XSS injection, iframe clickjacking, SSL stripping, and MIME-sniffing — and are routinely checked during B2B SaaS vendor security reviews.",
      steps: [
        "Add HSTS, X-Frame-Options, X-Content-Type-Options, Referrer-Policy, and a tailored Content-Security-Policy at your edge host (Netlify / Cloudflare / Vercel).",
        "Whitelist required analytics/API domains in CSP connect-src and script-src before enforcing.",
      ],
      snippetLabel: "public/_headers (Netlify / Cloudflare Pages)",
      snippet: `/*\n  Strict-Transport-Security: max-age=31536000; includeSubDomains; preload\n  X-Frame-Options: DENY\n  X-Content-Type-Options: nosniff\n  Referrer-Policy: strict-origin-when-cross-origin\n  Content-Security-Policy: default-src 'self'; img-src 'self' data: https:; style-src 'self' 'unsafe-inline'; script-src 'self' 'unsafe-inline'`,
    };
  }

  return {
    why: "Clean HTTP 200 status codes, fast server TTFB, and unobstructed crawl directives ensure search engines spend crawl budget indexing your highest-value commercial pages.",
    steps: [
      "Ensure canonical landing URLs resolve directly with HTTP 200 OK (avoiding multi-hop redirect chains).",
      "Confirm no accidental meta noindex tags remain from staging.",
    ],
  };
}

export function SeoAuditDemoModal({
  open,
  initialTab = "audit",
  onClose,
}: {
  open: boolean;
  initialTab?: TabMode;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<TabMode>(initialTab);
  const [urlInput, setUrlInput] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_URL_KEY) || "";
    } catch {
      return "";
    }
  });
  const [includePsi, setIncludePsi] = useState(false);

  // Competitor tab inputs
  const [compUrlInput, setCompUrlInput] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_URL_KEY) || "";
    } catch {
      return "";
    }
  });
  const [competitorsText, setCompetitorsText] = useState("");
  const [nicheHint, setNicheHint] = useState("");

  const [loading, setLoading] = useState(false);
  const [discovering, setDiscovering] = useState(false);
  const [error, setError] = useState("");
  const [discoverNote, setDiscoverNote] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedSnippetId, setCopiedSnippetId] = useState<string | null>(null);

  // Interactive dashboard states
  const [activePillar, setActivePillar] = useState<PillarFilter>("all");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [expandedChecks, setExpandedChecks] = useState<Record<number, boolean>>({});
  const [expandedPeers, setExpandedPeers] = useState<Record<string, boolean>>({});

  // Results (preserved across tab switches!)
  const [auditSite, setAuditSite] = useState<SiteSnapshot | null>(null);
  const [auditPsi, setAuditPsi] = useState<PsiSnapshot>(null);
  const [compareData, setCompareData] = useState<CompareResponse | null>(null);
  const abortRef = useRef<AbortController | null>(null);

  const rememberUrl = (val: string) => {
    const trimmed = val.trim();
    if (!trimmed) return;
    try {
      sessionStorage.setItem(STORAGE_URL_KEY, trimmed);
    } catch {
      // ignore storage restrictions
    }
  };

  useEffect(() => {
    if (open) setTab(initialTab);
    return () => {
      abortRef.current?.abort();
    };
  }, [open, initialTab]);

  if (!open) return null;

  const parsedComps = parseCompetitorInput(competitorsText);

  const switchTab = (next: TabMode) => {
    setTab(next);
    setError("");
    setDiscoverNote("");
    // Sync entered domain across both tabs without wiping completed results!
    if (next === "compare" && urlInput.trim() && !compUrlInput.trim()) {
      setCompUrlInput(urlInput.trim());
    } else if (next === "audit" && compUrlInput.trim() && !urlInput.trim()) {
      setUrlInput(compUrlInput.trim());
    }
  };

  const resetAuditOnly = () => {
    setAuditSite(null);
    setAuditPsi(null);
    setActivePillar("all");
    setStatusFilter("all");
    setExpandedChecks({});
    setError("");
    setCopied(false);
  };

  const resetCompareOnly = () => {
    setCompareData(null);
    setExpandedPeers({});
    setError("");
    setDiscoverNote("");
  };

  const handleRunAudit = async (overrideUrl?: string) => {
    const target = (overrideUrl ?? urlInput).trim();
    if (!target) {
      setError("Enter a public website URL to inspect.");
      return;
    }
    rememberUrl(target);
    setUrlInput(target);
    setCompUrlInput(target);

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setError("");
    setLoading(true);
    setCopied(false);
    setActivePillar("all");
    setStatusFilter("all");
    try {
      const res = await fetch(SEO_AUDIT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "audit", url: target, includePsi }),
        signal: ctrl.signal,
      });
      if (res.status === 404 || res.status >= 500) {
        setError("The live SEO audit webhook is temporarily offline. Please try again shortly or book a live walkthrough.");
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not complete the technical audit for that URL.");
        return;
      }
      const site = data.site as SiteSnapshot;
      // Auto-expand the first warning/failure so the user sees actionable value immediately
      const firstIssueIdx = (site.checks || []).findIndex((c) => c.status !== "pass");
      setExpandedChecks(firstIssueIdx >= 0 ? { [firstIssueIdx]: true } : {});
      setAuditSite(site);
      setAuditPsi((data.psi as PsiSnapshot) ?? null);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError("Could not reach the SEO scanner right now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const handleAutoDiscover = async () => {
    const target = compUrlInput.trim() || urlInput.trim();
    if (!target) {
      setError("Enter your domain first so we can auto-discover organic competitors.");
      return;
    }
    rememberUrl(target);
    setCompUrlInput(target);
    if (!urlInput.trim()) setUrlInput(target);

    setError("");
    setDiscoverNote("");
    setDiscovering(true);
    try {
      const res = await fetch(SEO_AUDIT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "discover", url: target, niche: nicheHint.trim() }),
      });
      if (res.status === 404 || res.status >= 500) {
        setError("Auto-discovery endpoint is currently offline. Type 1–10 competitor domains below or pick a preset.");
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not auto-discover competitors. Please enter 1–10 domains manually.");
        return;
      }
      const found: string[] = Array.isArray(data.competitors) ? data.competitors : [];
      if (found.length === 0) {
        setDiscoverNote(
          "No exact peers matched automatically — type a 2-word niche keyword above (e.g. \"budget travel\" or \"SaaS helpdesk\") and click Auto-find again, or paste domains below.",
        );
        return;
      }
      const merged = Array.from(new Set([...parsedComps, ...found])).slice(0, 10);
      setCompetitorsText(merged.join("\n"));
      setDiscoverNote(`Found ${found.length} peer domains for "${data.queryUsed || target}". Edit the list or click Compare via cURL.`);
    } catch {
      setError("Auto-discovery timed out. You can paste 1–10 competitor domains directly below.");
    } finally {
      setDiscovering(false);
    }
  };

  const handleRunCompare = async (overrideTarget?: string, overrideComps?: string[]) => {
    const target = (overrideTarget ?? compUrlInput).trim();
    const list = overrideComps ?? parsedComps;
    if (!target) {
      setError("Enter your primary website domain first.");
      return;
    }
    if (list.length === 0) {
      setError("Add 1 to 10 competitor domains (or click Auto-find / a preset).");
      return;
    }
    rememberUrl(target);
    setCompUrlInput(target);
    if (!urlInput.trim()) setUrlInput(target);

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setError("");
    setLoading(true);
    setCopied(false);
    setExpandedPeers({});
    try {
      const res = await fetch(SEO_AUDIT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "compare", url: target, competitors: list }),
        signal: ctrl.signal,
      });
      if (res.status === 404 || res.status >= 500) {
        setError("The live Competitor Benchmark webhook is temporarily offline. Please try again shortly.");
        return;
      }
      const data = (await res.json()) as CompareResponse;
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not run the competitor benchmark.");
        return;
      }
      setCompareData(data);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError("Could not reach the benchmark engine right now. Please try again in a moment.");
    } finally {
      setLoading(false);
    }
  };

  const copyText = async (text: string, snippetId?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (snippetId) {
        setCopiedSnippetId(snippetId);
        window.setTimeout(() => setCopiedSnippetId(null), 2000);
      } else {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      setError("Could not copy to clipboard automatically in this browser.");
    }
  };

  const exportAuditExcel = () => {
    if (!auditSite) return;
    const checksRows = (auditSite.checks || []).map((c) => {
      const guide = buildCheckGuide(c, auditSite);
      const statusLabel = c.status === "fail" ? "CRITICAL" : c.status === "warn" ? "OPTIMIZE" : "PASSED";
      const fullDetected =
        c.label.toLowerCase().includes("meta description") && auditSite.metaDescription
          ? `${auditSite.metaDescription} (${auditSite.metaDescriptionLength} chars)`
          : c.label.toLowerCase().includes("title") && auditSite.title
            ? `${auditSite.title} (${auditSite.titleLength} chars)`
            : c.detail;
      return [
        statusLabel,
        c.category,
        c.label,
        fullDetected,
        guide.why,
        c.recommendation || "No fix required — meets technical SEO standard.",
        guide.steps.map((s, i) => `${i + 1}. ${s}`).join("\n"),
        guide.snippet || "",
      ];
    });

    const telemetryRows = [
      [{ value: "Scores", tone: "bold" as const }, "Overall Technical SEO Score", auditSite.overallScore, "Target: 85+ / 100"],
      ["Scores", "On-Page SEO Score", auditSite.scores?.onPage ?? 0, "Title, meta, H1–H3, copy, alt, Open Graph"],
      ["Scores", "Technical & Crawlability Score", auditSite.scores?.technical ?? 0, "HTTP 200, SSR/prerender, canonical, sitemap, TTFB"],
      ["Scores", "AI Search & Schema Score", auditSite.scores?.aiSchema ?? 0, "JSON-LD entities, AI bot rules, /llms.txt"],
      ["Scores", "Edge Security Headers Score", auditSite.scores?.security ?? 0, "6 HTTPS & browser security headers"],
      [{ value: "Crawl & Speed", tone: "bold" as const }, "Domain", auditSite.domain, "Canonical host"],
      ["Crawl & Speed", "Final Resolved URL", auditSite.finalUrl || auditSite.url, "Self-referencing HTTPS URL"],
      ["Crawl & Speed", "HTTP Status", `HTTP ${auditSite.status}`, "HTTP 200 OK"],
      ["Crawl & Speed", "Redirect Hops", auditSite.redirects ?? 0, "0–1 hop maximum"],
      ["Crawl & Speed", "Server TTFB (ms)", auditSite.ttfbMs, "< 600 ms recommended"],
      ["Crawl & Speed", "HTML Rendering Mode", auditSite.isSpaTrap ? "CRITICAL: Client-side SPA empty shell" : "Server / statically rendered HTML", "Full copy visible in raw cURL HTML"],
      [{ value: "On-Page Copy", tone: "bold" as const }, "Title Tag", auditSite.title || "(Missing)", "35–60 characters"],
      ["On-Page Copy", "Title Length (chars)", auditSite.titleLength ?? 0, "35–60 optimal (<= 65 max)"],
      ["On-Page Copy", "Meta Description", auditSite.metaDescription || "(Missing)", "110–158 characters"],
      ["On-Page Copy", "Meta Description Length (chars)", auditSite.metaDescriptionLength ?? 0, "110–158 optimal (<= 165 max)"],
      ["On-Page Copy", "Primary H1 Heading", auditSite.h1Text || "(Missing)", "Exactly 1 clear H1"],
      ["On-Page Copy", "Heading Counts (H1 / H2 / H3)", `${auditSite.h1Count ?? 0} H1 / ${auditSite.h2Count ?? 0} H2 / ${auditSite.h3Count ?? 0} H3`, "1 H1 + structured H2/H3 sections"],
      ["On-Page Copy", "Extracted H2 Headings", auditSite.h2Texts?.length ? auditSite.h2Texts.join(" | ") : "None detected", "Semantic subheadings"],
      ["On-Page Copy", "Indexable Raw HTML Words", auditSite.wordCount ?? 0, "350+ words on commercial pages"],
      ["On-Page Copy", "Image Alt Coverage", `${auditSite.altCoveragePct ?? 100}% (${auditSite.imagesWithAlt ?? 0}/${auditSite.imagesTotal ?? 0})`, "80–100% descriptive alt attributes"],
      ["On-Page Copy", "Internal / External Links", `${auditSite.internalLinks ?? 0} internal / ${auditSite.externalLinks ?? 0} external`, "Clean internal crawl paths"],
      ["On-Page Copy", "Open Graph & Social Tags", `${auditSite.ogCount ?? 0} / 4 (${auditSite.ogImage ? "og:image present" : "og:image missing"})`, "4 / 4 social preview tags"],
      [{ value: "AI & Crawl Files", tone: "bold" as const }, "Canonical Tag", auditSite.canonical || "(Missing)", `Status: ${auditSite.canonicalStatus || "missing"}`],
      ["AI & Crawl Files", "Meta Robots Noindex", auditSite.hasNoindex ? "CRITICAL: noindex active" : "Indexable (no noindex)", "Must allow indexing on public routes"],
      ["AI & Crawl Files", "robots.txt", auditSite.hasRobotsTxt ? "ACTIVE" : "MISSING", "Root /robots.txt"],
      ["AI & Crawl Files", "XML Sitemap", auditSite.hasSitemap ? "ACTIVE" : "MISSING", auditSite.sitemapUrlsCount ? `${auditSite.sitemapUrlsCount} URLs listed` : "Referenced XML sitemap"],
      ["AI & Crawl Files", "/llms.txt Index", auditSite.hasLlmsTxt ? "ACTIVE" : "Not detected (optional)", "Optional LLM directory index"],
      ["AI & Crawl Files", "Schema.org JSON-LD Types", auditSite.schemaTypes?.length ? auditSite.schemaTypes.join(", ") : "None", "Organization, Service/Product, FAQPage"],
      ["AI & Crawl Files", "AI Search Crawlers Blocked", auditSite.aiBotsBlocked?.length ? auditSite.aiBotsBlocked.join(", ") : "None (all AI answer bots permitted)", "GPTBot, ClaudeBot, PerplexityBot"],
      ...SECURITY_HEADER_META.map((h) => [
        "Security Header",
        h.name,
        auditSite.securityHeaders?.[h.key] ? "ACTIVE" : "MISSING",
        h.purpose,
      ]),
      ...(auditPsi
        ? [
            [{ value: "PageSpeed (Mobile)", tone: "bold" as const }, "Mobile Performance Score", auditPsi.performance, "Target: 80+ / 100"],
            ["PageSpeed (Mobile)", "Lighthouse SEO Score", auditPsi.seo, "Target: 95+ / 100"],
            ["PageSpeed (Mobile)", "Largest Contentful Paint (LCP)", auditPsi.lcp || "—", "< 2.5 s"],
            ["PageSpeed (Mobile)", "Total Blocking Time (TBT)", auditPsi.tbt || "—", "< 200 ms"],
            ["PageSpeed (Mobile)", "Cumulative Layout Shift (CLS)", auditPsi.cls || "—", "< 0.1"],
            ["PageSpeed (Mobile)", "First Contentful Paint (FCP)", auditPsi.fcp || "—", "< 1.8 s"],
          ]
        : []),
    ];

    downloadXlsx(`pixelflow-seo-audit-${auditSite.domain}`, [
      {
        name: "Audit Checklist",
        columns: [
          { header: "Status", width: 13 },
          { header: "Category", width: 15 },
          { header: "Check Item", width: 32 },
          { header: "Detected Value / Evidence", width: 44 },
          { header: "Why It Matters", width: 44 },
          { header: "Recommended Fix", width: 40 },
          { header: "Step-by-Step Instructions", width: 46 },
          { header: "Code / Config Snippet", width: 46 },
        ],
        rows: checksRows,
      },
      {
        name: "Telemetry & Headers",
        columns: [
          { header: "Section", width: 20 },
          { header: "Metric / Signal", width: 32 },
          { header: "Detected Value", width: 44 },
          { header: "Benchmark / Notes", width: 40 },
        ],
        rows: telemetryRows,
      },
    ]);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const exportCompareExcel = () => {
    if (!compareData) return;
    const allRows = [compareData.target, ...compareData.competitors];
    const rankedDomains = allRows
      .filter((r) => r.reachable)
      .slice()
      .sort((a, b) => b.overallScore - a.overallScore)
      .map((r) => r.domain);

    const matrixRows = allRows.map((r) => {
      const rankIdx = r.reachable ? rankedDomains.indexOf(r.domain) : -1;
      return [
        rankIdx >= 0 ? `#${rankIdx + 1}` : "—",
        r.isTarget ? "YOUR SITE" : "Competitor",
        { value: r.domain, tone: r.isTarget ? ("accent" as const) : ("default" as const) },
        r.reachable ? `HTTP ${r.status}` : r.blockedReason || "BLOCKED",
        r.reachable ? r.overallScore : "",
        r.reachable ? (r.scores?.onPage ?? 0) : "",
        r.reachable ? (r.scores?.technical ?? 0) : "",
        r.reachable ? (r.scores?.aiSchema ?? 0) : "",
        r.reachable ? (r.scores?.security ?? 0) : "",
        r.ttfbMs || "",
        r.reachable ? (r.titleLength ?? 0) : "",
        r.reachable ? (r.title || "(Missing)") : "",
        r.reachable ? (r.metaDescriptionLength ?? 0) : "",
        r.reachable ? (r.metaDescription || "(Missing)") : "",
        r.reachable ? (r.h1Count ?? 0) : "",
        r.reachable ? (r.h1Text || "(Missing)") : "",
        r.reachable ? (r.h2Count ?? 0) : "",
        r.reachable ? (r.wordCount ?? 0) : "",
        r.reachable ? (r.isSpaTrap ? "CRITICAL (SPA)" : "Clean HTML") : "",
        r.reachable ? (r.canonicalStatus || "missing") : "",
        r.reachable ? `${r.altCoveragePct ?? 100}%` : "",
        r.reachable ? (r.internalLinks ?? 0) : "",
        r.reachable ? ((r.schemaTypes || []).join(", ") || "None") : "",
        r.reachable ? ((r.aiBotsBlocked || []).join(", ") || "All permitted") : "",
        r.reachable ? (r.hasLlmsTxt ? "ACTIVE" : "No") : "",
        r.reachable ? `${r.securityHeadersCount ?? 0} / 6` : "",
      ];
    });

    const takeawayRows = [
      [
        "Benchmark Summary",
        compareData.summary.yourRank
          ? `Ranked #${compareData.summary.yourRank} of ${compareData.summary.totalRanked} reachable domains`
          : `${compareData.target.domain} blocked automated cURL access`,
      ],
      [
        "Score vs. Peer Average",
        `${compareData.target.domain}: ${compareData.target.overallScore}/100 · Competitor Average: ${compareData.summary.competitorAverageScore}/100`,
      ],
      ...compareData.summary.insights.map((ins, idx) => [`Takeaway #${idx + 1}`, ins]),
    ];

    downloadXlsx(`pixelflow-seo-benchmark-${compareData.target.domain}`, [
      {
        name: "Competitor Matrix",
        columns: [
          { header: "Rank", width: 8 },
          { header: "Role", width: 13 },
          { header: "Domain", width: 24 },
          { header: "HTTP Status", width: 18 },
          { header: "Overall Score", width: 14 },
          { header: "On-Page", width: 11 },
          { header: "Technical", width: 11 },
          { header: "AI & Schema", width: 13 },
          { header: "Security", width: 11 },
          { header: "TTFB (ms)", width: 11 },
          { header: "Title Chars", width: 12 },
          { header: "Title Tag", width: 38 },
          { header: "Meta Chars", width: 12 },
          { header: "Meta Description", width: 46 },
          { header: "H1 Count", width: 10 },
          { header: "Primary H1", width: 34 },
          { header: "H2 Count", width: 10 },
          { header: "HTML Words", width: 13 },
          { header: "Rendering", width: 15 },
          { header: "Canonical", width: 13 },
          { header: "Alt Coverage", width: 13 },
          { header: "Internal Links", width: 14 },
          { header: "Schema.org JSON-LD", width: 32 },
          { header: "AI Bots Blocked", width: 22 },
          { header: "llms.txt", width: 11 },
          { header: "Sec Headers", width: 13 },
        ],
        rows: matrixRows,
      },
      {
        name: "Competitive Takeaways",
        columns: [
          { header: "Category", width: 24 },
          { header: "Key Finding / Competitive Gap", width: 80 },
        ],
        rows: takeawayRows,
      },
    ]);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  const allChecks = auditSite?.checks || [];
  const issueCount = allChecks.filter((c) => c.status !== "pass").length;
  const passCount = allChecks.filter((c) => c.status === "pass").length;

  const filteredChecks = allChecks
    .map((check, originalIdx) => ({ check, originalIdx }))
    .filter(({ check }) => {
      if (activePillar !== "all" && check.category !== activePillar) return false;
      if (statusFilter === "issues" && check.status === "pass") return false;
      if (statusFilter === "pass" && check.status !== "pass") return false;
      return true;
    });

  return (
    <LabModalShell
      titleId="seo-audit-demo-title"
      title="Live Technical SEO & Competitor Benchmark"
      subtitle="Raw cURL HTML inspection, Schema/AI-search readiness, security headers & 1–10 competitor matrix"
      icon={Search}
      footerText="Want us to patch canonicals, SPA prerendering, Schema JSON-LD, and Core Web Vitals directly in your codebase?"
      onClose={onClose}
    >
      {/* Mode Switcher (Preserves state across tabs!) */}
      <div className="grid grid-cols-2 gap-2 rounded-2xl border border-rule bg-paper-2 p-1.5">
        <button
          type="button"
          onClick={() => switchTab("audit")}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
            tab === "audit" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
          }`}
        >
          <Gauge className="h-4 w-4 text-cobalt" />
          <span>Single-Site Audit</span>
          {auditSite && (
            <span className="hidden rounded-full bg-cobalt/10 px-2 py-0.5 font-mono text-[10px] font-bold text-cobalt sm:inline">
              {auditSite.overallScore}
            </span>
          )}
        </button>
        <button
          type="button"
          onClick={() => switchTab("compare")}
          className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
            tab === "compare" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
          }`}
        >
          <BarChart3 className="h-4 w-4 text-cobalt" />
          <span>Compare 1–10 Peers</span>
          {compareData && (
            <span className="hidden rounded-full bg-cobalt/10 px-2 py-0.5 font-mono text-[10px] font-bold text-cobalt sm:inline">
              #{compareData.summary.yourRank ?? "—"}
            </span>
          )}
        </button>
      </div>

      {/* TAB 1: SINGLE AUDIT INPUT */}
      {tab === "audit" && !auditSite && (
        <div className="mt-5 space-y-4">
          <div>
            <label htmlFor="seo-audit-url" className="block text-sm font-semibold text-ink">
              Website or landing page URL
            </label>
            <p className="mt-1 text-xs leading-relaxed text-muted">
              Runs a live raw-HTML fetch (just like Googlebot &amp; AI crawlers) plus{" "}
              <code className="font-mono text-[11px] text-ink">robots.txt</code>,{" "}
              <code className="font-mono text-[11px] text-ink">sitemap.xml</code>,{" "}
              <code className="font-mono text-[11px] text-ink">llms.txt</code>, JSON-LD schema, and edge security headers.
            </p>
            <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
              <input
                id="seo-audit-url"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !loading) void handleRunAudit();
                }}
                placeholder="https://yourcompany.com"
                disabled={loading}
                className="min-w-0 flex-1 rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
              />
              <button
                type="button"
                disabled={loading}
                onClick={() => void handleRunAudit()}
                className="btn btn-primary shrink-0 justify-center disabled:opacity-60"
              >
                {loading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Inspecting...
                  </>
                ) : (
                  <>
                    Run SEO audit <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </div>
          </div>

          <label className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-rule bg-white px-3.5 py-2.5 text-xs text-ink/85">
            <input
              type="checkbox"
              checked={includePsi}
              onChange={(e) => setIncludePsi(e.target.checked)}
              disabled={loading}
              className="h-4 w-4 accent-cobalt"
            />
            <span>
              Include live <strong className="font-semibold text-ink">Google PageSpeed Insights</strong> mobile Core Web Vitals (+5–8 sec)
            </span>
          </label>

          <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
            <span>Quick test:</span>
            {["https://pixelflow.cloud", "https://wandercheap.com"].map((sample) => (
              <button
                key={sample}
                type="button"
                disabled={loading}
                onClick={() => {
                  setUrlInput(sample);
                  void handleRunAudit(sample);
                }}
                className="rounded-full border border-rule bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-cobalt transition hover:border-cobalt"
              >
                {sample.replace("https://", "")}
              </button>
            ))}
          </div>
        </div>
      )}

      {/* TAB 1: INTERACTIVE DIAGNOSTIC DASHBOARD */}
      {tab === "audit" && auditSite && (
        <div className="mt-5 space-y-4">
          {/* Domain Top Bar + Quick URL Re-run */}
          <div className="flex flex-col gap-3 rounded-2xl border border-rule bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <Globe className="h-4 w-4 shrink-0 text-cobalt" />
                <span className="truncate font-semibold text-ink">{auditSite.domain}</span>
                <span className="rounded-full border border-rule bg-paper px-2 py-0.5 font-mono text-[10px] font-semibold text-muted">
                  HTTP {auditSite.status} · {auditSite.ttfbMs} ms TTFB
                </span>
              </div>
              {safeHttpUrl(auditSite.finalUrl || auditSite.url) && (
                <a
                  href={safeHttpUrl(auditSite.finalUrl || auditSite.url)!}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-cobalt hover:underline"
                >
                  <span className="truncate">{auditSite.finalUrl || auditSite.url}</span>
                  <ExternalLink className="h-3 w-3 shrink-0" />
                </a>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportAuditExcel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-cobalt hover:text-cobalt"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Download className="h-3.5 w-3.5" />}
                {copied ? "Exported .xlsx" : "Export Excel"}
              </button>
              <button
                type="button"
                onClick={() => {
                  setCompUrlInput(auditSite.url);
                  switchTab("compare");
                }}
                className="inline-flex items-center gap-1.5 rounded-xl border border-cobalt/30 bg-cobalt/10 px-3 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
              >
                <BarChart3 className="h-3.5 w-3.5" />
                Compare peers
              </button>
              <button
                type="button"
                onClick={resetAuditOnly}
                className="inline-flex items-center gap-1 rounded-xl border border-rule bg-white px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:border-ink/30 hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Change URL
              </button>
            </div>
          </div>

          {/* Clickable Score Strip: Full-width Hero + 2x2 on Mobile, 5-column Interactive Strip on Desktop */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted">
              <span className="inline-flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-cobalt" />
                Click any score card to inspect its live telemetry &amp; filter checks
              </span>
              {activePillar !== "all" && (
                <button
                  type="button"
                  onClick={() => setActivePillar("all")}
                  className="font-semibold text-cobalt hover:underline"
                >
                  Show all categories
                </button>
              )}
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-5">
              {/* Overall Card (col-span-2 on mobile so there is no orphan 5th card!) */}
              <button
                type="button"
                onClick={() => setActivePillar("all")}
                className={`col-span-2 flex items-center gap-3.5 rounded-2xl border p-3.5 text-left transition sm:col-span-1 sm:flex-col sm:items-start sm:gap-1.5 ${
                  activePillar === "all"
                    ? "border-cobalt bg-white ring-2 ring-cobalt/20"
                    : "border-rule bg-white hover:border-cobalt/50"
                }`}
              >
                <div className="sm:hidden">
                  <ScoreRing score={auditSite.overallScore} size={60} />
                </div>
                <div className="min-w-0 flex-1 sm:w-full">
                  <div className="flex items-center justify-between gap-1">
                    <span className="font-mono text-[10px] font-semibold text-muted uppercase">Overall</span>
                    <span
                      className={`rounded-full border px-1.5 py-0.5 font-mono text-[9px] font-bold ${
                        scoreTone(auditSite.overallScore).badge
                      }`}
                    >
                      {scoreTone(auditSite.overallScore).word}
                    </span>
                  </div>
                  <p className="mt-1 hidden text-2xl font-bold text-ink sm:block">
                    {auditSite.overallScore}
                    <span className="text-xs font-normal text-muted">/100</span>
                  </p>
                  <p className="mt-0.5 text-xs font-medium text-ink sm:hidden">
                    {issueCount === 0
                      ? `All ${passCount} checks passed`
                      : `${issueCount} optimization${issueCount === 1 ? "" : "s"} · ${passCount} passed`}
                  </p>
                  <p className="hidden text-[11px] text-muted sm:block">All {allChecks.length} checks</p>
                </div>
              </button>

              {(
                [
                  { id: "On-Page" as const, label: "On-Page", val: auditSite.scores?.onPage ?? 0, hint: "Meta & copy" },
                  { id: "Technical" as const, label: "Technical", val: auditSite.scores?.technical ?? 0, hint: "Crawl & SSR" },
                  { id: "AI & Schema" as const, label: "AI & Schema", val: auditSite.scores?.aiSchema ?? 0, hint: "JSON-LD & bots" },
                  { id: "Security" as const, label: "Security", val: auditSite.scores?.security ?? 0, hint: "6 edge headers" },
                ] as const
              ).map((item) => {
                const isSelected = activePillar === item.id;
                const tone = scoreTone(item.val);
                return (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setActivePillar((prev) => (prev === item.id ? "all" : item.id))}
                    className={`group flex flex-col justify-between rounded-2xl border bg-white p-3.5 text-left transition ${
                      isSelected
                        ? "border-cobalt ring-2 ring-cobalt/20"
                        : "border-rule hover:border-cobalt/50"
                    }`}
                  >
                    <div className="flex w-full items-center justify-between gap-1">
                      <span className="font-mono text-[10px] font-semibold text-muted uppercase">{item.label}</span>
                      <ChevronDown
                        className={`h-3.5 w-3.5 text-cobalt transition-transform ${isSelected ? "rotate-180" : "opacity-55 group-hover:opacity-100"}`}
                      />
                    </div>
                    <div className="mt-1 flex items-baseline justify-between">
                      <span className="text-xl font-bold text-ink">{item.val}</span>
                      <span className="text-[10px] text-muted">{item.hint}</span>
                    </div>
                    <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-paper-2">
                      <div className={`h-full rounded-full ${tone.bar}`} style={{ width: `${item.val}%` }} />
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* INTERACTIVE PILLAR BREAKDOWN DRAWER */}
          {activePillar === "On-Page" && (
            <div className="space-y-3 rounded-2xl border border-cobalt/30 bg-cobalt/[0.03] p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                  On-Page SEO Telemetry Breakdown ({auditSite.scores?.onPage ?? 0}/100)
                </p>
                <span className="font-mono text-[11px] text-muted">
                  {auditSite.wordCount?.toLocaleString()} words · {auditSite.internalLinks ?? 0} internal /{" "}
                  {auditSite.externalLinks ?? 0} external links
                </span>
              </div>

              {/* Character Meters for Title & Meta Description */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-rule bg-white p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">Title tag length</span>
                    <span
                      className={`font-mono font-bold ${
                        (auditSite.titleLength ?? 0) >= 25 && (auditSite.titleLength ?? 0) <= 65
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      {auditSite.titleLength ?? 0} / 60 optimal
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-paper-2">
                    <div
                      className={`h-full rounded-full ${
                        (auditSite.titleLength ?? 0) >= 25 && (auditSite.titleLength ?? 0) <= 65
                          ? "bg-emerald-500"
                          : "bg-amber-500"
                      }`}
                      style={{ width: `${Math.min(100, Math.round(((auditSite.titleLength ?? 0) / 70) * 100))}%` }}
                    />
                  </div>
                  <p className="mt-1.5 break-words text-[11px] text-muted">
                    {auditSite.title || "(No <title> detected)"}
                  </p>
                </div>

                <div className="rounded-xl border border-rule bg-white p-3">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-ink">Meta description length</span>
                    <span
                      className={`font-mono font-bold ${
                        (auditSite.metaDescriptionLength ?? 0) >= 70 &&
                        (auditSite.metaDescriptionLength ?? 0) <= 165
                          ? "text-emerald-700"
                          : "text-amber-700"
                      }`}
                    >
                      {auditSite.metaDescriptionLength ?? 0} / 158 max
                    </span>
                  </div>
                  <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-paper-2">
                    <div
                      className={`h-full rounded-full ${
                        (auditSite.metaDescriptionLength ?? 0) >= 70 &&
                        (auditSite.metaDescriptionLength ?? 0) <= 165
                          ? "bg-emerald-500"
                          : "bg-amber-500"
                      }`}
                      style={{
                        width: `${Math.min(100, Math.round(((auditSite.metaDescriptionLength ?? 0) / 175) * 100))}%`,
                      }}
                    />
                  </div>
                  <p className="mt-1.5 break-words text-[11px] text-muted">
                    {auditSite.metaDescription ? (
                      <>
                        <span>{auditSite.metaDescription.slice(0, 158)}</span>
                        {auditSite.metaDescription.length > 158 && (
                          <span className="rounded bg-amber-500/20 px-0.5 font-semibold text-amber-900">
                            {auditSite.metaDescription.slice(158)}
                          </span>
                        )}
                      </>
                    ) : (
                      "(No meta description detected)"
                    )}
                  </p>
                </div>
              </div>

              {/* Heading Structure + Alt + OG */}
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                <div className="rounded-xl border border-rule bg-white p-3 text-xs sm:col-span-2">
                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">
                    Heading Hierarchy ({auditSite.h1Count ?? 0} H1 · {auditSite.h2Count ?? 0} H2 · {auditSite.h3Count ?? 0} H3)
                  </span>
                  <p className="mt-1 font-semibold text-ink">
                    H1: {auditSite.h1Text ? `"${auditSite.h1Text}"` : "(Missing H1)"}
                  </p>
                  {auditSite.h2Texts && auditSite.h2Texts.length > 0 && (
                    <div className="mt-2 flex flex-wrap gap-1">
                      {auditSite.h2Texts.map((h2, idx) => (
                        <span
                          key={idx}
                          className="max-w-full truncate rounded-md border border-rule bg-paper px-2 py-0.5 text-[11px] text-ink/85"
                        >
                          H2: {h2}
                        </span>
                      ))}
                    </div>
                  )}
                </div>

                <div className="rounded-xl border border-rule bg-white p-3 text-xs">
                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">Media &amp; Social</span>
                  <p className="mt-1 font-semibold text-ink">
                    Alt coverage: {auditSite.altCoveragePct ?? 100}% ({auditSite.imagesWithAlt ?? 0}/{auditSite.imagesTotal ?? 0})
                  </p>
                  <p className="mt-1 text-[11px] text-muted">
                    Open Graph / X tags: <strong className="text-ink">{auditSite.ogCount ?? 0}/4</strong>
                  </p>
                  {auditSite.missingAltSamples && auditSite.missingAltSamples.length > 0 && (
                    <p className="mt-1 truncate font-mono text-[10px] text-amber-800" title={auditSite.missingAltSamples.join(", ")}>
                      Missing alt: {auditSite.missingAltSamples[0]}
                    </p>
                  )}
                </div>
              </div>
            </div>
          )}

          {activePillar === "Technical" && (
            <div className="space-y-3 rounded-2xl border border-cobalt/30 bg-cobalt/[0.03] p-4">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                Technical &amp; Crawlability Telemetry ({auditSite.scores?.technical ?? 0}/100)
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  {
                    k: "HTTP & Redirects",
                    v: `HTTP ${auditSite.status}`,
                    sub: `${auditSite.redirects ?? 0} redirect hop(s)`,
                    ok: auditSite.status >= 200 && auditSite.status < 300,
                  },
                  {
                    k: "Server TTFB",
                    v: `${auditSite.ttfbMs} ms`,
                    sub: auditSite.ttfbMs <= 500 ? "Fast edge response" : auditSite.ttfbMs <= 1200 ? "Moderate response" : "Slow origin TTFB",
                    ok: auditSite.ttfbMs <= 900,
                  },
                  {
                    k: "HTML Rendering",
                    v: auditSite.isSpaTrap ? "CSR Trap" : "SSR / Static",
                    sub: `${(auditSite.wordCount ?? 0).toLocaleString()} raw HTML words`,
                    ok: !auditSite.isSpaTrap,
                  },
                  {
                    k: "Crawl Files",
                    v: `${auditSite.hasRobotsTxt ? "robots ✓" : "robots ✗"} · ${auditSite.hasSitemap ? "sitemap ✓" : "sitemap ✗"}`,
                    sub: auditSite.sitemapUrlsCount ? `${auditSite.sitemapUrlsCount} URLs in sitemap` : "Root crawl directives",
                    ok: Boolean(auditSite.hasRobotsTxt && auditSite.hasSitemap),
                  },
                ].map((tile) => (
                  <div key={tile.k} className="rounded-xl border border-rule bg-white p-3 text-xs">
                    <span className="font-mono text-[10px] text-muted uppercase">{tile.k}</span>
                    <p className={`mt-1 font-semibold ${tile.ok ? "text-emerald-800" : "text-amber-800"}`}>{tile.v}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{tile.sub}</p>
                  </div>
                ))}
              </div>
              {auditSite.robotsPreview && auditSite.robotsPreview.length > 0 && (
                <div className="rounded-xl border border-rule bg-white p-3">
                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">robots.txt directives sample</span>
                  <pre className="mt-1.5 overflow-x-auto font-mono text-[11px] leading-relaxed text-ink/85">
                    {auditSite.robotsPreview.join("\n")}
                  </pre>
                </div>
              )}
            </div>
          )}

          {activePillar === "AI & Schema" && (
            <div className="space-y-3 rounded-2xl border border-cobalt/30 bg-cobalt/[0.03] p-4">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                AI Answer Engine &amp; Schema.org Breakdown ({auditSite.scores?.aiSchema ?? 0}/100)
              </p>
              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                <div className="rounded-xl border border-rule bg-white p-3 text-xs">
                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">
                    Detected JSON-LD Entities ({auditSite.schemaTypes?.length ?? 0})
                  </span>
                  {auditSite.schemaTypes && auditSite.schemaTypes.length > 0 ? (
                    <div className="mt-2 flex flex-wrap gap-1.5">
                      {auditSite.schemaTypes.map((t) => (
                        <span
                          key={t}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-2 py-0.5 font-mono text-[11px] font-semibold text-emerald-800"
                        >
                          <Check className="h-3 w-3" /> {t}
                        </span>
                      ))}
                    </div>
                  ) : (
                    <p className="mt-1.5 text-rose-700">No application/ld+json blocks found in raw HTML.</p>
                  )}
                </div>

                <div className="rounded-xl border border-rule bg-white p-3 text-xs">
                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">
                    AI Search Crawler Permissions
                  </span>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {["GPTBot", "ClaudeBot", "PerplexityBot", "Google-Extended"].map((bot) => {
                      const blocked = (auditSite.aiBotsBlocked || []).includes(bot);
                      return (
                        <span
                          key={bot}
                          className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                            blocked
                              ? "border-amber-500/35 bg-amber-500/10 text-amber-900"
                              : "border-emerald-500/30 bg-emerald-500/10 text-emerald-800"
                          }`}
                        >
                          {blocked ? "✗" : "✓"} {bot}
                        </span>
                      );
                    })}
                    <span
                      className={`inline-flex items-center gap-1 rounded-lg border px-2 py-0.5 font-mono text-[11px] font-semibold ${
                        auditSite.hasLlmsTxt
                          ? "border-cobalt/35 bg-cobalt/10 text-cobalt"
                          : "border-rule bg-paper text-muted"
                      }`}
                    >
                      {auditSite.hasLlmsTxt ? "✓ /llms.txt active" : "/llms.txt optional"}
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {activePillar === "Security" && (
            <div className="space-y-3 rounded-2xl border border-cobalt/30 bg-cobalt/[0.03] p-4">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                Edge Security Headers Inspection ({auditSite.securityHeadersCount ?? 0}/6 Active)
              </p>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                {SECURITY_HEADER_META.map((h) => {
                  const active = Boolean(auditSite.securityHeaders?.[h.key]);
                  return (
                    <div
                      key={h.key}
                      className="flex items-start justify-between gap-2 rounded-xl border border-rule bg-white p-3 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-mono text-[11px] font-semibold text-ink">{h.name}</p>
                        <p className="mt-0.5 text-[11px] text-muted">{h.purpose}</p>
                      </div>
                      <span
                        className={`shrink-0 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${
                          active
                            ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800"
                            : "border-rose-500/30 bg-rose-500/10 text-rose-800"
                        }`}
                      >
                        {active ? "Active" : "Missing"}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}

          {/* Optional Google PSI Strip */}
          {auditPsi && (
            <div className="rounded-2xl border border-cobalt/25 bg-cobalt/[0.04] p-4">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                Google PageSpeed Insights · Mobile Field / Lighthouse
              </p>
              <div className="mt-2.5 grid grid-cols-2 gap-2 text-xs sm:grid-cols-6">
                {[
                  { k: "Perf", v: `${auditPsi.performance}/100` },
                  { k: "Lighthouse SEO", v: `${auditPsi.seo}/100` },
                  { k: "LCP", v: auditPsi.lcp || "—" },
                  { k: "TBT", v: auditPsi.tbt || "—" },
                  { k: "CLS", v: auditPsi.cls || "—" },
                  { k: "FCP", v: auditPsi.fcp || "—" },
                ].map((m) => (
                  <div key={m.k} className="rounded-xl border border-rule bg-white px-2.5 py-2">
                    <span className="block font-mono text-[10px] text-muted">{m.k}</span>
                    <span className="mt-0.5 block font-semibold text-ink">{m.v}</span>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* SERP Snippet Preview */}
          <div className="rounded-2xl border border-rule bg-white p-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold tracking-wider text-muted uppercase">
                Live Google SERP Preview
              </span>
              <span className="font-mono text-[11px] text-muted">
                {auditSite.wordCount?.toLocaleString()} words · {auditSite.h1Count} H1 · {auditSite.h2Count} H2 ·{" "}
                {auditSite.internalLinks} internal links
              </span>
            </div>
            <p className="mt-2 break-words text-base font-semibold leading-snug text-[#1a0dab]">
              {auditSite.title || "(Missing <title> tag)"}
            </p>
            <p className="mt-0.5 truncate font-mono text-xs text-emerald-700">
              {auditSite.finalUrl || auditSite.url}
            </p>
            <p className="mt-1 text-xs leading-relaxed text-ink/80">
              {auditSite.metaDescription ? (
                <>
                  <span>{auditSite.metaDescription.slice(0, 158)}</span>
                  {auditSite.metaDescription.length > 158 && (
                    <span
                      className="rounded bg-amber-500/20 px-1 font-medium text-amber-900"
                      title="Characters beyond ~158 often get truncated by Google SERPs"
                    >
                      {auditSite.metaDescription.slice(158)}
                    </span>
                  )}
                </>
              ) : (
                '(No <meta name="description"> tag present in raw HTML response.)'
              )}
            </p>
          </div>

          {/* Filter Pills Bar */}
          <div className="flex flex-wrap items-center justify-between gap-2 pt-1">
            <div className="flex flex-wrap items-center gap-1.5">
              {(
                [
                  { id: "all" as const, label: `All (${allChecks.length})` },
                  { id: "issues" as const, label: `Needs Fix (${issueCount})` },
                  { id: "pass" as const, label: `Passed (${passCount})` },
                ] as const
              ).map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setStatusFilter(f.id)}
                  className={`rounded-full border px-3 py-1 font-mono text-[11px] font-semibold transition ${
                    statusFilter === f.id
                      ? "border-cobalt bg-cobalt text-white"
                      : "border-rule bg-white text-ink/80 hover:border-cobalt/50"
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
            {activePillar !== "all" && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/30 bg-cobalt/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-cobalt">
                Filter: {activePillar}
                <button
                  type="button"
                  onClick={() => setActivePillar("all")}
                  className="ml-0.5 font-bold hover:text-ink"
                  aria-label="Clear category filter"
                >
                  ×
                </button>
              </span>
            )}
          </div>

          {/* Expandable Checks List (Inline Accordion with Details + Step-by-Step Fix + Code Snippet) */}
          <div className="space-y-2.5">
            {filteredChecks.length === 0 ? (
              <p className="rounded-2xl border border-rule bg-white p-5 text-center text-xs text-muted">
                No checks match this filter combination.
              </p>
            ) : (
              filteredChecks.map(({ check: c, originalIdx }) => {
                const isOpen = Boolean(expandedChecks[originalIdx]);
                const guide = buildCheckGuide(c, auditSite);
                const isIssue = c.status !== "pass";
                const snipId = `seo-snip-${originalIdx}`;

                return (
                  <div
                    key={originalIdx}
                    className={`overflow-hidden rounded-2xl border bg-white transition ${
                      c.status === "fail"
                        ? "border-rose-500/35"
                        : c.status === "warn"
                          ? "border-amber-500/35"
                          : "border-rule"
                    }`}
                  >
                    <button
                      type="button"
                      onClick={() =>
                        setExpandedChecks((prev) => ({ ...prev, [originalIdx]: !prev[originalIdx] }))
                      }
                      aria-expanded={isOpen}
                      className="flex w-full cursor-pointer items-start justify-between gap-3 p-3.5 text-left transition hover:bg-paper/60 sm:items-center"
                    >
                      <div className="flex min-w-0 flex-1 items-start gap-2.5">
                        {c.status === "pass" ? (
                          <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                        ) : c.status === "warn" ? (
                          <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                        ) : (
                          <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                        )}

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-xs font-semibold text-ink sm:text-[13px]">{c.label}</span>
                            <span
                              className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                                c.status === "fail"
                                  ? "bg-rose-500/12 text-rose-800"
                                  : c.status === "warn"
                                    ? "bg-amber-500/15 text-amber-900"
                                    : "bg-emerald-500/10 text-emerald-800"
                              }`}
                            >
                              {c.status === "fail" ? "Critical" : c.status === "warn" ? "Optimize" : "Passed"}
                            </span>
                            <span className="rounded bg-paper-2 px-1.5 py-0.5 font-mono text-[10px] text-muted">
                              {c.category}
                            </span>
                          </div>
                          <p className="mt-0.5 line-clamp-1 break-words text-xs text-muted">{c.detail}</p>
                        </div>
                      </div>

                      <span
                        className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold transition ${
                          isIssue
                            ? "border-cobalt/30 bg-cobalt/10 text-cobalt"
                            : "border-rule bg-paper text-ink/80"
                        }`}
                      >
                        {isIssue ? (
                          <>
                            <Wrench className="h-3 w-3" />
                            <span className="hidden sm:inline">How to fix</span>
                            <span className="sm:hidden">Fix</span>
                          </>
                        ) : (
                          <span>Details</span>
                        )}
                        <ChevronDown className={`h-3.5 w-3.5 transition-transform ${isOpen ? "rotate-180" : ""}`} />
                      </span>
                    </button>

                    {isOpen && (
                      <div className="space-y-3 border-t border-rule bg-paper/55 p-4 text-xs leading-relaxed">
                        {/* 1. Full Detected Evidence */}
                        <div className="rounded-xl border border-rule bg-white p-3">
                          <span className="font-mono text-[10px] font-semibold text-muted uppercase">
                            Detected on {auditSite.domain}
                          </span>
                          <p className="mt-1 break-words font-mono text-[11px] text-ink">
                            {c.label.toLowerCase().includes("meta description") && auditSite.metaDescription
                              ? `"${auditSite.metaDescription}" (${auditSite.metaDescriptionLength} characters)`
                              : c.label.toLowerCase().includes("title") && auditSite.title
                                ? `"${auditSite.title}" (${auditSite.titleLength} characters)`
                                : c.detail}
                          </p>
                        </div>

                        {/* 2. Why it matters */}
                        <div>
                          <span className="font-mono text-[10px] font-semibold text-cobalt uppercase">
                            Why this matters for Google &amp; AI Search
                          </span>
                          <p className="mt-0.5 text-ink/85">{guide.why}</p>
                        </div>

                        {/* 3. Actionable Fix + Steps + Copyable Code Snippet */}
                        <div className="rounded-xl border border-cobalt/25 bg-white p-3.5">
                          <div className="flex items-center gap-1.5 font-semibold text-cobalt">
                            <Wrench className="h-3.5 w-3.5" />
                            <span>{isIssue ? "Recommended Fix & Implementation Steps" : "Best-Practice Implementation"}</span>
                          </div>
                          {c.recommendation && (
                            <p className="mt-1 font-medium text-ink">{c.recommendation}</p>
                          )}
                          <ol className="mt-2 list-decimal space-y-1 pl-4 text-ink/85">
                            {guide.steps.map((step, sIdx) => (
                              <li key={sIdx}>{step}</li>
                            ))}
                          </ol>

                          {guide.snippet && (
                            <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-[#0b1730] text-slate-100">
                              <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
                                <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-sky-300">
                                  <Code2 className="h-3 w-3" />
                                  {guide.snippetLabel || "Example snippet"}
                                </span>
                                <button
                                  type="button"
                                  onClick={() => void copyText(guide.snippet!, snipId)}
                                  className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-white transition hover:bg-white/20"
                                >
                                  {copiedSnippetId === snipId ? (
                                    <>
                                      <Check className="h-3 w-3 text-emerald-300" /> Copied
                                    </>
                                  ) : (
                                    <>
                                      <Copy className="h-3 w-3" /> Copy snippet
                                    </>
                                  )}
                                </button>
                              </div>
                              <pre className="overflow-x-auto p-3 font-mono text-[11px] leading-relaxed text-sky-100">
                                {guide.snippet}
                              </pre>
                            </div>
                          )}
                        </div>
                      </div>
                    )}
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}

      {/* TAB 2: COMPETITOR BENCHMARK INPUT */}
      {tab === "compare" && !compareData && (
        <div className="mt-5 space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="seo-comp-target" className="block text-xs font-semibold text-ink">
                Your domain
              </label>
              <input
                id="seo-comp-target"
                type="url"
                value={compUrlInput}
                onChange={(e) => setCompUrlInput(e.target.value)}
                placeholder="https://yourcompany.com"
                disabled={loading || discovering}
                className="mt-1.5 w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="seo-comp-niche" className="block text-xs font-semibold text-ink">
                2-word niche keyword (improves Auto-find accuracy)
              </label>
              <div className="mt-1.5 flex gap-2">
                <input
                  id="seo-comp-niche"
                  type="text"
                  value={nicheHint}
                  onChange={(e) => setNicheHint(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && !discovering) void handleAutoDiscover();
                  }}
                  placeholder="e.g. budget travel or SaaS helpdesk"
                  disabled={loading || discovering}
                  className="min-w-0 flex-1 rounded-xl border border-rule bg-white px-3.5 py-2.5 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                />
                <button
                  type="button"
                  disabled={loading || discovering}
                  onClick={() => void handleAutoDiscover()}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-cobalt/35 bg-cobalt/10 px-3 py-2 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white disabled:opacity-50"
                >
                  {discovering ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <Sparkles className="h-3.5 w-3.5" />
                  )}
                  Auto-find
                </button>
              </div>
            </div>
          </div>

          <div>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label htmlFor="seo-comp-list" className="text-xs font-semibold text-ink">
                Competitor domains (1 to 10 — one per line or comma-separated)
              </label>
              <span className="rounded-full border border-rule bg-white px-2.5 py-0.5 font-mono text-[11px] font-semibold text-cobalt">
                {parsedComps.length} / 10 domains
              </span>
            </div>
            <textarea
              id="seo-comp-list"
              rows={5}
              value={competitorsText}
              onChange={(e) => setCompetitorsText(e.target.value)}
              disabled={loading || discovering}
              placeholder={"competitor1.com\ncompetitor2.com\ncompetitor3.com"}
              className="mt-1.5 w-full rounded-xl border border-rule bg-white px-3.5 py-2.5 font-mono text-xs text-ink outline-none transition focus:border-cobalt"
            />
          </div>

          {discoverNote && (
            <p className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-2 text-xs text-emerald-900">
              {discoverNote}
            </p>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-1.5 text-xs text-muted">
              <span>Presets:</span>
              {COMPARE_PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  disabled={loading || discovering}
                  onClick={() => {
                    setCompUrlInput(p.url);
                    setCompetitorsText(p.competitors.join("\n"));
                    void handleRunCompare(p.url, p.competitors);
                  }}
                  className="rounded-full border border-rule bg-white px-2.5 py-1 text-[11px] font-semibold text-cobalt transition hover:border-cobalt"
                >
                  {p.label}
                </button>
              ))}
            </div>

            <button
              type="button"
              disabled={loading || discovering}
              onClick={() => void handleRunCompare()}
              className="btn btn-primary shrink-0 disabled:opacity-60"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" /> Benchmarking {parsedComps.length + 1} sites...
                </>
              ) : (
                <>
                  Compare via cURL <ArrowRight className="h-4 w-4" />
                </>
              )}
            </button>
          </div>
        </div>
      )}

      {/* TAB 2: COMPETITOR BENCHMARK RESULTS (Mobile Cards + Desktop Expandable Matrix) */}
      {tab === "compare" && compareData && (
        <div className="mt-5 space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border border-rule bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex items-center gap-3">
              {compareData.target.reachable ? (
                <ScoreRing score={compareData.target.overallScore} size={52} />
              ) : (
                <span className="rounded-xl border border-rose-500/30 bg-rose-500/10 px-2.5 py-1 font-mono text-xs font-bold text-rose-800">
                  Blocked
                </span>
              )}
              <div className="text-xs">
                <p className="text-sm font-semibold text-ink">
                  {compareData.target.domain}{" "}
                  {compareData.summary.yourRank && (
                    <span className="text-cobalt">
                      · Ranked #{compareData.summary.yourRank} of {compareData.summary.totalRanked}
                    </span>
                  )}
                </p>
                <p className="text-muted">
                  Peer average: <strong className="text-ink">{compareData.summary.competitorAverageScore}/100</strong> across{" "}
                  {compareData.competitors.length} competitor{compareData.competitors.length === 1 ? "" : "s"}
                </p>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={exportCompareExcel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-cobalt hover:text-cobalt"
              >
                {copied ? <Check className="h-3.5 w-3.5 text-emerald-600" /> : <Download className="h-3.5 w-3.5" />}
                {copied ? "Exported .xlsx" : "Export Excel"}
              </button>
              <button
                type="button"
                onClick={resetCompareOnly}
                className="inline-flex items-center gap-1 rounded-xl border border-rule bg-white px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Edit list
              </button>
            </div>
          </div>

          {/* Competitive Gap Insights */}
          {compareData.summary.insights.length > 0 && (
            <div className="rounded-2xl border border-cobalt/25 bg-cobalt/[0.04] p-4">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                Key Competitive Takeaways
              </p>
              <ul className="mt-2 space-y-1.5 text-xs leading-relaxed text-ink/90">
                {compareData.summary.insights.map((ins, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <ShieldCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
                    <span>{ins}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* MOBILE CARDS (< md): Zero horizontal scrolling */}
          <div className="space-y-2.5 md:hidden">
            {[compareData.target, ...compareData.competitors].map((row) => {
              const isExp = Boolean(expandedPeers[row.domain]);
              const tone = scoreTone(row.overallScore);
              return (
                <div
                  key={row.domain}
                  className={`overflow-hidden rounded-2xl border bg-white ${
                    row.isTarget ? "border-cobalt ring-1 ring-cobalt/20" : "border-rule"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedPeers((prev) => ({ ...prev, [row.domain]: !prev[row.domain] }))
                    }
                    className="flex w-full items-center justify-between gap-2 p-3.5 text-left"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="truncate text-sm font-semibold text-ink">{row.domain}</span>
                        {row.isTarget && (
                          <span className="rounded bg-cobalt px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                            YOU
                          </span>
                        )}
                      </div>
                      {!row.reachable ? (
                        <p className="mt-0.5 font-mono text-[11px] text-muted">
                          {row.blockedReason || "Bot-protected"}
                        </p>
                      ) : (
                        <p className="mt-0.5 font-mono text-[11px] text-muted">
                          {(row.wordCount ?? 0).toLocaleString()}w · {row.schemaTypes?.length ?? 0} schema ·{" "}
                          {row.securityHeadersCount ?? 0}/6 sec · {row.ttfbMs}ms
                        </p>
                      )}
                    </div>

                    <div className="flex shrink-0 items-center gap-2">
                      {row.reachable && (
                        <span className={`rounded-xl border px-2.5 py-1 font-mono text-xs font-bold ${tone.badge}`}>
                          {row.overallScore}
                        </span>
                      )}
                      <ChevronDown className={`h-4 w-4 text-muted transition-transform ${isExp ? "rotate-180" : ""}`} />
                    </div>
                  </button>

                  {isExp && row.reachable && (
                    <div className="space-y-2 border-t border-rule bg-paper/60 p-3.5 text-xs">
                      <div>
                        <span className="font-mono text-[10px] text-muted uppercase">
                          Title ({row.titleLength ?? 0} chars)
                        </span>
                        <p className="font-medium text-ink">{row.title || "Missing"}</p>
                      </div>
                      <div>
                        <span className="font-mono text-[10px] text-muted uppercase">
                          Meta Description ({row.metaDescriptionLength ?? 0} chars)
                        </span>
                        <p className="text-ink/85">{row.metaDescription || "Missing"}</p>
                      </div>
                      <div className="grid grid-cols-2 gap-2 pt-1 font-mono text-[11px]">
                        <div className="rounded-lg border border-rule bg-white p-2">
                          <span className="block text-[9px] text-muted uppercase">Sub-scores</span>
                          On-Page {row.scores?.onPage ?? 0} · Tech {row.scores?.technical ?? 0}
                        </div>
                        <div className="rounded-lg border border-rule bg-white p-2">
                          <span className="block text-[9px] text-muted uppercase">Schema &amp; AI</span>
                          {row.schemaTypes?.length ? row.schemaTypes.slice(0, 2).join(", ") : "No JSON-LD"}
                        </div>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

          {/* DESKTOP EXPANDABLE MATRIX (>= md) */}
          <div className="hidden overflow-hidden rounded-2xl border border-rule bg-white md:block">
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-rule bg-paper-2 font-mono text-[10px] tracking-wider text-muted uppercase">
                  <th className="px-3.5 py-2.5">Domain</th>
                  <th className="px-2.5 py-2.5">Score</th>
                  <th className="px-2.5 py-2.5">Title &amp; Meta</th>
                  <th className="px-2.5 py-2.5">H1 / Words</th>
                  <th className="px-2.5 py-2.5">Schema JSON-LD</th>
                  <th className="px-2.5 py-2.5">Sec / TTFB</th>
                  <th className="px-2.5 py-2.5 text-right">Inspect</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {[compareData.target, ...compareData.competitors].map((row) => {
                  const isExp = Boolean(expandedPeers[row.domain]);
                  const tone = scoreTone(row.overallScore);
                  return (
                    <Fragment key={row.domain}>
                      <tr
                        tabIndex={row.reachable ? 0 : undefined}
                        role={row.reachable ? "button" : undefined}
                        aria-expanded={row.reachable ? isExp : undefined}
                        onClick={() =>
                          row.reachable &&
                          setExpandedPeers((prev) => ({ ...prev, [row.domain]: !prev[row.domain] }))
                        }
                        onKeyDown={(e) => {
                          if (row.reachable && (e.key === "Enter" || e.key === " ")) {
                            e.preventDefault();
                            setExpandedPeers((prev) => ({ ...prev, [row.domain]: !prev[row.domain] }));
                          }
                        }}
                        className={`${row.reachable ? "cursor-pointer focus-visible:bg-cobalt/10" : ""} ${
                          row.isTarget ? "bg-cobalt/[0.05] font-medium" : "hover:bg-paper/60"
                        }`}
                      >
                        <td className="px-3.5 py-2.5">
                          <div className="flex items-center gap-1.5">
                            <span className="truncate font-semibold text-ink">{row.domain}</span>
                            {row.isTarget && (
                              <span className="rounded bg-cobalt px-1.5 py-0.5 font-mono text-[9px] font-bold text-white">
                                YOU
                              </span>
                            )}
                          </div>
                        </td>

                        {!row.reachable ? (
                          <td colSpan={6} className="px-2.5 py-2.5 font-mono text-[11px] text-muted">
                            {row.blockedReason || "Blocked automated cURL scanner"}
                          </td>
                        ) : (
                          <>
                            <td className="px-2.5 py-2.5">
                              <span className={`inline-flex rounded-lg border px-2 py-0.5 font-mono text-[11px] font-bold ${tone.badge}`}>
                                {row.overallScore}
                              </span>
                            </td>
                            <td className="px-2.5 py-2.5 font-mono text-[11px]">
                              <span
                                className={
                                  (row.titleLength ?? 0) >= 25 && (row.titleLength ?? 0) <= 65
                                    ? "text-emerald-700"
                                    : "text-amber-700"
                                }
                              >
                                T:{row.titleLength ?? 0}c
                              </span>
                              {" · "}
                              <span
                                className={
                                  (row.metaDescriptionLength ?? 0) >= 70 &&
                                  (row.metaDescriptionLength ?? 0) <= 165
                                    ? "text-emerald-700"
                                    : "text-rose-700"
                                }
                              >
                                M:{row.metaDescriptionLength ?? 0}c
                              </span>
                            </td>
                            <td className="px-2.5 py-2.5 font-mono text-[11px]">
                              <span>{row.h1Count ?? 0} H1</span>
                              {" · "}
                              <span className={row.isSpaTrap ? "font-bold text-rose-600" : "text-ink/85"}>
                                {(row.wordCount ?? 0).toLocaleString()}w{row.isSpaTrap ? " (SPA!)" : ""}
                              </span>
                            </td>
                            <td className="px-2.5 py-2.5">
                              {row.schemaTypes && row.schemaTypes.length > 0 ? (
                                <span
                                  className="inline-block max-w-[9.5rem] truncate rounded bg-emerald-500/10 px-1.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800"
                                  title={row.schemaTypes.join(", ")}
                                >
                                  {row.schemaTypes.slice(0, 2).join(", ")}
                                  {row.schemaTypes.length > 2 ? ` +${row.schemaTypes.length - 2}` : ""}
                                </span>
                              ) : (
                                <span className="font-mono text-[10px] text-rose-600">None</span>
                              )}
                              {row.hasLlmsTxt && (
                                <span className="ml-1 rounded bg-cobalt/10 px-1 py-0.5 font-mono text-[9px] font-bold text-cobalt">
                                  llms.txt
                                </span>
                              )}
                            </td>
                            <td className="px-2.5 py-2.5 font-mono text-[11px] text-ink/80">
                              {row.securityHeadersCount ?? 0}/6 · {row.ttfbMs}ms
                            </td>
                            <td className="px-2.5 py-2.5 text-right">
                              <span className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-2 py-0.5 text-[11px] font-semibold text-cobalt">
                                Details
                                <ChevronDown className={`h-3 w-3 transition-transform ${isExp ? "rotate-180" : ""}`} />
                              </span>
                            </td>
                          </>
                        )}
                      </tr>

                      {isExp && row.reachable && (
                        <tr className="bg-paper/65">
                          <td colSpan={7} className="p-4">
                            <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                              <div className="rounded-xl border border-rule bg-white p-3 sm:col-span-2">
                                <p className="font-mono text-[10px] font-semibold text-muted uppercase">
                                  Title ({row.titleLength ?? 0} chars) &amp; Meta Description ({row.metaDescriptionLength ?? 0} chars)
                                </p>
                                <p className="mt-1 font-semibold text-[#1a0dab]">{row.title || "(Missing <title>)"}</p>
                                <p className="mt-1 text-xs leading-relaxed text-ink/85">
                                  {row.metaDescription || "(Missing <meta name=\"description\">)"}
                                </p>
                                {row.h1Text && (
                                  <p className="mt-2 border-t border-rule pt-1.5 font-mono text-[11px] text-muted">
                                    <strong className="text-ink">H1:</strong> {row.h1Text}
                                  </p>
                                )}
                              </div>

                              <div className="space-y-2 rounded-xl border border-rule bg-white p-3">
                                <p className="font-mono text-[10px] font-semibold text-muted uppercase">
                                  Pillar Breakdown
                                </p>
                                <div className="grid grid-cols-2 gap-1.5 font-mono text-[11px]">
                                  <span>On-Page: <strong>{row.scores?.onPage ?? 0}</strong></span>
                                  <span>Technical: <strong>{row.scores?.technical ?? 0}</strong></span>
                                  <span>AI/Schema: <strong>{row.scores?.aiSchema ?? 0}</strong></span>
                                  <span>Security: <strong>{row.scores?.security ?? 0}</strong></span>
                                </div>
                                {row.schemaTypes && row.schemaTypes.length > 0 && (
                                  <p className="border-t border-rule pt-1.5 font-mono text-[10px] text-emerald-800">
                                    Schemas: {row.schemaTypes.join(", ")}
                                  </p>
                                )}
                              </div>
                            </div>
                          </td>
                        </tr>
                      )}
                    </Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {error && (
        <div className="mt-4 rounded-xl border border-orange/30 bg-orange/10 px-4 py-3 text-xs leading-relaxed text-ink sm:text-sm">
          {error}
        </div>
      )}

      <p className="mt-5 text-[11px] leading-relaxed text-muted">
        100% live HTTP / cURL inspection — zero third-party scraping cookies and no stored server URL logs.
        Sites behind aggressive Cloudflare/CAPTCHA challenges are flagged automatically.
      </p>
    </LabModalShell>
  );
}
