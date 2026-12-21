import {
  Activity,
  ArrowRight,
  Bot,
  CheckCircle2,
  Code2,
  FileText,
  Gauge,
  Headset,
  Search,
  Sparkles,
  Webhook,
  Workflow,
  Zap,
} from "lucide-react";
import type { ServiceId } from "../content";

/**
 * AI-Lab / Radar tactile mini UI visuals for the 5 core services.
 * Rendered inside dark sapphire `#091e47` HUD card stages; elements subtly animate on `group-hover`.
 */
export function ServiceStageVisual({ id, compact = false }: { id: ServiceId; compact?: boolean }) {
  const heightClass = compact ? "h-24" : "h-28";

  if (id === "ai") {
    return (
      <div className={`relative z-10 mt-2 flex ${heightClass} items-center justify-center gap-2`}>
        <div className="flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-1">
          <Webhook className="h-3.5 w-3.5 text-cobalt" />
          <span>Trigger</span>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-sky-300 transition-transform duration-300 group-hover:translate-x-0.5" />
        <div className="flex items-center gap-1.5 rounded-2xl border-2 border-white/35 bg-gradient-to-br from-[#0066e6] via-[#0095ff] to-[#06b6d4] px-3 py-2 text-[11px] font-semibold text-white shadow-[0_12px_28px_-6px_rgba(0,149,255,0.65)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
          <Bot className="h-4 w-4 text-sky-100" />
          <span>n8n + AI Agent</span>
        </div>
      </div>
    );
  }

  if (id === "web") {
    return (
      <div className={`relative z-10 mt-2 flex ${heightClass} items-center justify-center gap-2.5`}>
        <div className="w-36 rounded-2xl border border-white/30 bg-white p-2.5 text-ink shadow-[0_14px_30px_-8px_rgba(6,182,212,0.45)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-[1.03]">
          <div className="flex items-center justify-between border-b border-rule pb-1.5">
            <div className="flex items-center gap-1">
              <span className="h-1.5 w-1.5 rounded-full bg-rose-400" />
              <span className="h-1.5 w-1.5 rounded-full bg-amber-400" />
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            </div>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
              99 VITALS
            </span>
          </div>
          <div className="mt-2 flex items-center gap-2">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cobalt/10 text-cobalt">
              <Code2 className="h-4 w-4" />
            </div>
            <div className="flex-1 space-y-1">
              <div className="h-2 w-16 rounded-full bg-ink/80" />
              <div className="h-1.5 w-11 rounded-full bg-cobalt/55" />
            </div>
          </div>
        </div>

        <div className="hidden items-center gap-1 rounded-xl border border-sky-300/35 bg-sky-500/20 px-2.5 py-1.5 text-[10px] font-semibold text-sky-100 backdrop-blur-sm transition-transform duration-300 group-hover:translate-x-1 sm:flex">
          <Sparkles className="h-3 w-3 text-sky-300" />
          <span>React + 3D</span>
        </div>
      </div>
    );
  }

  if (id === "kb") {
    return (
      <div className={`relative z-10 mt-2 flex ${heightClass} items-center justify-center gap-2`}>
        <div className="flex items-center gap-1.5 rounded-xl border border-sky-300/35 bg-sky-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm transition-transform duration-300 group-hover:-translate-x-1">
          <FileText className="h-3.5 w-3.5 text-sky-300" />
          <span>Release</span>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-sky-300 transition-transform duration-300 group-hover:translate-x-0.5" />
        <div className="w-34 rounded-2xl border border-white/30 bg-white p-2 text-ink shadow-[0_12px_28px_-6px_rgba(37,99,235,0.45)] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5">
          <div className="flex items-center justify-between border-b border-rule pb-1">
            <span className="font-mono text-[8px] font-bold text-ink">DOCS.MD</span>
            <span className="rounded bg-cobalt/12 px-1.5 py-0.5 font-mono text-[8px] font-bold text-cobalt">
              SYNCED
            </span>
          </div>
          <div className="mt-1.5 space-y-0.5">
            {["Verified taxonomy", "Auto-draft ready"].map((row) => (
              <div key={row} className="flex items-center gap-1 text-[9.5px] font-medium text-ink/85">
                <CheckCircle2 className="h-2.5 w-2.5 shrink-0 text-emerald-600" />
                <span className="truncate">{row}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (id === "cs") {
    return (
      <div className={`relative z-10 mt-2 flex ${heightClass} items-center justify-center gap-2`}>
        <div className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-1">
          <Headset className="h-3.5 w-3.5 text-emerald-600" />
          <span>Queue</span>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-emerald-300 transition-transform duration-300 group-hover:translate-x-0.5" />
        <div className="flex items-center gap-2 rounded-2xl border-2 border-white/30 bg-gradient-to-br from-[#10b981] via-[#0ea5e9] to-[#0077e6] px-3 py-2 text-white shadow-[0_12px_28px_-6px_rgba(16,185,129,0.5)] transition-transform duration-300 group-hover:translate-x-1 group-hover:scale-105">
          <Activity className="h-4 w-4 text-emerald-100" />
          <div className="text-left">
            <p className="font-mono text-[8.5px] font-bold tracking-wider text-emerald-100 uppercase">
              SLA TRIAGE
            </p>
            <p className="text-[11px] font-semibold leading-tight">Fast routing</p>
          </div>
        </div>
      </div>
    );
  }

  // seo
  return (
    <div className={`relative z-10 mt-2 flex ${heightClass} items-center justify-center gap-2.5`}>
      <div className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-1">
        <Search className="h-3.5 w-3.5 text-cobalt" />
        <span>Crawl OK</span>
      </div>
      <div className="w-32 rounded-2xl border border-white/30 bg-white p-2 text-ink shadow-[0_12px_28px_-6px_rgba(14,165,233,0.45)] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5">
        <div className="flex items-center justify-between border-b border-rule pb-1">
          <span className="font-mono text-[8px] font-bold text-ink">SCHEMA</span>
          <span className="inline-flex items-center gap-0.5 rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
            <Gauge className="h-2.5 w-2.5" /> 100
          </span>
        </div>
        <div className="mt-1.5 flex items-end gap-1">
          {[38, 55, 64, 78, 88, 100].map((h, i) => (
            <span
              key={i}
              className="flex-1 rounded-sm bg-gradient-to-t from-cobalt to-sky-400"
              style={{ height: `${Math.round((h / 100) * 18)}px` }}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

/**
 * AI-Lab-style HUD architecture stage for shipped projects on `/work` and Service Detail pages.
 */
export function ProjectStageVisual({ title }: { title: string }) {
  const t = title.toLowerCase();

  let left = "Guru KB";
  let mid = "Validator + AI";
  let right = "Internal Docs";
  let accent = "from-[#2563eb]/40 via-[#0ea5e9]/25 to-[#38bdf8]/25";

  if (t.includes("chatbot") || t.includes("support")) {
    left = "Customer Msg";
    mid = "n8n + OpenAI";
    right = "Answer / Slack";
    accent = "from-[#0066e6]/40 via-[#00b8ff]/25 to-[#10b981]/25";
  } else if (t.includes("slack")) {
    left = "Ticket Event";
    mid = "Docker + n8n";
    right = "Slack Action";
    accent = "from-[#06b6d4]/35 via-[#0ea5e9]/25 to-[#0066e6]/35";
  } else if (t.includes("dashboard") || t.includes("report")) {
    left = "ClickUp + Data";
    mid = "React + CI";
    right = "Live WBR KPIs";
    accent = "from-[#10b981]/35 via-[#0ea5e9]/25 to-[#0077e6]/30";
  } else if (t.includes("wandercheap") || t.includes("seo") || t.includes("travel")) {
    left = "Routes & Guides";
    mid = "Fast Web + Schema";
    right = "Organic Search";
    accent = "from-[#0ea5e9]/35 via-[#2563eb]/25 to-[#10b981]/25";
  }

  return (
    <div className="relative overflow-hidden bg-[#091e47] px-4 pb-4 pt-3.5 text-white sm:px-5">
      <div className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${accent} opacity-95`} aria-hidden="true" />
      <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55" aria-hidden="true" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-emerald-200 uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          Shipped architecture
        </span>
        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-100 backdrop-blur-sm">
          <Zap className="h-3 w-3 text-amber-300" />
          Production
        </span>
      </div>

      <div className="relative z-10 mt-3.5 flex flex-wrap items-center justify-center gap-1 py-2 sm:gap-2">
        <span className="whitespace-nowrap rounded-xl border border-white/25 bg-white/95 px-2 py-1 font-mono text-[9.5px] font-semibold text-ink shadow-md transition-transform duration-300 group-hover:-translate-x-0.5 sm:px-2.5 sm:py-1.5 sm:text-[10.5px]">
          {left}
        </span>
        <ArrowRight className="h-3 w-3 shrink-0 text-sky-300 sm:h-3.5 sm:w-3.5" />
        <span className="inline-flex items-center gap-1 whitespace-nowrap rounded-xl border border-sky-300/45 bg-gradient-to-r from-[#0066e6] to-[#0095ff] px-2.5 py-1 font-mono text-[9.5px] font-semibold text-white shadow-[0_10px_24px_-6px_rgba(0,149,255,0.65)] transition-transform duration-300 group-hover:scale-105 sm:gap-1.5 sm:px-3 sm:py-1.5 sm:text-[10.5px]">
          <Workflow className="h-3 w-3 text-sky-100 sm:h-3.5 sm:w-3.5" />
          {mid}
        </span>
        <ArrowRight className="h-3 w-3 shrink-0 text-emerald-300 sm:h-3.5 sm:w-3.5" />
        <span className="whitespace-nowrap rounded-xl border border-emerald-300/35 bg-emerald-500/20 px-2 py-1 font-mono text-[9.5px] font-semibold text-emerald-100 backdrop-blur-sm transition-transform duration-300 group-hover:translate-x-0.5 sm:px-2.5 sm:py-1.5 sm:text-[10.5px]">
          {right}
        </span>
      </div>
    </div>
  );
}
