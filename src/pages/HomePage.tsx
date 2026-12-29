import { lazy, Suspense } from "react";
import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { Hero } from "../components/Hero";
import { AudienceStrip } from "../components/AudienceStrip";
import { ServiceStageVisual } from "../components/ServiceStageVisual";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICE_SUMMARIES } from "../contentCore";
import { SERVICE_VISUALS } from "../lib/serviceCoreVisuals";
import { Link } from "../lib/router";

const FlowComparisonWidget = lazy(() =>
  import("../components/FlowComparisonWidget").then((m) => ({
    default: m.FlowComparisonWidget,
  })),
);
const WeeklyRadarStrip = lazy(() =>
  import("../components/WeeklyRadarStrip").then((m) => ({
    default: m.WeeklyRadarStrip,
  })),
);

/**
 * Lean, AI-Lab-consistent Home page:
 * Light Hero + Framed Sapphire Constellation -> Crisp Built-for strip ->
 * Split-Stage 3+2 Bento Services Grid -> Interactive Manual-to-Flowing Simulator ->
 * Weekly Radar Strip -> Sapphire Conversion CTA.
 */
export function HomePage() {
  return (
    <>
      <Hero />
      <AudienceStrip />

      {/* Five services. One flow. */}
      <section
        id="services-overview"
        className="bg-paper py-16 sm:py-22"
        aria-labelledby="services-title"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-3 text-cobalt-deep">Core capabilities · Principal-led delivery</p>
              <h2 id="services-title" className="display max-w-3xl text-3xl text-ink sm:text-5xl">
                AI workflows, docs, support &amp; web in <span className="accent-serif">one</span> flow
              </h2>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Instead of juggling separate freelancers for n8n automation, knowledge base
                migration, helpdesk operations, React web design and technical SEO &amp; GEO, you work
                directly with one hands-on studio that wires them together.
              </p>
            </div>

            <Link
              to="/services"
              className="btn btn-ghost !px-4 !py-2.5 text-sm"
            >
              Explore all services <ArrowRight className="h-4 w-4 text-cobalt" />
            </Link>
          </div>

          {/* 3 + 2 Split-Stage Bento Grid matching AI Lab & Radar cards */}
          <ol className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
            {SERVICE_SUMMARIES.map((s, idx) => {
              const vis = SERVICE_VISUALS[s.id];
              const Icon = vis.icon;
              const colSpan =
                idx < 3
                  ? "lg:col-span-2"
                  : idx === 4
                    ? "md:col-span-2 lg:col-span-3"
                    : "lg:col-span-3";
              return (
                <li key={s.id} className={`min-w-0 ${colSpan}`}>
                  <Link
                    to={s.path}
                    className="group flex h-full w-full flex-col overflow-hidden rounded-3xl border border-rule bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cobalt/45 hover:shadow-[0_26px_54px_-24px_rgba(20,72,255,0.3)]"
                  >
                    {/* Top Sapphire HUD Stage */}
                    <div className="relative overflow-hidden bg-[#091e47] px-4 pb-3.5 pt-3.5 text-white sm:px-5">
                      <div
                        className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${vis.stageAccent} opacity-95`}
                        aria-hidden="true"
                      />
                      <div
                        className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55"
                        aria-hidden="true"
                      />
                      <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-400/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-sky-200 uppercase">
                          <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
                          {vis.badgeText}
                        </span>
                        <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                          MODULE {s.num}
                        </span>
                      </div>

                      <ServiceStageVisual id={s.id} compact />
                    </div>

                    {/* Crisp White Card Body */}
                    <div className="flex flex-1 flex-col justify-between p-5 sm:p-6">
                      <div className="min-w-0">
                        <div className="flex items-start gap-3.5">
                          <span
                            className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${vis.iconBg} ${vis.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="eyebrow text-cobalt">
                              {s.num} · {s.subCount} deliverables
                            </p>
                            <h3 className="mt-0.5 flex items-start justify-between gap-2 text-lg leading-snug font-semibold tracking-tight text-ink sm:text-xl">
                              <span className="min-w-0 break-words">{s.title}</span>
                              <ArrowUpRight className="mt-1 h-4 w-4 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                            </h3>
                          </div>
                        </div>

                        <p className="mt-3.5 text-sm leading-relaxed text-muted">{s.pitch}</p>
                      </div>

                      <div className="mt-5 flex flex-wrap gap-1.5 border-t border-rule pt-4">
                        {s.tools.slice(0, 4).map((tool) => (
                          <span
                            key={tool}
                            className="max-w-full rounded-lg border border-rule bg-paper px-2.5 py-1 font-mono text-[11px] font-medium text-ink/85"
                          >
                            {tool}
                          </span>
                        ))}
                      </div>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>

          {/* Interactive B2B Gamification Simulator */}
          <Suspense fallback={<div className="mt-12 min-h-[26rem] sm:mt-16" />}>
            <FlowComparisonWidget />
          </Suspense>

          {/* Weekly Radar Widget */}
          <Suspense fallback={<div className="mt-12 min-h-[19rem] sm:mt-16" />}>
            <WeeklyRadarStrip />
          </Suspense>

          {/* Framed Sapphire Conversion CTA Band */}
          <div className="on-dark relative mt-12 overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] px-6 py-8 text-white shadow-xl sm:mt-16 sm:px-10 sm:py-10">
            <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
            <div
              className="pointer-events-none absolute -right-24 -top-24 h-72 w-72 rounded-full bg-sky-400/25 blur-3xl"
              aria-hidden="true"
            />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow inline-flex items-center gap-2 text-sky-300">
                  <Sparkles className="h-3.5 w-3.5 text-sky-300" />
                  Free 30-minute discovery call · Live AI Lab
                </p>
                <h2 className="display mt-2.5 text-2xl sm:text-4xl">
                  Ready to move from manual to <span className="accent-serif">flowing</span>?
                </h2>
              </div>
              <div className="flex flex-wrap items-center gap-3">
                <a
                  href={BOOK_HREF}
                  {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                  className="btn btn-primary"
                >
                  Book a discovery call <ArrowUpRight className="h-4 w-4" />
                </a>
                <Link to="/ai-lab" className="btn btn-ghost-dark">
                  Try the AI Lab <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
