import { useCallback, useEffect, useState } from "react";
import {
  ArrowRight,
  Camera,
  CheckCircle2,
  Copy,
  Download,
  Loader2,
  RotateCcw,
  Upload,
} from "lucide-react";
import { LabModalShell } from "./LabModalShell";
import { LabPausedNotice } from "./LabPausedNotice";
import { TurnstileWidget } from "./TurnstileWidget";
import { LAB_ENDPOINTS, LabOfflineError, postJson, resizeImage } from "../lib/lab";

const API = LAB_ENDPOINTS.adpack;
const POLL_MS = 6000;
const MAX_POLLS = 50;
const MAX_IMAGE_BYTES = 8 * 1024 * 1024;
const STAGES = [
  "Analysing your product photo…",
  "Writing ad copy…",
  "Shooting the studio scene…",
  "Shooting the lifestyle scene…",
  "Shooting the hero close-up…",
  "Starting the ad video…",
];

type Style = "studio" | "lifestyle" | "luxury" | "food";
type AdCopy = { productTitle: string; headlines: string[]; primaryText: string };
type AdImage = { label: string; dataUrl: string };
type Resp = {
  ok: boolean;
  error?: string;
  status?: string;
  jobId?: string;
  videoUrl?: string;
  adCopy?: AdCopy;
  images?: AdImage[];
};
type Phase = "form" | "working" | "done";
type VideoState = "idle" | "rendering" | "ready" | "failed";

const STYLES: { id: Style; label: string; hint: string }[] = [
  { id: "studio", label: "Clean studio", hint: "E-commerce" },
  { id: "lifestyle", label: "Lifestyle", hint: "In real life" },
  { id: "luxury", label: "Luxury", hint: "Editorial" },
  { id: "food", label: "Food & drink", hint: "Appetising" },
];

export function AdPackDemoModal({ paused = false, onClose }: { paused?: boolean; onClose: () => void }) {
  const [isPaused, setIsPaused] = useState(paused);
  const [phase, setPhase] = useState<Phase>("form");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState("");
  const [productName, setProductName] = useState("");
  const [brief, setBrief] = useState("");
  const [style, setStyle] = useState<Style>("studio");
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [error, setError] = useState("");
  const [stage, setStage] = useState(0);
  const [adCopy, setAdCopy] = useState<AdCopy | null>(null);
  const [images, setImages] = useState<AdImage[]>([]);
  const [jobId, setJobId] = useState("");
  const [videoUrl, setVideoUrl] = useState("");
  const [videoState, setVideoState] = useState<VideoState>("idle");
  const [copied, setCopied] = useState("");

  useEffect(
    () => () => {
      if (previewUrl) URL.revokeObjectURL(previewUrl);
    },
    [previewUrl],
  );

  useEffect(() => {
    if (phase !== "working") return;
    const t = window.setInterval(() => setStage((s) => Math.min(s + 1, STAGES.length - 1)), 9000);
    return () => window.clearInterval(t);
  }, [phase]);

  useEffect(() => {
    if (videoState !== "rendering" || !jobId) return;
    let cancelled = false;
    let polls = 0;
    const timer = window.setInterval(async () => {
      polls += 1;
      if (polls > MAX_POLLS) {
        window.clearInterval(timer);
        setVideoState("failed");
        return;
      }
      try {
        const data = await postJson<Resp>(API, { action: "status", jobId });
        if (cancelled) return;
        if (data.ok && data.status === "done" && data.videoUrl) {
          window.clearInterval(timer);
          setVideoUrl(data.videoUrl);
          setVideoState("ready");
        } else if (!data.ok || data.status === "failed") {
          window.clearInterval(timer);
          setVideoState("failed");
        }
      } catch {
        /* transient network error: keep polling */
      }
    }, POLL_MS);
    return () => {
      cancelled = true;
      window.clearInterval(timer);
    };
  }, [videoState, jobId]);

  const reset = useCallback(() => {
    setPhase("form");
    setError("");
    setAdCopy(null);
    setImages([]);
    setJobId("");
    setVideoUrl("");
    setVideoState("idle");
    setToken("");
  }, []);

  const handleFile = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (!/^image\/(jpeg|png|webp)$/.test(f.type)) {
      setError("Please upload a JPG, PNG or WebP photo.");
      return;
    }
    if (f.size > MAX_IMAGE_BYTES) {
      setError("Photo is too large. Please keep it under 8 MB.");
      return;
    }
    setError("");
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
  };

  const copy = (text: string, key: string) => {
    void navigator.clipboard?.writeText(text);
    setCopied(key);
    window.setTimeout(() => setCopied(""), 1800);
  };

  const handleSubmit = async () => {
    if (!file) {
      setError("Upload a product photo first.");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[a-z]{2,}$/i.test(email.trim())) {
      setError("Please enter a valid email so we can follow up with your Ad Pack.");
      return;
    }
    if (!token) {
      setError("Please complete the security check first.");
      return;
    }
    setError("");
    setStage(0);
    setPhase("working");
    try {
      const img = await resizeImage(file, 1280);
      const data = await postJson<Resp>(API, {
        action: "start",
        email: email.trim(),
        style,
        productName: productName.trim(),
        brief: brief.trim(),
        turnstileToken: token,
        imageBase64: img.base64,
        imageMimeType: img.mimeType,
      });
      if (!data.ok || !data.adCopy) {
        setError(data.error || "Could not build your Ad Pack. Please try again.");
        setToken("");
        setPhase("form");
        return;
      }
      setAdCopy(data.adCopy);
      setImages(Array.isArray(data.images) ? data.images : []);
      setJobId(data.jobId || "");
      setVideoState(data.jobId && data.status === "processing" ? "rendering" : "idle");
      setPhase("done");
    } catch (err) {
      if (err instanceof LabOfflineError) {
        setIsPaused(true);
      } else {
        setError("Could not reach the demo server right now. Please try again in a moment.");
        setToken("");
      }
      setPhase("form");
    }
  };

  return (
    <LabModalShell
      titleId="adpack-demo-title"
      title="Free Ad Pack Demo"
      subtitle="One product photo in, a full ad creative set out"
      icon={Camera}
      footerText="Want this running automatically for every product in your store?"
      onClose={onClose}
    >
      {isPaused ? (
        <LabPausedNotice toolName="Photo → Ad Pack" onClose={onClose} />
      ) : (
        <>
          {phase === "form" && (
        <div className="space-y-5">
          <div>
            <p className="text-sm font-semibold text-ink">Product photo</p>
            <label
              htmlFor="adpack-file"
              className="mt-2 flex cursor-pointer items-center gap-4 rounded-2xl border border-dashed border-cobalt/40 bg-white p-4 transition hover:border-cobalt hover:bg-cobalt/5"
            >
              {previewUrl ? (
                <img src={previewUrl} alt="Your product" className="h-20 w-20 rounded-xl object-cover" />
              ) : (
                <span className="inline-flex h-20 w-20 items-center justify-center rounded-xl bg-paper-2 text-cobalt">
                  <Upload className="h-6 w-6" />
                </span>
              )}
              <span className="text-sm">
                <span className="block font-semibold text-ink">
                  {file ? file.name.slice(0, 40) : "Upload a clear photo of one product"}
                </span>
                <span className="text-xs text-muted">JPG, PNG or WebP · plain backgrounds work best</span>
              </span>
              <input id="adpack-file" type="file" accept="image/jpeg,image/png,image/webp" onChange={handleFile} className="hidden" />
            </label>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="adpack-name" className="block text-sm font-semibold text-ink">
                Product name <span className="font-normal text-muted">(optional)</span>
              </label>
              <input
                id="adpack-name"
                type="text"
                maxLength={80}
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="e.g. Ceramic coffee mug"
                className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
              />
            </div>
            <div>
              <label htmlFor="adpack-email" className="block text-sm font-semibold text-ink">
                Email
              </label>
              <input
                id="adpack-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
              />
            </div>
          </div>

          <div>
            <p className="text-sm font-semibold text-ink">Look & feel</p>
            <div className="mt-2 grid grid-cols-2 gap-2 sm:grid-cols-4">
              {STYLES.map((s) => (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => setStyle(s.id)}
                  className={`rounded-xl border px-3 py-2 text-left text-xs transition ${
                    style === s.id ? "border-cobalt bg-cobalt/10 text-ink" : "border-rule bg-white text-muted hover:border-cobalt"
                  }`}
                >
                  <span className="block font-semibold text-ink">{s.label}</span>
                  {s.hint}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label htmlFor="adpack-brief" className="block text-sm font-semibold text-ink">
              Anything we should know? <span className="font-normal text-muted">(optional)</span>
            </label>
            <textarea
              id="adpack-brief"
              rows={2}
              maxLength={400}
              value={brief}
              onChange={(e) => setBrief(e.target.value)}
              placeholder="Audience, tone, offer, season…"
              className="mt-2 w-full rounded-xl border border-rule bg-white px-4 py-3 text-base text-ink outline-none transition focus:border-cobalt sm:text-sm"
            />
          </div>

          <TurnstileWidget onToken={setToken} />

          {error && (
            <div className="rounded-xl border border-orange/30 bg-orange/10 px-4 py-3 text-sm text-ink">{error}</div>
          )}

          <button type="button" onClick={handleSubmit} className="btn btn-primary w-full justify-center">
            Build my free Ad Pack <ArrowRight className="h-4 w-4" />
          </button>
          <p className="text-[11px] leading-relaxed text-muted">
            One free demo per email each month. Your photo is sent to Google&apos;s AI to create the creatives.
            Please avoid confidential material.
          </p>
        </div>
      )}

      {phase === "working" && (
        <div className="flex flex-col items-center gap-5 py-10 text-center">
          <Loader2 className="h-9 w-9 animate-spin text-cobalt" />
          <div>
            <p className="text-base font-semibold text-ink">{STAGES[stage]}</p>
            <p className="mt-1 text-sm text-muted">This takes about a minute. Please keep this window open.</p>
          </div>
          <ol className="grid w-full max-w-sm gap-1.5 text-left text-xs">
            {STAGES.map((s, i) => (
              <li
                key={s}
                className={`flex items-center gap-2 rounded-lg px-3 py-1.5 ${
                  i < stage ? "text-muted" : i === stage ? "bg-cobalt/10 font-semibold text-cobalt" : "text-muted/60"
                }`}
              >
                {i < stage ? <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> : <span className="h-3.5 w-3.5 rounded-full border border-current" />}
                {s.replace("…", "")}
              </li>
            ))}
          </ol>
        </div>
      )}

      {phase === "done" && adCopy && (
        <div className="space-y-6">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <CheckCircle2 className="h-4 w-4 text-emerald-600" /> Your Ad Pack for {adCopy.productTitle}
          </div>

          {images.length > 0 && (
            <div>
              <p className="eyebrow text-cobalt">Ad creatives</p>
              <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {images.map((im) => (
                  <figure key={im.label} className="overflow-hidden rounded-2xl border border-rule bg-white">
                    <img src={im.dataUrl} alt={`${adCopy.productTitle}: ${im.label}`} className="aspect-[4/5] w-full object-cover" />
                    <figcaption className="flex items-center justify-between gap-2 px-3 py-2 text-xs">
                      <span className="font-semibold text-ink">{im.label}</span>
                      <a
                        href={im.dataUrl}
                        download={`pixelflow-${im.label.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.png`}
                        className="inline-flex items-center gap-1 font-semibold text-cobalt hover:underline"
                      >
                        <Download className="h-3.5 w-3.5" /> Save
                      </a>
                    </figcaption>
                  </figure>
                ))}
              </div>
            </div>
          )}

          <div>
            <p className="eyebrow text-cobalt">Ad video (9:16)</p>
            <div className="mt-3">
              {videoState === "rendering" && (
                <div className="flex items-center gap-3 rounded-2xl border border-rule bg-white p-4 text-sm">
                  <Loader2 className="h-5 w-5 shrink-0 animate-spin text-cobalt" />
                  <span className="text-muted">Rendering your 6-second ad video… usually 1–2 minutes. Your images and copy are ready now.</span>
                </div>
              )}
              {videoState === "ready" && (
                <div className="space-y-3">
                  <video
                    src={videoUrl}
                    controls
                    autoPlay
                    loop
                    playsInline
                    className="mx-auto aspect-[9/16] max-h-[55vh] rounded-2xl border border-rule bg-obsidian"
                  />
                  {!videoUrl.startsWith("data:") && (
                    <a href={`${videoUrl}&download=1`} download className="btn btn-ghost w-full justify-center">
                      <Download className="h-4 w-4" /> Download MP4
                    </a>
                  )}
                </div>
              )}
              {videoState === "failed" && (
                <p className="rounded-xl border border-rule bg-white px-4 py-3 text-sm text-muted">
                  The video could not be rendered this time, though your images and ad copy above are ready to use.
                </p>
              )}
              {videoState === "idle" && (
                <p className="rounded-xl border border-rule bg-white px-4 py-3 text-sm text-muted">
                  Video was skipped for this run. The full pipeline includes it.
                </p>
              )}
            </div>
          </div>

          <div>
            <p className="eyebrow text-cobalt">Headlines</p>
            <ul className="mt-3 space-y-1.5">
              {adCopy.headlines.map((h) => (
                <li key={h} className="rounded-xl border border-rule bg-white px-3.5 py-2 text-sm text-ink">
                  {h}
                </li>
              ))}
            </ul>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <p className="eyebrow text-cobalt">Primary text</p>
              <button
                type="button"
                onClick={() => copy(adCopy.primaryText, "text")}
                className="inline-flex items-center gap-1 text-xs font-semibold text-cobalt hover:underline"
              >
                <Copy className="h-3.5 w-3.5" /> {copied === "text" ? "Copied" : "Copy"}
              </button>
            </div>
            <p className="mt-2 whitespace-pre-wrap rounded-xl border border-rule bg-white px-3.5 py-3 text-sm text-ink">
              {adCopy.primaryText}
            </p>
          </div>

          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-ink"
          >
            <RotateCcw className="h-3.5 w-3.5" /> Back
          </button>
        </div>
      )}
        </>
      )}
    </LabModalShell>
  );
}
