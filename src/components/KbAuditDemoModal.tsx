import { Fragment, useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BookOpenCheck,
  Check,
  CheckCircle2,
  ChevronDown,
  Code2,
  Copy,
  Download,
  ExternalLink,
  FileText,
  Globe,
  Info,
  Loader2,
  RotateCcw,
  Upload,
  Wrench,
  XCircle,
} from "lucide-react";
import { LAB_API_BASE } from "../lib/lab";
import { downloadXlsx } from "../lib/xlsxExport";
import { LabModalShell } from "./LabModalShell";

const KB_AUDIT_API = `${LAB_API_BASE}/kb-audit`;
const STORAGE_KB_URL_KEY = "pf_kb_audit_last_url";
const MAX_PASTE_CHARS = 32000;

type TabMode = "url" | "markdown";
type KbPillar = "all" | "ai" | "seo";

type Finding = {
  status: "fail" | "warn" | "pass";
  label: string;
  detail: string;
  fix: string;
};

type AuditedPage = {
  url: string;
  title: string;
  h1Text?: string;
  h2Texts?: string[];
  metaDescription?: string;
  internalLinks?: number;
  codeCount?: number;
  wordCount: number;
  h2h3Count: number;
  listsCount: number;
  hasMetaDesc: boolean;
  metaLength: number;
  schemaTypes: string[];
  score: number;
  issues: string[];
};

type KbAuditResult = {
  domain: string;
  pagesCount: number;
  overallScore: number;
  aiReadinessScore: number;
  seoHygieneScore: number;
  avgWords: number;
  hasSitemap?: boolean;
  hasLlmsTxt?: boolean;
  stats?: {
    thinCount?: number;
    missingMetaCount?: number;
    dupMetaCount?: number;
    unchunkedCount?: number;
    schemaPagesCount?: number;
  };
  findings: Finding[];
  pages: AuditedPage[];
};

const SAMPLE_MD = `# Resetting Two-Factor Authentication (2FA)

Learn how workspace admins and users reset lost authenticator devices safely without locking active API tokens.

## Prerequisites
- Active Workspace Owner or Security Admin role
- Verified recovery email on file

## Step-by-step reset procedure
1. Open **Settings -> Members & Security** in your dashboard.
2. Locate the affected teammate and click **Reset 2FA**.
3. Confirm identity verification so a one-time enrollment link is emailed immediately.

## Troubleshooting common edge cases
- If SSO (SAML / Okta) is enforced, reset the factor inside your Identity Provider first.
- Existing personal API keys remain active unless you explicitly click **Revoke tokens**.

---

# Billing FAQ
Contact support click here if your invoice fails.`;

function scoreTone(score: number) {
  if (score >= 80) {
    return {
      badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800",
      bar: "bg-emerald-500",
      stroke: "#10b981",
      word: "AI-Ready",
    };
  }
  if (score >= 55) {
    return {
      badge: "border-amber-500/35 bg-amber-500/10 text-amber-800",
      bar: "bg-amber-500",
      stroke: "#f59e0b",
      word: "Needs Cleanup",
    };
  }
  return {
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-800",
    bar: "bg-rose-500",
    stroke: "#e11d48",
    word: "High Hallucination Risk",
  };
}

function ScoreRing({ score, size = 60 }: { score: number; size?: number }) {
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
      <span className="absolute font-mono text-base font-bold tracking-tight text-ink">{score}</span>
    </div>
  );
}

function categorizeFinding(f: Finding): "ai" | "seo" {
  const l = f.label.toLowerCase();
  if (l.includes("meta") || l.includes("json-ld") || l.includes("schema") || l.includes("sitemap")) {
    return "seo";
  }
  return "ai";
}

function safeHttpUrl(raw?: string): string | null {
  const s = String(raw || "").trim();
  return /^https?:\/\/[^\s<>"']+$/i.test(s) ? s : null;
}

function buildFindingGuide(f: Finding, result: KbAuditResult): {
  why: string;
  affectedPages: string[];
  steps: string[];
  snippetLabel?: string;
  snippet?: string;
} {
  const l = f.label.toLowerCase();

  if (l.includes("h2/h3") || l.includes("chunking")) {
    const affected = result.pages.filter((p) => p.h2h3Count === 0).map((p) => p.title);
    return {
      why: "Modern AI support agents (Intercom Fin, Zendesk AI, and custom n8n RAG bots) split articles into vector chunks along H2/H3 headings. Articles without subheadings become one noisy embedding, causing wrong or partial answers.",
      affectedPages: affected,
      steps: [
        "Standardize every help article around explicit H2 task/question sections (120–220 words per section).",
        "Include ## Prerequisites, ## Step-by-step instructions, and ## Troubleshooting edge cases.",
        "Phrase H2 headings using the exact words customers type in tickets.",
      ],
      snippetLabel: "RAG-ready Help Article Template (.md)",
      snippet: `# [Action-Oriented Article Title]\n\n1–2 sentence summary explaining what this guide resolves and which plan/role it applies to.\n\n## Prerequisites\n- Required workspace role or permission\n\n## Step-by-step instructions\n1. Navigate to **Settings -> Integrations**.\n2. Click **Connect** and authorize access.\n\n## Troubleshooting & edge cases\n- **Error 403:** Ask an Owner to enable API access first.`,
    };
  }

  if (l.includes("thin") || l.includes("depth")) {
    const affected = result.pages.filter((p) => p.wordCount < 130).map((p) => `${p.title} (${p.wordCount}w)`);
    return {
      why: "Stub articles under ~130 words rarely include prerequisites, exact UI button names, or failure modes — forcing AI bots to either say \"I don't know\" or hallucinate missing steps.",
      affectedPages: affected,
      steps: [
        "Merge micro-stubs covering the same feature into one complete canonical guide.",
        "Add exact menu paths (e.g. Settings -> Billing -> Invoices), expected outcomes, and common error fixes.",
        "Retire outdated legacy cards with 301 redirects.",
      ],
    };
  }

  if (l.includes("meta") || l.includes("summary")) {
    const affected = result.pages.filter((p) => !p.hasMetaDesc).map((p) => p.title);
    return {
      why: "Public Help Center articles capture high-intent long-tail searches from prospects checking integrations, security, or setup steps, while deflecting repetitive tickets directly from Google.",
      affectedPages: affected,
      steps: [
        "Write a unique 115–155 character lead summary for every help card.",
        "Map that lead summary directly into <meta name=\"description\"> in your Help Center template.",
      ],
      snippetLabel: "Help article <meta> tag",
      snippet: `<meta name="description" content="Step-by-step guide to resetting 2FA for teammates in ${result.domain} without revoking active API integrations." />`,
    };
  }

  if (l.includes("json-ld") || l.includes("schema")) {
    return {
      why: "Adding Article, FAQPage, and BreadcrumbList JSON-LD helps Google and AI answer engines attribute official troubleshooting steps directly to your documentation.",
      affectedPages: [],
      steps: [
        "Inject Article + BreadcrumbList JSON-LD automatically in your Help Center page layout.",
        "Add FAQPage JSON-LD on high-volume billing, security, and onboarding FAQ pages.",
      ],
      snippetLabel: "Help Center Article JSON-LD",
      snippet: `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "TechArticle",\n  "headline": "Resetting Two-Factor Authentication (2FA)",\n  "publisher": { "@type": "Organization", "name": "${result.domain}" }\n}\n</script>`,
    };
  }

  return {
    why: "AI crawlers and RAG indexers read raw initial HTML. Client-side-only Help Centers hide article text behind JS bundles, breaking automated doc syncing and AI search visibility.",
    affectedPages: [],
    steps: [
      "Serve server-rendered or statically prerendered HTML for all public documentation URLs.",
      "Verify raw article copy is visible via `curl -sL` without browser JavaScript enabled.",
    ],
  };
}

/** Instant client-side RAG & Docs Structure analyzer for pasted/uploaded Markdown or plain text. */
function analyzeLocalMarkdown(raw: string, sourceLabel: string): KbAuditResult {
  const chunks = raw
    .split(/\n---\n|(?=^#\s+)/m)
    .map((c) => c.trim())
    .filter((c) => c.length >= 20)
    .slice(0, 15);

  const rawArticles = chunks.length > 0 ? chunks : [raw.trim()];
  const titleCounts: Record<string, number> = {};

  const parsed = rawArticles.map((art, idx) => {
    const lines = art.split(/\r?\n/);
    const h1Line = lines.find((l) => /^#\s+/.test(l.trim()));
    const firstNonEmpty = lines.find((l) => l.trim().length > 0) || `Article ${idx + 1}`;
    const title = (h1Line ? h1Line.replace(/^#\s+/, "") : firstNonEmpty).trim().slice(0, 90);
    const tk = title.toLowerCase();
    titleCounts[tk] = (titleCounts[tk] || 0) + 1;

    const h2h3Lines = lines
      .filter((l) => /^#{2,3}\s+/.test(l.trim()))
      .map((l) => l.trim().replace(/^#{2,3}\s+/, "").slice(0, 80));
    const h2h3Count = h2h3Lines.length;
    const listLines = lines.filter((l) => /^(\d+\.|[-*•])\s+/.test(l.trim())).length;
    const listsCount = listLines >= 2 ? Math.ceil(listLines / 3) : 0;

    const summaryLine = lines.find(
      (l) => l.trim().length >= 50 && !/^#/.test(l.trim()) && !/^(\d+\.|[-*•])\s+/.test(l.trim()),
    );
    const metaDescription = summaryLine ? summaryLine.trim().slice(0, 200) : "";
    const metaLength = metaDescription ? Math.min(165, metaDescription.length) : 0;
    const vagueAnchors = (art.match(/\b(click here|read more)\b/gi) || []).length;
    const words = art
      .replace(/[#*`>_[\]()]/g, " ")
      .split(/\s+/)
      .filter((w) => w.length > 1).length;

    return {
      idx,
      title,
      hasH1: Boolean(h1Line),
      h2Texts: h2h3Lines.slice(0, 6),
      h2h3Count,
      listsCount,
      metaDescription,
      metaLength,
      vagueAnchors,
      wordCount: words,
    };
  });

  let sumAi = 0;
  let sumSeo = 0;
  let thinCount = 0;
  let unchunkedCount = 0;
  let missingIntroCount = 0;

  const pages: AuditedPage[] = parsed.map((p) => {
    const issues: string[] = [];
    const dupTitle = titleCounts[p.title.toLowerCase()] > 1;

    let pAi = 0;
    if (p.wordCount >= 180) pAi += 34;
    else if (p.wordCount >= 90) pAi += 22;
    else {
      pAi += 8;
      thinCount++;
      issues.push(`Thin card (${p.wordCount}w)`);
    }

    if (p.h2h3Count >= 2) pAi += 30;
    else if (p.h2h3Count === 1) pAi += 18;
    else {
      unchunkedCount++;
      issues.push("No ## H2/H3 sections for RAG chunking");
    }

    if (p.listsCount >= 1) pAi += 20;
    else issues.push("No numbered steps or bullet lists");

    if (!dupTitle && p.hasH1) pAi += 10;
    else if (!p.hasH1) issues.push("Missing # H1 title");

    if (p.vagueAnchors === 0) pAi += 6;
    else issues.push(`Vague "${p.vagueAnchors}× click here" copy`);

    let pSeo = 0;
    if (p.hasH1 && p.title.length >= 15 && p.title.length <= 70 && !dupTitle) pSeo += 38;
    else if (p.title.length > 0) pSeo += 20;

    if (p.metaLength >= 60) pSeo += 34;
    else {
      missingIntroCount++;
      issues.push("Missing clear lead summary paragraph");
    }

    if (p.h2h3Count >= 1) pSeo += 16;
    if (p.vagueAnchors === 0) pSeo += 12;

    const score = Math.round(pAi * 0.6 + pSeo * 0.4);
    sumAi += pAi;
    sumSeo += pSeo;

    return {
      url: `card-${p.idx + 1}.md`,
      title: p.title,
      h1Text: p.hasH1 ? p.title : "",
      h2Texts: p.h2Texts,
      metaDescription: p.metaDescription,
      wordCount: p.wordCount,
      h2h3Count: p.h2h3Count,
      listsCount: p.listsCount,
      hasMetaDesc: p.metaLength >= 60,
      metaLength: p.metaLength,
      schemaTypes: [],
      score,
      issues,
    };
  });

  const aiReadinessScore = Math.round(sumAi / pages.length);
  const seoHygieneScore = Math.round(sumSeo / pages.length);
  const overallScore = Math.round(aiReadinessScore * 0.6 + seoHygieneScore * 0.4);
  const avgWords = Math.round(pages.reduce((a, p) => a + p.wordCount, 0) / pages.length);

  const findings: Finding[] = [];
  if (unchunkedCount > 0) {
    findings.push({
      status: unchunkedCount > pages.length / 2 ? "fail" : "warn",
      label: `${unchunkedCount}/${pages.length} card(s) lack ## H2/H3 section headings`,
      detail: "AI support bots retrieve chunks by heading hierarchy; unsectioned articles blur distinct answers.",
      fix: "Add ## Prerequisites, ## Step-by-step, and ## Troubleshooting headings to each article.",
    });
  } else {
    findings.push({
      status: "pass",
      label: "Clean ## H2/H3 section chunking",
      detail: "Every pasted card has clear subheadings ready for vector indexing.",
      fix: "",
    });
  }

  if (thinCount > 0) {
    findings.push({
      status: "warn",
      label: `${thinCount}/${pages.length} thin or stub card(s) (<90 words)`,
      detail: "Stub cards without steps or edge cases force AI agents to escalate or guess.",
      fix: "Expand short cards with exact UI navigation paths, role requirements, and expected outcomes.",
    });
  } else {
    findings.push({
      status: "pass",
      label: `Strong article depth (avg ${avgWords} words/card)`,
      detail: "Cards contain sufficient self-serve detail.",
      fix: "",
    });
  }

  if (missingIntroCount > 0) {
    findings.push({
      status: "warn",
      label: `${missingIntroCount}/${pages.length} card(s) missing a lead summary paragraph`,
      detail: "A 1–2 sentence lead summary doubles as the meta description and top RAG context snippet.",
      fix: "Start every article right below # H1 with a 110–155 character summary of what the guide resolves.",
    });
  }

  return {
    domain: sourceLabel,
    pagesCount: pages.length,
    overallScore,
    aiReadinessScore,
    seoHygieneScore,
    avgWords,
    stats: {
      thinCount,
      missingMetaCount: missingIntroCount,
      dupMetaCount: 0,
      unchunkedCount,
      schemaPagesCount: 0,
    },
    findings,
    pages,
  };
}

export function KbAuditDemoModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tab, setTab] = useState<TabMode>("url");
  const [urlInput, setUrlInput] = useState(() => {
    try {
      return sessionStorage.getItem(STORAGE_KB_URL_KEY) || "";
    } catch {
      return "";
    }
  });
  const [mdInput, setMdInput] = useState("");
  const [fileName, setFileName] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [copied, setCopied] = useState(false);
  const [copiedSnipId, setCopiedSnipId] = useState<string | null>(null);
  const [result, setResult] = useState<KbAuditResult | null>(null);

  // Interactive dashboard states
  const [activePillar, setActivePillar] = useState<KbPillar>("all");
  const [expandedFindings, setExpandedFindings] = useState<Record<number, boolean>>({});
  const [expandedPages, setExpandedPages] = useState<Record<string, boolean>>({});

  const fileRef = useRef<HTMLInputElement>(null);
  const abortRef = useRef<AbortController | null>(null);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, [open]);

  if (!open) return null;

  const reset = () => {
    abortRef.current?.abort();
    setResult(null);
    setActivePillar("all");
    setExpandedFindings({});
    setExpandedPages({});
    setError("");
    setCopied(false);
  };

  const applyNewResult = (res: KbAuditResult) => {
    const firstIssue = res.findings.findIndex((f) => f.status !== "pass");
    setExpandedFindings(firstIssue >= 0 ? { [firstIssue]: true } : {});
    setExpandedPages({});
    setActivePillar("all");
    setResult(res);
  };

  const handleAuditUrl = async (overrideUrl?: string) => {
    const target = (overrideUrl ?? urlInput).trim();
    if (!target) {
      setError("Enter a public Help Center, Docs, or website URL first.");
      return;
    }
    setUrlInput(target);
    try {
      sessionStorage.setItem(STORAGE_KB_URL_KEY, target);
    } catch {
      // ignore
    }

    abortRef.current?.abort();
    const ctrl = new AbortController();
    abortRef.current = ctrl;
    setError("");
    setLoading(true);
    setCopied(false);

    try {
      const res = await fetch(KB_AUDIT_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "audit", url: target }),
        signal: ctrl.signal,
      });
      if (res.status === 404 || res.status >= 500) {
        setError(
          'The live URL crawler endpoint is temporarily offline. Switch to the "Paste / Upload Docs" tab to run an instant AI-readiness audit right in your browser!',
        );
        return;
      }
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not crawl that Help Center. Try pasting Markdown/text in the second tab.");
        return;
      }
      applyNewResult(data as KbAuditResult);
    } catch (err) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setError('Could not reach the Help Center crawler right now. Try the "Paste / Upload Docs" tab instead.');
    } finally {
      setLoading(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(txt|md|markdown)$/i.test(file.name)) {
      setError("Please upload a .md or .txt documentation file.");
      return;
    }
    if (file.size > 512 * 1024) {
      setError("Please keep demo files under 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").trim().slice(0, MAX_PASTE_CHARS);
      if (text.length < 30) {
        setError("That file does not contain enough text to audit.");
        return;
      }
      setError("");
      setFileName(file.name);
      setMdInput(text);
    };
    reader.readAsText(file);
  };

  const handleAuditMarkdown = (overrideText?: string) => {
    const text = (overrideText ?? mdInput).trim().slice(0, MAX_PASTE_CHARS);
    if (text.length < 30) {
      setError("Paste at least one help article (or load the sample) to run the structure & RAG readiness audit.");
      return;
    }
    setError("");
    setCopied(false);
    applyNewResult(analyzeLocalMarkdown(text, fileName || "Pasted KB Cards"));
  };

  const copyText = async (text: string, snipId?: string) => {
    try {
      await navigator.clipboard.writeText(text);
      if (snipId) {
        setCopiedSnipId(snipId);
        window.setTimeout(() => setCopiedSnipId(null), 2000);
      } else {
        setCopied(true);
        window.setTimeout(() => setCopied(false), 2200);
      }
    } catch {
      setError("Could not copy automatically in this browser.");
    }
  };

  const exportAuditExcel = () => {
    if (!result) return;
    const pagesRows = result.pages.map((p, idx) => [
      idx + 1,
      p.title,
      p.url,
      p.score,
      p.issues.length === 0 ? "AI & SEO Ready" : "Needs Cleanup",
      p.wordCount,
      p.h2h3Count,
      p.listsCount,
      p.metaLength,
      p.metaDescription || (p.hasMetaDesc ? "Present in HTML <head>" : "(Missing)"),
      p.h2Texts && p.h2Texts.length > 0 ? p.h2Texts.join(" | ") : "—",
      p.schemaTypes.length > 0 ? p.schemaTypes.join(", ") : "None",
      p.issues.length === 0 ? "None — clean RAG & search structure" : p.issues.join(" · "),
    ]);

    const summaryRows = [
      [{ value: "Scorecard", tone: "bold" as const }, "Overall Help Center Health", result.overallScore, "55% AI/RAG Readiness + 45% Search Hygiene", "Target: 80+ / 100"],
      ["Scorecard", "AI / RAG Readiness Score", result.aiReadinessScore, "H2/H3 vector chunking, article depth, step lists", "Intercom Fin, Zendesk AI & custom RAG"],
      ["Scorecard", "Help Center Search Hygiene Score", result.seoHygieneScore, "Unique meta descriptions, titles, JSON-LD, sitemap", "Long-tail Google ticket deflection"],
      ["Corpus Stats", "Articles / Pages Audited", result.pagesCount, `Source: ${result.domain}`, "Sampled up to 12 prioritized docs pages"],
      ["Corpus Stats", "Average Words per Article", result.avgWords, `${result.pages.filter((p) => p.wordCount >= 130).length}/${result.pagesCount} pages meet depth threshold`, "Target: 180–450+ words per guide"],
      ["Corpus Stats", "XML Sitemap & /llms.txt", `Sitemap: ${result.hasSitemap ? "Active" : "Not detected"} · llms.txt: ${result.hasLlmsTxt ? "Active" : "Optional"}`, "Root crawl discovery signals", "Publish XML sitemap for public help centers"],
      ...result.findings.map((f) => {
        const guide = buildFindingGuide(f, result);
        const statusLabel = f.status === "fail" ? "CRITICAL" : f.status === "warn" ? "OPTIMIZE" : "PASSED";
        const pillarLabel = categorizeFinding(f) === "seo" ? "Search Hygiene" : "AI / RAG Readiness";
        const detailWithPages = guide.affectedPages.length
          ? `${f.detail}\nAffected (${guide.affectedPages.length}): ${guide.affectedPages.join(", ")}`
          : f.detail;
        const fixWithSteps = [
          f.fix || "Meets documentation standard.",
          ...guide.steps.map((s, i) => `${i + 1}. ${s}`),
        ].join("\n");
        return [statusLabel, pillarLabel, f.label, detailWithPages, fixWithSteps];
      }),
    ];

    downloadXlsx(`pixelflow-kb-audit-${result.domain}`, [
      {
        name: "Audited Pages",
        columns: [
          { header: "#", width: 6 },
          { header: "Article / Page Title", width: 38 },
          { header: "URL / Card ID", width: 38 },
          { header: "Grade (/100)", width: 13 },
          { header: "Readiness", width: 16 },
          { header: "Words", width: 10 },
          { header: "H2/H3 Chunks", width: 14 },
          { header: "Step Lists", width: 12 },
          { header: "Meta Chars", width: 12 },
          { header: "Meta Description / Lead Summary", width: 46 },
          { header: "Extracted H2/H3 Headings", width: 44 },
          { header: "Schema JSON-LD", width: 24 },
          { header: "Detected Gaps", width: 38 },
        ],
        rows: pagesRows,
      },
      {
        name: "Summary & Fixes",
        columns: [
          { header: "Status / Type", width: 15 },
          { header: "Pillar", width: 22 },
          { header: "Finding / Metric", width: 38 },
          { header: "Details & Affected Articles", width: 48 },
          { header: "Step-by-Step Remediation", width: 52 },
        ],
        rows: summaryRows,
      },
    ]);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  // Derived corpus stats for clickable breakdown panels
  const totalPages = result?.pages.length || 1;
  const chunkedPages = result ? result.pages.filter((p) => p.h2h3Count >= 1).length : 0;
  const listPages = result ? result.pages.filter((p) => p.listsCount >= 1).length : 0;
  const depthOkPages = result ? result.pages.filter((p) => p.wordCount >= 130).length : 0;
  const metaOkPages = result ? result.pages.filter((p) => p.hasMetaDesc).length : 0;
  const schemaOkPages = result
    ? result.stats?.schemaPagesCount ?? result.pages.filter((p) => p.schemaTypes.length > 0).length
    : 0;

  const visibleFindings = (result?.findings || [])
    .map((f, idx) => ({ f, idx }))
    .filter(({ f }) => {
      if (activePillar === "all") return true;
      return categorizeFinding(f) === activePillar;
    });

  return (
    <LabModalShell
      titleId="kb-audit-demo-title"
      title="Help Center SEO & AI-Readiness Auditor"
      subtitle="Audit up to 12 docs pages (or Markdown cards) for RAG chunking, thin articles & search hygiene"
      icon={BookOpenCheck}
      footerText="Planning a Guru/Zendesk/Intercom migration or preparing your docs for an AI support agent?"
      onClose={onClose}
    >
      {!result ? (
        <>
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-rule bg-paper-2 p-1.5">
            <button
              type="button"
              onClick={() => {
                setTab("url");
                setError("");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                tab === "url" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              <Globe className="h-4 w-4 text-cobalt" />
              Crawl Help Center URL
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("markdown");
                setError("");
              }}
              className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-xs font-semibold transition sm:text-sm ${
                tab === "markdown" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
              }`}
            >
              <FileText className="h-4 w-4 text-cobalt" />
              Paste / Upload Docs
            </button>
          </div>

          {tab === "url" ? (
            <div className="mt-5 space-y-4">
              <div>
                <label htmlFor="kba-url" className="block text-sm font-semibold text-ink">
                  Public Help Center, Docs subdomain, or Website URL
                </label>
                <p className="mt-1 text-xs leading-relaxed text-muted">
                  Crawls up to 12 prioritized documentation/FAQ pages and grades H2/H3 RAG chunking, thin stub cards,
                  meta description uniqueness, and Schema.org JSON-LD.
                </p>
                <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                  <input
                    id="kba-url"
                    type="url"
                    value={urlInput}
                    onChange={(e) => setUrlInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && !loading) void handleAuditUrl();
                    }}
                    placeholder="https://docs.yourcompany.com"
                    disabled={loading}
                    className="min-w-0 flex-1 rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                  />
                  <button
                    type="button"
                    disabled={loading}
                    onClick={() => void handleAuditUrl()}
                    className="btn btn-primary shrink-0 justify-center disabled:opacity-60"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="h-4 w-4 animate-spin" /> Crawling docs...
                      </>
                    ) : (
                      <>
                        Audit Help Center <ArrowRight className="h-4 w-4" />
                      </>
                    )}
                  </button>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                <span>Quick test:</span>
                {["https://pixelflow.cloud", "https://wandercheap.com"].map((sample) => (
                  <button
                    key={sample}
                    type="button"
                    disabled={loading}
                    onClick={() => {
                      setUrlInput(sample);
                      void handleAuditUrl(sample);
                    }}
                    className="rounded-full border border-rule bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-cobalt transition hover:border-cobalt"
                  >
                    {sample.replace("https://", "")}
                  </button>
                ))}
              </div>
            </div>
          ) : (
            <div className="mt-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="kba-md" className="text-sm font-semibold text-ink">
                  Paste 1 or more Markdown / text cards (separate multiple cards with{" "}
                  <code className="font-mono text-xs">---</code>)
                </label>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setFileName("Sample Help Cards");
                      setMdInput(SAMPLE_MD);
                      handleAuditMarkdown(SAMPLE_MD);
                    }}
                    className="rounded-lg border border-cobalt/30 bg-cobalt/10 px-2.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                  >
                    Load 2-card sample
                  </button>
                  <input
                    ref={fileRef}
                    type="file"
                    accept=".txt,.md,.markdown"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-cobalt hover:text-cobalt"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {fileName || "Upload .md / .txt"}
                  </button>
                </div>
              </div>

              <textarea
                id="kba-md"
                rows={7}
                maxLength={MAX_PASTE_CHARS}
                value={mdInput}
                onChange={(e) => {
                  setMdInput(e.target.value);
                  if (!e.target.value) setFileName("");
                }}
                placeholder={
                  "# How to connect Slack\nShort summary of what this guide covers...\n\n## Step-by-step\n1. Open Settings..."
                }
                className="w-full rounded-xl border border-rule bg-white px-4 py-3 font-mono text-xs text-ink outline-none transition focus:border-cobalt"
              />

              <div className="flex items-center justify-between gap-3">
                <span className="font-mono text-xs text-muted">
                  {mdInput.length.toLocaleString()} / {MAX_PASTE_CHARS.toLocaleString()} chars · Runs 100% locally
                </span>
                <button type="button" onClick={() => handleAuditMarkdown()} className="btn btn-primary">
                  Audit cards <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-4 rounded-xl border border-orange/30 bg-orange/10 px-4 py-3 text-xs leading-relaxed text-ink sm:text-sm">
              <p>{error}</p>
              {tab === "url" && (
                <button
                  type="button"
                  onClick={() => {
                    setTab("markdown");
                    setError("");
                  }}
                  className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cobalt hover:underline"
                >
                  Switch to instant Paste / Upload Docs tab <ArrowRight className="h-3.5 w-3.5" />
                </button>
              )}
            </div>
          )}
        </>
      ) : (
        <div className="space-y-4">
          {/* Header summary bar */}
          <div className="flex flex-col gap-3 rounded-2xl border border-rule bg-white p-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <Globe className="h-4 w-4 text-cobalt" />
                <p className="text-sm font-semibold text-ink">{result.domain}</p>
                <span
                  className={`rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${
                    scoreTone(result.overallScore).badge
                  }`}
                >
                  {scoreTone(result.overallScore).word}
                </span>
              </div>
              <p className="mt-1 font-mono text-[11px] text-muted">
                {result.pagesCount} page{result.pagesCount === 1 ? "" : "s"} audited · avg {result.avgWords} words/page
              </p>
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
                onClick={reset}
                className="inline-flex items-center gap-1 rounded-xl border border-rule bg-white px-2.5 py-1.5 text-xs font-semibold text-muted transition hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Change URL
              </button>
            </div>
          </div>

          {/* Clickable 3 Score Pillars (Responsive 1-col mobile -> 3-col desktop) */}
          <div>
            <div className="mb-1.5 flex items-center justify-between text-[11px] text-muted">
              <span className="inline-flex items-center gap-1">
                <Info className="h-3.5 w-3.5 text-cobalt" />
                Click AI / RAG Readiness or Search Hygiene to see how each grade is calculated
              </span>
              {activePillar !== "all" && (
                <button
                  type="button"
                  onClick={() => setActivePillar("all")}
                  className="font-semibold text-cobalt hover:underline"
                >
                  Show all
                </button>
              )}
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {/* Card 1: Overall Health */}
              <button
                type="button"
                onClick={() => setActivePillar("all")}
                className={`flex items-center gap-3.5 rounded-2xl border bg-white p-3.5 text-left transition ${
                  activePillar === "all"
                    ? "border-cobalt ring-2 ring-cobalt/20"
                    : "border-rule hover:border-cobalt/50"
                }`}
              >
                <ScoreRing score={result.overallScore} size={56} />
                <div className="min-w-0">
                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">Overall Health</span>
                  <p className="mt-0.5 text-sm font-semibold text-ink">Combined KB Score</p>
                  <p className="text-[11px] text-muted">55% RAG · 45% SEO weight</p>
                </div>
              </button>

              {/* Card 2: AI / RAG Readiness */}
              <button
                type="button"
                onClick={() => setActivePillar((p) => (p === "ai" ? "all" : "ai"))}
                className={`group flex flex-col justify-between rounded-2xl border bg-white p-3.5 text-left transition ${
                  activePillar === "ai"
                    ? "border-cobalt ring-2 ring-cobalt/20"
                    : "border-rule hover:border-cobalt/50"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">AI / RAG Readiness</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-cobalt transition-transform ${
                      activePillar === "ai" ? "rotate-180" : "opacity-60 group-hover:opacity-100"
                    }`}
                  />
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-ink">{result.aiReadinessScore}</span>
                  <span className="text-[11px] text-muted">Chunking &amp; depth</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-paper-2">
                  <div
                    className={`h-full rounded-full ${scoreTone(result.aiReadinessScore).bar}`}
                    style={{ width: `${result.aiReadinessScore}%` }}
                  />
                </div>
              </button>

              {/* Card 3: Search Hygiene */}
              <button
                type="button"
                onClick={() => setActivePillar((p) => (p === "seo" ? "all" : "seo"))}
                className={`group flex flex-col justify-between rounded-2xl border bg-white p-3.5 text-left transition ${
                  activePillar === "seo"
                    ? "border-cobalt ring-2 ring-cobalt/20"
                    : "border-rule hover:border-cobalt/50"
                }`}
              >
                <div className="flex w-full items-center justify-between">
                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">Search Hygiene</span>
                  <ChevronDown
                    className={`h-3.5 w-3.5 text-cobalt transition-transform ${
                      activePillar === "seo" ? "rotate-180" : "opacity-60 group-hover:opacity-100"
                    }`}
                  />
                </div>
                <div className="mt-1 flex items-baseline justify-between">
                  <span className="text-2xl font-bold text-ink">{result.seoHygieneScore}</span>
                  <span className="text-[11px] text-muted">Meta &amp; Schema</span>
                </div>
                <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-paper-2">
                  <div
                    className={`h-full rounded-full ${scoreTone(result.seoHygieneScore).bar}`}
                    style={{ width: `${result.seoHygieneScore}%` }}
                  />
                </div>
              </button>
            </div>
          </div>

          {/* CLICKABLE PILLAR BREAKDOWN PANELS */}
          {activePillar === "ai" && (
            <div className="space-y-3 rounded-2xl border border-cobalt/30 bg-cobalt/[0.03] p-4">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                AI / RAG Readiness Rubric ({result.aiReadinessScore}/100) — Intercom Fin, Zendesk AI &amp; Custom RAG
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  {
                    k: "H2/H3 Chunking",
                    v: `${chunkedPages}/${totalPages} pages`,
                    sub: "Clean vector boundaries",
                    ok: chunkedPages === totalPages,
                  },
                  {
                    k: "Context Depth",
                    v: `avg ${result.avgWords}w`,
                    sub: `${depthOkPages}/${totalPages} pages ≥130w`,
                    ok: depthOkPages === totalPages,
                  },
                  {
                    k: "Step / Bullet Lists",
                    v: `${listPages}/${totalPages} pages`,
                    sub: "Actionable procedures",
                    ok: listPages >= Math.ceil(totalPages * 0.7),
                  },
                  {
                    k: "LLM Index File",
                    v: result.hasLlmsTxt ? "/llms.txt ✓" : "Standard HTML",
                    sub: "Direct raw-HTML readable",
                    ok: true,
                  },
                ].map((m) => (
                  <div key={m.k} className="rounded-xl border border-rule bg-white p-3 text-xs">
                    <span className="font-mono text-[10px] text-muted uppercase">{m.k}</span>
                    <p className={`mt-1 font-semibold ${m.ok ? "text-emerald-800" : "text-amber-800"}`}>{m.v}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{m.sub}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-ink/85">
                <strong className="text-cobalt">How RAG bots read your docs:</strong> Vector databases split each page into
                200–400 token chunks by <code className="font-mono text-[11px]">H2/H3</code> subheadings. Clear subheadings +
                numbered steps dramatically lower AI hallucination and ticket escalation rates.
              </p>
            </div>
          )}

          {activePillar === "seo" && (
            <div className="space-y-3 rounded-2xl border border-cobalt/30 bg-cobalt/[0.03] p-4">
              <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                Help Center Search Hygiene Rubric ({result.seoHygieneScore}/100) — Long-Tail Organic Ticket Deflection
              </p>
              <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                {[
                  {
                    k: "Meta Descriptions",
                    v: `${metaOkPages}/${totalPages} pages`,
                    sub: `${result.stats?.dupMetaCount ?? 0} duplicates`,
                    ok: metaOkPages === totalPages && (result.stats?.dupMetaCount ?? 0) === 0,
                  },
                  {
                    k: "JSON-LD Schema",
                    v: `${schemaOkPages}/${totalPages} pages`,
                    sub: "Article / FAQPage",
                    ok: schemaOkPages > 0,
                  },
                  {
                    k: "XML Sitemap",
                    v: result.hasSitemap ? "Active ✓" : result.domain.includes("Card") ? "Local mode" : "Not detected",
                    sub: "Auto-discovery for Google",
                    ok: Boolean(result.hasSitemap),
                  },
                  {
                    k: "Unique Titles",
                    v: `${result.pages.filter((p) => !p.issues.includes("Duplicate title")).length}/${totalPages}`,
                    sub: "Distinct query intent",
                    ok: result.pages.every((p) => !p.issues.includes("Duplicate title")),
                  },
                ].map((m) => (
                  <div key={m.k} className="rounded-xl border border-rule bg-white p-3 text-xs">
                    <span className="font-mono text-[10px] text-muted uppercase">{m.k}</span>
                    <p className={`mt-1 font-semibold ${m.ok ? "text-emerald-800" : "text-amber-800"}`}>{m.v}</p>
                    <p className="mt-0.5 text-[11px] text-muted">{m.sub}</p>
                  </div>
                ))}
              </div>
              <p className="text-xs leading-relaxed text-ink/85">
                <strong className="text-cobalt">Why Help Center SEO matters:</strong> Prospects and active users Google exact
                error messages and integration questions before opening tickets. Clean meta snippets + FAQ/Article schema let
                them self-solve directly from search results.
              </p>
            </div>
          )}

          {/* Expandable Findings (Details & Step-by-Step Fix + Template Snippet) */}
          <div className="space-y-2.5">
            {visibleFindings.map(({ f, idx }) => {
              const isOpen = Boolean(expandedFindings[idx]);
              const isIssue = f.status !== "pass";
              const guide = buildFindingGuide(f, result);
              const snipId = `kb-snip-${idx}`;

              return (
                <div
                  key={idx}
                  className={`overflow-hidden rounded-2xl border bg-white transition ${
                    f.status === "fail"
                      ? "border-rose-500/35"
                      : f.status === "warn"
                        ? "border-amber-500/35"
                        : "border-rule"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedFindings((prev) => ({ ...prev, [idx]: !prev[idx] }))}
                    aria-expanded={isOpen}
                    className="flex w-full cursor-pointer items-start justify-between gap-3 p-3.5 text-left transition hover:bg-paper/60 sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-start gap-2.5">
                      {f.status === "pass" ? (
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600" />
                      ) : f.status === "warn" ? (
                        <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-500" />
                      ) : (
                        <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" />
                      )}
                      <div className="min-w-0 flex-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-semibold text-ink sm:text-[13px]">{f.label}</span>
                          <span
                            className={`rounded px-1.5 py-0.5 font-mono text-[9px] font-bold uppercase ${
                              f.status === "fail"
                                ? "bg-rose-500/12 text-rose-800"
                                : f.status === "warn"
                                  ? "bg-amber-500/15 text-amber-900"
                                  : "bg-emerald-500/10 text-emerald-800"
                            }`}
                          >
                            {f.status === "fail" ? "Critical" : f.status === "warn" ? "Optimize" : "Passed"}
                          </span>
                        </div>
                        <p className="mt-0.5 line-clamp-1 text-xs text-muted">{f.detail}</p>
                      </div>
                    </div>

                    <span
                      className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1 text-[11px] font-semibold ${
                        isIssue ? "border-cobalt/30 bg-cobalt/10 text-cobalt" : "border-rule bg-paper text-ink/80"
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
                      <div>
                        <span className="font-mono text-[10px] font-semibold text-cobalt uppercase">
                          Why this matters
                        </span>
                        <p className="mt-0.5 text-ink/85">{guide.why}</p>
                      </div>

                      {guide.affectedPages.length > 0 && (
                        <div className="rounded-xl border border-rule bg-white p-3">
                          <span className="font-mono text-[10px] font-semibold text-muted uppercase">
                            Affected articles ({guide.affectedPages.length})
                          </span>
                          <div className="mt-1.5 flex flex-wrap gap-1.5">
                            {guide.affectedPages.map((t, i) => (
                              <span
                                key={i}
                                className="rounded-md border border-amber-500/30 bg-amber-500/10 px-2 py-0.5 text-[11px] font-medium text-amber-900"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        </div>
                      )}

                      <div className="rounded-xl border border-cobalt/25 bg-white p-3.5">
                        <div className="flex items-center gap-1.5 font-semibold text-cobalt">
                          <Wrench className="h-3.5 w-3.5" />
                          <span>{isIssue ? "Step-by-Step Remediation" : "Documentation Standard"}</span>
                        </div>
                        {f.fix && <p className="mt-1 font-medium text-ink">{f.fix}</p>}
                        <ol className="mt-2 list-decimal space-y-1 pl-4 text-ink/85">
                          {guide.steps.map((s, sIdx) => (
                            <li key={sIdx}>{s}</li>
                          ))}
                        </ol>

                        {guide.snippet && (
                          <div className="mt-3 overflow-hidden rounded-xl border border-slate-800 bg-[#0b1730] text-slate-100">
                            <div className="flex items-center justify-between border-b border-white/10 px-3 py-1.5">
                              <span className="inline-flex items-center gap-1.5 font-mono text-[10px] text-sky-300">
                                <Code2 className="h-3 w-3" />
                                {guide.snippetLabel || "Template"}
                              </span>
                              <button
                                type="button"
                                onClick={() => void copyText(guide.snippet!, snipId)}
                                className="inline-flex items-center gap-1 rounded-md bg-white/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-white transition hover:bg-white/20"
                              >
                                {copiedSnipId === snipId ? (
                                  <>
                                    <Check className="h-3 w-3 text-emerald-300" /> Copied
                                  </>
                                ) : (
                                  <>
                                    <Copy className="h-3 w-3" /> Copy template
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
            })}
          </div>

          {/* PER-ARTICLE BREAKDOWN: Mobile Stacked Cards (< sm) + Clickable Desktop Table (>= sm) */}
          <div>
            <p className="mb-2 font-mono text-[10px] font-semibold tracking-wider text-muted uppercase">
              Audited Pages ({result.pages.length}) — Click any article to inspect sections &amp; meta
            </p>

            {/* Mobile Stacked Cards */}
            <div className="space-y-2.5 sm:hidden">
              {result.pages.map((p) => {
                const key = p.url + p.title;
                const isExp = Boolean(expandedPages[key]);
                const tone = scoreTone(p.score);
                return (
                  <div key={key} className="overflow-hidden rounded-2xl border border-rule bg-white">
                    <button
                      type="button"
                      onClick={() => setExpandedPages((prev) => ({ ...prev, [key]: !prev[key] }))}
                      className="flex w-full items-start justify-between gap-2.5 p-3.5 text-left"
                    >
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-semibold text-ink">{p.title}</p>
                        <p className="mt-0.5 font-mono text-[10px] text-muted">
                          {p.wordCount}w · {p.h2h3Count} H2/H3 · {p.listsCount} list(s)
                        </p>
                        <p className="mt-1 text-[11px]">
                          {p.issues.length === 0 ? (
                            <span className="font-semibold text-emerald-700">AI &amp; SEO Ready</span>
                          ) : (
                            <span className="text-amber-800">{p.issues.join(" · ")}</span>
                          )}
                        </p>
                      </div>
                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className={`rounded-lg border px-2 py-0.5 font-mono text-[11px] font-bold ${tone.badge}`}>
                          {p.score}
                        </span>
                        <ChevronDown className={`h-4 w-4 text-muted transition-transform ${isExp ? "rotate-180" : ""}`} />
                      </div>
                    </button>

                    {isExp && (
                      <div className="space-y-2 border-t border-rule bg-paper/60 p-3.5 text-xs">
                        {safeHttpUrl(p.url) && (
                          <a
                            href={safeHttpUrl(p.url)!}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex max-w-full items-center gap-1 truncate font-mono text-[11px] text-cobalt hover:underline"
                          >
                            <span className="truncate">{p.url}</span>
                            <ExternalLink className="h-3 w-3 shrink-0" />
                          </a>
                        )}
                        <div>
                          <span className="font-mono text-[10px] text-muted uppercase">
                            Meta / Lead Summary ({p.metaLength} chars)
                          </span>
                          <p className="mt-0.5 text-ink/85">
                            {p.metaDescription || (p.hasMetaDesc ? "Present in HTML <head>" : "Missing meta description")}
                          </p>
                        </div>
                        {p.h2Texts && p.h2Texts.length > 0 && (
                          <div>
                            <span className="font-mono text-[10px] text-muted uppercase">RAG Chunk Headings</span>
                            <div className="mt-1 flex flex-wrap gap-1">
                              {p.h2Texts.map((h, i) => (
                                <span key={i} className="rounded border border-rule bg-white px-2 py-0.5 text-[11px]">
                                  {h}
                                </span>
                              ))}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Desktop Expandable Table */}
            <div className="hidden overflow-hidden rounded-2xl border border-rule bg-white sm:block">
              <table className="w-full border-collapse text-left text-xs">
                <thead>
                  <tr className="border-b border-rule bg-paper-2 font-mono text-[10px] tracking-wider text-muted uppercase">
                    <th className="px-3.5 py-2.5">Article / Page</th>
                    <th className="px-2.5 py-2.5">Grade</th>
                    <th className="px-2.5 py-2.5">Words</th>
                    <th className="px-2.5 py-2.5">H2/H3 · Lists</th>
                    <th className="px-2.5 py-2.5">Status / Gaps</th>
                    <th className="px-2.5 py-2.5 text-right">Details</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {result.pages.map((p) => {
                    const key = p.url + p.title;
                    const isExp = Boolean(expandedPages[key]);
                    const tone = scoreTone(p.score);
                    return (
                      <Fragment key={key}>
                        <tr
                          tabIndex={0}
                          role="button"
                          aria-expanded={isExp}
                          onClick={() => setExpandedPages((prev) => ({ ...prev, [key]: !prev[key] }))}
                          onKeyDown={(e) => {
                            if (e.key === "Enter" || e.key === " ") {
                              e.preventDefault();
                              setExpandedPages((prev) => ({ ...prev, [key]: !prev[key] }));
                            }
                          }}
                          className="cursor-pointer transition hover:bg-paper/60 focus-visible:bg-cobalt/5"
                        >
                          <td className="max-w-[15rem] px-3.5 py-2.5">
                            <p className="truncate font-semibold text-ink" title={p.title}>
                              {p.title}
                            </p>
                            <p className="truncate font-mono text-[10px] text-muted" title={p.url}>
                              {p.url}
                            </p>
                          </td>
                          <td className="px-2.5 py-2.5">
                            <span className={`inline-flex rounded-lg border px-2 py-0.5 font-mono text-[11px] font-bold ${tone.badge}`}>
                              {p.score}
                            </span>
                          </td>
                          <td className="px-2.5 py-2.5 font-mono text-[11px]">{p.wordCount}w</td>
                          <td className="px-2.5 py-2.5 font-mono text-[11px]">
                            {p.h2h3Count} sec · {p.listsCount} list
                          </td>
                          <td className="px-2.5 py-2.5 text-[11px]">
                            {p.issues.length === 0 ? (
                              <span className="font-semibold text-emerald-700">AI &amp; SEO Ready</span>
                            ) : (
                              <span className="text-amber-800">{p.issues.join(" · ")}</span>
                            )}
                          </td>
                          <td className="px-2.5 py-2.5 text-right">
                            <ChevronDown
                              className={`ml-auto h-4 w-4 text-cobalt transition-transform ${isExp ? "rotate-180" : ""}`}
                            />
                          </td>
                        </tr>

                        {isExp && (
                          <tr className="bg-paper/65">
                            <td colSpan={6} className="p-3.5">
                              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                                <div className="rounded-xl border border-rule bg-white p-3">
                                  <div className="flex items-center justify-between gap-2">
                                    <span className="font-mono text-[10px] font-semibold text-muted uppercase">
                                      Meta / Lead Summary ({p.metaLength} chars)
                                    </span>
                                    {safeHttpUrl(p.url) && (
                                      <a
                                        href={safeHttpUrl(p.url)!}
                                        target="_blank"
                                        rel="noopener noreferrer"
                                        className="inline-flex items-center gap-1 font-mono text-[10px] font-semibold text-cobalt hover:underline"
                                      >
                                        Open page <ExternalLink className="h-3 w-3" />
                                      </a>
                                    )}
                                  </div>
                                  <p className="mt-1 text-xs text-ink/85">
                                    {p.metaDescription ||
                                      (p.hasMetaDesc
                                        ? `Present (${p.metaLength} characters). Re-import V2 workflow in n8n to preview full text.`
                                        : "No meta description found on this page.")}
                                  </p>
                                </div>

                                <div className="rounded-xl border border-rule bg-white p-3">
                                  <span className="font-mono text-[10px] font-semibold text-muted uppercase">
                                    RAG Chunking &amp; Structured Data
                                  </span>
                                  {p.h2Texts && p.h2Texts.length > 0 ? (
                                    <div className="mt-1.5 flex flex-wrap gap-1">
                                      {p.h2Texts.map((h, i) => (
                                        <span
                                          key={i}
                                          className="max-w-full truncate rounded border border-rule bg-paper px-2 py-0.5 text-[11px] text-ink/85"
                                        >
                                          H2/H3: {h}
                                        </span>
                                      ))}
                                    </div>
                                  ) : (
                                    <p className="mt-1 text-xs text-muted">
                                      {p.h2h3Count} H2/H3 section(s) · {p.listsCount} list(s)
                                      {p.internalLinks !== undefined ? ` · ${p.internalLinks} internal links` : ""}
                                    </p>
                                  )}
                                  {p.schemaTypes.length > 0 && (
                                    <p className="mt-1.5 font-mono text-[10px] text-emerald-800">
                                      JSON-LD: {p.schemaTypes.join(", ")}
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
        </div>
      )}

      <p className="mt-5 text-[11px] leading-relaxed text-muted">
        Evaluates raw HTML &amp; Markdown structure against RAG vector-chunking best practices (Intercom Fin, Zendesk AI,
        and custom n8n assistants) with zero LLM token usage.
      </p>
    </LabModalShell>
  );
}
