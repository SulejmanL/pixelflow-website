import { useState } from "react";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICES, type ServiceId } from "../content";
import { HUB_COLORS, SERVICE_VISUALS } from "../lib/serviceVisuals";
import { Link } from "../lib/router";
import { ConstellationScene } from "./ConstellationScene";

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
          <ConstellationScene
            selectedService={activeService}
            onSelectService={setActiveService}
            pulseSignal={pulseSignal}
          />
        </div>
      </div>

      {/* Interactive Topology Controller & Quick Service Strip */}
      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <div className="flex items-center gap-2 rounded-2xl border border-rule bg-white/90 p-2 shadow-sm backdrop-blur">
          <span className="hidden shrink-0 px-2.5 font-mono text-[10px] font-semibold tracking-wider text-muted uppercase sm:inline-block">
            Explore service:
          </span>
          <ul className="flex min-w-0 flex-1 flex-nowrap gap-1.5 overflow-x-auto [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:flex-wrap sm:overflow-visible">
            {SERVICES.map((s) => {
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
            to={activeService ? (SERVICES.find((s) => s.id === activeService)?.path ?? "/services") : "/services"}
            className="hidden items-center gap-1 rounded-xl px-3 py-1.5 font-mono text-[11px] font-semibold text-cobalt-deep transition hover:bg-cobalt/10 lg:inline-flex"
          >
            {activeService ? "View service" : "All services"} <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
      </div>
    </section>
  );
}
