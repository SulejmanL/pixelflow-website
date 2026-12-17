import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  Clapperboard,
  Download,
  Loader2,
  RotateCcw,
  Upload,
  X,
} from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF } from "../content";

const REEL_DEMO_API = "https://n8n.srv1528732.hstgr.cloud/webhook/reel-demo";
const TURNSTILE_SITE_KEY = "0x4AAAAAAG0jmWULcDo6PN9w";
const TURNSTILE_SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
const POLL_MS = 6000;
const MAX_POLLS = 50; // ~5 minutes
const MAX_IMAGE_BYTES = 4 * 1024 * 1024;

type Turnstile = {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      theme?: "light" | "dark" | "auto";
    },
  ) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};

declare global {
  interface Window {
    turnstile?: Turnstile;
  }
}

let turnstileLoader: Promise<void> | null = null;
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!turnstileLoader) {
    turnstileLoader = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = TURNSTILE_SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        turnstileLoader = null;
        reject(new Error("turnstile"));
      };
      document.head.appendChild(s);
    });
  }
  return turnstileLoader;
}

type Plan = { brandName: string; hooks: string[]; scriptBeats: string[]; caption: string };
type Phase = "form" | "rendering" | "done" | "error";
type Style = "promo" | "cinematic" | "story" | "ugc";

const STYLES: { id: Style; label: string; hint: string }[] = [
  { id: "promo", label: "Product promo", hint: "Punchy ad" },
  { id: "cinematic", label: "Cinematic", hint: "Brand film" },
  { id: "story", label: "Story", hint: "Human, warm" },
  { id: "ugc", label: "UGC style", hint: "Creator feel" },
];

function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || "").replace(/^data:[^;]+;base64,/, ""));
    reader.onerror = () => reject(new Error("read"));
    reader.readAsDataURL(file);
  });
}

async function callApi(payload: Record<string, unknown>) {
  const res = await fetch(REEL_DEMO_API, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  return (await res.json()) as {
    ok: boolean;
    error?: string;
    status?: "processing" | "done" | "failed";
    jobId?: string;
    videoUrl?: string;
    plan?: Plan;
  };
}

export function ReelDemoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [phase, setPhase] = useState<Phase>("form");
  const [url, setUrl] = useState("");
  const [brief, setBrief] = useState("");
  const [email, setEmail] = useState("");
  const [style, setStyle] = useState<Style>("promo");
  const [image, setImage] = useState<File | null>(null);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [token, setToken] = useState("");
  const [tsFailed, setTsFailed] = useState(false);
  const [plan, setPlan] = useState<Plan | null>(null);
  const [jobId, setJobId] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [elapsed, setElapsed] = useState(0);

  const tsBox = useRef<HTMLDivElement>(null);
  const tsId = useRef<string | undefined>(undefined);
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

  // Turnstile widget (only while the form is visible)
  useEffect(() => {
    if (!open || phase !== "form") return;
    let cancelled = false;
    loadTurnstile()
      .then(() => {
        if (cancelled || !tsBox.current || !window.turnstile) return;
        tsId.current = window.turnstile.render(tsBox.current, {
          sitekey: TURNSTILE_SITE_KEY,
          theme: "light",
          callback: (t) => setToken(t),
          "expired-callback": () => setToken(""),
          "error-callback": () => setToken(""),
        });
      })
      .catch(() => {
        if (!cancelled) setTsFailed(true);
      });
    return () => {
      cancelled = true;
      if (tsId.current && window.turnstile) {
        try {
          window.turnstile.remove(tsId.current);
        } catch {
          /* widget already gone */
        }
      }
      tsId.current = undefined;
    };
  }, [open, phase]);

  // Poll the render job
  useEffect(() => {
    if (phase !== "rendering" || !jobId) return;
    let cancelled = false;
    let polls = 0;
    const timer = window.setInterval(async () => {
      polls += 1;
      setElapsed(polls * (POLL_MS / 1000));
      if (polls > MAX_POLLS) {
        window.clearInterval(timer);
        setError("The video is taking longer than expected. Please try again in a minute.");
        setPhase("error");
        return;
      }
      try {
        const data = await callApi({ action: "status", jobId });
        if (cancelled) return;
        if (data.ok && data.status === "done" && data.videoUrl) {
          window.clearInterval(timer);
          setVideoUrl(data.videoUrl);
          setPhase("done");
        } else if (!data.ok || data.status === "failed") {
          window.clearInterval(timer);
          setError(data.error || "Video generation failed. Please try a different brief.");
          setPhase("error");
        }
      } catch {
        /* transient network error: keep polling */
      }
    }, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [phase, jobId]);

  const reset = useCallback(() => {
    setPhase("form");
    setError("");
    setPlan(null);
    setJobId("");
    setVideoUrl("");
    setElapsed(0);
    setToken("");
  }, []);

  if (!open) return null;

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!/^image\/(jpeg|png|webp)$/.test(file.type)) {
      setError("Please upload a JPG, PNG or WebP image.");
      return;
    }
    if (file.size > MAX_IMAGE_BYTES) {
      setError("Image is too large. Please keep it under 4 MB.");
      return;
    }
    setError("");
    setImage(file);
  };

  const handleSubmit = async () => {
    if (submitting) return;
    if (!url.trim() && brief.trim().length < 12 && !image) {
      setError("Add your website URL, a short description, or a product photo.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      setError("Please enter a valid email so we can send you the Reel.");
      return;
    }
    if (!token) {
      setError("Please complete the security check first.");
      return;
    }
    setError("");
    setSubmitting(true);
    try {
      const payload: Record<string, unknown> = {
        action: "start",
        url: url.trim(),
        brief: brief.trim(),
        email: email.trim(),
        style,
        turnstileToken: token,
      };
      if (image) {
        payload.imageBase64 = await fileToBase64(image);
        payload.imageMimeType = image.type;
      }
      const data = await callApi(payload);
      if (!data.ok || !data.jobId) {
        setError(data.error || "Could not start your demo. Please try again.");
        if (tsId.current && window.turnstile) window.turnstile.reset(tsId.current);
        setToken("");
        return;
      }
      setPlan(data.plan ?? null);
      setJobId(data.jobId);
      setElapsed(0);
      setPhase("rendering");
    } catch {
      setError("Could not reach the demo server right now. Please try again in a moment.");
      if (tsId.current && window.turnstile) window.turnstile.reset(tsId.current);
      setToken("");
    } finally {
      setSubmitting(false);
    }
  };

  const planBlock = plan && (
    <div className="space-y-4 text-sm">
      <div>
        <p className="eyebrow text-cobalt">Hook options</p>
        <ul className="mt-2 space-y-1.5">
          {plan.hooks.map((h) => (
            <li key={h} className="rounded-xl border border-rule bg-white px-3.5 py-2 text-ink">
              “{h}”
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="eyebrow text-cobalt">Shot plan</p>
        <ul className="mt-2 space-y-1 text-muted">
          {plan.scriptBeats.map((b) => (
            <li key={b} className="font-mono text-xs">
              {b}
            </li>
          ))}
        </ul>
      </div>
      <div>
        <p className="eyebrow text-cobalt">Caption</p>
        <p className="mt-2 whitespace-pre-wrap rounded-xl border border-rule bg-white px-3.5 py-2 text-ink">
          {plan.caption}
        </p>
      </div>
    </div>
  );

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/75 p-0 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby="reel-demo-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-paper text-ink shadow-2xl sm:h-auto sm:max-h-[92vh] sm:max-w-2xl sm:rounded-3xl sm:border sm:border-rule">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-navy px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cobalt/25 text-blue-300">
              <Clapperboard className="h-4 w-4" />
            </span>
            <div>
              <h3 id="reel-demo-title" className="text-base font-semibold tracking-tight">
                Free AI Reel Demo
              </h3>
              <p className="text-xs text-slate-300">One free 8-second vertical Reel for your brand</p>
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

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">
          {phase === "form" && (
            <div className="space-y-5">
              <div>
                <label htmlFor="reel-url" className="block text-sm font-semibold text-ink">
                  Your website URL
                </label>
                <input
                  id="reel-url"
                  type="text"
                  inputMode="url"
                  value={url}
                  onChange={(e) => setUrl(e.target.value)}
                  placeholder="yourbrand.com"
                  className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                />
              </div>

              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="reel-brief" className="text-sm font-semibold text-ink">
                    Or describe it / add a product photo
                  </label>
                  <input
                    ref={fileRef}
                    type="file"
                    accept="image/jpeg,image/png,image/webp"
                    onChange={handleImage}
                    className="hidden"
                  />
                  <button
                    type="button"
                    onClick={() => fileRef.current?.click()}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-white px-3 py-1.5 text-xs font-semibold text-ink transition hover:border-cobalt hover:text-cobalt"
                  >
                    <Upload className="h-3.5 w-3.5" />
                    {image ? image.name.slice(0, 22) : "Upload photo"}
                  </button>
                </div>
                <textarea
                  id="reel-brief"
                  rows={3}
                  maxLength={600}
                  value={brief}
                  onChange={(e) => setBrief(e.target.value)}
                  placeholder="e.g. Handmade ceramic mugs for coffee lovers, cozy minimal style"
                  className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                />
              </div>

              <div>
                <p className="text-sm font-semibold text-ink">Style</p>
                <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {STYLES.map((s) => (
                    <button
                      key={s.id}
                      type="button"
                      onClick={() => setStyle(s.id)}
                      className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                        style === s.id
                          ? "border-cobalt bg-cobalt/10 text-ink"
                          : "border-rule bg-white text-muted hover:border-cobalt"
                      }`}
                    >
                      <span className="block font-semibold text-ink">{s.label}</span>
                      {s.hint}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label htmlFor="reel-email" className="block text-sm font-semibold text-ink">
                  Email
                </label>
                <input
                  id="reel-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@company.com"
                  className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
                />
              </div>

              <div ref={tsBox} />
              {tsFailed && (
                <p className="text-xs text-muted">
                  Security check could not load. Disable ad blockers for this page and reload.
                </p>
              )}

              {error && (
                <div className="rounded-xl border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-ink">
                  {error}
                </div>
              )}

              <button
                type="button"
                disabled={submitting}
                onClick={handleSubmit}
                className="btn btn-primary w-full justify-center disabled:opacity-60"
              >
                {submitting ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" /> Starting...
                  </>
                ) : (
                  <>
                    Generate my free Reel <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
              <p className="text-[11px] leading-relaxed text-muted">
                One free demo per email each month. Your input is sent to Google&apos;s AI to create the
                video. Please avoid confidential data.
              </p>
            </div>
          )}

          {phase === "rendering" && (
            <div className="space-y-5">
              <div className="flex items-center gap-3 rounded-2xl border border-rule bg-white p-4">
                <Loader2 className="h-5 w-5 shrink-0 animate-spin text-cobalt" />
                <div className="text-sm">
                  <p className="font-semibold text-ink">Rendering your Reel…</p>
                  <p className="text-xs text-muted">
                    Usually 1–2 minutes{elapsed > 0 ? ` · ${elapsed}s elapsed` : ""}. Your concept is ready below.
                  </p>
                </div>
              </div>
              {planBlock}
            </div>
          )}

          {phase === "done" && (
            <div className="space-y-5">
              <div className="flex items-center gap-2 text-sm font-semibold text-ink">
                <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Your Reel is ready
              </div>
              <video
                src={videoUrl}
                controls
                autoPlay
                loop
                playsInline
                className="mx-auto aspect-[9/16] max-h-[60vh] rounded-2xl border border-rule bg-obsidian"
              />
              <a
                href={`${videoUrl}&download=1`}
                className="btn btn-ghost w-full justify-center"
                download
              >
                <Download className="h-4 w-4" /> Download MP4
              </a>
              {planBlock}
              <button
                type="button"
                onClick={reset}
                className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Back
              </button>
            </div>
          )}

          {phase === "error" && (
            <div className="space-y-4">
              <div className="rounded-xl border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-ink">
                {error || "Something went wrong."}
              </div>
              {planBlock}
              <button type="button" onClick={reset} className="btn btn-ghost">
                <RotateCcw className="h-4 w-4" /> Try again
              </button>
            </div>
          )}
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper-2 px-5 py-3 text-xs">
          <span className="text-muted">Want a monthly, fully automated Reels pipeline for your brand?</span>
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
