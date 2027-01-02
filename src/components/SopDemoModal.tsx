import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Clock,
  Copy,
  FileText,
  Loader2,
  Mic,
  RotateCcw,
  Upload,
} from "lucide-react";
import { LabModalShell } from "./LabModalShell";
import { LabPausedNotice } from "./LabPausedNotice";
import { TurnstileWidget } from "./TurnstileWidget";
import { LAB_ENDPOINTS, LabOfflineError, postJson, readAsBase64 } from "../lib/lab";

const API = LAB_ENDPOINTS.sop;
const MAX_MEDIA_BYTES = 8 * 1024 * 1024;
const ALLOWED_TYPES = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
  "audio/mpeg",
  "audio/mp3",
  "audio/mp4",
  "audio/wav",
  "audio/webm",
  "audio/ogg",
  "audio/x-m4a",
];
const EXT_TYPES: Record<string, string> = {
  mp4: "video/mp4",
  webm: "video/webm",
  mov: "video/quicktime",
  mp3: "audio/mpeg",
  wav: "audio/wav",
  m4a: "audio/x-m4a",
  ogg: "audio/ogg",
};
const SAMPLE_NOTES =
  "How we handle a refund request: open the customer's ticket in Zendesk and copy the order number. Search the payment in Stripe by the customer email. If the order is under 30 days old, click Refund and choose Full. Reply with the 'Refund confirmed' macro and tag the ticket refund-done. Annual plans need manager approval first, and anything above $200 goes to the finance channel in Slack.";

type Format = "help-article" | "internal-sop" | "onboarding-guide";
type Tab = "upload" | "notes";
type Sop = {
  title: string;
  summary: string;
  estimatedReadTime: string;
  prerequisites: string[];
  steps: { heading: string; detail: string }[];
  warnings: string[];
  faq: { q: string; a: string }[];
  markdown: string;
};
type Resp = { ok: boolean; error?: string; sop?: Sop };

const FORMATS: { id: Format; label: string; hint: string }[] = [
  { id: "help-article", label: "Help Center article", hint: "Customer-facing" },
  { id: "internal-sop", label: "Internal SOP", hint: "Team process" },
  { id: "onboarding-guide", label: "Onboarding guide", hint: "New hires" },
];

function mimeFor(file: File): string {
  if (file.type) return file.type;
  const ext = file.name.split(".").pop()?.toLowerCase() ?? "";
  return EXT_TYPES[ext] ?? "";
}

export function SopDemoModal({ paused = false, onClose }: { paused?: boolean; onClose: () => void }) {
  const [isPaused, setIsPaused] = useState(paused);
  const [tab, setTab] = useState<Tab>("upload");
  const [file, setFile] = useState<File | null>(null);
  const [notes, setNotes] = useState("");
  const [format, setFormat] = useState<Format>("help-article");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [tsReset, setTsReset] = useState(0);
  const [error, setError] = useState("");
  const [working, setWorking] = useState(false);
  const [sop, setSop] = useState<Sop | null>(null);
  const [copied, setCopied] = useState(false);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!ALLOWED_TYPES.includes(mimeFor(f))) {
      setError("Please upload an MP4/WebM/MOV video or an MP3/WAV/M4A audio file.");
      return;
    }
    if (f.size > MAX_MEDIA_BYTES) {
      setError("File is too large for the quick demo. Keep recordings under 8 MB (about 60 seconds).");
      return;
    }
    setError("");
    setFile(f);
  };

  const handleSubmit = async () => {
    if (working) return;
    const useFile = tab === "upload" && file;
    if (!useFile && notes.trim().length < 30) {
      setError(
        tab === "upload"
          ? "Upload a short recording, or switch to “Paste notes”."
          : "Please paste at least a few sentences of process notes.",
      );
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      setError("Please enter a valid email so we can follow up.");
      return;
    }
    if (!token) {
      setError("Please complete the security check first.");
      return;
    }
    setError("");
    setWorking(true);
    try {
      const payload: Record<string, unknown> = {
        email: email.trim(),
        format,
        notes: notes.trim(),
        turnstileToken: token,
      };
      if (useFile && file) {
        payload.mediaBase64 = await readAsBase64(file);
        payload.mediaMimeType = mimeFor(file);
      }
      const data = await postJson<Resp>(API, payload);
      if (!data.ok || !data.sop) {
        setError(data.error || "Could not build that document. Please try again.");
        setToken("");
        setTsReset((n) => n + 1);
        return;
      }
      setSop(data.sop);
    } catch (err) {
      if (err instanceof LabOfflineError) {
        setIsPaused(true);
      } else {
        setError("Could not reach the demo server right now. Please try again in a moment.");
        setToken("");
        setTsReset((n) => n + 1);
      }
    } finally {
      setWorking(false);
    }
  };

  const copyMarkdown = () => {
    if (!sop) return;
    void navigator.clipboard?.writeText(sop.markdown);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const reset = () => {
    setSop(null);
    setToken("");
    setTsReset((n) => n + 1);
    setError("");
  };

  return (
    <LabModalShell
      titleId="sop-demo-title"
      title="Recording → Help Center & SOP"
      subtitle="Turn a walkthrough into a finished document"
      icon={FileText}
      footerText="Want this connected to Loom, Slack or your knowledge base?"
      onClose={onClose}
    >
      {isPaused ? (
        <LabPausedNotice toolName="Voice & Video → SOP" onClose={onClose} />
      ) : (
        <>
          {!sop ? (
        <div className="space-y-5">
          <div className="grid grid-cols-2 gap-2 rounded-2xl border border-rule bg-paper-2 p-1.5">
            {(
              [
                { id: "upload", label: "Upload recording", icon: Mic },
                { id: "notes", label: "Paste notes", icon: FileText },
              ] as const
            ).map((t) => (
              <button
                key={t.id}
                type="button"
                onClick={() => {
                  setTab(t.id);
                  setError("");
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  tab === t.id ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                <t.icon className="h-4 w-4" />
                {t.label}
              </button>
            ))}
          </div>

          {tab === "upload" ? (
            <div>
              <label
                htmlFor="sop-file"
                className="flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-cobalt/40 bg-white p-4 transition hover:border-cobalt hover:bg-cobalt/5"
              >
                <span className="inline-flex h-14 w-14 items-center justify-center rounded-xl bg-paper-2 text-cobalt">
                  <Upload className="h-5 w-5" />
                </span>
                <span className="text-sm">
                  <span className="block font-semibold text-ink">
                    {file ? file.name.slice(0, 42) : "Upload a screen recording or voice note"}
                  </span>
                  <span className="text-xs text-muted">
                    {file
                      ? `${(file.size / 1024 / 1024).toFixed(1)} MB`
                      : "MP4, WebM, MOV, MP3, WAV or M4A · up to 8 MB (~60 seconds)"}
                  </span>
                </span>
                <input
                  id="sop-file"
                  type="file"
                  accept=".mp4,.webm,.mov,.mp3,.wav,.m4a,.ogg,video/*,audio/*"
                  onChange={handleFile}
                  className="hidden"
                />
              </label>
              <div>
                <label htmlFor="sop-context" className="mt-4 block text-sm font-semibold text-ink">
                  Context <span className="font-normal text-muted">(optional)</span>
                </label>
                <input
                  id="sop-context"
                  type="text"
                  maxLength={300}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="e.g. How to set up SSO for a new customer"
                  className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                />
              </div>
            </div>
          ) : (
            <div>
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="sop-notes" className="text-sm font-semibold text-ink">
                  Rough process notes
                </label>
                <button
                  type="button"
                  onClick={() => setNotes(SAMPLE_NOTES)}
                  className="rounded-lg border border-rule bg-white px-3 py-1.5 text-xs font-semibold text-cobalt transition hover:border-cobalt"
                >
                  Use a sample
                </button>
              </div>
              <textarea
                id="sop-notes"
                rows={6}
                maxLength={6000}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Paste messy notes, a transcript, or a quick brain-dump of how something is done…"
                className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
              />
            </div>
          )}

          <div>
            <p className="text-sm font-semibold text-ink">Output format</p>
            <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-3">
              {FORMATS.map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFormat(f.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    format === f.id ? "border-cobalt bg-cobalt/10 text-ink" : "border-rule bg-white text-muted hover:border-cobalt"
                  }`}
                >
                  <span className="block font-semibold text-ink">{f.label}</span>
                  {f.hint}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="sop-email" className="block text-sm font-semibold text-ink">
              Email
            </label>
            <input
              id="sop-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
            />
          </div>

          <TurnstileWidget onToken={setToken} resetSignal={tsReset} />

          {error && (
            <div className="rounded-xl border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-ink">{error}</div>
          )}

          <button
            type="button"
            disabled={working}
            onClick={handleSubmit}
            className="btn btn-primary w-full justify-center disabled:opacity-60"
          >
            {working ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" /> Writing your document…
              </>
            ) : (
              <>
                Generate document <ArrowRight className="h-4 w-4" />
              </>
            )}
          </button>
          <p className="text-[11px] leading-relaxed text-muted">
            Up to 3 free runs per email each month. Your content is sent to Google&apos;s AI to write the
            document. Please avoid confidential data.
          </p>
        </div>
      ) : (
        <div className="space-y-5">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Document ready
          </div>

          <article className="rounded-2xl border border-rule bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-center gap-2">
              <span className="inline-flex items-center gap-1 rounded-full bg-paper-2 px-2.5 py-1 font-mono text-[11px] text-muted">
                <Clock className="h-3 w-3" /> {sop.estimatedReadTime}
              </span>
            </div>
            <h4 className="mt-3 text-xl font-semibold tracking-tight text-ink">{sop.title}</h4>
            <p className="mt-2 text-sm leading-relaxed text-muted">{sop.summary}</p>

            {sop.prerequisites.length > 0 && (
              <div className="mt-5">
                <p className="eyebrow text-cobalt">Before you start</p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/85">
                  {sop.prerequisites.map((p) => (
                    <li key={p}>{p}</li>
                  ))}
                </ul>
              </div>
            )}

            <div className="mt-5">
              <p className="eyebrow text-cobalt">Steps</p>
              <ol className="mt-3 space-y-3">
                {sop.steps.map((s, i) => (
                  <li key={s.heading + i} className="flex gap-3">
                    <span className="mt-0.5 inline-flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-cobalt/10 font-mono text-xs font-semibold text-cobalt">
                      {i + 1}
                    </span>
                    <div className="text-sm">
                      <p className="font-semibold text-ink">{s.heading}</p>
                      <p className="mt-0.5 leading-relaxed text-muted">{s.detail}</p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>

            {sop.warnings.length > 0 && (
              <div className="mt-5 rounded-xl border border-orange/30 bg-orange/10 p-4">
                <p className="flex items-center gap-1.5 text-sm font-semibold text-ink">
                  <AlertTriangle className="h-4 w-4 text-orange" /> Watch out for
                </p>
                <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink/85">
                  {sop.warnings.map((w) => (
                    <li key={w}>{w}</li>
                  ))}
                </ul>
              </div>
            )}

            {sop.faq.length > 0 && (
              <div className="mt-5">
                <p className="eyebrow text-cobalt">FAQ</p>
                <dl className="mt-2 space-y-3 text-sm">
                  {sop.faq.map((f) => (
                    <div key={f.q}>
                      <dt className="font-semibold text-ink">{f.q}</dt>
                      <dd className="mt-0.5 text-muted">{f.a}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            )}
          </article>

          <div className="flex flex-wrap items-center gap-3">
            <button type="button" onClick={copyMarkdown} className="btn btn-primary">
              <Copy className="h-4 w-4" /> {copied ? "Copied!" : "Copy as Markdown"}
            </button>
            <button type="button" onClick={reset} className="btn btn-ghost">
              <RotateCcw className="h-4 w-4" /> Try another
            </button>
          </div>
        </div>
      )}
        </>
      )}
    </LabModalShell>
  );
}
