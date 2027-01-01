import { useRef, useState, type ChangeEvent } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Check,
  CheckCircle2,
  Download,
  FileJson,
  Info,
  RotateCcw,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Upload,
  Wrench,
  XCircle,
} from "lucide-react";
import { Link } from "../lib/router";
import {
  getSampleHardenedWorkflowJson,
  getSampleVulnerableWorkflowJson,
  lintN8nWorkflow,
  parseWorkflowJson,
  sanitizeWorkflowForGit,
  type LintFinding,
  type WorkflowLintReport,
} from "../lib/n8nWorkflowLint";
import { downloadXlsx } from "../lib/xlsxExport";
import { LabModalShell } from "./LabModalShell";

type FilterTab = "all" | "security" | "reliability" | "nodes";

function scoreTone(score: number) {
  if (score >= 86) {
    return {
      badge: "border-emerald-500/30 bg-emerald-500/10 text-emerald-800",
      stroke: "#10b981",
      label: "Production Ready",
    };
  }
  if (score >= 65) {
    return {
      badge: "border-amber-500/35 bg-amber-500/10 text-amber-800",
      stroke: "#f59e0b",
      label: "Needs Hardening",
    };
  }
  return {
    badge: "border-rose-500/30 bg-rose-500/10 text-rose-800",
    stroke: "#e11d48",
    label: "High Risk",
  };
}

function ScoreRing({ score, size = 62 }: { score: number; size?: number }) {
  const tone = scoreTone(score);
  const strokeWidth = 6;
  const radius = (size - strokeWidth) / 2;
  const circ = 2 * Math.PI * radius;
  const offset = circ - (Math.max(0, Math.min(100, score)) / 100) * circ;

  return (
    <div
      className="relative inline-flex shrink-0 items-center justify-center"
      style={{ width: size, height: size }}
    >
      <svg width={size} height={size} className="-rotate-90">
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          fill="none"
          stroke="currentColor"
          strokeWidth={strokeWidth}
          className="text-slate-200"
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
        />
      </svg>
      <span className="absolute font-mono text-base font-extrabold text-ink">{score}</span>
    </div>
  );
}

function severityMeta(sev: LintFinding["severity"]) {
  if (sev === "fail") {
    return {
      icon: XCircle,
      pill: "border-rose-500/30 bg-rose-500/10 text-rose-800",
      iconCls: "text-rose-600",
      label: "CRITICAL",
    };
  }
  if (sev === "warn") {
    return {
      icon: AlertTriangle,
      pill: "border-amber-500/35 bg-amber-500/10 text-amber-800",
      iconCls: "text-amber-600",
      label: "WARNING",
    };
  }
  return {
    icon: Info,
    pill: "border-sky-500/30 bg-sky-500/10 text-sky-800",
    iconCls: "text-cobalt",
    label: "HYGIENE",
  };
}

export function N8nLinterModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const [rawJson, setRawJson] = useState(() => getSampleVulnerableWorkflowJson());
  const [report, setReport] = useState<WorkflowLintReport | null>(() =>
    lintN8nWorkflow(getSampleVulnerableWorkflowJson()),
  );
  const [error, setError] = useState<string | null>(null);
  const [tab, setTab] = useState<FilterTab>("all");
  const [exportedXlsx, setExportedXlsx] = useState(false);
  const [exportedSafeJson, setExportedSafeJson] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  if (!open) return null;

  const runAudit = (source: string) => {
    const parsed = parseWorkflowJson(source);
    if (!parsed.ok) {
      setError(parsed.error);
      setReport(null);
      return;
    }
    setError(null);
    setReport(lintN8nWorkflow(parsed.workflow));
  };

  const loadPreset = (kind: "vulnerable" | "hardened") => {
    const sample =
      kind === "vulnerable"
        ? getSampleVulnerableWorkflowJson()
        : getSampleHardenedWorkflowJson();
    setRawJson(sample);
    setTab("all");
    runAudit(sample);
  };

  const handleFileUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    e.target.value = "";
    if (!file) return;
    if (file.size > 4 * 1024 * 1024) {
      setError("Workflow JSON exceeds 4 MB. Strip binary pinData first.");
      return;
    }
    const text = await file.text();
    setRawJson(text);
    setTab("all");
    runAudit(text);
  };

  const handleDownloadSafeJson = () => {
    try {
      const cleanJson = sanitizeWorkflowForGit(rawJson);
      const blob = new Blob([cleanJson], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      const slug = (report?.workflowName || "n8n-workflow")
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      a.href = url;
      a.download = `${slug || "workflow"}.sanitized.json`;
      a.click();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      setExportedSafeJson(true);
      window.setTimeout(() => setExportedSafeJson(false), 2200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Could not sanitize JSON.");
    }
  };

  const handleExportExcel = () => {
    if (!report) return;
    downloadXlsx(`pixelflow-n8n-audit-${report.workflowName}`, [
      {
        name: "Executive Summary",
        columns: [
          { header: "Metric", width: 32 },
          { header: "Value", width: 24 },
          { header: "Assessment / Notes", width: 52 },
        ],
        rows: [
          [{ value: "Workflow Name", tone: "bold" }, report.workflowName, "Audited 100% locally in browser"],
          [
            { value: "Overall Production Grade", tone: "bold" },
            {
              value: report.grade,
              tone:
                report.grade === "PRODUCTION READY"
                  ? "pass"
                  : report.grade === "NEEDS HARDENING"
                    ? "warn"
                    : "fail",
            },
            `Combined weighted score: ${report.overallScore}/100`,
          ],
          ["Security Posture Score", report.securityScore, "Secrets, CORS, SSRF, IP headers, error leaks, pinData"],
          ["Reliability & Hygiene Score", report.reliabilityScore, "Timeouts, retries, errorWorkflow, broken $('Node') refs"],
          ["Critical Security / Runtime Failures", report.counts.fail, "Must fix before deploying or pushing to Git"],
          ["Warnings", report.counts.warn, "Recommended production hardening"],
          ["Hygiene Notices", report.counts.info, "Maintainability & naming cleanup"],
          ["Total Executable Nodes", report.counts.totalNodes, `${report.counts.triggers} trigger(s), ${report.counts.externalCalls} external I/O node(s)`],
        ],
      },
      {
        name: "Findings & Remediations",
        columns: [
          { header: "Severity", width: 14 },
          { header: "Rule ID", width: 12 },
          { header: "Pillar", width: 14 },
          { header: "Node", width: 26 },
          { header: "Finding", width: 36 },
          { header: "Evidence", width: 46 },
          { header: "Recommended Fix", width: 52 },
        ],
        rows:
          report.findings.length > 0
            ? report.findings.map((f) => [
                {
                  value: f.severity.toUpperCase(),
                  tone: f.severity === "fail" ? "fail" : f.severity === "warn" ? "warn" : "accent",
                },
                f.ruleId,
                f.category.toUpperCase(),
                f.nodeName,
                f.title,
                f.detail,
                f.fix,
              ])
            : [["PASS", "ALL", "ALL", "(Entire Workflow)", "Zero issues detected", "All 13 security & reliability checks passed.", "Ready for staging/production validation."]],
      },
      {
        name: "Node Inventory",
        columns: [
          { header: "Node Name", width: 30 },
          { header: "Node Type", width: 34 },
          { header: "Role", width: 16 },
          { header: "Credentials", width: 16 },
          { header: "Retry / OnError", width: 18 },
          { header: "Findings", width: 12 },
        ],
        rows: report.nodes.map((n) => [
          n.name,
          n.type,
          n.disabled ? "DISABLED" : n.isTrigger ? "TRIGGER" : n.isExternalIo ? "EXTERNAL I/O" : "LOGIC",
          n.hasCredentials ? "BOUND" : "-",
          n.hasErrorHandling ? "PASS" : n.isExternalIo && !n.isTrigger ? "MISSING" : "N/A",
          n.findingCount,
        ]),
      },
    ]);
    setExportedXlsx(true);
    window.setTimeout(() => setExportedXlsx(false), 2200);
  };

  const visibleFindings =
    report?.findings.filter((f) => {
      if (tab === "security") return f.category === "security";
      if (tab === "reliability") return f.category === "reliability";
      return true;
    }) ?? [];

  return (
    <LabModalShell
      titleId="n8n-linter-modal-title"
      title="n8n Workflow Security & Production Linter"
      subtitle="13-rule static audit for hardcoded secrets, SSRF, Webhook CORS, retries & broken node refs — 100% local in browser"
      icon={ShieldCheck}
      footerText="Need your n8n pipelines hardened, containerized on Docker, or migrated off Zapier?"
      onClose={onClose}
    >
      {/* Privacy banner + presets */}
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-emerald-500/25 bg-emerald-500/[0.07] px-3.5 py-2.5 text-xs">
        <span className="inline-flex items-center gap-1.5 font-medium text-emerald-900">
          <ShieldCheck className="h-4 w-4 shrink-0 text-emerald-600" />
          <strong>Zero network upload:</strong> your workflow JSON is analyzed strictly inside your browser tab.
        </span>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => loadPreset("vulnerable")}
            className="rounded-full border border-rose-500/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-rose-700 transition hover:border-rose-500"
          >
            Load vulnerable sample
          </button>
          <button
            type="button"
            onClick={() => loadPreset("hardened")}
            className="rounded-full border border-emerald-600/30 bg-white px-2.5 py-1 text-[11px] font-semibold text-emerald-800 transition hover:border-emerald-600"
          >
            Load hardened sample
          </button>
        </div>
      </div>

      {/* Input box */}
      <div className="mt-4 rounded-2xl border border-rule bg-white p-4">
        <div className="flex flex-wrap items-center justify-between gap-2">
          <label htmlFor="n8n-json-input" className="text-xs font-semibold text-ink">
            Paste exported n8n workflow JSON or upload a <code className="font-mono text-cobalt">.json</code> file
          </label>
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={fileRef}
              type="file"
              accept=".json,application/json"
              onChange={handleFileUpload}
              className="hidden"
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="inline-flex items-center gap-1.5 rounded-xl border border-rule bg-paper px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-cobalt"
            >
              <Upload className="h-3.5 w-3.5 text-cobalt" /> Upload .json
            </button>
            <button
              type="button"
              onClick={() => {
                setRawJson("");
                setReport(null);
                setError(null);
              }}
              className="inline-flex items-center gap-1 text-xs font-semibold text-muted hover:text-ink"
            >
              <RotateCcw className="h-3.5 w-3.5" /> Clear
            </button>
          </div>
        </div>

        <textarea
          id="n8n-json-input"
          rows={5}
          value={rawJson}
          onChange={(e) => setRawJson(e.target.value)}
          placeholder='{"name": "My n8n Workflow", "nodes": [...], "connections": {...}}'
          className="mt-2.5 w-full rounded-xl border border-rule bg-paper p-3 font-mono text-xs leading-relaxed text-ink focus:border-cobalt focus:outline-none"
        />

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => runAudit(rawJson)}
            className="btn btn-primary !py-2 text-xs"
          >
            <ShieldAlert className="h-3.5 w-3.5" />
            Run 13-rule security &amp; ops audit
          </button>

          {report && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleDownloadSafeJson}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition hover:border-cobalt"
              >
                {exportedSafeJson ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <FileJson className="h-3.5 w-3.5 text-cobalt" />
                )}
                {exportedSafeJson ? "Saved sanitized .json" : "Download Git-safe .json"}
              </button>
              <button
                type="button"
                onClick={handleExportExcel}
                className="inline-flex items-center gap-1.5 rounded-xl border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition hover:border-cobalt"
              >
                {exportedXlsx ? (
                  <Check className="h-3.5 w-3.5 text-emerald-600" />
                ) : (
                  <Download className="h-3.5 w-3.5 text-cobalt" />
                )}
                {exportedXlsx ? "Exported .xlsx" : "Export .xlsx report"}
              </button>
            </div>
          )}
        </div>

        {error && (
          <p className="mt-3 rounded-xl border border-rose-500/30 bg-rose-500/10 px-3 py-2 text-xs font-medium text-rose-800">
            {error}
          </p>
        )}
      </div>

      {/* Results Dashboard */}
      {report && (
        <div className="mt-4 space-y-4">
          {/* Score Header Card */}
          <div className="grid grid-cols-1 gap-3 rounded-2xl border border-rule bg-white p-4 sm:grid-cols-12 sm:items-center">
            <div className="flex items-center gap-3.5 sm:col-span-6">
              <ScoreRing score={report.overallScore} />
              <div className="min-w-0">
                <span
                  className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${scoreTone(report.overallScore).badge}`}
                >
                  {report.grade}
                </span>
                <h4 className="mt-1 truncate text-sm font-semibold text-ink">{report.workflowName}</h4>
                <p className="text-xs text-muted">
                  {report.counts.totalNodes} nodes · {report.counts.triggers} trigger(s) ·{" "}
                  {report.counts.externalCalls} external I/O
                </p>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 sm:col-span-6">
              <div className="rounded-xl border border-rule bg-paper p-2.5 text-center">
                <p className="font-mono text-[10px] font-semibold text-muted uppercase">SECURITY</p>
                <p className="mt-0.5 font-mono text-lg font-extrabold text-ink">
                  {report.securityScore}
                  <span className="text-xs font-normal text-muted">/100</span>
                </p>
              </div>
              <div className="rounded-xl border border-rule bg-paper p-2.5 text-center">
                <p className="font-mono text-[10px] font-semibold text-muted uppercase">RELIABILITY</p>
                <p className="mt-0.5 font-mono text-lg font-extrabold text-ink">
                  {report.reliabilityScore}
                  <span className="text-xs font-normal text-muted">/100</span>
                </p>
              </div>
              <div className="rounded-xl border border-rule bg-paper p-2.5 text-center">
                <p className="font-mono text-[10px] font-semibold text-muted uppercase">CRITICAL</p>
                <p
                  className={`mt-0.5 font-mono text-lg font-extrabold ${report.counts.fail > 0 ? "text-rose-600" : "text-emerald-600"}`}
                >
                  {report.counts.fail}
                </p>
              </div>
            </div>
          </div>

          {/* Filter Tabs */}
          <div className="flex flex-wrap items-center gap-1.5">
            {(
              [
                ["all", `All Findings (${report.findings.length})`],
                [
                  "security",
                  `Security (${report.findings.filter((f) => f.category === "security").length})`,
                ],
                [
                  "reliability",
                  `Reliability & Ops (${report.findings.filter((f) => f.category === "reliability").length})`,
                ],
                ["nodes", `Node Map (${report.nodes.length})`],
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

          {tab === "nodes" ? (
            <div className="overflow-x-auto rounded-2xl border border-rule bg-white">
              <table className="w-full min-w-[520px] text-left text-xs">
                <thead className="border-b border-rule bg-paper font-mono text-[10px] text-muted uppercase">
                  <tr>
                    <th className="px-3.5 py-2.5">Node</th>
                    <th className="px-3.5 py-2.5">Type</th>
                    <th className="px-3.5 py-2.5">Credentials</th>
                    <th className="px-3.5 py-2.5">Retry / OnError</th>
                    <th className="px-3.5 py-2.5 text-right">Findings</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-rule">
                  {report.nodes.map((n) => (
                    <tr key={n.name}>
                      <td className="px-3.5 py-2.5 font-semibold text-ink">
                        {n.name}{" "}
                        {n.disabled && (
                          <span className="ml-1 rounded bg-slate-200 px-1.5 py-0.5 font-mono text-[9px] text-slate-600">
                            DISABLED
                          </span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 font-mono text-[11px] text-muted">{n.type}</td>
                      <td className="px-3.5 py-2.5">
                        {n.hasCredentials ? (
                          <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                            VAULT CRED
                          </span>
                        ) : (
                          <span className="text-muted">—</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5">
                        {n.hasErrorHandling ? (
                          <span className="rounded bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                            GUARDED
                          </span>
                        ) : n.isExternalIo && !n.isTrigger ? (
                          <span className="rounded bg-amber-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                            UNGUARDED
                          </span>
                        ) : (
                          <span className="text-muted">N/A</span>
                        )}
                      </td>
                      <td className="px-3.5 py-2.5 text-right font-mono font-bold">
                        {n.findingCount > 0 ? (
                          <span className="text-rose-600">{n.findingCount}</span>
                        ) : (
                          <span className="text-emerald-600">0</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : visibleFindings.length === 0 ? (
            <div className="flex items-center gap-3 rounded-2xl border border-emerald-500/30 bg-emerald-500/10 p-4 text-xs text-emerald-900">
              <CheckCircle2 className="h-5 w-5 shrink-0 text-emerald-600" />
              <div>
                <p className="font-semibold">Zero issues found in this view</p>
                <p className="mt-0.5 text-emerald-800/85">
                  All checked n8n security and production reliability guardrails passed.
                </p>
              </div>
            </div>
          ) : (
            <div className="space-y-2.5">
              {visibleFindings.map((f, i) => {
                const sev = severityMeta(f.severity);
                const SevIcon = sev.icon;
                return (
                  <div
                    key={`${f.ruleId}-${f.nodeName}-${i}`}
                    className="rounded-2xl border border-rule bg-white p-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] font-bold ${sev.pill}`}
                        >
                          <SevIcon className={`h-3 w-3 ${sev.iconCls}`} />
                          {sev.label} · {f.ruleId}
                        </span>
                        <span className="rounded bg-paper-2 px-2 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                          {f.nodeName}
                        </span>
                      </div>
                      <span className="font-mono text-[10px] text-muted uppercase">{f.category}</span>
                    </div>
                    <p className="mt-2 text-xs font-semibold text-ink">{f.title}</p>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{f.detail}</p>
                    <div className="mt-2.5 flex items-start gap-2 rounded-xl border border-cobalt/20 bg-paper px-3 py-2 text-xs text-ink/90">
                      <Wrench className="mt-0.5 h-3.5 w-3.5 shrink-0 text-cobalt" />
                      <span>
                        <strong className="font-semibold text-cobalt">Fix:</strong> {f.fix}
                      </span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {/* Open-source CLI & Done-for-you strip */}
          <div className="flex flex-col justify-between gap-3 rounded-2xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] p-4 text-white sm:flex-row sm:items-center">
            <div className="min-w-0 text-xs">
              <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-sky-300 uppercase">
                <Sparkles className="h-3.5 w-3.5" /> Open-source CLI &amp; GitHub Action
              </p>
              <p className="mt-1 font-medium text-white">
                Run this exact rule engine in CI/CD via{" "}
                <a
                  href="https://github.com/SulejmanL/n8n-workflow-lint"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-sky-300 underline underline-offset-2 hover:text-white"
                >
                  github.com/SulejmanL/n8n-workflow-lint
                </a>{" "}
                — or have us harden and self-host your production n8n stack.
              </p>
            </div>
            <Link
              to="/ai-automations"
              onClick={onClose}
              className="btn btn-primary shrink-0 !py-2 text-xs"
            >
              Explore n8n Automations <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      )}
    </LabModalShell>
  );
}
