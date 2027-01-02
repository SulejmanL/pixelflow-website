import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Sparkles,
  Zap,
} from "lucide-react";
import { Link } from "../lib/router";

type ScenarioId = "support" | "docs" | "creative";

type Scenario = {
  id: ScenarioId;
  code: string;
  label: string;
  servicePath: string;
  serviceLabel: string;
  manual: {
    headline: string;
    steps: [string, string, string];
    pain: string;
    latency: string;
  };
  flowing: {
    headline: string;
    steps: [string, string, string];
    outcome: string;
    speed: string;
  };
};

const SCENARIOS: Scenario[] = [
  {
    id: "support",
    code: "01",
    label: "Support & Ops Triage",
    servicePath: "/ai-automations",
    serviceLabel: "AI Automations",
    manual: {
      headline: "Repetitive ticket triage across disconnected tabs",
      steps: ["Inbox queue piles up", "Copy-paste from old docs", "Slow Slack escalation"],
      pain: "Hours lost weekly to tier-1 repeats & context switching",
      latency: "Manual · 15–45 min / ticket",
    },
    flowing: {
      headline: "Grounded AI assistant + automated human escalation",
      steps: ["Webhook / Helpdesk trigger", "n8n + Docs-grounded AI", "Instant answer or rich Slack hand-off"],
      outcome: "Consistent answers grounded in your verified KB with full context logs",
      speed: "Flowing · < 10 sec response",
    },
  },
  {
    id: "docs",
    code: "02",
    label: "Knowledge Base Sync",
    servicePath: "/knowledge-base",
    serviceLabel: "Knowledge Base Systems",
    manual: {
      headline: "Product ships Friday while docs stay outdated for months",
      steps: ["Dev ships in Slack / GitHub", "Support chases product team", "Stale articles create tickets"],
      pain: "Customers & agents stop trusting the Help Center",
      latency: "Manual · Weeks behind release",
    },
    flowing: {
      headline: "Release notes automatically drafted into KB cards",
      steps: ["Release post in Slack", "AI SOP & taxonomy formatter", "1-click review & publish"],
      outcome: "Clean, search-ready documentation that keeps pace with every release",
      speed: "Flowing · Draft ready in ~15 sec",
    },
  },
  {
    id: "creative",
    code: "03",
    label: "Creative & Web Growth",
    servicePath: "/ai-lab",
    serviceLabel: "Try in AI Lab",
    manual: {
      headline: "Slow creative production & heavy template websites",
      steps: ["Plain product photo sits idle", "Manual editing & copywriting", "Bloated slow landing pages"],
      pain: "Campaigns stall waiting on assets and technical SEO fixes",
      latency: "Manual · Days per campaign",
    },
    flowing: {
      headline: "Automated ad packs, Reels & 99-Vitals React pages",
      steps: ["URL or product photo input", "AI Reels / Ad Pack pipeline", "Fast schema-ready web launch"],
      outcome: "Studio creatives, vertical video and technical SEO wired to convert",
      speed: "Flowing · ~90 sec per asset pack",
    },
  },
];

/**
 * Tactile B2B "Telemetry & Playground" gamification module:
 * Lets visitors flip any real operational bottleneck from Manual -> Flowing.
 */
export function FlowComparisonWidget() {
  const [scenarioId, setScenarioId] = useState<ScenarioId>("support");
  const [mode, setMode] = useState<"manual" | "flowing">("flowing");

  const current = SCENARIOS.find((s) => s.id === scenarioId) ?? SCENARIOS[0];
  const isFlowing = mode === "flowing";

  return (
    <div className="mt-12 overflow-hidden rounded-3xl border border-rule bg-white shadow-sm sm:mt-16">
      {/* Top Sapphire HUD Console Header */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#091e47] via-[#0c2757] to-[#081b3d] px-5 py-5 text-white sm:px-8 sm:py-6">
        <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55" aria-hidden="true" />
        <div className="relative z-10 flex flex-col gap-4 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-400/15 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-sky-200 uppercase">
              <Sparkles className="h-3 w-3 text-sky-300" />
              Interactive workflow simulator
            </span>
            <h3 className="display mt-2.5 text-2xl sm:text-3xl">
              Flip the bottleneck from manual to <span className="accent-serif">flowing</span>
            </h3>
          </div>

          {/* Gamified Manual <-> Flowing Toggle Switch (50/50 full-width on mobile, inline pill on desktop) */}
          <div
            className="grid w-full grid-cols-2 rounded-full border border-white/20 bg-[#061431]/85 p-1 backdrop-blur-md sm:inline-flex sm:w-auto sm:self-start lg:self-auto"
            role="group"
            aria-label="Workflow state toggle"
          >
            <button
              type="button"
              onClick={() => setMode("manual")}
              aria-pressed={!isFlowing}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-2 font-mono text-[10.5px] font-semibold transition-all sm:px-4 sm:py-1.5 sm:text-xs ${
                !isFlowing
                  ? "bg-amber-400 text-ink shadow-sm"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Clock className="h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="hidden sm:inline">1. </span>Manual state
              </span>
            </button>
            <button
              type="button"
              onClick={() => setMode("flowing")}
              aria-pressed={isFlowing}
              className={`inline-flex cursor-pointer items-center justify-center gap-1.5 whitespace-nowrap rounded-full px-2 py-2 font-mono text-[10.5px] font-semibold transition-all sm:px-4 sm:py-1.5 sm:text-xs ${
                isFlowing
                  ? "bg-gradient-to-r from-[#0066e6] to-[#00b8ff] text-white shadow-[0_6px_20px_-4px_rgba(0,184,255,0.65)]"
                  : "text-slate-300 hover:text-white"
              }`}
            >
              <Zap className="h-3.5 w-3.5 shrink-0" />
              <span>
                <span className="hidden sm:inline">2. </span>Flowing system
              </span>
            </button>
          </div>
        </div>

        {/* Scenario selector pills (swipeable single row on mobile) */}
        <div
          className="relative z-10 -mx-5 mt-5 flex flex-nowrap gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="tablist"
          aria-label="Workflow scenarios"
        >
          {SCENARIOS.map((s) => {
            const active = s.id === scenarioId;
            return (
              <button
                key={s.id}
                id={`flow-tab-${s.id}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="flow-scenario-panel"
                onClick={() => setScenarioId(s.id)}
                className={`shrink-0 cursor-pointer whitespace-nowrap rounded-xl border px-3.5 py-1.5 font-mono text-xs font-semibold transition-all ${
                  active
                    ? "border-white bg-white text-ink shadow-sm"
                    : "border-white/18 bg-white/8 text-sky-100 hover:border-sky-300/50 hover:bg-white/14"
                }`}
              >
                <span className={active ? "text-cobalt" : "text-sky-300"}>{s.code}</span> · {s.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Crisp White Telemetry Body */}
      <div
        id="flow-scenario-panel"
        role="tabpanel"
        aria-labelledby={`flow-tab-${scenarioId}`}
        className="p-5 sm:p-8"
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <p className="eyebrow text-cobalt">
              {isFlowing ? "Automated Pixelflow architecture" : "Typical manual bottleneck"}
            </p>
            <h4 className="mt-1 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
              {isFlowing ? current.flowing.headline : current.manual.headline}
            </h4>
          </div>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-xs font-semibold ${
              isFlowing
                ? "border-emerald-500/30 bg-emerald-500/10 text-emerald-800"
                : "border-amber-400/50 bg-amber-50 text-amber-800"
            }`}
          >
            {isFlowing ? (
              <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <AlertTriangle className="h-3.5 w-3.5 text-amber-600" />
            )}
            {isFlowing ? current.flowing.speed : current.manual.latency}
          </span>
        </div>

        {/* 3-Node Pipeline Visualization */}
        <ol className="mt-6 grid grid-cols-1 gap-3 md:grid-cols-3">
          {(isFlowing ? current.flowing.steps : current.manual.steps).map((step, idx) => (
            <li
              key={step}
              className={`relative flex min-w-0 items-center gap-3 rounded-2xl border p-4 transition-all ${
                isFlowing
                  ? "border-cobalt/25 bg-gradient-to-br from-cobalt/[0.05] to-sky-400/[0.05]"
                  : "border-rule bg-paper"
              }`}
            >
              <span
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl font-mono text-xs font-bold ${
                  isFlowing
                    ? "bg-cobalt text-white shadow-[0_6px_16px_-4px_rgba(0,112,224,0.5)]"
                    : "border border-rule bg-white text-muted"
                }`}
              >
                0{idx + 1}
              </span>
              <span className="text-sm font-semibold text-ink">{step}</span>
            </li>
          ))}
        </ol>

        {/* Bottom Summary & Action Bar */}
        <div className="mt-6 flex flex-col justify-between gap-4 rounded-2xl border border-rule bg-paper px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
          <p className="text-sm text-ink/90">
            <strong className={isFlowing ? "font-semibold text-cobalt" : "font-semibold text-amber-800"}>
              {isFlowing ? "Result:" : "Bottleneck:"}
            </strong>{" "}
            {isFlowing ? current.flowing.outcome : current.manual.pain}
          </p>

          {isFlowing ? (
            <Link
              to={current.servicePath}
              className="inline-flex shrink-0 items-center gap-1.5 font-semibold text-sm text-cobalt hover:underline"
            >
              {current.serviceLabel} <ArrowRight className="h-4 w-4" />
            </Link>
          ) : (
            <button
              type="button"
              onClick={() => setMode("flowing")}
              className="inline-flex shrink-0 cursor-pointer items-center gap-1.5 rounded-full bg-cobalt px-4 py-1.5 text-xs font-semibold text-white shadow-sm transition hover:bg-cobalt-deep"
            >
              <Zap className="h-3.5 w-3.5" /> Switch to Flowing
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
