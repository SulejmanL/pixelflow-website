import { lazy, Suspense, useEffect, useState } from "react";
import {
  ArrowRight,
  ArrowUpRight,
  Camera,
  CheckCircle2,
  Clapperboard,
  FileText,
  Globe,
  Image as ImageIcon,
  Mail,
  Mic,
  PauseCircle,
  Play,
  Rocket,
  Sparkles,
  Video,
  Volume2,
  Workflow,
  Zap,
  type LucideIcon,
} from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, EMAIL } from "../content";
import { isLabEndpointPaused, LAB_ENDPOINTS, type LabId, type LabStatus } from "../lib/lab";
import { Reveal } from "../components/Reveal";

const ReelDemoModal = lazy(() =>
  import("../components/ReelDemoModal").then((m) => ({ default: m.ReelDemoModal })),
);
const AdPackDemoModal = lazy(() =>
  import("../components/AdPackDemoModal").then((m) => ({ default: m.AdPackDemoModal })),
);
const SopDemoModal = lazy(() =>
  import("../components/SopDemoModal").then((m) => ({ default: m.SopDemoModal })),
);
const KbDemoModal = lazy(() =>
  import("../components/KbDemoModal").then((m) => ({ default: m.KbDemoModal })),
);

type Pill = { icon: LucideIcon; label: string };

type LabProject = {
  id: LabId;
  num: string;
  category: string;
  title: string;
  icon: LucideIcon;
  iconBg: string;
  iconGlow: string;
  stageAccent: string;
  time: string;
  tagline: string;
  deliverables: Pill[];
  doneForYou: string;
  cta: string;
};

const PROJECTS: LabProject[] = [
  {
    id: "reels",
    num: "01",
    category: "Video engine",
    title: "AI Reels Engine",
    icon: Clapperboard,
    iconBg: "from-[#f97316] via-[#ec4899] to-[#6366f1]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(249,115,22,0.55)]",
    stageAccent: "from-[#f97316]/35 via-[#ec4899]/20 to-[#1448ff]/35",
    time: "~2 min",
    tagline: "Paste your URL or product photo and get a ready-to-post 9:16 Reel with native sound.",
    deliverables: [
      { icon: Play, label: "8s 9:16 MP4" },
      { icon: Volume2, label: "Native audio" },
      { icon: Sparkles, label: "3 hooks + copy" },
    ],
    doneForYou: "Monthly Reels pipeline wired directly to your store or content calendar.",
    cta: "Try 1 free Reel",
  },
  {
    id: "adpack",
    num: "02",
    category: "Creative suite",
    title: "Photo → Ad Pack",
    icon: Camera,
    iconBg: "from-[#1448ff] via-[#2563eb] to-[#06b6d4]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(20,72,255,0.55)]",
    stageAccent: "from-[#1448ff]/40 via-[#38bdf8]/25 to-[#f97316]/25",
    time: "~90 sec",
    tagline: "Drop one plain product photo and unlock studio creatives, a vertical video ad, and copy.",
    deliverables: [
      { icon: ImageIcon, label: "3 studio shots" },
      { icon: Play, label: "9:16 ad video" },
      { icon: Sparkles, label: "Ad headlines" },
    ],
    doneForYou: "Auto-generates full ad packs for every new product in Shopify or Sheets.",
    cta: "Unlock free Ad Pack",
  },
  {
    id: "sop",
    num: "03",
    category: "Docs engine",
    title: "Voice & Video → SOP",
    icon: FileText,
    iconBg: "from-[#10b981] via-[#0ea5e9] to-[#1448ff]",
    iconGlow: "shadow-[0_10px_24px_-6px_rgba(16,185,129,0.5)]",
    stageAccent: "from-[#10b981]/35 via-[#38bdf8]/25 to-[#6366f1]/30",
    time: "~15 sec",
    tagline: "Turn any screen recording, voice note, or rough notes into a polished Help Center guide.",
    deliverables: [
      { icon: CheckCircle2, label: "Step-by-step" },
      { icon: Sparkles, label: "Edge-case FAQ" },
      { icon: FileText, label: "1-click Markdown" },
    ],
    doneForYou: "Turns Loom, Zoom, or Slack updates into live Notion, Guru, or Help Center docs.",
    cta: "Generate free SOP",
  },
];

const STEPS = [
  {
    step: "01",
    title: "Play with a free credit",
    text: "Pick any widget above and run it on your real brand, photo, or recording. No call required.",
  },
  {
    step: "02",
    title: "We wire it to your stack",
    text: "We connect the winning workflow straight into your shop, Slack, Drive, or Help Center.",
  },
  {
    step: "03",
    title: "We run & maintain it",
    text: "True done-for-you delivery: hosted, monitored, and tuned so outputs keep landing automatically.",
  },
];

function StageVisual({ id }: { id: LabId }) {
  if (id === "reels") {
    return (
      <div className="relative flex h-32 items-center justify-center">
        {/* Left floating hook chip */}
        <div className="z-10 -mr-2 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-white/20 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-1.5 group-hover:-translate-y-0.5">
          <Sparkles className="h-3.5 w-3.5 shrink-0 text-orange" />
          <span>3 viral hooks</span>
        </div>

        {/* 9:16 Mini Reel phone frame */}
        <div className="relative z-20 flex h-28 w-[4.5rem] flex-col justify-between overflow-hidden rounded-2xl border-2 border-white/30 bg-gradient-to-b from-[#ff7a18] via-[#af002d]/80 to-[#1448ff] p-2 shadow-[0_14px_34px_-6px_rgba(249,115,22,0.55)] transition-transform duration-300 group-hover:scale-105">
          <div className="flex items-center justify-between">
            <span className="rounded bg-black/45 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-white">
              9:16
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_6px_#34d399]" />
          </div>

          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white text-ink shadow-md transition-transform duration-300 group-hover:scale-110">
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          </div>

          {/* Mini audio equalizer bars */}
          <div className="flex items-end justify-center gap-0.5">
            {[45, 85, 60, 100, 70, 50, 80].map((h, idx) => (
              <span
                key={idx}
                className="w-1 rounded-full bg-white/90"
                style={{ height: `${Math.round((h / 100) * 12)}px` }}
              />
            ))}
          </div>
        </div>

        {/* Right floating sound chip */}
        <div className="z-10 -ml-2 mt-8 flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl border border-orange/40 bg-obsidian/90 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-lg backdrop-blur-md transition-transform duration-300 group-hover:translate-x-1.5 group-hover:translate-y-0.5">
          <Volume2 className="h-3.5 w-3.5 shrink-0 text-orange" />
          <span>Audio ON</span>
        </div>
      </div>
    );
  }

  if (id === "adpack") {
    return (
      <div className="relative flex h-32 items-center justify-center">
        {/* Left fanned studio shot */}
        <div className="flex h-24 w-20 -rotate-6 flex-col justify-between rounded-xl border border-white/25 bg-gradient-to-br from-slate-100 to-slate-300 p-2 text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-2 group-hover:-rotate-12">
          <span className="w-fit rounded bg-ink/10 px-1.5 py-0.5 font-mono text-[8px] font-semibold">
            STUDIO
          </span>
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm">
            <Camera className="h-4 w-4 text-cobalt" />
          </div>
          <span className="h-1.5 w-10 rounded-full bg-ink/20" />
        </div>

        {/* Center elevated video ad card */}
        <div className="z-20 -mx-2 flex h-28 w-22 flex-col justify-between rounded-2xl border-2 border-white/35 bg-gradient-to-br from-[#1448ff] via-[#2563eb] to-[#06b6d4] p-2.5 text-white shadow-[0_14px_32px_-6px_rgba(20,72,255,0.65)] transition-transform duration-300 group-hover:-translate-y-1 group-hover:scale-105">
          <div className="flex items-center justify-between">
            <span className="rounded bg-white/20 px-1.5 py-0.5 font-mono text-[8px] font-bold">
              AD PACK
            </span>
            <Sparkles className="h-3 w-3 text-amber-300" />
          </div>
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-full bg-white text-cobalt shadow">
            <Play className="ml-0.5 h-3.5 w-3.5 fill-current" />
          </div>
          <span className="text-center font-mono text-[9px] font-semibold text-blue-100">
            3× + Video
          </span>
        </div>

        {/* Right fanned lifestyle shot */}
        <div className="flex h-24 w-20 rotate-6 flex-col justify-between rounded-xl border border-white/25 bg-gradient-to-br from-amber-100 via-orange-100 to-rose-200 p-2 text-ink shadow-lg transition-transform duration-300 group-hover:translate-x-2 group-hover:rotate-12">
          <span className="w-fit rounded bg-orange/20 px-1.5 py-0.5 font-mono text-[8px] font-semibold text-orange">
            LIFE
          </span>
          <div className="mx-auto flex h-8 w-8 items-center justify-center rounded-lg bg-white shadow-sm">
            <ImageIcon className="h-4 w-4 text-orange" />
          </div>
          <span className="h-1.5 w-10 rounded-full bg-ink/20" />
        </div>
      </div>
    );
  }

  return (
    <div className="relative flex h-32 items-center justify-center gap-2 sm:gap-2.5">
      {/* Voice / video input capsule */}
      <div className="flex shrink-0 items-center gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/15 px-2.5 py-2.5 text-white shadow-lg backdrop-blur-sm transition-transform duration-300 group-hover:-translate-x-1 sm:px-3">
        <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-emerald-400 text-obsidian shadow">
          <Mic className="h-4 w-4" />
        </span>
        <div className="flex items-center gap-0.5">
          {[35, 80, 55, 95, 65, 40].map((h, idx) => (
            <span
              key={idx}
              className="w-1 rounded-full bg-emerald-300"
              style={{ height: `${Math.round((h / 100) * 16)}px` }}
            />
          ))}
        </div>
      </div>

      <ArrowRight className="h-4 w-4 shrink-0 text-emerald-300 transition-transform duration-300 group-hover:translate-x-0.5" />

      {/* Crisp high-contrast SOP doc card */}
      <div className="w-32 rounded-2xl border border-white/30 bg-white p-2.5 text-ink shadow-[0_14px_30px_-8px_rgba(16,185,129,0.45)] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5 sm:w-36">
        <div className="flex items-center justify-between border-b border-rule pb-1.5">
          <span className="font-mono text-[9px] font-bold text-ink">GUIDE.MD</span>
          <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
            READY
          </span>
        </div>
        <div className="mt-1.5 space-y-1">
          {["1. Clear steps", "2. Edge cases", "3. Team FAQ"].map((row) => (
            <div key={row} className="flex items-center gap-1 text-[10px] font-medium text-ink/85">
              <CheckCircle2 className="h-3 w-3 shrink-0 text-emerald-600" />
              <span className="truncate">{row}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export function AILabPage() {
  const [active, setActive] = useState<LabId | null>(null);
  const [kbOpen, setKbOpen] = useState(false);
  const [statuses, setStatuses] = useState<Record<LabId, LabStatus>>({
    reels: "checking",
    adpack: "checking",
    sop: "checking",
  });
  const close = () => setActive(null);

  useEffect(() => {
    let cancelled = false;
    const ids: LabId[] = ["reels", "adpack", "sop"];
    void Promise.all(
      ids.map(async (id) => {
        const paused = await isLabEndpointPaused(LAB_ENDPOINTS[id]);
        return [id, paused ? "paused" : "online"] as const;
      }),
    ).then((entries) => {
      if (cancelled) return;
      setStatuses(Object.fromEntries(entries) as Record<LabId, LabStatus>);
    });
    return () => {
      cancelled = true;
    };
  }, []);

  const anyPaused = Object.values(statuses).some((s) => s === "paused");
  const allPaused = Object.values(statuses).every((s) => s === "paused");

  return (
    <>
      <section
        id="ai-lab"
        className="relative isolate overflow-hidden border-b border-rule bg-paper text-ink"
      >
        <div className="grid-bg absolute inset-0 -z-10" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-24 top-0 -z-10 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,rgba(0,184,255,0)_70%)]"
          aria-hidden="true"
        />
        <div className="relative z-10 mx-auto max-w-7xl px-5 pb-14 pt-28 sm:px-8 sm:pb-18 sm:pt-36">
          <span className="hud-pill">
            <span className="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
            <span>Done-for-you AI systems · Interactive playground</span>
          </span>
          <h1 className="display mt-6 max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">
            The AI <span className="accent-serif">Lab</span>
            <span className="mt-3 block font-sans text-base font-semibold tracking-tight text-cobalt-deep sm:text-xl">
              Live Website KB Q&amp;A, Video-to-SOP, Product Ad Pack &amp; AI Reels Generators
            </span>
          </h1>
          <p className="mt-5 max-w-2xl text-lg font-medium leading-snug text-ink/85 sm:text-xl">
            Test our done-for-you systems live on your own brand in under two minutes.
          </p>
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
            Every widget below comes with a free test run. If you like what it produces, we plug the full
            pipeline into your business and run it for you end-to-end.
          </p>
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a href="#demos" className="btn btn-primary">
              Launch a free demo <ArrowRight className="h-4 w-4" />
            </a>
            <button
              type="button"
              onClick={() => setKbOpen(true)}
              className="btn btn-ghost"
            >
              <Globe className="h-4 w-4 text-cobalt" />
              Test KB bot on your site
            </button>
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-ghost"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
          </div>
        </div>
      </section>

      <section id="demos" className="bg-paper py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <p className="eyebrow mb-3 text-cobalt">Interactive widgets</p>
              <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
                Claim your free <span className="accent-serif">test run</span>
              </h2>
            </div>
            {allPaused ? (
              <p className="inline-flex items-center gap-2 rounded-full border border-rule bg-white px-3.5 py-1.5 font-mono text-xs font-semibold text-ink/85 shadow-2xs">
                <span className="h-2 w-2 rounded-full bg-amber-500" />
                On-request demo mode
              </p>
            ) : (
              <p className="inline-flex items-center gap-2 rounded-full border border-emerald-500/25 bg-emerald-500/10 px-3.5 py-1.5 font-mono text-xs font-semibold text-emerald-800">
                <span className="h-2 w-2 rounded-full bg-emerald-500" />
                1 free token unlocked per widget
              </p>
            )}
          </div>

          {anyPaused && (
            <div className="mt-6 flex flex-col gap-4 rounded-2xl border border-rule border-l-4 border-l-cobalt bg-white p-5 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-start gap-3.5">
                <span className="mt-0.5 inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-cobalt/10 text-cobalt">
                  <PauseCircle className="h-5 w-5" />
                </span>
                <div className="text-sm leading-relaxed text-ink/90">
                  <p className="font-semibold text-ink">
                    {allPaused
                      ? "Self-serve runs are paused. Live brand demos are available on request"
                      : "Some self-serve runs are paused. Live brand demos are available on request"}
                  </p>
                  <p className="mt-0.5 text-muted">
                    Automated tokens are paused to conserve AI compute credits. Book a quick video
                    walkthrough or email us and we will run any engine live on your brand.
                  </p>
                </div>
              </div>
              <div className="flex shrink-0 flex-wrap items-center gap-2.5">
                <a
                  href={BOOK_HREF}
                  {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="btn btn-primary !py-2.5 text-xs"
                >
                  <Video className="h-3.5 w-3.5" />
                  Book video demo
                </a>
                <a
                  href={`mailto:${EMAIL}?subject=${encodeURIComponent("AI Lab Live Demo Request")}`}
                  className="btn btn-ghost !py-2.5 text-xs"
                >
                  <Mail className="h-3.5 w-3.5 text-cobalt" />
                  {EMAIL}
                </a>
              </div>
            </div>
          )}

          <Reveal className="mt-10">
            <article className="group relative overflow-hidden rounded-3xl border border-rule bg-white p-5 shadow-sm transition-all duration-300 hover:border-cobalt/45 hover:shadow-[0_24px_48px_-24px_rgba(20,72,255,0.28)] sm:p-7">
              <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-emerald-800 uppercase">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Instant sandbox · No email required
                    </span>
                    <span className="inline-flex items-center gap-1 rounded-full border border-rule bg-paper px-2.5 py-1 font-mono text-[10px] font-semibold text-cobalt">
                      <Zap className="h-3 w-3 text-orange" />
                      ~5 sec
                    </span>
                  </div>

                  <div className="mt-4 flex items-center gap-3.5">
                    <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-[#1448ff] via-[#0ea5e9] to-[#10b981] text-white shadow-[0_10px_24px_-6px_rgba(20,72,255,0.5)] ring-1 ring-inset ring-white/30">
                      <Globe className="h-5 w-5" />
                    </span>
                    <div className="min-w-0">
                      <p className="font-mono text-[11px] font-semibold tracking-wider text-cobalt uppercase">
                        Support &amp; Docs Engine
                      </p>
                      <h3 className="mt-0.5 text-lg leading-snug font-semibold tracking-tight text-ink sm:text-2xl">
                        Live Website Knowledge Base Q&amp;A
                      </h3>
                    </div>
                  </div>

                  <p className="mt-3 max-w-3xl text-sm leading-relaxed text-muted">
                    Paste any public website or Help Center URL (or upload <code className="font-mono text-xs text-ink">.txt</code> /{" "}
                    <code className="font-mono text-xs text-ink">.md</code> notes) to crawl up to 12 prioritized pages and test an AI support assistant grounded strictly in your own docs.
                  </p>

                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {[
                      "Up to 12 pages crawled",
                      "Strictly grounded (no guessing)",
                      "Anti-bot paste/file fallback",
                    ].map((pill) => (
                      <span
                        key={pill}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-ink/85"
                      >
                        <CheckCircle2 className="h-3.5 w-3.5 text-cobalt" />
                        {pill}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="flex shrink-0 flex-col gap-2.5 lg:w-64">
                  <p className="rounded-xl border-l-2 border-cobalt bg-paper-2/85 px-3 py-2 text-xs leading-snug text-ink/80">
                    <strong className="font-semibold text-cobalt">Done-for-you:</strong> Full help center assistant wired to Intercom, Zendesk, Slack, or your site.
                  </p>
                  <button
                    type="button"
                    onClick={() => setKbOpen(true)}
                    className="btn btn-primary w-full justify-center !py-3 text-sm"
                  >
                    Test on your site <ArrowRight className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </article>
          </Reveal>

          <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
            {PROJECTS.map((p) => {
              const Icon = p.icon;
              const isPaused = statuses[p.id] === "paused";
              return (
                <Reveal key={p.id} className="h-full min-w-0">
                  <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-rule bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cobalt/45 hover:shadow-[0_26px_54px_-24px_rgba(20,72,255,0.32)]">
                    {/* High-contrast Gamified Visual Stage */}
                    <button
                      type="button"
                      onClick={() => setActive(p.id)}
                      aria-label={`Open ${p.title} demo`}
                      className="relative block w-full cursor-pointer overflow-hidden bg-[#091e47] px-4 pb-4 pt-4 text-left text-white focus:outline-none sm:px-5"
                    >
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${p.stageAccent} opacity-95`}
                        aria-hidden="true"
                      />
                      <div
                        className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55"
                        aria-hidden="true"
                      />

                      {/* Gamified HUD bar */}
                      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                        {isPaused ? (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-amber-300/45 bg-amber-400/20 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-amber-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-amber-300" />
                            PAUSED · ON REQUEST
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-emerald-200">
                            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
                            1 FREE RUN
                          </span>
                        )}
                        <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                          <Zap className="h-3 w-3 text-amber-300" />
                          {p.time}
                        </span>
                      </div>

                      {/* Custom Interactive Visualization */}
                      <div className="relative z-10 mt-2">
                        <StageVisual id={p.id} />
                      </div>
                    </button>

                    {/* Compact, balanced card body */}
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      {/* Rich 3D gradient icon badge + clean title stack */}
                      <div className="flex items-center gap-3.5">
                        <span
                          className={`relative inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${p.iconBg} ${p.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                        >
                          <Icon className="h-5 w-5 drop-shadow-sm" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="font-mono text-[11px] font-semibold uppercase tracking-wider text-cobalt">
                            {p.num} · {p.category}
                          </p>
                          <h3 className="mt-0.5 text-lg leading-snug font-semibold tracking-tight text-ink sm:text-xl">
                            {p.title}
                          </h3>
                        </div>
                      </div>

                      <p className="mt-3.5 text-sm leading-relaxed text-muted">{p.tagline}</p>

                      {/* Compact output pills */}
                      <div className="mt-4 flex flex-wrap gap-1.5">
                        {p.deliverables.map((d) => {
                          const PillIcon = d.icon;
                          return (
                            <span
                              key={d.label}
                              className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-ink/85"
                            >
                              <PillIcon className="h-3.5 w-3.5 text-cobalt" />
                              {d.label}
                            </span>
                          );
                        })}
                      </div>

                      {/* Aligned bottom block: Done-for-you strip + CTA */}
                      <div className="mt-auto space-y-4 pt-5">
                        <p className="rounded-xl border-l-2 border-cobalt bg-paper-2/85 px-3 py-2 text-xs leading-snug text-ink/80">
                          <strong className="font-semibold text-cobalt">Done-for-you:</strong>{" "}
                          {p.doneForYou}
                        </p>
                        <button
                          type="button"
                          onClick={() => setActive(p.id)}
                          className="btn btn-primary w-full justify-center !py-3 text-sm"
                        >
                          {isPaused ? "Request live demo" : p.cta}
                          <ArrowRight className="h-4 w-4 transition-transform duration-200 group-hover:translate-x-0.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>
        </div>
      </section>

      <section className="border-t border-rule bg-paper-2 py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-3 text-cobalt">How done-for-you works</p>
          <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
            From live test to <span className="accent-serif">hands-off pipeline</span>
          </h2>
          <ol className="mt-10 grid grid-cols-1 gap-5 md:grid-cols-3">
            {STEPS.map((s) => (
              <li key={s.step} className="card-light min-w-0 p-5 sm:p-6">
                <span className="inline-flex rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                  {s.step}
                </span>
                <h3 className="mt-3.5 text-lg font-semibold text-ink">{s.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="relative overflow-hidden border-t border-sky-400/20 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] py-16 text-white on-dark sm:py-22">
        <div className="grid-bg-dark absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="relative z-10 mx-auto flex max-w-7xl flex-col items-start gap-6 px-5 sm:px-8 lg:flex-row lg:items-center lg:justify-between">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 text-sky-300">
              <Rocket className="h-4 w-4" />
              <span className="eyebrow">Ready when you are</span>
            </span>
            <h2 className="display mt-4 text-3xl sm:text-5xl">
              Want one of these <span className="accent-serif">running in your business</span>?
            </h2>
            <p className="mt-4 text-base leading-relaxed text-slate-300">
              Tell us which workflow eats your week. We will scope it on a 30-minute call and show you how
              it plugs into the tools you already use.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href={`mailto:${EMAIL}`} className="btn btn-ghost-dark">
              <Workflow className="h-4 w-4" /> {EMAIL}
            </a>
          </div>
        </div>
      </section>

      {active === "reels" && (
        <Suspense fallback={null}>
          <ReelDemoModal open paused={statuses.reels === "paused"} onClose={close} />
        </Suspense>
      )}
      {active === "adpack" && (
        <Suspense fallback={null}>
          <AdPackDemoModal paused={statuses.adpack === "paused"} onClose={close} />
        </Suspense>
      )}
      {active === "sop" && (
        <Suspense fallback={null}>
          <SopDemoModal paused={statuses.sop === "paused"} onClose={close} />
        </Suspense>
      )}
      {kbOpen && (
        <Suspense fallback={null}>
          <KbDemoModal open={kbOpen} onClose={() => setKbOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
