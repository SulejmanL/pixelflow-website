import { lazy, Suspense, useEffect, useState, type MouseEvent } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  Bot,
  Calculator,
  Camera,
  Check,
  CheckCircle2,
  Clapperboard,
  Clock,
  Copy,
  DollarSign,
  FileSpreadsheet,
  FileText,
  Globe,
  Image as ImageIcon,
  Layers,
  Mail,
  Mic,
  PauseCircle,
  Play,
  Plane,
  Rocket,
  Search,
  Server,
  ShieldCheck,
  Sparkles,
  Video,
  Volume2,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import {
  AGENSI_AFFILIATE_HREF,
  AGENT_SKILL_KIT,
  AGENT_SKILL_KITS,
  AI_LAB_DEMOS,
  AI_LAB_SANDBOXES,
  APIFY_MCP_ACTORS,
  APIFY_PROFILE_HREF,
  BOOK_EXTERNAL,
  BOOK_HREF,
  EMAIL,
  GLAMA_AUTHOR_HREF,
  type AiLabDemoMeta,
  type AiLabSandboxId,
  type AiLabSandboxMeta,
} from "../content";
import { isLabEndpointPaused, LAB_ENDPOINTS, type LabId, type LabStatus } from "../lib/lab";
import { scrollToSection } from "../lib/router";
import { Reveal } from "../components/Reveal";

const ReelDemoModal = lazy(() =>
  import("../components/ReelDemoModal").then((m) => ({ default: m.ReelDemoModal })),
);
const AdPackDemoModal = lazy(() =>
  import("../components/AdPackDemoModal").then((m) => ({ default: m.AdPackDemoModal })),
);
const SopDemoModal = lazy(() =>
  import("../components/SopDemoModal").then((m) => ({ default: m.SopDemoModal })),
);
const KbDemoModal = lazy(() =>
  import("../components/KbDemoModal").then((m) => ({ default: m.KbDemoModal })),
);
const SeoAuditDemoModal = lazy(() =>
  import("../components/SeoAuditDemoModal").then((m) => ({ default: m.SeoAuditDemoModal })),
);
const KbAuditDemoModal = lazy(() =>
  import("../components/KbAuditDemoModal").then((m) => ({ default: m.KbAuditDemoModal })),
);
const RoiCalculatorModal = lazy(() =>
  import("../components/RoiCalculatorModal").then((m) => ({ default: m.RoiCalculatorModal })),
);
const N8nLinterModal = lazy(() =>
  import("../components/N8nLinterModal").then((m) => ({ default: m.N8nLinterModal })),
);
const TicketTriageModal = lazy(() =>
  import("../components/TicketTriageModal").then((m) => ({ default: m.TicketTriageModal })),
);
const WbrGeneratorModal = lazy(() =>
  import("../components/WbrGeneratorModal").then((m) => ({ default: m.WbrGeneratorModal })),
);

type Pill = { icon: LucideIcon; label: string };

type LabProject = AiLabDemoMeta & {
  icon: LucideIcon;
  iconBg: string;
  iconGlow: string;
  stageAccent: string;
  deliverables: Pill[];
};

type SandboxId = AiLabSandboxId;

type SandboxProject = AiLabSandboxMeta & {
  icon: LucideIcon;
  iconBg: string;
  iconGlow: string;
  stageAccent: string;
  deliverables: Pill[];
};

const DEMO_VISUALS: Record<
  LabId,
  Pick<LabProject, "icon" | "iconBg" | "iconGlow" | "stageAccent" | "deliverables">
> = {
  reels: {
    icon: Clapperboard,
    iconBg: "from-[#f97316] via-[#ec4899] to-[#6366f1]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(249,115,22,0.55)]",
    stageAccent: "from-[#f97316]/35 via-[#ec4899]/20 to-[#1448ff]/35",
    deliverables: [
      { icon: Play, label: "8s 9:16 MP4" },
      { icon: Volume2, label: "Native audio" },
      { icon: Sparkles, label: "3 hooks + copy" },
    ],
  },
  adpack: {
    icon: Camera,
    iconBg: "from-[#1448ff] via-[#2563eb] to-[#06b6d4]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(20,72,255,0.55)]",
    stageAccent: "from-[#1448ff]/40 via-[#38bdf8]/25 to-[#f97316]/25",
    deliverables: [
      { icon: ImageIcon, label: "3 studio shots" },
      { icon: Play, label: "9:16 ad video" },
      { icon: Sparkles, label: "Ad headlines" },
    ],
  },
  sop: {
    icon: FileText,
    iconBg: "from-[#10b981] via-[#0ea5e9] to-[#1448ff]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]",
    stageAccent: "from-[#10b981]/35 via-[#38bdf8]/25 to-[#6366f1]/30",
    deliverables: [
      { icon: CheckCircle2, label: "Step-by-step" },
      { icon: Sparkles, label: "Edge-case FAQ" },
      { icon: FileText, label: "1-click Markdown" },
    ],
  },
};

const SANDBOX_VISUALS: Record<
  SandboxId,
  Pick<SandboxProject, "icon" | "iconBg" | "iconGlow" | "stageAccent" | "deliverables">
> = {
  "n8n-linter": {
    icon: ShieldCheck,
    iconBg: "from-[#1448ff] via-[#0284c7] to-[#10b981]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(20,72,255,0.5)]",
    stageAccent: "from-[#1448ff]/40 via-[#0284c7]/25 to-[#10b981]/35",
    deliverables: [
      { icon: ShieldCheck, label: "13 security rules" },
      { icon: Workflow, label: "Git-safe .json" },
      { icon: FileSpreadsheet, label: "3-sheet .xlsx" },
    ],
  },
  "ticket-triage": {
    icon: Bot,
    iconBg: "from-[#0066e6] via-[#0ea5e9] to-[#6366f1]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(14,165,233,0.5)]",
    stageAccent: "from-[#0066e6]/40 via-[#0ea5e9]/25 to-[#6366f1]/35",
    deliverables: [
      { icon: ShieldCheck, label: "Pre-LLM PII scrub" },
      { icon: Clock, label: "P1–P4 SLA gate" },
      { icon: Sparkles, label: "Slack + Jira cards" },
    ],
  },
  "wbr-generator": {
    icon: BarChart3,
    iconBg: "from-[#10b981] via-[#0284c7] to-[#1448ff]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]",
    stageAccent: "from-[#10b981]/35 via-[#0284c7]/25 to-[#1448ff]/35",
    deliverables: [
      { icon: Clock, label: "P50 / P90 FRT" },
      { icon: BarChart3, label: "WoW & SLA matrix" },
      { icon: FileSpreadsheet, label: "4-sheet .xlsx WBR" },
    ],
  },
  "kb-qa": {
    icon: Globe,
    iconBg: "from-[#1448ff] via-[#0ea5e9] to-[#10b981]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(20,72,255,0.5)]",
    stageAccent: "from-[#1448ff]/40 via-[#0ea5e9]/25 to-[#10b981]/35",
    deliverables: [
      { icon: Globe, label: "12-page crawl" },
      { icon: ShieldCheck, label: "Zero guessing" },
      { icon: FileText, label: ".md / .txt fallback" },
    ],
  },
  "seo-benchmark": {
    icon: Search,
    iconBg: "from-[#0ea5e9] via-[#1448ff] to-[#14b8a6]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(14,165,233,0.5)]",
    stageAccent: "from-[#0ea5e9]/40 via-[#1448ff]/30 to-[#14b8a6]/35",
    deliverables: [
      { icon: Search, label: "cURL + Vitals" },
      { icon: BarChart3, label: "1–10 peer matrix" },
      { icon: Sparkles, label: "Auto-find + CSV" },
    ],
  },
  "kb-auditor": {
    icon: BookOpenCheck,
    iconBg: "from-[#0284c7] via-[#1448ff] to-[#6366f1]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(2,132,199,0.5)]",
    stageAccent: "from-[#0284c7]/40 via-[#1448ff]/25 to-[#6366f1]/35",
    deliverables: [
      { icon: Layers, label: "RAG chunk grade" },
      { icon: CheckCircle2, label: "Thin card scan" },
      { icon: FileText, label: "Instant .md mode" },
    ],
  },
  "roi-calc": {
    icon: Calculator,
    iconBg: "from-[#10b981] via-[#0ea5e9] to-[#1448ff]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]",
    stageAccent: "from-[#10b981]/35 via-[#0ea5e9]/25 to-[#1448ff]/35",
    deliverables: [
      { icon: Clock, label: "Tier-1 deflection" },
      { icon: Workflow, label: "Automated WBRs" },
      { icon: DollarSign, label: "Zapier vs. n8n" },
    ],
  },
};

const PROJECTS: LabProject[] = AI_LAB_DEMOS.map((d) => ({ ...d, ...DEMO_VISUALS[d.id] }));

const SANDBOXES: SandboxProject[] = AI_LAB_SANDBOXES.map((s) => ({
  ...s,
  ...SANDBOX_VISUALS[s.id],
}));

const STEPS = [
  {
    step: "01",
    title: "Play with a free credit",
    text: "Pick any widget above and run it on your real brand, photo, or recording. No call required.",
  },
  {
    step: "02",
    title: "We wire it to your stack",
    text: "We connect the winning workflow straight into your shop, Slack, Drive, or Help Center.",
  },
  {
    step: "03",
    title: "We run & maintain it",
    text: "True done-for-you delivery: hosted, monitored, and tuned so outputs keep landing automatically.",
  },
];

function StageVisual({ id }: { id: LabId }) {
  if (id === "reels") {
    return (
      <div className="relative flex h-24 origin-center scale-[0.9] items-center justify-center sm:h-32 sm:scale-100">
        {/* Left floating hook chip */}
        <div className="z-10 -mr-2 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/20 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-1.5 group-hover:-translate-y-0.5">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-orange" />
          <span>3 viral hooks</span>
        </div>

        {/* 9:16 Mini Reel phone frame */}
        <div className="relative z-20 flex h-28 w-[4.5rem] flex-col justify-between overflow-hidden rounded-2xl border-2 border-white/30 bg-gradient-to-b from-[#ff7a18] via-[#af002d]/80 to-[#1448ff] p-2 shadow-[0_14px_34px_-6px_rgba(249,115,22,0.55)] transition-transform duration-300 group-hover:scale-105">
          <div className="flex items-center justify-between">
            <span className="rounded bg-black/45 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-white">
              9:16
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
          </div>

          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink shadow-md transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          </div>

          {/* Mini audio equalizer bars */}
          <div className="flex items-end justify-center gap-0.5">
            {[45, 85, 60, 100, 70, 50, 80].map((h, idx) => (
              <span
                key={idx}
                className="w-1 rounded-full bg-white/90"
                style={{ height: `${Math.round((h / 100) * 12)}px` }}
              />
            ))}
          </div>
        </div>

        {/* Right floating sound chip */}
        <div className="z-10 -ml-2 mt-8 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-orange/40 bg-obsidian/90 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-0.5">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-orange" />
          <span>Audio ON</span>
        </div>
      </div>
    );
  }

  if (id === "adpack") {
    return (
      <div className="relative flex h-24 origin-center scale-[0.9] items-center justify-center sm:h-32 sm:scale-100">
        {/* Left fanned studio shot */}
        <div className="flex h-24 w-20 -rotate-6 flex-col justify-between rounded-xl border border-white/25 bg-gradient-to-br from-slate-100 to-slate-300 p-2 text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-2 group-hover:-rotate-12">
          <span className="w-fit rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[8px] font-semibold">
            STUDIO
          </span>
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm">
            <Camera className="h-4 w-4 text-cobalt" />
          </div>
          <span className="h-1.5 w-10 rounded-full bg-ink/20" />
        </div>

        {/* Center elevated video ad card */}
        <div className="z-20 -mx-2 flex h-28 w-22 flex-col justify-between rounded-2xl border-2 border-white/35 bg-gradient-to-br from-[#1448ff] via-[#2563eb] to-[#06b6d4] p-2.5 text-white shadow-[0_14px_32px_-6px_rgba(20,72,255,0.65)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
          <div className="flex items-center justify-between">
            <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[8px] font-bold">
              AD PACK
            </span>
            <Sparkles className="h-3 w-3 text-amber-300" />
          </div>
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white text-cobalt shadow">
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          </div>
          <span className="text-center font-mono text-[9px] font-semibold text-blue-100">
            3× + Video
          </span>
        </div>

        {/* Right fanned lifestyle shot */}
        <div className="flex h-24 w-20 rotate-6 flex-col justify-between rounded-xl border border-white/25 bg-gradient-to-br from-amber-100 via-orange-100 to-rose-200 p-2 text-ink shadow-lg transition-transform duration-300 group-hover:translate-x-2 group-hover:rotate-12">
          <span className="w-fit rounded bg-orange/20 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-orange">
            LIFE
          </span>
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm">
            <ImageIcon className="h-4 w-4 text-orange" />
          </div>
          <span className="h-1.5 w-10 rounded-full bg-ink/20" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-24 origin-center scale-[0.9] items-center justify-center gap-2 sm:h-32 sm:scale-100 sm:gap-2.5">
      {/* Voice / video input capsule */}
      <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-2.5 text-white shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:-translate-x-1 sm:px-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400 text-obsidian shadow">
          <Mic className="h-4 w-4" />
        </span>
        <div className="flex items-center gap-0.5">
          {[35, 80, 55, 95, 65, 40].map((h, idx) => (
            <span
              key={idx}
              className="w-1 rounded-full bg-emerald-300"
              style={{ height: `${Math.round((h / 100) * 16)}px` }}
            />
          ))}
        </div>
      </div>

      <ArrowRight className="h-4 w-4 shrink-0 text-emerald-300 transition-transform duration-300 group-hover:translate-x-0.5" />

      {/* Crisp high-contrast SOP doc card */}
      <div className="w-32 rounded-2xl border border-white/30 bg-white p-2.5 text-ink shadow-[0_14px_30px_-8px_rgba(16,185,129,0.45)] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5 sm:w-36">
        <div className="flex items-center justify-between border-b border-rule pb-1.5">
          <span className="font-mono text-[9px] font-bold text-ink">GUIDE.MD</span>
          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
            READY
          </span>
        </div>
        <div className="mt-1.5 space-y-1">
          {["1. Clear steps", "2. Edge cases", "3. Team FAQ"].map((row) => (
            <div key={row} className="flex items-center gap-1 text-[10px] font-medium text-ink/85">
              <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
              <span className="truncate">{row}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function SandboxStageVisual({ id }: { id: SandboxId }) {
  if (id === "n8n-linter") {
    return (
      <div className="relative flex h-24 origin-center scale-[0.86] items-center justify-center gap-2 sm:h-32 sm:scale-95">
        <div className="flex shrink-0 flex-col gap-1.5 rounded-2xl border border-sky-300/30 bg-obsidian/85 px-2.5 py-2 text-white shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:-translate-x-1">
          <span className="font-mono text-[9px] font-semibold text-sky-200">workflow.json</span>
          <span className="rounded bg-emerald-400/20 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-200">
            0 BYTES UPLOADED
          </span>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-sky-300" />
        <div className="w-34 rounded-2xl border border-white/35 bg-white p-2.5 text-ink shadow-[0_14px_30px_-8px_rgba(20,72,255,0.5)] transition-transform duration-300 group-hover:translate-x-1">
          <div className="flex items-center justify-between border-b border-rule pb-1">
            <span className="font-mono text-[8px] font-bold text-cobalt">13-RULE LINTER</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
              96/100
            </span>
          </div>
          <div className="mt-1.5 space-y-1 text-[9px] font-medium text-ink/85">
            <p className="truncate">✓ Secrets &amp; SSRF clean</p>
            <p className="truncate">✓ Retries &amp; CORS locked</p>
          </div>
        </div>
      </div>
    );
  }

  if (id === "ticket-triage") {
    return (
      <div className="relative flex h-24 origin-center scale-[0.86] items-center justify-center gap-2 sm:h-32 sm:scale-95">
        <div className="flex shrink-0 flex-col gap-1 rounded-2xl border border-amber-300/35 bg-white/10 px-2.5 py-2 text-white shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:-translate-x-1">
          <span className="font-mono text-[8px] font-bold text-amber-200">LAYER 1 SCRUB</span>
          <span className="font-mono text-[9px] text-sky-100">[REDACTED_KEY]</span>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-sky-300" />
        <div className="w-36 rounded-2xl border border-white/35 bg-white p-2.5 text-ink shadow-[0_14px_30px_-8px_rgba(14,165,233,0.55)] transition-transform duration-300 group-hover:translate-x-1">
          <div className="flex items-center justify-between border-b border-rule pb-1">
            <span className="rounded bg-rose-500/15 px-1.5 py-0.5 font-mono text-[8px] font-extrabold text-rose-700">
              P1 · 15m SLA
            </span>
            <span className="font-mono text-[8px] font-bold text-cobalt">52/52 EVAL</span>
          </div>
          <p className="mt-1.5 truncate font-mono text-[9px] font-semibold text-ink">
            #inc-p1-engineering
          </p>
          <p className="mt-0.5 truncate text-[9px] text-muted">Slack + Jira bug card</p>
        </div>
      </div>
    );
  }

  if (id === "wbr-generator") {
    return (
      <div className="relative flex h-24 origin-center scale-[0.86] items-center justify-center gap-2 sm:h-32 sm:scale-95">
        <div className="flex shrink-0 flex-col gap-1 rounded-2xl border border-emerald-300/35 bg-obsidian/85 px-2.5 py-2 text-white shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:-translate-x-1">
          <span className="font-mono text-[9px] font-semibold text-emerald-200">tickets.csv</span>
          <span className="font-mono text-[8px] text-slate-300">90m &rarr; 10s</span>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-300" />
        <div className="w-36 rounded-2xl border border-white/35 bg-white p-2.5 text-ink shadow-[0_14px_30px_-8px_rgba(16,185,129,0.5)] transition-transform duration-300 group-hover:translate-x-1">
          <div className="flex items-center justify-between border-b border-rule pb-1">
            <span className="font-mono text-[8px] font-bold text-ink">EXEC WBR</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
              94% SLA
            </span>
          </div>
          <p className="mt-1.5 font-mono text-[9px] font-bold text-cobalt">
            FRT P50 14m · P90 48m
          </p>
          <p className="mt-0.5 truncate text-[9px] text-muted">4-sheet .xlsx + Slack MD</p>
        </div>
      </div>
    );
  }

  if (id === "kb-qa") {
    return (
      <div className="relative flex h-24 origin-center scale-[0.88] items-center justify-center gap-2 sm:h-32 sm:scale-100 sm:gap-3">
        {/* Crawled domain capsule */}
        <div className="flex shrink-0 flex-col gap-1.5 rounded-2xl border border-sky-300/30 bg-white/10 px-3 py-2.5 text-white shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:-translate-x-1.5">
          <div className="flex items-center gap-1.5">
            <Globe className="h-3.5 w-3.5 text-sky-300" />
            <span className="font-mono text-[10px] font-semibold text-sky-100">docs.yoursite.com</span>
          </div>
          <span className="w-fit rounded-md bg-emerald-400/20 px-1.5 py-0.5 font-mono text-[9px] font-semibold text-emerald-200">
            12 pages indexed
          </span>
        </div>

        <ArrowRight className="h-4 w-4 shrink-0 text-sky-300 transition-transform duration-300 group-hover:translate-x-0.5" />

        {/* Grounded AI reply card */}
        <div className="w-38 rounded-2xl border border-white/30 bg-white p-2.5 text-ink shadow-[0_14px_32px_-8px_rgba(20,72,255,0.55)] transition-transform duration-300 group-hover:translate-x-1.5 group-hover:-translate-y-0.5 sm:w-44">
          <div className="flex items-center justify-between border-b border-rule pb-1">
            <span className="font-mono text-[9px] font-bold text-cobalt">KB ASSISTANT</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
              GROUNDED
            </span>
          </div>
          <p className="mt-1.5 text-[10px] leading-snug font-medium text-ink/85">
            &ldquo;2FA resets under Settings &rarr; Security without revoking tokens.&rdquo;
          </p>
        </div>
      </div>
    );
  }

  if (id === "seo-benchmark") {
    return (
      <div className="relative flex h-24 origin-center scale-[0.88] items-center justify-center sm:h-32 sm:scale-100">
        {/* Left floating cURL status chip */}
        <div className="z-10 -mr-2 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-sky-300/35 bg-obsidian/90 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-sky-200 shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:-translate-x-1.5 group-hover:-translate-y-0.5">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
          <span>cURL 200 · JSON-LD</span>
        </div>

        {/* Center score card */}
        <div className="z-20 flex h-26 w-24 flex-col items-center justify-between rounded-2xl border-2 border-white/35 bg-white p-2.5 text-ink shadow-[0_14px_34px_-6px_rgba(14,165,233,0.55)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
          <span className="font-mono text-[8px] font-bold tracking-wider text-muted uppercase">SEO SCORE</span>
          <span className="font-mono text-2xl font-extrabold text-cobalt">96</span>
          <span className="rounded-full bg-emerald-500/15 px-2 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
            #1 OF 8 PEERS
          </span>
        </div>

        {/* Right floating competitor bars */}
        <div className="z-10 -ml-2 mt-6 flex shrink-0 items-end gap-1 rounded-xl border border-white/25 bg-white/12 px-2.5 py-2 text-white shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-0.5">
          <span className="h-7 w-2 rounded-xs bg-emerald-400" />
          <span className="h-5 w-2 rounded-xs bg-sky-300/75" />
          <span className="h-4 w-2 rounded-xs bg-white/45" />
          <span className="h-3 w-2 rounded-xs bg-white/30" />
          <span className="ml-1 font-mono text-[9px] font-semibold text-sky-100">vs 10</span>
        </div>
      </div>
    );
  }

  if (id === "kb-auditor") {
    return (
      <div className="relative flex h-24 origin-center scale-[0.88] items-center justify-center gap-2 sm:h-32 sm:scale-100 sm:gap-3">
        {/* Left article chunk card */}
        <div className="w-34 rounded-2xl border border-white/30 bg-white p-2.5 text-ink shadow-[0_14px_30px_-8px_rgba(2,132,199,0.5)] transition-transform duration-300 group-hover:-translate-x-1.5 group-hover:-translate-y-0.5 sm:w-38">
          <div className="flex items-center justify-between border-b border-rule pb-1">
            <span className="font-mono text-[9px] font-bold text-ink">HELP-DOCS</span>
            <span className="font-mono text-[8px] font-semibold text-cobalt">12 PAGES</span>
          </div>
          <div className="mt-1.5 space-y-1">
            {["## H2 RAG chunks", "1. Step lists", "Unique meta tags"].map((row) => (
              <div key={row} className="flex items-center gap-1 text-[10px] font-medium text-ink/85">
                <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
                <span className="truncate">{row}</span>
              </div>
            ))}
          </div>
        </div>

        <ArrowRight className="h-4 w-4 shrink-0 text-sky-300 transition-transform duration-300 group-hover:translate-x-0.5" />

        {/* Right RAG readiness badge */}
        <div className="flex shrink-0 flex-col items-center rounded-2xl border border-indigo-300/35 bg-gradient-to-br from-[#1448ff] to-[#6366f1] px-3 py-2.5 text-white shadow-[0_12px_28px_-6px_rgba(99,102,241,0.65)] transition-transform duration-300 group-hover:translate-x-1.5 group-hover:scale-105">
          <span className="font-mono text-[8px] font-semibold tracking-wider text-indigo-100 uppercase">
            AI READINESS
          </span>
          <span className="mt-0.5 font-mono text-xl font-extrabold">100%</span>
          <span className="mt-0.5 rounded bg-white/20 px-1.5 py-0.5 font-mono text-[8px] font-bold">
            RAG READY
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-24 origin-center scale-[0.88] items-center justify-center sm:h-32 sm:scale-100">
      {/* Left Tier-1 deflection chip */}
      <div className="z-10 -mr-2 flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-white/20 bg-white/95 px-2.5 py-1.5 text-[10px] font-semibold text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-1.5 group-hover:-translate-y-0.5">
        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
        <span>45% Tier-1 deflected</span>
      </div>

      {/* Center savings telemetry card */}
      <div className="z-20 flex h-26 w-30 flex-col justify-between rounded-2xl border-2 border-emerald-300/40 bg-gradient-to-br from-[#064e3b] via-[#0f766e] to-[#1448ff] p-2.5 text-white shadow-[0_14px_32px_-6px_rgba(16,185,129,0.55)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
        <div className="flex items-center justify-between">
          <span className="font-mono text-[8px] font-bold text-emerald-200">NET IMPACT</span>
          <Workflow className="h-3 w-3 text-emerald-300" />
        </div>
        <p className="font-mono text-base font-extrabold tracking-tight">$2,840/mo</p>
        <div className="flex items-end gap-1">
          {[35, 55, 75, 100].map((h, i) => (
            <span
              key={i}
              className="flex-1 rounded-xs bg-emerald-300/90"
              style={{ height: `${Math.round((h / 100) * 12)}px` }}
            />
          ))}
        </div>
      </div>

      {/* Right hours saved chip */}
      <div className="z-10 -ml-2 mt-7 flex shrink-0 items-center gap-1 whitespace-nowrap rounded-xl border border-emerald-300/35 bg-obsidian/90 px-2.5 py-1.5 font-mono text-[10px] font-semibold text-emerald-200 shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-0.5">
        <Clock className="h-3 w-3 shrink-0 text-emerald-400" />
        <span>~78 hrs/mo</span>
      </div>
    </div>
  );
}

export function AILabPage() {
  const [active, setActive] = useState<LabId | null>(null);
  const [kbOpen, setKbOpen] = useState(false);
  const [seoModal, setSeoModal] = useState<"audit" | "compare" | null>(null);
  const [kbAuditOpen, setKbAuditOpen] = useState(false);
  const [roiOpen, setRoiOpen] = useState(false);
  const [linterOpen, setLinterOpen] = useState(false);
  const [triageOpen, setTriageOpen] = useState(false);
  const [wbrOpen, setWbrOpen] = useState(false);
  const [statuses, setStatuses] = useState<Record<LabId, LabStatus>>({
    reels: "checking",
    adpack: "checking",
    sop: "checking",
  });
  const close = () => setActive(null);

  useEffect(() => {
    let cancelled = false;
    const ids: LabId[] = ["reels", "adpack", "sop"];
    const runCheck = () => {
      void Promise.all(
        ids.map(async (id) => {
          const paused = await isLabEndpointPaused(LAB_ENDPOINTS[id]);
          return [id, paused ? "paused" : "online"] as const;
        }),
      ).then((entries) => {
        if (cancelled) return;
        setStatuses(Object.fromEntries(entries) as Record<LabId, LabStatus>);
      });
    };
    const timer =
      "requestIdleCallback" in window
        ? window.requestIdleCallback(runCheck, { timeout: 2000 })
        : globalThis.setTimeout(runCheck, 1200);
    return () => {
      cancelled = true;
      if ("cancelIdleCallback" in window && typeof timer === "number") {
        window.cancelIdleCallback(timer);
      } else {
        globalThis.clearTimeout(timer);
      }
    };
  }, []);

  const anyPaused = Object.values(statuses).some((s) => s === "paused");
  const allPaused = Object.values(statuses).every((s) => s === "paused");
  const [copiedMcpId, setCopiedMcpId] = useState<string | null>(null);

  useEffect(() => {
    const hash = window.location.hash.replace(/^#/, "");
    if (
      hash === "demos" ||
      hash === "sandboxes" ||
      hash === "starter-kit" ||
      hash === "mcp-servers"
    ) {
      requestAnimationFrame(() => scrollToSection(hash));
    }
  }, []);

  const handleSectionJump = (
    e: MouseEvent<HTMLAnchorElement>,
    sectionId: "demos" | "sandboxes" | "starter-kit" | "mcp-servers",
  ) => {
    if (e.metaKey || e.ctrlKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    window.history.replaceState({}, "", `${window.location.pathname}#${sectionId}`);
    scrollToSection(sectionId);
  };

  const openSandbox = (id: SandboxId) => {
    if (id === "n8n-linter") setLinterOpen(true);
    else if (id === "ticket-triage") setTriageOpen(true);
    else if (id === "wbr-generator") setWbrOpen(true);
    else if (id === "kb-qa") setKbOpen(true);
    else if (id === "seo-benchmark") setSeoModal("audit");
    else if (id === "kb-auditor") setKbAuditOpen(true);
    else if (id === "roi-calc") setRoiOpen(true);
  };

  return (
    <>
      <section
        id="ai-lab"
        className="relative isolate overflow-hidden border-b border-rule bg-paper text-ink"
      >
        <div className="grid-bg absolute inset-0 -z-10" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 top-0 -z-10 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,rgba(0,184,255,0)_70%)]"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-14 pt-28 sm:px-8 sm:pb-18 sm:pt-36">
          <span className="hud-pill">
            <span className="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
            <span>Done-for-you AI systems · Interactive playground</span>
          </span>
          <h1 className="display mt-6 max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">
            The AI <span className="accent-serif">Lab</span>
          </h1>
          <p className="mt-3 max-w-4xl font-sans text-base font-semibold tracking-tight text-cobalt-deep sm:text-xl">
            AI Reels, Ad Pack &amp; SOP Generators · Live Website KB, Technical SEO &amp; ROI Sandboxes
          </p>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-snug text-ink/85 sm:text-xl">
            Test our done-for-you systems live on your own brand in under two minutes.
          </p>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
            Every widget below can be tested directly in your browser. If you like what it produces, we plug
            the full pipeline into your business and run it for you end-to-end.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href="#demos"
              onClick={(e) => handleSectionJump(e, "demos")}
              className="btn btn-primary"
            >
              Launch a free demo <ArrowRight className="h-4 w-4" />
            </a>
            <a
              href="#sandboxes"
              onClick={(e) => handleSectionJump(e, "sandboxes")}
              className="btn btn-ghost"
            >
              <Search className="h-4 w-4 text-cobalt" />
              Live site &amp; SEO sandboxes
            </a>
            <a
              href="#starter-kit"
              onClick={(e) => handleSectionJump(e, "starter-kit")}
              className="btn btn-ghost"
            >
              <ShieldCheck className="h-4 w-4 text-cobalt" />
              Free Agensi skills
            </a>
            <a
              href="#mcp-servers"
              onClick={(e) => handleSectionJump(e, "mcp-servers")}
              className="btn btn-ghost"
            >
              <Server className="h-4 w-4 text-cobalt" />
              Apify &amp; MCP servers
            </a>
          </div>
        </div>
      </section>

      <section id="demos" className="scroll-mt-20 bg-paper py-14 sm:scroll-mt-24 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* PART 1: TOP 3 GENERATIVE WIDGETS */}
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-3 text-cobalt">Interactive widgets</p>
              <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
                Claim your free <span className="accent-serif">test run</span>
              </h2>
            </div>
            {allPaused ? (
              <p className="inline-flex items-center gap-2 rounded-full border border-rule bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-ink/85 shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                On-request demo mode
              </p>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                1 free token unlocked per widget
              </p>
            )}
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PROJECTS.map((p) => {
              const Icon = p.icon;
              const isPaused = statuses[p.id] === "paused";
              return (
                <Reveal key={p.id} className="h-full min-w-0">
                  <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-rule bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-cobalt/35 hover:shadow-md">
                    {/* High-contrast Gamified Visual Stage */}
                    <button
                      type="button"
                      onClick={() => setActive(p.id)}
                      aria-label={`Open ${p.title} demo`}
                      className="relative block w-full cursor-pointer overflow-hidden bg-[#091e47] px-3.5 py-3 text-left text-white focus:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-flow-bright sm:px-5 sm:py-4"
                    >
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${p.stageAccent} opacity-95`}
                        aria-hidden="true"
                      />
                      <div
                        className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55"
                        aria-hidden="true"
                      />

                      {/* Gamified HUD bar */}
                      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                        {isPaused ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/20 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-amber-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                            PAUSED · ON REQUEST
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                            1 FREE RUN
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                          <Zap className="h-3 w-3 text-amber-300" />
                          {p.time}
                        </span>
                      </div>

                      {/* Custom Interactive Visualization */}
                      <div className="relative z-10 mt-1 sm:mt-2">
                        <StageVisual id={p.id} />
                      </div>
                    </button>

                    {/* Compact, balanced card body */}
                    <div className="flex flex-1 flex-col p-4 sm:p-6">
                      <div className="flex items-center gap-3 sm:gap-3.5">
                        <span
                          className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br sm:h-12 sm:w-12 ${p.iconBg} ${p.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                        >
                          <Icon className="h-4.5 w-4.5 drop-shadow-sm sm:h-5 sm:w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[10px] font-semibold uppercase tracking-wider text-cobalt sm:text-[11px]">
                            {p.num} · {p.category}
                          </p>
                          <h3 className="mt-0.5 text-base leading-snug font-semibold tracking-tight text-ink sm:text-xl">
                            {p.title}
                          </h3>
                        </div>
                      </div>

                      <p className="mt-2.5 text-[13px] leading-relaxed text-muted sm:mt-3.5 sm:text-sm">{p.tagline}</p>

                      {/* Compact output pills */}
                      <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4">
                        {p.deliverables.map((d) => {
                          const PillIcon = d.icon;
                          return (
                            <span
                              key={d.label}
                              className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-2 py-0.5 text-[11px] font-medium text-ink/85 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-xs"
                            >
                              <PillIcon className="h-3 w-3 text-cobalt sm:h-3.5 sm:w-3.5" />
                              {d.label}
                            </span>
                          );
                        })}
                      </div>

                      {/* Aligned bottom block: Done-for-you strip + CTA */}
                      <div className="mt-auto space-y-3 pt-3.5 sm:space-y-4 sm:pt-5">
                        <p className="rounded-xl border-l-2 border-cobalt bg-paper-2/85 px-2.5 py-1.5 text-[11px] leading-snug text-ink/80 sm:px-3 sm:py-2 sm:text-xs">
                          <strong className="font-semibold text-cobalt">Done-for-you:</strong>{" "}
                          {p.doneForYou}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActive(p.id)}
                          className="btn btn-primary w-full justify-center !py-2.5 text-[13px] sm:!py-3 sm:text-sm"
                        >
                          {isPaused ? "Request live demo" : p.cta}
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {anyPaused && (
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-rule border-l-4 border-l-cobalt bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cobalt/10 text-cobalt">
                  <PauseCircle className="h-5 w-5" />
                </span>
                <div className="text-sm leading-relaxed text-ink/90">
                  <p className="font-semibold text-ink">
                    {allPaused
                      ? "Self-serve runs are paused. Live brand demos are available on request"
                      : "Some self-serve runs are paused. Live brand demos are available on request"}
                  </p>
                  <p className="mt-0.5 text-muted">
                    Automated tokens are paused to conserve AI compute credits. Book a quick video
                    walkthrough or email us and we will run any engine live on your brand.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <a
                  href={BOOK_HREF}
                  {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="btn btn-primary !py-2.5 text-xs"
                >
                  <Video className="h-3.5 w-3.5" />
                  Book video demo
                </a>
                <a
                  href={`mailto:${EMAIL}?subject=${encodeURIComponent("AI Lab Live Demo Request")}`}
                  className="btn btn-ghost !py-2.5 text-xs"
                >
                  <Mail className="h-3.5 w-3.5 text-cobalt" />
                  {EMAIL}
                </a>
              </div>
            </div>
          )}

          {/* PART 2: BRIDGING EDITORIAL HEADER + 2x2 INSTANT DIAGNOSTIC SANDBOXES */}
          <div id="sandboxes" className="mt-16 scroll-mt-20 border-t border-rule pt-14 sm:mt-20 sm:scroll-mt-24 sm:pt-18">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="eyebrow mb-3 text-cobalt">Live site &amp; ops diagnostics</p>
                <h2 className="display text-3xl text-ink sm:text-5xl">
                  Test your <span className="accent-serif">live stack</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  Always-on browser sandboxes with zero email gate — crawl your public docs, inspect raw cURL
                  SEO &amp; security headers against up to 10 competitors, or model your team&apos;s n8n &amp;
                  SupportOps ROI in seconds.
                </p>
              </div>
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                Unlimited free runs · No email
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
              {SANDBOXES.map((s, idx) => {
                const Icon = s.icon;
                const spanCls =
                  idx < 3
                    ? "lg:col-span-2"
                    : idx === SANDBOXES.length - 1 && SANDBOXES.length % 2 === 1
                      ? "md:col-span-2 lg:col-span-3"
                      : "lg:col-span-3";
                return (
                  <Reveal key={s.id} className={`h-full min-w-0 ${spanCls}`}>
                    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-2xl border border-rule bg-white shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-cobalt/35 hover:shadow-md">
                      {/* Dark Sapphire Gamified Visual Stage (Variation A) */}
                      <button
                        type="button"
                        onClick={() => openSandbox(s.id)}
                        aria-label={`Open ${s.title}`}
                        className="relative block w-full cursor-pointer overflow-hidden bg-[#091e47] px-3.5 py-3 text-left text-white focus:outline-none focus-visible:ring-3 focus-visible:ring-inset focus-visible:ring-flow-bright sm:px-6 sm:py-4"
                      >
                        <div
                          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${s.stageAccent} opacity-95`}
                          aria-hidden="true"
                        />
                        <div
                          className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55"
                          aria-hidden="true"
                        />

                        {/* HUD bar */}
                        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                            {s.badge}
                          </span>
                          <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                            <Zap className="h-3 w-3 text-amber-300" />
                            {s.time}
                          </span>
                        </div>

                        {/* Custom Interactive Visualization */}
                        <div className="relative z-10 mt-1 sm:mt-2">
                          <SandboxStageVisual id={s.id} />
                        </div>
                      </button>

                      {/* Card Body (No numbering, symmetrical single primary CTA) */}
                      <div className="flex flex-1 flex-col p-4 sm:p-6">
                        <div className="flex items-center gap-3 sm:gap-3.5">
                          <span
                            className={`relative inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br sm:h-12 sm:w-12 ${s.iconBg} ${s.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                          >
                            <Icon className="h-4.5 w-4.5 drop-shadow-sm sm:h-5 sm:w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase sm:text-[11px]">
                              {s.category}
                            </p>
                            <h3 className="mt-0.5 text-base leading-snug font-semibold tracking-tight text-ink sm:text-xl">
                              {s.title}
                            </h3>
                          </div>
                        </div>

                        <p className="mt-2.5 text-[13px] leading-relaxed text-muted sm:mt-3.5 sm:text-sm">{s.tagline}</p>

                        <div className="mt-3 flex flex-wrap gap-1.5 sm:mt-4">
                          {s.deliverables.map((d) => {
                            const PillIcon = d.icon;
                            return (
                              <span
                                key={d.label}
                                className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-2 py-0.5 text-[11px] font-medium text-ink/85 sm:gap-1.5 sm:px-2.5 sm:py-1 sm:text-xs"
                              >
                                <PillIcon className="h-3 w-3 text-cobalt sm:h-3.5 sm:w-3.5" />
                                {d.label}
                              </span>
                            );
                          })}
                        </div>

                        <div className="mt-auto space-y-3 pt-3.5 sm:space-y-4 sm:pt-5">
                          <p className="rounded-xl border-l-2 border-cobalt bg-paper-2/85 px-2.5 py-1.5 text-[11px] leading-snug text-ink/80 sm:px-3 sm:py-2 sm:text-xs">
                            <strong className="font-semibold text-cobalt">Done-for-you:</strong>{" "}
                            {s.doneForYou}
                          </p>
                          <button
                            type="button"
                            onClick={() => openSandbox(s.id)}
                            className="btn btn-primary w-full justify-center !py-2.5 text-[13px] sm:!py-3 sm:text-sm"
                          >
                            {s.cta}
                            <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                          </button>
                        </div>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>

          {/* PART 3: VERIFIED AGENT SKILLS & FREE PRODUCTION STARTER KITS */}
          <div
            id="starter-kit"
            className="mt-16 scroll-mt-20 border-t border-rule pt-14 sm:mt-20 sm:scroll-mt-24 sm:pt-18"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="eyebrow mb-3 text-cobalt">Open production kits · 4 verified agent skills</p>
                <h2 className="display text-3xl text-ink sm:text-5xl">
                  Inspect or deploy our <span className="accent-serif">free Agensi kits</span>
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  Prefer to look under the hood first? Grab our 4 security-scanned{" "}
                  <span className="font-mono text-xs font-semibold text-ink">SKILL.md</span> packages
                  on Agensi — compatible with Claude Code, Cursor, Codex, and 30+ AI coding agents.
                </p>
              </div>
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-800">
                <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                {AGENT_SKILL_KIT.marketplace} · 4 / 4 {AGENT_SKILL_KIT.trustBadge}
              </p>
            </div>

            <Reveal className="mt-8">
              <article className="group grid min-w-0 grid-cols-1 overflow-hidden rounded-3xl border border-rule bg-white shadow-sm transition-all duration-300 hover:border-cobalt/45 hover:shadow-[0_26px_54px_-24px_rgba(20,72,255,0.3)] lg:grid-cols-12">
                {/* Left / Top Sapphire HUD Package Stage */}
                <div className="relative flex min-w-0 flex-col justify-between overflow-hidden bg-[#091e47] p-5 text-white sm:p-7 lg:col-span-5">
                  <div
                    className="pointer-events-none absolute inset-0 bg-gradient-to-br from-[#1448ff]/40 via-[#0ea5e9]/25 to-[#10b981]/30 opacity-95"
                    aria-hidden="true"
                  />
                  <div
                    className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55"
                    aria-hidden="true"
                  />

                  <div className="relative z-10">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-emerald-200 uppercase">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                        {AGENT_SKILL_KIT.trustBadge}
                      </span>
                      <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                        {AGENT_SKILL_KIT.priceLabel} · {AGENT_SKILL_KIT.version}
                      </span>
                    </div>

                    {/* Package Tree HUD */}
                    <div className="mt-5 rounded-2xl border border-sky-300/20 bg-[#061533]/80 p-4 backdrop-blur-sm">
                      <div className="flex items-center justify-between gap-2 border-b border-white/10 pb-2.5">
                        <span className="font-mono text-[11px] font-semibold text-sky-200">
                          WHAT&apos;S INSIDE PACKAGE
                        </span>
                        <span className="font-mono text-[10px] text-slate-300">
                          7 files · 2 folders
                        </span>
                      </div>
                      <ul className="mt-3 space-y-1.5 font-mono text-xs text-slate-200">
                        {AGENT_SKILL_KIT.packageFiles.map((file) => (
                          <li key={file} className="flex min-w-0 items-center gap-2">
                            <FileText className="h-3.5 w-3.5 shrink-0 text-sky-300" />
                            <span className="truncate">{file}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="relative z-10 mt-5 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/15 bg-white/[0.06] px-3.5 py-2.5 text-[11px] text-sky-100">
                    <span className="font-medium">Works with 30+ AI coding agents</span>
                    <span className="font-mono text-[10px] text-sky-300">
                      Claude · Cursor · Codex · n8n
                    </span>
                  </div>
                </div>

                {/* Right / Bottom Crisp White Card Body */}
                <div className="flex min-w-0 flex-col justify-between p-5 sm:p-7 lg:col-span-7">
                  <div>
                    <div className="flex items-start gap-3.5">
                      <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1448ff] via-[#0ea5e9] to-[#10b981] text-white shadow-[0_10px_24px_-6px_rgba(20,72,255,0.5)] ring-1 ring-inset ring-white/30 sm:h-12 sm:w-12">
                        <Workflow className="h-5 w-5" />
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase sm:text-[11px]">
                          {AGENT_SKILL_KIT.marketplace} Marketplace · {AGENT_SKILL_KIT.category}
                        </p>
                        <h3 className="mt-0.5 text-xl leading-snug font-semibold tracking-tight text-ink sm:text-2xl">
                          {AGENT_SKILL_KIT.title}
                        </h3>
                      </div>
                    </div>

                    <p className="mt-3.5 text-sm leading-relaxed text-muted sm:text-[0.95rem]">
                      {AGENT_SKILL_KIT.tagline}
                    </p>

                    <ul className="mt-4 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      {AGENT_SKILL_KIT.highlights.map((item) => (
                        <li
                          key={item}
                          className="flex min-w-0 items-start gap-2 rounded-xl border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink/90"
                        >
                          <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
                          <span className="min-w-0">{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-6 space-y-4">
                    <p className="rounded-xl border-l-2 border-cobalt bg-paper-2/85 px-3 py-2 text-xs leading-relaxed text-ink/80">
                      <strong className="font-semibold text-cobalt">Done-for-you:</strong>{" "}
                      {AGENT_SKILL_KIT.doneForYou}
                    </p>

                    <div className="flex flex-wrap items-center gap-3">
                      <a
                        href={AGENT_SKILL_KIT.href}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="btn btn-primary"
                      >
                        {AGENT_SKILL_KIT.cta}
                        <ArrowUpRight className="h-4 w-4" />
                      </a>
                      <a
                        href={BOOK_HREF}
                        {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                        className="btn btn-ghost"
                      >
                        Book custom setup
                        <ArrowRight className="h-4 w-4 text-cobalt" />
                      </a>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>

            {/* Additional 3 Live Verified Agensi Kits */}
            <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-3">
              {AGENT_SKILL_KITS.slice(1).map((kit, idx) => {
                const KitIcon = idx === 0 ? ShieldCheck : idx === 1 ? Search : Bot;
                return (
                  <Reveal key={kit.href} delay={idx * 0.05}>
                    <article className="group flex h-full min-w-0 flex-col justify-between rounded-3xl border border-rule bg-white p-5 shadow-sm transition-all duration-300 hover:border-cobalt/45 hover:shadow-[0_22px_44px_-22px_rgba(20,72,255,0.28)] sm:p-6">
                      <div>
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            {kit.trustBadge}
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-muted">
                            Free · {kit.version}
                          </span>
                        </div>

                        <div className="mt-4 flex items-start gap-3">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1448ff] via-[#0ea5e9] to-[#10b981] text-white shadow-sm">
                            <KitIcon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0">
                            <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                              {kit.category}
                            </p>
                            <h3 className="mt-0.5 text-base leading-snug font-semibold text-ink">
                              {kit.title}
                            </h3>
                          </div>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-muted">{kit.tagline}</p>

                        <ul className="mt-4 space-y-1.5">
                          {kit.highlights.map((h) => (
                            <li key={h} className="flex items-start gap-2 text-xs font-medium text-ink/85">
                              <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
                              <span>{h}</span>
                            </li>
                          ))}
                        </ul>
                      </div>

                      <div className="mt-5 border-t border-rule pt-4">
                        <a
                          href={kit.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary w-full justify-center !py-2.5 text-[13px]"
                        >
                          {kit.cta}
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>

            {/* Subtle Agensi Partner / Affiliate Strip */}
            <Reveal delay={0.1} className="mt-6">
              <div className="flex flex-col items-start justify-between gap-4 rounded-2xl border border-cobalt/20 bg-paper-2/90 px-5 py-4 sm:flex-row sm:items-center sm:px-6">
                <div className="min-w-0">
                  <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                    Agensi Marketplace Partner
                  </p>
                  <p className="mt-0.5 text-sm text-ink/85">
                    Want to discover more open skills or publish your own{" "}
                    <span className="font-mono text-xs font-semibold text-ink">SKILL.md</span>{" "}
                    packages? Browse Agensi via our partner link.
                  </p>
                </div>
                <a
                  href={AGENSI_AFFILIATE_HREF}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  className="btn btn-ghost shrink-0 !py-2.5 text-[13px]"
                >
                  Explore Agensi Marketplace
                  <ArrowUpRight className="h-4 w-4 text-cobalt" />
                </a>
              </div>
            </Reveal>
          </div>

          {/* PART 4: LIVE APIFY STORE ACTORS & STANDBY MCP SERVERS */}
          <div
            id="mcp-servers"
            className="mt-16 scroll-mt-20 border-t border-rule pt-14 sm:mt-20 sm:scroll-mt-24 sm:pt-18"
          >
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div className="max-w-2xl">
                <p className="eyebrow mb-3 text-cobalt">
                  Cloud Actors &amp; Remote / Stdio MCP · 12 deterministic tools
                </p>
                <h2 className="display text-3xl text-ink sm:text-5xl">
                  Plug our <span className="accent-serif">Apify &amp; MCP servers</span> into your agents
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-muted sm:text-base">
                  Run our 4 open-source auditing and guardrail engines directly in the cloud on{" "}
                  <strong className="font-semibold text-ink">Apify Store</strong>, connect Claude Code,
                  Cursor, or n8n over Streamable HTTP{" "}
                  <span className="font-mono text-xs font-semibold text-ink">/mcp</span>, or run them
                  offline via GitHub <span className="font-mono text-xs font-semibold text-ink">stdio</span>.
                </p>
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <a
                  href={APIFY_PROFILE_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-cobalt/25 bg-cobalt/[0.07] px-3.5 py-1.5 font-mono text-xs font-semibold text-cobalt transition hover:bg-cobalt/[0.13]"
                >
                  <Server className="h-3.5 w-3.5" />
                  Apify Store · 4 Actors
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
                <a
                  href={GLAMA_AUTHOR_HREF}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-800 transition hover:bg-emerald-500/15"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                  Glama Verified MCP · 4 / 4
                  <ArrowUpRight className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-2">
              {APIFY_MCP_ACTORS.map((actor, idx) => {
                const ActorIcon =
                  actor.id === "seo-geo"
                    ? Search
                    : actor.id === "n8n-sec"
                      ? ShieldCheck
                      : actor.id === "supportops"
                        ? Bot
                        : Plane;
                const isCopied = copiedMcpId === actor.id;
                return (
                  <Reveal key={actor.id} delay={idx * 0.04}>
                    <article className="group flex h-full min-w-0 flex-col justify-between rounded-3xl border border-rule bg-white p-5 shadow-sm transition-all duration-300 hover:border-cobalt/45 hover:shadow-[0_22px_44px_-22px_rgba(20,72,255,0.28)] sm:p-6">
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                            Public · Standby /mcp
                          </span>
                          <span className="font-mono text-[10px] font-semibold text-muted">
                            {actor.pricingLabel}
                          </span>
                        </div>

                        <div className="mt-4 flex items-start gap-3">
                          <span className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-[#1448ff] via-[#0ea5e9] to-[#10b981] text-white shadow-sm sm:h-11 sm:w-11">
                            <ActorIcon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                              {actor.category}
                            </p>
                            <h3 className="mt-0.5 text-base leading-snug font-semibold text-ink sm:text-lg">
                              {actor.title}
                            </h3>
                          </div>
                        </div>

                        <p className="mt-3 text-sm leading-relaxed text-muted">{actor.tagline}</p>

                        <div className="mt-4 flex flex-wrap gap-1.5">
                          {actor.mcpTools.map((toolName) => (
                            <span
                              key={toolName}
                              className="inline-flex max-w-full items-center rounded-lg border border-rule bg-paper px-2 py-0.5 font-mono text-[11px] font-medium text-ink/85"
                            >
                              <span className="truncate">{toolName}()</span>
                            </span>
                          ))}
                        </div>

                        <div className="mt-4 flex min-w-0 items-center justify-between gap-2 rounded-xl border border-rule bg-paper-2/85 px-3 py-2">
                          <code className="min-w-0 flex-1 truncate font-mono text-[11px] text-ink/80">
                            {actor.mcpEndpoint}
                          </code>
                          <button
                            type="button"
                            onClick={() => {
                              if (navigator.clipboard?.writeText) {
                                void navigator.clipboard.writeText(actor.mcpEndpoint);
                                setCopiedMcpId(actor.id);
                                window.setTimeout(() => {
                                  setCopiedMcpId((cur) => (cur === actor.id ? null : cur));
                                }, 1800);
                              }
                            }}
                            aria-label={`Copy ${actor.title} MCP endpoint`}
                            className="inline-flex shrink-0 cursor-pointer items-center gap-1 rounded-lg border border-rule bg-white px-2 py-1 font-mono text-[10px] font-semibold text-cobalt transition hover:border-cobalt/40"
                          >
                            {isCopied ? (
                              <>
                                <Check className="h-3 w-3 text-emerald-600" />
                                Copied
                              </>
                            ) : (
                              <>
                                <Copy className="h-3 w-3" />
                                Copy /mcp
                              </>
                            )}
                          </button>
                        </div>
                      </div>

                      <div className="mt-5 flex flex-wrap items-center gap-2 border-t border-rule pt-4">
                        <a
                          href={actor.storeHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-primary flex-1 justify-center !py-2.5 text-[13px]"
                        >
                          Apify Store
                          <ArrowUpRight className="h-4 w-4" />
                        </a>
                        <a
                          href={actor.glamaHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost justify-center !py-2.5 text-[13px]"
                        >
                          Glama MCP
                          <ArrowUpRight className="h-4 w-4 text-cobalt" />
                        </a>
                        <a
                          href={actor.githubHref}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="btn btn-ghost justify-center !py-2.5 text-[13px]"
                        >
                          GitHub
                          <ArrowUpRight className="h-4 w-4 text-cobalt" />
                        </a>
                      </div>
                    </article>
                  </Reveal>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      <section className="border-t border-rule bg-paper-2 py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-3 text-cobalt">How done-for-you works</p>
          <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
            From live test to <span className="accent-serif">hands-off pipeline</span>
          </h2>
          <ol className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.step} className="card-light min-w-0 p-5 sm:p-6">
                <span className="inline-flex rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                  {s.step}
                </span>
                <h3 className="mt-3.5 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-sky-400/20 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] py-16 text-white on-dark sm:py-22">
        <div className="grid-bg-dark absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-sky-300">
              <Rocket className="h-4 w-4" />
              <span className="eyebrow">Ready when you are</span>
            </span>
            <h2 className="display mt-4 text-3xl sm:text-5xl">
              Want one of these <span className="accent-serif">running in your business</span>?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Tell us which workflow eats your week. We will scope it on a 30-minute call and show you how
              it plugs into the tools you already use.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href={`mailto:${EMAIL}`} className="btn btn-ghost-dark">
              <Workflow className="h-4 w-4" /> {EMAIL}
            </a>
          </div>
        </div>
      </section>

      {active === "reels" && (
        <Suspense fallback={null}>
          <ReelDemoModal open paused={statuses.reels === "paused"} onClose={close} />
        </Suspense>
      )}
      {active === "adpack" && (
        <Suspense fallback={null}>
          <AdPackDemoModal paused={statuses.adpack === "paused"} onClose={close} />
        </Suspense>
      )}
      {active === "sop" && (
        <Suspense fallback={null}>
          <SopDemoModal paused={statuses.sop === "paused"} onClose={close} />
        </Suspense>
      )}
      {kbOpen && (
        <Suspense fallback={null}>
          <KbDemoModal open={kbOpen} onClose={() => setKbOpen(false)} />
        </Suspense>
      )}
      {seoModal && (
        <Suspense fallback={null}>
          <SeoAuditDemoModal
            open={Boolean(seoModal)}
            initialTab={seoModal}
            onClose={() => setSeoModal(null)}
          />
        </Suspense>
      )}
      {kbAuditOpen && (
        <Suspense fallback={null}>
          <KbAuditDemoModal open={kbAuditOpen} onClose={() => setKbAuditOpen(false)} />
        </Suspense>
      )}
      {roiOpen && (
        <Suspense fallback={null}>
          <RoiCalculatorModal open={roiOpen} onClose={() => setRoiOpen(false)} />
        </Suspense>
      )}
      {linterOpen && (
        <Suspense fallback={null}>
          <N8nLinterModal open={linterOpen} onClose={() => setLinterOpen(false)} />
        </Suspense>
      )}
      {triageOpen && (
        <Suspense fallback={null}>
          <TicketTriageModal open={triageOpen} onClose={() => setTriageOpen(false)} />
        </Suspense>
      )}
      {wbrOpen && (
        <Suspense fallback={null}>
          <WbrGeneratorModal open={wbrOpen} onClose={() => setWbrOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
