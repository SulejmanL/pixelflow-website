import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  BarChart3,
  Check,
  CheckCircle2,
  Copy,
  Download,
  FileSpreadsheet,
  ShieldCheck,
  Sparkles,
  TrendingDown,
  TrendingUp,
  Upload,
} from "lucide-react";
import { Link } from "../lib/router";
import {
  analyzeWbrCsv,
  generatePresetCsv,
  type WbrPresetId,
  type WbrReport,
} from "../lib/wbrCsvEngine";
import { downloadXlsx } from "../lib/xlsxExport";
import { LabModalShell } from "./LabModalShell";

type ViewTab = "executive" | "sla" | "drivers";

export function WbrGeneratorModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const initial = generatePresetCsv("release-regression");
  const [csvText, setCsvText] = useState(initial.csv);
  const [report, setReport] = useState<WbrReport>(() =>
    analyzeWbrCsv(initial.csv, { datasetLabel: initial.label }),
  );
  const [activePreset, setActivePreset] = useState<WbrPresetId | "custom">("release-regression");
  const [tab, setTab] = useState<ViewTab>("executive");
  const [error, setError] = useState<string | null>(null);
  const [copiedKey, setCopiedKey] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const selectPreset = (id: WbrPresetId) => {
    const sample = generatePresetCsv(id);
    setActivePreset(id);
    setCsvText(sample.csv);
    setError(null);
    setReport(analyzeWbrCsv(sample.csv, { datasetLabel: sample.label }));
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 10 * 1024 * 1024) {
      setError("CSV exceeds 10 MB browser limit. Filter to the last 14–30 days first.");
      return;
    }
    try {
      const text = await file.text();
      const analyzed = analyzeWbrCsv(text, { datasetLabel: file.name.replace(/\.csv$/i, "") });
      setCsvText(text);
      setActivePreset("custom");
      setError(null);
      setReport(analyzed);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not parse that CSV file.");
    }
  };

  const handleDownloadSampleCsv = () => {
    const blob = new Blob([csvText], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "pixelflow-sample-tickets.csv";
    a.click();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopyMarkdown = async () => {
    try {
      await navigator.clipboard.writeText(report.markdownBrief);
      setCopiedKey("md");
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      /* ignore */
    }
  };

  const handleExportExcel = () => {
    downloadXlsx(`pixelflow-wbr-${report.datasetLabel}`, [
      {
        name: "Executive WBR Summary",
        columns: [
          { header: "Metric Group", width: 24 },
          { header: "KPI", width: 36 },
          { header: "Current Value", width: 22 },
          { header: "Benchmark / WoW Context", width: 48 },
        ],
        rows: [
          [{ value: "Volume", tone: "bold" }, "Total Tickets Analyzed", report.totalTickets, report.wow.hasTwoPeriods ? `WoW: ${report.wow.previousCount} -> ${report.wow.currentCount} (${report.wow.volumeDeltaPct >= 0 ? "+" : ""}${report.wow.volumeDeltaPct}%)` : "Single period export"],
          ["Volume", "Resolved Tickets", `${report.resolvedCount} (${report.resolutionRatePct}%)`, `${report.openBacklogCount} open backlog (${report.agingOver24h} >24h · ${report.agingOver72h} >72h)`],
          [{ value: "Speed", tone: "bold" }, "First Response Time (Median P50)", `${report.p50FrtMin} min`, report.wow.hasTwoPeriods ? `WoW delta: ${report.wow.frtDeltaMin >= 0 ? "+" : ""}${report.wow.frtDeltaMin} min` : "Median resists outlier skew"],
          ["Speed", "First Response Time (Tail P90)", `${report.p90FrtMin} min`, "Worst 10% customer wait threshold"],
          ["Speed", "Time to Resolution (Median P50)", `${report.p50TtrHrs} hrs`, `P90 Resolution: ${report.p90TtrHrs} hrs`],
          [{ value: "Quality & SLA", tone: "bold" }, "FRT SLA Attainment", { value: `${report.overallSlaPct}%`, tone: report.overallSlaPct >= 90 ? "pass" : report.overallSlaPct >= 80 ? "warn" : "fail" }, `${report.totalSlaBreaches} total SLA breaches across P1–P4`],
          ["Quality & SLA", "Customer Satisfaction (CSAT)", report.csatPct !== null ? `${report.csatPct}%` : "N/A", `${report.csatResponses} rated tickets`],
        ],
      },
      {
        name: "Priority & SLA Matrix",
        columns: [
          { header: "Priority", width: 12 },
          { header: "SLA Target (min)", width: 18 },
          { header: "Tickets", width: 14 },
          { header: "Share %", width: 14 },
          { header: "FRT P50 (min)", width: 16 },
          { header: "FRT P90 (min)", width: 16 },
          { header: "SLA Breaches", width: 16 },
          { header: "SLA Attainment", width: 18 },
        ],
        rows: report.byPriority.map((p) => [
          { value: p.priority, tone: "bold" },
          p.slaTargetMin,
          p.count,
          `${p.sharePct}%`,
          p.p50FrtMin,
          p.p90FrtMin,
          p.slaBreachCount,
          {
            value: `${p.slaAttainmentPct}%`,
            tone: p.slaAttainmentPct >= 92 ? "pass" : p.slaAttainmentPct >= 80 ? "warn" : "fail",
          },
        ]),
      },
      {
        name: "Top Ticket Drivers",
        columns: [
          { header: "Category / Tag", width: 28 },
          { header: "Tickets", width: 14 },
          { header: "Queue Share", width: 15 },
          { header: "P50 FRT (min)", width: 16 },
          { header: "P50 TTR (hrs)", width: 16 },
          { header: "SLA Breaches", width: 15 },
          { header: "AI / KB Deflection Candidate", width: 26 },
          { header: "Est. Monthly Hrs Reclaimed", width: 24 },
        ],
        rows: report.topDrivers.map((d) => [
          d.tag,
          d.count,
          `${d.sharePct}%`,
          d.p50FrtMin,
          d.p50TtrHrs,
          d.slaBreaches,
          { value: d.isTier1Candidate ? "PASS" : "MANUAL / TIER-2", tone: d.isTier1Candidate ? "pass" : "default" },
          d.estMonthlyHoursSaved,
        ]),
      },
      {
        name: "Executive Narrative",
        columns: [
          { header: "Section", width: 22 },
          { header: "WBR Takeaway", width: 76 },
        ],
        rows: [
          ...report.narrative.wins.map((w) => [{ value: "WIN", tone: "pass" as const }, w]),
          ...report.narrative.risks.map((r) => [{ value: "QUEUE RISK", tone: "warn" as const }, r]),
          ...report.narrative.actions.map((a) => [{ value: "NEXT ACTION", tone: "accent" as const }, a]),
        ],
      },
    ]);
    setCopiedKey("xlsx");
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  return (
    <LabModalShell
      titleId="wbr-generator-modal-title"
      title="SupportOps WBR CSV → Executive Report Generator"
      subtitle="Drop an Intercom, Zendesk, or Jira CSV to compute P50/P90 FRT, SLA attainment, WoW trends & a multi-sheet .xlsx WBR"
      icon={BarChart3}
      footerText="Want this running automatically every Monday morning across Intercom, ClickUp, and Google Sheets?"
      onClose={onClose}
    >
      {/* Privacy & Upload Bar */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <strong>100% browser-local:</strong> customer ticket CSVs never leave your device.
        </span>
        <div className="flex flex-wrap items-center gap-2">
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,text/csv"
            onChange={handleFileUpload}
            className="hidden"
          />
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-cobalt/35 bg-white px-3 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
          >
            <Upload className="h-3.5 w-3.5" /> Upload ticket .csv
          </button>
          <button
            type="button"
            onClick={handleDownloadSampleCsv}
            className="inline-flex items-center gap-1 rounded-xl border border-rule bg-white px-2.5 py-1.5 text-[11px] font-semibold text-ink/80 hover:border-cobalt"
          >
            <FileSpreadsheet className="h-3.5 w-3.5 text-cobalt" /> Sample .csv
          </button>
        </div>
      </div>

      {/* Dataset Presets */}
      <div className="mt-3 flex flex-wrap items-center justify-between gap-2 text-xs">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="text-muted">Sample queue:</span>
          {(
            [
              ["release-regression", "Release Bug Spike (170)"],
              ["healthy-saas", "Healthy B2B Week (140)"],
              ["tier1-backlog", "Tier-1 Deflection Opp (155)"],
            ] as const
          ).map(([id, label]) => (
            <button
              key={id}
              type="button"
              onClick={() => selectPreset(id)}
              className={`rounded-full border px-2.5 py-1 text-[11px] font-semibold transition ${
                activePreset === id
                  ? "border-cobalt bg-cobalt text-white"
                  : "border-rule bg-white text-ink/80 hover:border-cobalt"
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={handleCopyMarkdown}
            className="inline-flex items-center gap-1 rounded-xl border border-rule bg-white px-2.5 py-1.5 text-xs font-semibold text-ink hover:border-cobalt"
          >
            {copiedKey === "md" ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Copy className="h-3.5 w-3.5 text-cobalt" />
            )}
            {copiedKey === "md" ? "Copied WBR" : "Copy Slack / Notion WBR"}
          </button>
          <button
            type="button"
            onClick={handleExportExcel}
            className="btn btn-primary !px-3.5 !py-1.5 text-xs"
          >
            {copiedKey === "xlsx" ? (
              <Check className="h-3.5 w-3.5" />
            ) : (
              <Download className="h-3.5 w-3.5" />
            )}
            {copiedKey === "xlsx" ? "Exported .xlsx" : "Export 4-Sheet .xlsx"}
          </button>
        </div>
      </div>

      {error && (
        <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-800">
          {error}
        </p>
      )}

      {/* KPI Telemetry Strip */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-rule bg-white p-3">
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">TICKET VOLUME</span>
          <p className="mt-1 font-mono text-xl font-extrabold text-ink">{report.totalTickets}</p>
          {report.wow.hasTwoPeriods ? (
            <p
              className={`mt-0.5 inline-flex items-center gap-1 font-mono text-[10px] font-semibold ${
                report.wow.volumeDeltaPct > 15 ? "text-amber-700" : "text-emerald-700"
              }`}
            >
              {report.wow.volumeDeltaPct >= 0 ? (
                <TrendingUp className="h-3 w-3" />
              ) : (
                <TrendingDown className="h-3 w-3" />
              )}
              {report.wow.volumeDeltaPct >= 0 ? "+" : ""}
              {report.wow.volumeDeltaPct}% WoW
            </p>
          ) : (
            <p className="mt-0.5 font-mono text-[10px] text-muted">{report.resolutionRatePct}% resolved</p>
          )}
        </div>

        <div className="rounded-2xl border border-rule bg-white p-3">
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">FRT (P50 / P90)</span>
          <p className="mt-1 font-mono text-xl font-extrabold text-ink">
            {report.p50FrtMin}m{" "}
            <span className="text-xs font-semibold text-muted">/ {report.p90FrtMin}m</span>
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-muted">
            TTR P50 {report.p50TtrHrs}h · P90 {report.p90TtrHrs}h
          </p>
        </div>

        <div className="rounded-2xl border border-rule bg-white p-3">
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">FRT SLA ATTAINMENT</span>
          <p
            className={`mt-1 font-mono text-xl font-extrabold ${
              report.overallSlaPct >= 90
                ? "text-emerald-600"
                : report.overallSlaPct >= 80
                  ? "text-amber-600"
                  : "text-rose-600"
            }`}
          >
            {report.overallSlaPct}%
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-muted">
            {report.totalSlaBreaches} breach{report.totalSlaBreaches === 1 ? "" : "es"}
          </p>
        </div>

        <div className="rounded-2xl border border-rule bg-white p-3">
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">CSAT &amp; BACKLOG</span>
          <p className="mt-1 font-mono text-xl font-extrabold text-ink">
            {report.csatPct !== null ? `${report.csatPct}%` : "—"}
          </p>
          <p className="mt-0.5 font-mono text-[10px] text-muted">
            {report.openBacklogCount} open ({report.agingOver24h} &gt;24h)
          </p>
        </div>
      </div>

      {/* View Switcher Tabs */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        {(
          [
            ["executive", "Executive WBR Brief (3×3)"],
            ["sla", "Priority & SLA Matrix"],
            ["drivers", `Pareto Drivers & AI Deflection (${report.topDrivers.length})`],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => setTab(id)}
            className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
              tab === id
                ? "border-cobalt bg-cobalt text-white"
                : "border-rule bg-white text-ink/80 hover:border-cobalt"
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {/* Tab Body */}
      <div className="mt-3">
        {tab === "executive" && (
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
            <div className="rounded-2xl border border-emerald-500/25 bg-white p-4">
              <p className="font-mono text-[10px] font-bold text-emerald-700 uppercase">3 Key Wins</p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink/90">
                {report.narrative.wins.map((w, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                    <span>{w}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-500/30 bg-white p-4">
              <p className="font-mono text-[10px] font-bold text-amber-800 uppercase">3 Queue Risks</p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink/90">
                {report.narrative.risks.map((r, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                    <span>{r}</span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-cobalt/25 bg-white p-4">
              <p className="font-mono text-[10px] font-bold text-cobalt uppercase">3 Next-Week Actions</p>
              <ul className="mt-2.5 space-y-2 text-xs leading-relaxed text-ink/90">
                {report.narrative.actions.map((a, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
                    <span>{a}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}

        {tab === "sla" && (
          <div className="overflow-x-auto rounded-2xl border border-rule bg-white">
            <table className="w-full min-w-[520px] text-left text-xs">
              <thead className="border-b border-rule bg-paper font-mono text-[10px] text-muted uppercase">
                <tr>
                  <th className="px-3.5 py-2.5">Priority</th>
                  <th className="px-3.5 py-2.5">Target</th>
                  <th className="px-3.5 py-2.5">Tickets</th>
                  <th className="px-3.5 py-2.5">FRT P50</th>
                  <th className="px-3.5 py-2.5">FRT P90</th>
                  <th className="px-3.5 py-2.5">Breaches</th>
                  <th className="px-3.5 py-2.5 text-right">Attainment</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {report.byPriority.map((row) => (
                  <tr key={row.priority}>
                    <td className="px-3.5 py-2.5 font-mono font-bold text-ink">{row.priority}</td>
                    <td className="px-3.5 py-2.5 font-mono text-muted">{row.slaTargetMin}m</td>
                    <td className="px-3.5 py-2.5 font-mono">
                      {row.count} <span className="text-muted">({row.sharePct}%)</span>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono">{row.p50FrtMin}m</td>
                    <td className="px-3.5 py-2.5 font-mono">{row.p90FrtMin}m</td>
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-rose-600">
                      {row.slaBreachCount}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-mono font-bold">
                      <span
                        className={`rounded-full px-2 py-0.5 text-[11px] ${
                          row.slaAttainmentPct >= 92
                            ? "bg-emerald-500/12 text-emerald-800"
                            : row.slaAttainmentPct >= 80
                              ? "bg-amber-500/15 text-amber-800"
                              : "bg-rose-500/12 text-rose-800"
                        }`}
                      >
                        {row.slaAttainmentPct}%
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {tab === "drivers" && (
          <div className="overflow-x-auto rounded-2xl border border-rule bg-white">
            <table className="w-full min-w-[560px] text-left text-xs">
              <thead className="border-b border-rule bg-paper font-mono text-[10px] text-muted uppercase">
                <tr>
                  <th className="px-3.5 py-2.5">Tag / Driver</th>
                  <th className="px-3.5 py-2.5">Volume</th>
                  <th className="px-3.5 py-2.5">FRT P50</th>
                  <th className="px-3.5 py-2.5">TTR P50</th>
                  <th className="px-3.5 py-2.5">Tier-1 AI / KB Fit</th>
                  <th className="px-3.5 py-2.5 text-right">Est. Saved</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-rule">
                {report.topDrivers.map((d) => (
                  <tr key={d.tag}>
                    <td className="px-3.5 py-2.5 font-mono font-semibold text-ink">{d.tag}</td>
                    <td className="px-3.5 py-2.5 font-mono">
                      {d.count} <span className="text-muted">({d.sharePct}%)</span>
                    </td>
                    <td className="px-3.5 py-2.5 font-mono">{d.p50FrtMin}m</td>
                    <td className="px-3.5 py-2.5 font-mono">{d.p50TtrHrs}h</td>
                    <td className="px-3.5 py-2.5">
                      {d.isTier1Candidate ? (
                        <span className="rounded bg-emerald-500/12 px-2 py-0.5 font-mono text-[10px] font-bold text-emerald-800">
                          HIGH DEFLECTION FIT
                        </span>
                      ) : (
                        <span className="font-mono text-[10px] text-muted">TIER-2 / ENG</span>
                      )}
                    </td>
                    <td className="px-3.5 py-2.5 text-right font-mono font-semibold text-cobalt">
                      {d.estMonthlyHoursSaved > 0 ? `~${d.estMonthlyHoursSaved} hrs/mo` : "—"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Case Study Conversion Footer Strip */}
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] p-4 text-white sm:flex-row sm:items-center">
        <div className="min-w-0 text-xs">
          <p className="font-mono text-[10px] font-semibold text-sky-300 uppercase">
            Shipped Production Case Study · 90 min → &lt;10 min WBR Prep
          </p>
          <p className="mt-1 font-medium text-white">
            We replace manual Monday CSV merging with live Intercom + ClickUp + Google Sheets n8n pipelines
            and unified React SupportOps dashboards.
          </p>
        </div>
        <Link
          to="/support-operations"
          onClick={onClose}
          className="btn btn-primary shrink-0 !py-2 text-xs"
        >
          Automate Your WBR <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </LabModalShell>
  );
}
