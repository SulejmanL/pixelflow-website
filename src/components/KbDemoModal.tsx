import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  FileText,
  Globe,
  Loader2,
  RotateCcw,
  Send,
  Sparkles,
  Upload,
  X,
} from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF } from "../contentCore";
import { LAB_API_BASE } from "../lib/lab";

const KB_DEMO_API = `${LAB_API_BASE}/kb-demo`;
const MAX_DEMO_QUESTIONS = 8;
const MAX_TEXT_CHARS = 16000;

type ScannedPage = { title: string; url: string };
type ChatMsg = { role: "user" | "model"; text: string };
type Tab = "url" | "text";

export function KbDemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [tab, setTab] = useState<Tab>("url");
  const [urlInput, setUrlInput] = useState("");
  const [pasteInput, setPasteInput] = useState("");
  const [fileName, setFileName] = useState("");
  const [scanning, setScanning] = useState(false);
  const [error, setError] = useState("");

  // Active demo session state
  const [knowledge, setKnowledge] = useState("");
  const [sourceLabel, setSourceLabel] = useState("");
  const [pages, setPages] = useState<ScannedPage[]>([]);
  const [showPages, setShowPages] = useState(false);

  const [messages, setMessages] = useState<ChatMsg[]>([]);
  const [question, setQuestion] = useState("");
  const [asking, setAsking] = useState(false);
  const [askedCount, setAskedCount] = useState(0);

  const logRef = useRef<HTMLDivElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  useEffect(() => {
    if (logRef.current) {
      logRef.current.scrollTop = logRef.current.scrollHeight;
    }
  }, [messages, asking]);

  if (!open) return null;

  const isChatReady = Boolean(knowledge);
  const remaining = Math.max(0, MAX_DEMO_QUESTIONS - askedCount);

  const resetSource = () => {
    setKnowledge("");
    setSourceLabel("");
    setPages([]);
    setShowPages(false);
    setMessages([]);
    setQuestion("");
    setError("");
    setAskedCount(0);
  };

  const handleScanUrl = async (overrideUrl?: string) => {
    const target = (overrideUrl ?? urlInput).trim();
    if (!target) {
      setError("Enter a website or help center URL first.");
      return;
    }
    setError("");
    setScanning(true);
    try {
      const res = await fetch(KB_DEMO_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "scan", url: target }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setError(data.error || "Could not scan that website. Try pasting text instead.");
        setScanning(false);
        return;
      }
      setKnowledge(data.knowledge);
      setSourceLabel(data.sourceLabel || target);
      setPages(Array.isArray(data.pages) ? data.pages : []);
      setAskedCount(0);
      setMessages([
        {
          role: "model",
          text: `Ready! I indexed ${data.pagesCount} page${data.pagesCount === 1 ? "" : "s"} from ${data.sourceLabel}.\n\nAsk me anything a customer would ask and I'll answer strictly from that content.`,
        },
      ]);
    } catch {
      setError("Could not reach the demo scanner right now. Please try again in a moment.");
    } finally {
      setScanning(false);
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/\.(txt|md|markdown)$/i.test(file.name)) {
      setError("Please upload a .txt or .md file.");
      return;
    }
    if (file.size > 512 * 1024) {
      setError("File is too large. Please keep demo files under 500 KB.");
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const text = String(reader.result || "").trim().slice(0, MAX_TEXT_CHARS);
      if (text.length < 40) {
        setError("The file does not contain enough text to test.");
        return;
      }
      setError("");
      setFileName(file.name);
      setPasteInput(text);
    };
    reader.readAsText(file);
  };

  const handleLaunchText = () => {
    const trimmed = pasteInput.trim().slice(0, MAX_TEXT_CHARS);
    if (trimmed.length < 40) {
      setError("Please paste at least a short paragraph (40+ characters) or upload a .txt/.md file.");
      return;
    }
    const label = fileName || "your pasted docs";
    setError("");
    setKnowledge(trimmed);
    setSourceLabel(label);
    setPages([]);
    setAskedCount(0);
    setMessages([
      {
        role: "model",
        text: `Loaded ${trimmed.length.toLocaleString()} characters from ${label}.\n\nAsk me a question to test how accurately I answer from your content.`,
      },
    ]);
  };

  const handleAsk = async () => {
    const q = question.trim();
    if (!q || asking || remaining <= 0) return;
    setError("");
    setQuestion("");
    setAsking(true);
    setAskedCount((c) => c + 1);

    const history = messages.slice(1).slice(-6);
    setMessages((prev) => [...prev, { role: "user", text: q }]);

    try {
      const res = await fetch(KB_DEMO_API, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          action: "chat",
          question: q,
          knowledge,
          sourceLabel,
          history,
        }),
      });
      const data = await res.json();
      if (!res.ok || !data.ok) {
        setMessages((prev) => [
          ...prev,
          { role: "model", text: data.error || data.reply || "Something went wrong. Please try again." },
        ]);
      } else {
        setMessages((prev) => [...prev, { role: "model", text: data.reply }]);
      }
    } catch {
      setMessages((prev) => [
        ...prev,
        { role: "model", text: "Connection error. Please try again in a moment." },
      ]);
    } finally {
      setAsking(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/75 p-0 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="kb-demo-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-paper text-ink shadow-2xl sm:h-auto sm:max-h-[90vh] sm:max-w-2xl sm:rounded-3xl sm:border sm:border-rule">
        {/* Header */}
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-navy px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cobalt/25 text-blue-300">
              <Sparkles className="h-4 w-4" />
            </span>
            <div>
              <h3 id="kb-demo-title" className="text-base font-semibold tracking-tight">
                AI Knowledge Base Demo
              </h3>
              <p className="text-xs text-slate-300">
                Test an assistant grounded strictly in your own site or docs
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        {!isChatReady ? (
          <div className="flex-1 overflow-y-auto p-5 sm:p-6">
            {/* Tabs */}
            <div className="grid grid-cols-2 gap-2 rounded-2xl border border-rule bg-paper-2 p-1.5">
              <button
                type="button"
                onClick={() => {
                  setTab("url");
                  setError("");
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  tab === "url" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                <Globe className="h-4 w-4" />
                Scan website
              </button>
              <button
                type="button"
                onClick={() => {
                  setTab("text");
                  setError("");
                }}
                className={`inline-flex items-center justify-center gap-2 rounded-xl px-3 py-2.5 text-sm font-semibold transition ${
                  tab === "text" ? "bg-white text-ink shadow-sm" : "text-muted hover:text-ink"
                }`}
              >
                <FileText className="h-4 w-4" />
                Paste text / file
              </button>
            </div>

            {tab === "url" ? (
              <div className="mt-5 space-y-4">
                <div>
                  <label htmlFor="kb-url" className="block text-sm font-semibold text-ink">
                    Website or Help Center URL
                  </label>
                  <p className="mt-1 text-xs leading-relaxed text-muted">
                    We&apos;ll scan up to 12 key public pages from your domain and spin up an instant test bot.
                  </p>
                  <div className="mt-3 flex flex-col gap-2.5 sm:flex-row">
                    <input
                      id="kb-url"
                      type="url"
                      value={urlInput}
                      onChange={(e) => setUrlInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter" && !scanning) handleScanUrl();
                      }}
                      placeholder="https://docs.yourcompany.com"
                      disabled={scanning}
                      className="min-w-0 flex-1 rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                    />
                    <button
                      type="button"
                      disabled={scanning}
                      onClick={() => handleScanUrl()}
                      className="btn btn-primary shrink-0 justify-center disabled:opacity-60"
                    >
                      {scanning ? (
                        <>
                          <Loader2 className="h-4 w-4 animate-spin" /> Scanning...
                        </>
                      ) : (
                        <>
                          Scan site <ArrowRight className="h-4 w-4" />
                        </>
                      )}
                    </button>
                  </div>
                </div>

                <div className="flex flex-wrap items-center gap-2 text-xs text-muted">
                  <span>No link handy?</span>
                  <button
                    type="button"
                    disabled={scanning}
                    onClick={() => {
                      setUrlInput("https://pixelflow.cloud");
                      handleScanUrl("https://pixelflow.cloud");
                    }}
                    className="font-semibold text-cobalt underline-offset-2 hover:underline"
                  >
                    Try with pixelflow.cloud
                  </button>
                </div>
              </div>
            ) : (
              <div className="mt-5 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="kb-text" className="text-sm font-semibold text-ink">
                    Paste articles / FAQ or load a file
                  </label>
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
                    {fileName ? fileName : "Upload .txt / .md"}
                  </button>
                </div>

                <textarea
                  id="kb-text"
                  rows={6}
                  maxLength={MAX_TEXT_CHARS}
                  value={pasteInput}
                  onChange={(e) => {
                    setPasteInput(e.target.value);
                    if (!e.target.value) setFileName("");
                  }}
                  placeholder="Paste a few help center articles, FAQs, or product notes here..."
                  className="w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                />

                <div className="flex items-center justify-between gap-3">
                  <span className="font-mono text-xs text-muted">
                    {pasteInput.length.toLocaleString()} / {MAX_TEXT_CHARS.toLocaleString()} chars
                  </span>
                  <button type="button" onClick={handleLaunchText} className="btn btn-primary">
                    Launch demo bot <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            )}

            {error && (
              <div className="mt-4 rounded-xl border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-ink">
                <p>{error}</p>
                {tab === "url" && (
                  <button
                    type="button"
                    onClick={() => {
                      setTab("text");
                      setError("");
                    }}
                    className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-cobalt hover:underline"
                  >
                    Switch to Paste text / file <ArrowRight className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            )}

            <p className="mt-5 text-[11px] leading-relaxed text-muted">
              Demo content is kept only in your browser session and sent to Google&apos;s AI to answer your
              test questions. Please avoid pasting confidential or sensitive data.
            </p>
          </div>
        ) : (
          <>
            {/* Source status bar */}
            <div className="flex flex-wrap items-center justify-between gap-2 border-b border-rule bg-paper-2 px-5 py-2.5 text-xs">
              <div className="flex items-center gap-2 text-ink">
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" />
                <span className="font-semibold">{sourceLabel}</span>
                {pages.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setShowPages((v) => !v)}
                    className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] text-cobalt border border-rule hover:border-cobalt"
                  >
                    {pages.length} page{pages.length === 1 ? "" : "s"} {showPages ? "▲" : "▼"}
                  </button>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="font-mono text-[11px] text-muted">
                  {remaining} question{remaining === 1 ? "" : "s"} left
                </span>
                <button
                  type="button"
                  onClick={resetSource}
                  className="inline-flex items-center gap-1 font-semibold text-muted hover:text-ink"
                >
                  <RotateCcw className="h-3.5 w-3.5" /> Change
                </button>
              </div>
            </div>

            {showPages && pages.length > 0 && (
              <ul className="max-h-32 overflow-y-auto border-b border-rule bg-white px-5 py-2.5 text-xs space-y-1">
                {pages.map((p) => (
                  <li key={p.url} className="truncate text-muted">
                    <span className="font-medium text-ink">{p.title}</span> ·{" "}
                    <span className="font-mono text-[11px]">{p.url}</span>
                  </li>
                ))}
              </ul>
            )}

            {/* Chat log */}
            <div
              ref={logRef}
              className="flex-1 space-y-3 overflow-y-auto overscroll-contain p-5"
              aria-live="polite"
            >
              {messages.map((m, i) => (
                <div
                  key={i}
                  className={`flex ${m.role === "user" ? "justify-end" : "justify-start"}`}
                >
                  <div
                    className={`max-w-[88%] whitespace-pre-wrap rounded-2xl px-4 py-2.5 text-sm leading-relaxed ${
                      m.role === "user"
                        ? "rounded-br-sm bg-cobalt text-white"
                        : "rounded-bl-sm border border-rule bg-white text-ink"
                    }`}
                  >
                    {m.text}
                  </div>
                </div>
              ))}
              {asking && (
                <div className="flex justify-start">
                  <div className="inline-flex items-center gap-1.5 rounded-2xl rounded-bl-sm border border-rule bg-white px-4 py-3 text-xs text-muted">
                    <Loader2 className="h-3.5 w-3.5 animate-spin text-cobalt" /> Thinking...
                  </div>
                </div>
              )}
            </div>

            {/* Input */}
            <div className="border-t border-rule bg-white p-4">
              {remaining > 0 ? (
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={question}
                    maxLength={400}
                    onChange={(e) => setQuestion(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") handleAsk();
                    }}
                    placeholder={`Ask something about ${sourceLabel}...`}
                    className="min-w-0 flex-1 rounded-xl border border-rule bg-paper px-3.5 py-2.5 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                  />
                  <button
                    type="button"
                    disabled={asking || !question.trim()}
                    onClick={handleAsk}
                    className="btn btn-primary shrink-0 !px-4 disabled:opacity-50"
                    aria-label="Send question"
                  >
                    <Send className="h-4 w-4" />
                  </button>
                </div>
              ) : (
                <p className="text-center text-xs text-muted">
                  Demo session limit reached. Ready to build this for your full knowledge base?
                </p>
              )}
            </div>
          </>
        )}

        {/* Conversion Footer */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper-2 py-3 pl-5 pr-20 text-xs sm:px-5">
          <span className="text-muted">
            Want this connected to your full Help Center, Slack, or Intercom?
          </span>
          <a
            href={BOOK_HREF}
            {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            onClick={onClose}
            className="inline-flex items-center gap-1 font-semibold text-cobalt hover:underline"
          >
            Book a 30-min call <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
