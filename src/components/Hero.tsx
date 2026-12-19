import { lazy, Suspense, useState } from "react";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICE_SUMMARIES, type ServiceId } from "../contentCore";
import { HUB_COLORS, SERVICE_VISUALS } from "../lib/serviceCoreVisuals";
import { Link } from "../lib/router";
import { LogoMark } from "./Logo";

const ConstellationScene = lazy(() =>
  import("./ConstellationScene").then((m) => ({ default: m.ConstellationScene })),
);

function ConstellationStagePlaceholder() {
  return (
    <div className="h-full w-full rounded-[1.85rem] border border-rule bg-white p-2 shadow-[0_26px_60px_-26px_rgba(20,72,255,0.28)] sm:p-2.5">
      <div
        className="relative h-full w-full overflow-hidden rounded-[1.4rem] border border-sky-400/25 bg-gradient-to-br from-[#091e47] via-[#0c2757] to-[#081b3d] select-none"
        aria-hidden="true"
      >
        <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-60" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(ellipse 62% 58% at 20% 52%, rgba(0,149,255,0.28), transparent 72%), radial-gradient(ellipse 48% 46% at 80% 24%, rgba(56,189,248,0.18), transparent 70%), radial-gradient(ellipse 48% 48% at 78% 76%, rgba(52,211,153,0.14), transparent 70%)",
          }}
        />
        <div className="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-3.5">
          <span className="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-wider text-emerald-200 uppercase backdrop-blur-sm sm:text-[10px]">
            <span className="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
            <span className="truncate">
              <span className="hidden sm:inline">Live topology · </span>5 systems
            </span>
          </span>
        </div>
        <div className="absolute left-[2%] top-[49%] z-20 -translate-y-1/2 rounded-2xl p-1 sm:left-[5.5%] sm:top-[52%] sm:p-1.5">
          <LogoMark variant="hero" className="h-[7.2rem] w-auto sm:h-[13.4rem] lg:h-[15.6rem]" />
        </div>
      </div>
    </div>
  );
}

export function Hero() {
  const [activeService, setActiveService] = useState<ServiceId | null>(null);
  const [pulseSignal, setPulseSignal] = useState(0);

  const triggerModule = (id: ServiceId) => {
    setActiveService(id);
    setPulseSignal((n) => n + 1);
  };

  return (
    <section id="top" className="relative isolate overflow-hidden border-b border-rule bg-paper pt-24 sm:pt-28">
      <div className="grid-bg absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-28 top-4 -z-10 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,rgba(0,149,255,0)_70%)]"
        aria-hidden="true"
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 pb-8 sm:px-8 lg:min-h-[39rem] lg:grid-cols-12 lg:gap-10 lg:pb-10">
        {/* Copy — instant 0ms LCP with AI-Lab cobalt HUD pill */}
        <div className="relative z-10 min-w-0 lg:col-span-5">
          <span className="hud-pill">
            <span className="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt-deep" aria-hidden="true" />
            <span>n8n &amp; AI · Knowledge Bases · Support Ops · Web &amp; SEO</span>
          </span>

          <h1 className="display mt-5 text-[2.45rem] leading-[1.04] text-ink sm:mt-6 sm:text-6xl lg:text-[4.35rem]">
            From manual
            <br />
            to <span className="accent-serif">flowing</span>
            <span className="mt-3 block font-sans text-[0.98rem] font-semibold leading-snug tracking-[-0.015em] text-cobalt-deep sm:mt-4 sm:text-lg">
              AI &amp; n8n Automation, Knowledge Bases &amp; Support Ops for SaaS
            </span>
          </h1>

          <p className="mt-4 max-w-[31rem] text-base leading-relaxed text-muted sm:mt-5 sm:text-lg">
            Principal-led studio building n8n workflows, docs-grounded AI assistants, knowledge base
            migrations, support operations and fast React websites, without manual copy-pasting.
          </p>

          <div className="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary w-full justify-center sm:w-auto"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link to="/ai-lab" className="btn btn-ghost w-full justify-center sm:w-auto">
              <Sparkles className="h-4 w-4 text-cobalt" />
              Try the AI Lab
            </Link>
          </div>

          <p className="mt-6 font-mono text-[11px] font-medium tracking-wide text-muted">
            <span className="text-cobalt-deep">●</span> Direct founder delivery · Free 30-min discovery call
          </p>
        </div>

        {/* AI-Lab Framed Sapphire HUD Constellation Stage */}
        <div className="relative min-w-0 h-[26rem] sm:h-[29rem] lg:col-span-7 lg:h-[33.5rem]">
          <Suspense fallback={<ConstellationStagePlaceholder />}>
            <ConstellationScene
              selectedService={activeService}
              onSelectService={setActiveService}
              pulseSignal={pulseSignal}
            />
          </Suspense>
        </div>
      </div>

      {/* Interactive Topology Controller & Quick Service Strip */}
      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <div className="flex items-center gap-2 rounded-2xl border border-rule bg-white/90 p-2 shadow-sm backdrop-blur">
          <span className="hidden shrink-0 px-2.5 font-mono text-[10px] font-semibold tracking-wider text-muted uppercase sm:inline-block">
            Explore service:
          </span>
          <ul className="flex min-w-0 flex-1 flex-nowrap gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
            {SERVICE_SUMMARIES.map((s) => {
              const Icon = SERVICE_VISUALS[s.id].icon;
              const isSelected = activeService === s.id;
              return (
                <li key={s.id} className="shrink-0">
                  <div className="inline-flex items-center">
                    <button
                      type="button"
                      onMouseEnter={() => triggerModule(s.id)}
                      onClick={() => triggerModule(s.id)}
                      aria-pressed={isSelected}
                      className={`inline-flex cursor-pointer items-center gap-2 whitespace-nowrap rounded-xl border px-3 py-1.5 text-xs font-semibold transition-all sm:text-[13px] ${
                        isSelected
                          ? "border-cobalt-deep bg-cobalt-deep text-white shadow-sm"
                          : "border-rule/80 bg-paper text-ink/85 hover:border-cobalt/50 hover:bg-white hover:text-cobalt-deep"
                      }`}
                    >
                      <span
                        className="h-1.5 w-1.5 rounded-full"
                        style={{ backgroundColor: isSelected ? "#ffffff" : HUB_COLORS[s.id] }}
                      />
                      <Icon className="h-3.5 w-3.5" />
                      <span>{s.shortTitle ?? s.title}</span>
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
          <Link
            to={activeService ? (SERVICE_SUMMARIES.find((s) => s.id === activeService)?.path ?? "/services") : "/services"}
            className="hidden items-center gap-1 rounded-xl px-3 py-1.5 font-mono text-[11px] font-semibold text-cobalt-deep transition hover:bg-cobalt/10 lg:inline-flex"
          >
            {activeService ? "View service" : "All services"} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
