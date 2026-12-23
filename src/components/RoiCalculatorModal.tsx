import { useState } from "react";
import {
  ArrowRight,
  Calculator,
  Check,
  CheckCircle2,
  Clock,
  DollarSign,
  Download,
  RotateCcw,
  Workflow,
} from "lucide-react";
import { Link } from "../lib/router";
import { downloadXlsx } from "../lib/xlsxExport";
import { LabModalShell } from "./LabModalShell";

type Preset = {
  label: string;
  tickets: number;
  tier1Pct: number;
  handleMin: number;
  opsHrsWeek: number;
  zapierTasks: number;
  hourlyRate: number;
};

const PRESETS: Preset[] = [
  {
    label: "Seed / SMB SaaS",
    tickets: 600,
    tier1Pct: 40,
    handleMin: 7,
    opsHrsWeek: 4,
    zapierTasks: 10000,
    hourlyRate: 28,
  },
  {
    label: "Scaling B2B Support",
    tickets: 2200,
    tier1Pct: 42,
    handleMin: 9,
    opsHrsWeek: 8,
    zapierTasks: 50000,
    hourlyRate: 35,
  },
  {
    label: "High-Volume Ops",
    tickets: 6500,
    tier1Pct: 45,
    handleMin: 8,
    opsHrsWeek: 15,
    zapierTasks: 100000,
    hourlyRate: 42,
  },
];

/** Approximate monthly Zapier Team/Pro bill vs. ~$25/mo self-hosted Docker + n8n VPS. */
function estimateZapierSavings(tasks: number): number {
  if (tasks <= 750) return 0;
  let zapierMonthly = 29;
  if (tasks <= 2000) zapierMonthly = 49;
  else if (tasks <= 5000) zapierMonthly = 103;
  else if (tasks <= 10000) zapierMonthly = 148;
  else if (tasks <= 25000) zapierMonthly = 298;
  else if (tasks <= 50000) zapierMonthly = 448;
  else if (tasks <= 100000) zapierMonthly = 733;
  else zapierMonthly = 1048;

  const selfHostedN8n = 25;
  return Math.max(0, zapierMonthly - selfHostedN8n);
}

export function RoiCalculatorModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [tickets, setTickets] = useState(1500);
  const [tier1Pct, setTier1Pct] = useState(40);
  const [handleMin, setHandleMin] = useState(8);
  const [opsHrsWeek, setOpsHrsWeek] = useState(6);
  const [zapierTasks, setZapierTasks] = useState(25000);
  const [hourlyRate, setHourlyRate] = useState(32);
  const [copied, setCopied] = useState(false);

  if (!open) return null;

  // Conservative operational assumptions (zero hype):
  // - 45% of repeatable Tier-1 questions resolved/auto-drafted via cleaned KB + docs-grounded AI
  // - 75% of weekly WBR CSV merging & manual Slack/ClickUp triage automated (aligned with 90m -> 10m case study)
  const tier1Tickets = Math.round(tickets * (tier1Pct / 100));
  const deflectedTickets = Math.round(tier1Tickets * 0.45);
  const deflectionHoursMo = Math.round((deflectedTickets * handleMin) / 60);
  const opsHoursSavedMo = Math.round(opsHrsWeek * 4.33 * 0.75);

  const totalHoursMo = deflectionHoursMo + opsHoursSavedMo;
  const laborValueMo = totalHoursMo * hourlyRate;
  const zapierSavingsMo = estimateZapierSavings(zapierTasks);
  const totalMonthlySavings = laborValueMo + zapierSavingsMo;
  const totalAnnualSavings = totalMonthlySavings * 12;

  const recommendations: { title: string; impact: string; path: string }[] = [];
  if (deflectionHoursMo >= opsHoursSavedMo) {
    recommendations.push({
      title: "Docs-Grounded AI Assistant + KB Cleanup",
      impact: `~${deflectionHoursMo} hrs/mo saved (${deflectedTickets.toLocaleString()} Tier-1 tickets deflected or pre-drafted)`,
      path: "/knowledge-base",
    });
  }
  recommendations.push({
    title: "Automated WBR Reporting & Slack Triage Flows",
    impact: `~${opsHoursSavedMo} hrs/mo reclaimed across Intercom/Zendesk, ClickUp & Google Sheets`,
    path: "/support-operations",
  });
  if (deflectionHoursMo < opsHoursSavedMo) {
    recommendations.push({
      title: "Docs-Grounded AI Assistant + KB Cleanup",
      impact: `~${deflectionHoursMo} hrs/mo saved (${deflectedTickets.toLocaleString()} Tier-1 tickets handled)`,
      path: "/knowledge-base",
    });
  }
  if (zapierSavingsMo >= 70) {
    recommendations.push({
      title: "Zapier → Containerized n8n Migration",
      impact: `~$${zapierSavingsMo.toLocaleString()}/mo lower automation software bill at ${zapierTasks.toLocaleString()} tasks`,
      path: "/ai-automations",
    });
  }

  const applyPreset = (p: Preset) => {
    setTickets(p.tickets);
    setTier1Pct(p.tier1Pct);
    setHandleMin(p.handleMin);
    setOpsHrsWeek(p.opsHrsWeek);
    setZapierTasks(p.zapierTasks);
    setHourlyRate(p.hourlyRate);
    setCopied(false);
  };

  const exportRoiExcel = () => {
    downloadXlsx("pixelflow-supportops-n8n-roi", [
      {
        name: "ROI Model & Savings",
        columns: [
          { header: "Category", width: 22 },
          { header: "Parameter / Metric", width: 38 },
          { header: "Value", width: 18 },
          { header: "Unit & Methodology Notes", width: 48 },
        ],
        rows: [
          [{ value: "Team Inputs", tone: "bold" as const }, "Monthly Support Tickets", tickets, "tickets / month"],
          ["Team Inputs", "Repeatable Tier-1 Share", `${tier1Pct}%`, `${tier1Tickets.toLocaleString()} repeatable Tier-1 tickets / month`],
          ["Team Inputs", "Average Handle Time (AHT)", handleMin, "minutes per Tier-1 ticket"],
          ["Team Inputs", "Manual WBR & Cross-Tool Ops", opsHrsWeek, "hours / week spent on CSV exports & triage syncs"],
          ["Team Inputs", "Monthly Zapier Tasks", zapierTasks, "tasks / month"],
          ["Team Inputs", "Loaded Team Hourly Cost", `$${hourlyRate}`, "USD / hour"],
          [{ value: "Projected Savings", tone: "bold" as const }, "Tier-1 Tickets Deflected (45% conservative)", deflectedTickets, "tickets / month answered via cleaned KB + grounded AI"],
          ["Projected Savings", "Support Hours Saved via KB + AI", deflectionHoursMo, "hours / month reclaimed"],
          ["Projected Savings", "Ops & WBR Hours Reclaimed (75% automated)", opsHoursSavedMo, "hours / month reclaimed across Intercom/Zendesk, ClickUp & Sheets"],
          ["Projected Savings", "Total Team Hours Reclaimed", totalHoursMo, "total hours / month"],
          ["Projected Savings", "Monthly Labor Value Reclaimed", `$${laborValueMo.toLocaleString()}`, `${totalHoursMo} hrs × $${hourlyRate}/hr`],
          ["Projected Savings", "Zapier -> Self-Hosted n8n Bill Savings", `$${zapierSavingsMo.toLocaleString()}`, "vs. ~$25/mo containerized Docker + n8n VPS"],
          [{ value: "Net Impact", tone: "accent" as const }, { value: "Estimated Monthly Net Impact", tone: "accent" as const }, { value: `$${totalMonthlySavings.toLocaleString()}`, tone: "pass" as const }, "USD / month combined labor + SaaS bill savings"],
          [{ value: "Net Impact", tone: "accent" as const }, { value: "Estimated Annual Net Impact", tone: "accent" as const }, { value: `$${totalAnnualSavings.toLocaleString()}`, tone: "pass" as const }, "USD / year conservative 12-month impact"],
        ],
      },
      {
        name: "Priority Blueprint",
        columns: [
          { header: "Priority", width: 14 },
          { header: "Recommended Pixelflow System", width: 38 },
          { header: "Projected Monthly Impact", width: 52 },
          { header: "Service URL", width: 36 },
        ],
        rows: recommendations.map((rec, idx) => [
          `PRIORITY 0${idx + 1}`,
          rec.title,
          rec.impact,
          `https://pixelflow.cloud${rec.path}`,
        ]),
      },
    ]);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <LabModalShell
      titleId="roi-calc-demo-title"
      title="SupportOps & n8n Automation ROI Calculator"
      subtitle="Conservative estimate of hours & SaaS spend saved across KB deflection, WBR reporting, and n8n"
      icon={Calculator}
      footerText="Want a 30-minute walkthrough mapping these exact workflows to your Intercom, Zendesk, or Slack stack?"
      onClose={onClose}
    >
      {/* Presets bar */}
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap items-center gap-1.5 text-xs">
          <span className="text-muted">Team profile:</span>
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              onClick={() => applyPreset(p)}
              className="rounded-full border border-rule bg-white px-2.5 py-1 text-[11px] font-semibold text-cobalt transition hover:border-cobalt"
            >
              {p.label}
            </button>
          ))}
        </div>
        <button
          type="button"
          onClick={() =>
            applyPreset({
              label: "Default",
              tickets: 1500,
              tier1Pct: 40,
              handleMin: 8,
              opsHrsWeek: 6,
              zapierTasks: 25000,
              hourlyRate: 32,
            })
          }
          className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
        >
          <RotateCcw className="h-3.5 w-3.5" /> Reset
        </button>
      </div>

      {/* Sliders + Live Output Grid */}
      <div className="mt-4 grid grid-cols-1 gap-5 lg:grid-cols-12">
        <div className="space-y-3.5 rounded-2xl border border-rule bg-white p-4 lg:col-span-7">
          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="roi-tickets" className="font-semibold text-ink">
                Monthly support tickets
              </label>
              <span className="font-mono font-bold text-cobalt">{tickets.toLocaleString()} / mo</span>
            </div>
            <input
              id="roi-tickets"
              type="range"
              min={100}
              max={10000}
              step={100}
              value={tickets}
              onChange={(e) => setTickets(Number(e.target.value))}
              className="mt-1.5 w-full accent-cobalt"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="roi-tier1" className="font-semibold text-ink">
                  Repeatable Tier-1 %
                </label>
                <span className="font-mono font-bold text-cobalt">{tier1Pct}%</span>
              </div>
              <input
                id="roi-tier1"
                type="range"
                min={15}
                max={70}
                step={5}
                value={tier1Pct}
                onChange={(e) => setTier1Pct(Number(e.target.value))}
                className="mt-1.5 w-full accent-cobalt"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="roi-aht" className="font-semibold text-ink">
                  Avg handle time
                </label>
                <span className="font-mono font-bold text-cobalt">{handleMin} min</span>
              </div>
              <input
                id="roi-aht"
                type="range"
                min={3}
                max={20}
                step={1}
                value={handleMin}
                onChange={(e) => setHandleMin(Number(e.target.value))}
                className="mt-1.5 w-full accent-cobalt"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs">
              <label htmlFor="roi-ops" className="font-semibold text-ink">
                Manual WBR reporting &amp; cross-tool ops
              </label>
              <span className="font-mono font-bold text-cobalt">{opsHrsWeek} hrs / week</span>
            </div>
            <input
              id="roi-ops"
              type="range"
              min={1}
              max={25}
              step={1}
              value={opsHrsWeek}
              onChange={(e) => setOpsHrsWeek(Number(e.target.value))}
              className="mt-1.5 w-full accent-cobalt"
            />
          </div>

          <div className="grid grid-cols-1 gap-3.5 sm:grid-cols-2">
            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="roi-zapier" className="font-semibold text-ink">
                  Monthly Zapier tasks
                </label>
                <span className="font-mono font-bold text-cobalt">{zapierTasks.toLocaleString()}</span>
              </div>
              <input
                id="roi-zapier"
                type="range"
                min={0}
                max={120000}
                step={2500}
                value={zapierTasks}
                onChange={(e) => setZapierTasks(Number(e.target.value))}
                className="mt-1.5 w-full accent-cobalt"
              />
            </div>

            <div>
              <div className="flex justify-between text-xs">
                <label htmlFor="roi-rate" className="font-semibold text-ink">
                  Loaded hourly cost
                </label>
                <span className="font-mono font-bold text-cobalt">${hourlyRate} / hr</span>
              </div>
              <input
                id="roi-rate"
                type="range"
                min={18}
                max={85}
                step={2}
                value={hourlyRate}
                onChange={(e) => setHourlyRate(Number(e.target.value))}
                className="mt-1.5 w-full accent-cobalt"
              />
            </div>
          </div>
        </div>

        {/* Live Output Panel */}
        <div className="flex flex-col justify-between rounded-2xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] p-5 text-white lg:col-span-5">
          <div>
            <span className="font-mono text-[10px] font-semibold tracking-wider text-sky-300 uppercase">
              Conservative Net Impact
            </span>
            <p className="mt-1.5 text-3xl font-bold tracking-tight text-white">
              ${totalMonthlySavings.toLocaleString()}
              <span className="text-sm font-normal text-slate-300"> / month</span>
            </p>
            <p className="mt-0.5 font-mono text-xs text-emerald-300">
              ~${totalAnnualSavings.toLocaleString()} / year reclaimed
            </p>

            <div className="mt-4 space-y-2.5 border-t border-white/15 pt-3.5 text-xs">
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <Clock className="h-3.5 w-3.5 text-sky-300" />
                  Team hours saved
                </span>
                <span className="font-mono font-semibold text-white">{totalHoursMo} hrs/mo</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <CheckCircle2 className="h-3.5 w-3.5 text-emerald-400" />
                  Tier-1 tickets deflected
                </span>
                <span className="font-mono font-semibold text-white">{deflectedTickets.toLocaleString()}/mo</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-slate-300">
                  <DollarSign className="h-3.5 w-3.5 text-amber-300" />
                  Zapier → n8n bill cut
                </span>
                <span className="font-mono font-semibold text-white">${zapierSavingsMo.toLocaleString()}/mo</span>
              </div>
            </div>
          </div>

          <div className="mt-5 flex flex-col gap-2">
            <button
              type="button"
              onClick={exportRoiExcel}
              className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20"
            >
              {copied ? <Check className="h-3.5 w-3.5 text-emerald-300" /> : <Download className="h-3.5 w-3.5" />}
              {copied ? "Exported .xlsx" : "Export Excel"}
            </button>
            <Link
              to="/contact"
              onClick={onClose}
              className="btn btn-primary w-full justify-center !py-2.5 text-xs"
            >
              Scope these workflows <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </div>

      {/* Priority Blueprint Recommendations */}
      <div className="mt-4 rounded-2xl border border-rule bg-white p-4">
        <p className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
          Highest-Leverage Blueprint for Your Numbers
        </p>
        <div className="mt-2.5 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {recommendations.slice(0, 3).map((rec, i) => (
            <Link
              key={rec.title}
              to={rec.path}
              onClick={onClose}
              className="group rounded-xl border border-rule bg-paper p-3 transition hover:border-cobalt"
            >
              <div className="flex items-center justify-between">
                <span className="rounded bg-cobalt/10 px-1.5 py-0.5 font-mono text-[10px] font-bold text-cobalt">
                  PRIORITY 0{i + 1}
                </span>
                <Workflow className="h-3.5 w-3.5 text-muted transition group-hover:text-cobalt" />
              </div>
              <p className="mt-2 text-xs font-semibold leading-snug text-ink group-hover:text-cobalt">
                {rec.title}
              </p>
              <p className="mt-1 text-[11px] leading-relaxed text-muted">{rec.impact}</p>
            </Link>
          ))}
        </div>
      </div>

      <p className="mt-4 text-[11px] leading-relaxed text-muted">
        Model assumes a conservative 45% grounded deflection rate on repeatable Tier-1 FAQs (not total queue volume),
        75% time reduction on recurring WBR/triage syncs, and ~$25/mo containerized n8n infrastructure.
      </p>
    </LabModalShell>
  );
}
