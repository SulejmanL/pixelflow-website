import { useMemo, useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  Bot,
  Bug,
  Check,
  CheckCircle2,
  Clock,
  Copy,
  Download,
  Hash,
  Loader2,
  MessageSquare,
  ShieldAlert,
  ShieldCheck,
  Sparkles,
  Zap,
} from "lucide-react";
import { LAB_API_BASE } from "../lib/lab";
import { Link } from "../lib/router";
import {
  SAMPLE_TICKET_PRESETS,
  runDeterministicTriage,
  scrubPiiAndSecrets,
  type SampleTicketPreset,
  type TriageResult,
} from "../lib/ticketTriage";
import { downloadXlsx } from "../lib/xlsxExport";
import { LabModalShell } from "./LabModalShell";

const TRIAGE_API = `${LAB_API_BASE}/ticket-triage`;

type OutputTab = "routing" | "reply" | "slack" | "bug";

function priorityBadge(p: TriageResult["priority"]) {
  if (p === "P1") return "border-rose-500/35 bg-rose-500/12 text-rose-800";
  if (p === "P2") return "border-amber-500/35 bg-amber-500/12 text-amber-800";
  if (p === "P3") return "border-sky-500/35 bg-sky-500/12 text-sky-800";
  return "border-slate-400/35 bg-slate-500/10 text-slate-700";
}

function actionBadge(a: TriageResult["action"]) {
  if (a === "AUTO_REPLY") return "border-emerald-500/35 bg-emerald-500/12 text-emerald-800";
  if (a === "SECURITY_HOLD") return "border-rose-500/35 bg-rose-500/12 text-rose-800";
  return "border-cobalt/35 bg-cobalt/10 text-cobalt";
}

export function TicketTriageModal({
  open,
  onClose,
}: {
  open: boolean;
  onClose: () => void;
}) {
  const defaultPreset = SAMPLE_TICKET_PRESETS[0];
  const [customerTier, setCustomerTier] = useState<"Enterprise" | "Pro" | "Starter">(
    defaultPreset.customerTier,
  );
  const [subject, setSubject] = useState(defaultPreset.subject);
  const [body, setBody] = useState(defaultPreset.body);
  const [honeypot, setHoneypot] = useState("");
  const [enginePref, setEnginePref] = useState<"live" | "instant">("live");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<TriageResult>(() =>
    runDeterministicTriage(defaultPreset),
  );
  const [activeTab, setActiveTab] = useState<OutputTab>("routing");
  const [copiedKey, setCopiedKey] = useState<string | null>(null);

  const liveRedactionPreview = useMemo(
    () => scrubPiiAndSecrets(`${subject}\n${body}`),
    [subject, body],
  );

  if (!open) return null;

  const applyPreset = (p: SampleTicketPreset) => {
    setCustomerTier(p.customerTier);
    setSubject(p.subject);
    setBody(p.body);
    setActiveTab("routing");
    setResult(runDeterministicTriage(p));
  };

  const copyText = async (key: string, text: string) => {
    try {
      await navigator.clipboard.writeText(text);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 2000);
    } catch {
      /* clipboard unavailable */
    }
  };

  const runTriage = async () => {
    if (honeypot) return;
    if (subject.trim().length + body.trim().length < 15) return;

    if (enginePref === "instant") {
      setResult(runDeterministicTriage({ customerTier, subject, body }));
      return;
    }

    setLoading(true);
    try {
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 14000);
      try {
        const res = await fetch(TRIAGE_API, {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            action: "triage",
            customerTier,
            subject,
            body,
            website: honeypot,
          }),
          signal: controller.signal,
        });
        const data = (await res.json()) as { ok?: boolean; triage?: TriageResult };
        if (res.ok && data?.ok && data.triage) {
          setResult(data.triage);
          return;
        }
      } finally {
        window.clearTimeout(timer);
      }
      // Graceful self-healing fallback to deterministic 5-layer guardrail engine
      setResult(runDeterministicTriage({ customerTier, subject, body }));
    } catch {
      setResult(runDeterministicTriage({ customerTier, subject, body }));
    } finally {
      setLoading(false);
    }
  };

  const handleExportExcel = () => {
    downloadXlsx(`pixelflow-ticket-triage-${result.priority}`, [
      {
        name: "Triage & SLA Decision",
        columns: [
          { header: "Field", width: 28 },
          { header: "Decision / Value", width: 34 },
          { header: "Guardrail & Operational Notes", width: 56 },
        ],
        rows: [
          [{ value: "Execution Mode", tone: "bold" }, result.mode, result.modelUsed ? `Model: ${result.modelUsed}` : "5-layer deterministic SupportOps rules"],
          [{ value: "Priority & SLA", tone: "bold" }, { value: `${result.priority} (${result.slaLabel})`, tone: result.priority === "P1" ? "fail" : result.priority === "P2" ? "warn" : "pass" }, "Deterministic SLA timer computed outside LLM"],
          ["Routing Action", { value: result.action, tone: result.action === "AUTO_REPLY" ? "pass" : result.action === "SECURITY_HOLD" ? "fail" : "accent" }, `Target Slack/Helpdesk queue: ${result.targetQueue}`],
          ["Category", result.category, `Confidence: ${Math.round(result.confidence * 100)}%`],
          ["Sentiment & Churn Risk", `${result.sentiment} · ${result.churnRisk} churn risk`, `Customer Plan Tier: ${customerTier}`],
          ["Pre-LLM PII/Secrets Scrubbed", result.redactedCount, result.redactedTypes.join(", ") || "Zero raw secrets detected"],
          ["Cited Verified KB Articles", result.citedKbIds.map((k) => k.id).join(", ") || "None (human escalation)", result.citedKbIds.map((k) => k.title).join("; ") || "Abstained from guessing"],
          ["Draft Customer Reply", result.draftReply, "Policy-checked response"],
          ["Sanitized Ticket Input", result.sanitizedInput, "Safe for third-party LLM logs & ClickUp/Jira"],
        ],
      },
      {
        name: "Guardrail Audit Log",
        columns: [
          { header: "Step", width: 14 },
          { header: "Verification Note", width: 78 },
        ],
        rows: result.guardrailNotes.map((n, i) => [`LAYER 0${i + 1}`, n]),
      },
    ]);
    setCopiedKey("xlsx");
    window.setTimeout(() => setCopiedKey(null), 2200);
  };

  return (
    <LabModalShell
      titleId="ticket-triage-modal-title"
      title="Support Ticket Triage & Escalation Router"
      subtitle="Pre-LLM PII/secret scrubbing, deterministic SLA routing, policy guardrails, Slack escalation & Jira bug cards"
      icon={Bot}
      footerText="Want this 5-layer triage router wired directly into your Zendesk, Intercom, Slack, and ClickUp queues?"
      onClose={onClose}
    >
      {/* Presets strip */}
      <div className="space-y-2">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
          <span className="font-semibold text-ink">Test a real B2B SaaS support scenario:</span>
          <div className="inline-flex rounded-xl border border-rule bg-white p-0.5 text-[11px] font-semibold">
            <button
              type="button"
              onClick={() => setEnginePref("live")}
              className={`rounded-lg px-2.5 py-1 transition ${
                enginePref === "live" ? "bg-cobalt text-white" : "text-muted hover:text-ink"
              }`}
            >
              Live n8n + Gemini
            </button>
            <button
              type="button"
              onClick={() => setEnginePref("instant")}
              className={`rounded-lg px-2.5 py-1 transition ${
                enginePref === "instant" ? "bg-cobalt text-white" : "text-muted hover:text-ink"
              }`}
            >
              Instant Guardrail (&lt;5ms)
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SAMPLE_TICKET_PRESETS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => applyPreset(p)}
              className="flex items-center justify-between gap-2 rounded-xl border border-rule bg-white px-3 py-2 text-left text-xs transition hover:border-cobalt"
            >
              <span className="truncate font-semibold text-ink">{p.label}</span>
              <span className="shrink-0 rounded bg-paper-2 px-1.5 py-0.5 font-mono text-[9px] font-bold text-cobalt">
                {p.badge}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* Ticket Input Form */}
      <div className="mt-4 rounded-2xl border border-rule bg-white p-4">
        {/* Honeypot */}
        <input
          type="text"
          name="website"
          tabIndex={-1}
          autoComplete="off"
          value={honeypot}
          onChange={(e) => setHoneypot(e.target.value)}
          className="hidden"
          aria-hidden="true"
        />

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label htmlFor="triage-tier" className="block text-[11px] font-semibold text-muted uppercase">
              Account Tier
            </label>
            <select
              id="triage-tier"
              value={customerTier}
              onChange={(e) => setCustomerTier(e.target.value as "Enterprise" | "Pro" | "Starter")}
              className="mt-1 w-full rounded-xl border border-rule bg-paper px-2.5 py-2 text-xs font-semibold text-ink focus:border-cobalt focus:outline-none"
            >
              <option value="Enterprise">Enterprise</option>
              <option value="Pro">Pro</option>
              <option value="Starter">Starter</option>
            </select>
          </div>
          <div className="sm:col-span-9">
            <label htmlFor="triage-subject" className="block text-[11px] font-semibold text-muted uppercase">
              Ticket Subject
            </label>
            <input
              id="triage-subject"
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              maxLength={220}
              className="mt-1 w-full rounded-xl border border-rule bg-paper px-3 py-2 text-xs font-medium text-ink focus:border-cobalt focus:outline-none"
            />
          </div>
        </div>

        <div className="mt-3">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <label htmlFor="triage-body" className="text-[11px] font-semibold text-muted uppercase">
              Customer Message
            </label>
            {liveRedactionPreview.redactedCount > 0 ? (
              <span className="inline-flex items-center gap-1 rounded-full border border-amber-500/35 bg-amber-500/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-amber-800">
                <ShieldAlert className="h-3 w-3 text-amber-600" />
                Pre-LLM Redactor active: {liveRedactionPreview.redactedTypes.join(", ")} will be scrubbed
              </span>
            ) : (
              <span className="inline-flex items-center gap-1 font-mono text-[10px] text-emerald-700">
                <ShieldCheck className="h-3 w-3" /> Layer 1 PII/Secret scanner armed
              </span>
            )}
          </div>
          <textarea
            id="triage-body"
            rows={4}
            value={body}
            onChange={(e) => setBody(e.target.value)}
            maxLength={3000}
            className="mt-1.5 w-full rounded-xl border border-rule bg-paper p-3 text-xs leading-relaxed text-ink focus:border-cobalt focus:outline-none"
          />
        </div>

        <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
          <button
            type="button"
            onClick={runTriage}
            disabled={loading || subject.trim().length + body.trim().length < 15}
            className="btn btn-primary !py-2 text-xs disabled:opacity-60"
          >
            {loading ? (
              <>
                <Loader2 className="h-3.5 w-3.5 animate-spin" />
                Running 5-layer n8n triage...
              </>
            ) : (
              <>
                <Zap className="h-3.5 w-3.5" />
                Triage &amp; route ticket
              </>
            )}
          </button>

          <button
            type="button"
            onClick={handleExportExcel}
            className="inline-flex items-center gap-1.5 rounded-xl border border-rule bg-paper px-3 py-2 text-xs font-semibold text-ink transition hover:border-cobalt"
          >
            {copiedKey === "xlsx" ? (
              <Check className="h-3.5 w-3.5 text-emerald-600" />
            ) : (
              <Download className="h-3.5 w-3.5 text-cobalt" />
            )}
            {copiedKey === "xlsx" ? "Exported .xlsx" : "Export .xlsx"}
          </button>
        </div>
      </div>

      {/* Output Telemetry Bar */}
      <div className="mt-4 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
        <div className="rounded-2xl border border-rule bg-white p-3">
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">PRIORITY &amp; SLA</span>
          <div className="mt-1 flex items-center gap-1.5">
            <span className={`rounded-full border px-2 py-0.5 font-mono text-xs font-extrabold ${priorityBadge(result.priority)}`}>
              {result.priority}
            </span>
            <span className="inline-flex items-center gap-1 font-mono text-xs font-semibold text-ink">
              <Clock className="h-3 w-3 text-cobalt" /> {result.slaMinutes}m
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-rule bg-white p-3">
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">ACTION</span>
          <div className="mt-1">
            <span className={`inline-block rounded-full border px-2 py-0.5 font-mono text-[11px] font-bold ${actionBadge(result.action)}`}>
              {result.action}
            </span>
          </div>
        </div>

        <div className="rounded-2xl border border-rule bg-white p-3">
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">TARGET QUEUE</span>
          <p className="mt-1 truncate font-mono text-xs font-bold text-cobalt">{result.targetQueue}</p>
        </div>

        <div className="rounded-2xl border border-rule bg-white p-3">
          <span className="font-mono text-[10px] font-semibold text-muted uppercase">CHURN / SENTIMENT</span>
          <p className="mt-1 font-mono text-xs font-semibold text-ink capitalize">
            {result.churnRisk} · {result.sentiment}
          </p>
        </div>
      </div>

      {/* Output Detail Tabs */}
      <div className="mt-4 flex flex-wrap items-center gap-1.5">
        <button
          type="button"
          onClick={() => setActiveTab("routing")}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
            activeTab === "routing"
              ? "border-cobalt bg-cobalt text-white"
              : "border-rule bg-white text-ink/80 hover:border-cobalt"
          }`}
        >
          Guardrails &amp; PII Scrub ({result.guardrailNotes.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("reply")}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
            activeTab === "reply"
              ? "border-cobalt bg-cobalt text-white"
              : "border-rule bg-white text-ink/80 hover:border-cobalt"
          }`}
        >
          Draft Customer Reply
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("slack")}
          className={`rounded-full border px-3 py-1 text-xs font-semibold transition ${
            activeTab === "slack"
              ? "border-cobalt bg-cobalt text-white"
              : "border-rule bg-white text-ink/80 hover:border-cobalt"
          }`}
        >
          Slack {result.slackPreview.channel} Preview
        </button>
        {result.bugReport && (
          <button
            type="button"
            onClick={() => setActiveTab("bug")}
            className={`inline-flex items-center gap-1 rounded-full border px-3 py-1 text-xs font-semibold transition ${
              activeTab === "bug"
                ? "border-cobalt bg-cobalt text-white"
                : "border-rule bg-white text-ink/80 hover:border-cobalt"
            }`}
          >
            <Bug className="h-3 w-3" /> ClickUp / Jira Bug Card
          </button>
        )}
      </div>

      {/* Active Tab Content */}
      <div className="mt-3 rounded-2xl border border-rule bg-white p-4">
        {activeTab === "routing" && (
          <div className="space-y-3 text-xs">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-[10px] font-semibold text-cobalt uppercase">
                5-Layer SupportOps Verification Trace ({result.mode === "live-gemini" ? "Live n8n + Gemini" : "Deterministic Guardrail Engine"})
              </span>
              <span className="font-mono text-[11px] font-semibold text-muted">
                Confidence: {Math.round(result.confidence * 100)}%
              </span>
            </div>

            <ul className="space-y-1.5">
              {result.guardrailNotes.map((note, idx) => (
                <li
                  key={idx}
                  className="flex items-start gap-2 rounded-xl border border-rule bg-paper px-3 py-2 text-ink/90"
                >
                  <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                  <span>{note}</span>
                </li>
              ))}
            </ul>

            {result.citedKbIds.length > 0 && (
              <div className="rounded-xl border border-cobalt/20 bg-cobalt/[0.04] p-3">
                <p className="font-mono text-[10px] font-semibold text-cobalt uppercase">
                  Grounded Knowledge Base Citations
                </p>
                <div className="mt-1.5 flex flex-wrap gap-1.5">
                  {result.citedKbIds.map((kb) => (
                    <span
                      key={kb.id}
                      className="rounded-lg border border-cobalt/25 bg-white px-2.5 py-1 font-mono text-[11px] font-semibold text-ink"
                    >
                      {kb.id} · {kb.title}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div>
              <p className="font-mono text-[10px] font-semibold text-muted uppercase">
                Sanitized Payload Sent Downstream (Zero Raw PII / Secrets)
              </p>
              <pre className="mt-1.5 overflow-x-auto whitespace-pre-wrap rounded-xl border border-rule bg-paper p-3 font-mono text-[11px] leading-relaxed text-ink/85">
                {result.sanitizedInput}
              </pre>
            </div>
          </div>
        )}

        {activeTab === "reply" && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 font-semibold text-ink">
                <MessageSquare className="h-3.5 w-3.5 text-cobalt" />
                {result.action === "AUTO_REPLY"
                  ? "Grounded Tier-1 Auto-Reply (Ready to Send)"
                  : "Helpdesk Macro / Escalation Holding Reply"}
              </span>
              <button
                type="button"
                onClick={() => copyText("reply", result.draftReply)}
                className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-cobalt"
              >
                {copiedKey === "reply" ? (
                  <Check className="h-3 w-3 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3 text-cobalt" />
                )}
                {copiedKey === "reply" ? "Copied" : "Copy macro"}
              </button>
            </div>
            <div className="whitespace-pre-line rounded-xl border border-rule bg-paper p-3.5 leading-relaxed text-ink">
              {result.draftReply}
            </div>
          </div>
        )}

        {activeTab === "slack" && (
          <div className="rounded-xl border border-slate-800 bg-[#0b1329] p-4 text-xs text-white">
            <div className="flex items-center justify-between border-b border-white/10 pb-2.5">
              <span className="inline-flex items-center gap-1 font-mono text-[11px] font-bold text-sky-300">
                <Hash className="h-3.5 w-3.5" />
                {result.slackPreview.channel.replace(/^#/, "")}
              </span>
              <span className="rounded bg-cobalt/30 px-2 py-0.5 font-mono text-[10px] text-blue-200">
                Pixelflow Triage Bot · APP
              </span>
            </div>

            <div className="mt-3 border-l-3 border-l-orange pl-3">
              <p className="font-semibold text-white">{result.slackPreview.header}</p>
              <div className="mt-2.5 grid grid-cols-2 gap-2">
                {result.slackPreview.fields.map((f) => (
                  <div key={f.label} className="rounded-lg bg-white/[0.06] px-2.5 py-1.5">
                    <p className="font-mono text-[9px] text-slate-400 uppercase">{f.label}</p>
                    <p className="mt-0.5 font-medium text-slate-100">{f.value}</p>
                  </div>
                ))}
              </div>
              <p className="mt-2.5 rounded-lg bg-black/30 p-2.5 font-mono text-[11px] text-slate-300">
                &ldquo;{result.slackPreview.sanitizedExcerpt}&rdquo;
              </p>
              <p className="mt-2 flex items-center gap-1.5 text-[11px] text-emerald-300">
                <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-amber-300" />
                <span>
                  <strong>Next step:</strong> {result.slackPreview.recommendedNextStep}
                </span>
              </p>
            </div>
          </div>
        )}

        {activeTab === "bug" && result.bugReport && (
          <div className="space-y-3 text-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="font-semibold text-ink">{result.bugReport.summary}</span>
              <button
                type="button"
                onClick={() => copyText("bug", result.bugReport?.markdown ?? "")}
                className="inline-flex items-center gap-1 rounded-lg border border-rule bg-paper px-2.5 py-1 text-[11px] font-semibold text-ink hover:border-cobalt"
              >
                {copiedKey === "bug" ? (
                  <Check className="h-3 w-3 text-emerald-600" />
                ) : (
                  <Copy className="h-3 w-3 text-cobalt" />
                )}
                {copiedKey === "bug" ? "Copied Markdown" : "Copy Jira / ClickUp Markdown"}
              </button>
            </div>
            <pre className="overflow-x-auto whitespace-pre-wrap rounded-xl border border-rule bg-paper p-3.5 font-mono text-[11px] leading-relaxed text-ink/90">
              {result.bugReport.markdown}
            </pre>
          </div>
        )}
      </div>

      {/* Eval Engine Benchmark Link Strip */}
      <div className="mt-4 flex flex-col justify-between gap-3 rounded-2xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] p-4 text-white sm:flex-row sm:items-center">
        <div className="min-w-0 text-xs">
          <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold text-sky-300 uppercase">
            <Sparkles className="h-3.5 w-3.5" /> CI-Evaluated Architecture · 52/52 Benchmark Suite
          </p>
          <p className="mt-1 font-medium text-white">
            Inspect the open-source guardrail &amp; CI evaluation suite at{" "}
            <a
              href="https://github.com/SulejmanL/ai-supportops-eval-engine"
              target="_blank"
              rel="noopener noreferrer"
              className="font-mono text-sky-300 underline underline-offset-2 hover:text-white"
            >
              github.com/SulejmanL/ai-supportops-eval-engine
            </a>
            .
          </p>
        </div>
        <Link
          to="/support-operations"
          onClick={onClose}
          className="btn btn-primary shrink-0 !py-2 text-xs"
        >
          Explore SupportOps <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </LabModalShell>
  );
}
