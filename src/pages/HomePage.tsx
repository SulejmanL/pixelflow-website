import { ArrowRight, ArrowUpRight, Sparkles } from "lucide-react";
import { Hero } from "../components/Hero";
import { AudienceStrip } from "../components/AudienceStrip";
import { WeeklyRadarStrip } from "../components/WeeklyRadarStrip";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICES } from "../content";
import { SERVICE_VISUALS } from "../lib/serviceVisuals";
import { Link } from "../lib/router";

/**
 * Lean, high-speed Home page:
 * Hero -> Built for strip -> Widget-grade Five services grid -> AI Lab & Discovery CTA.
 */
export function HomePage() {
  return (
    <>
      <Hero />
      <AudienceStrip />

      {/* Five services. One flow. */}
      <section
        id="services-overview"
        className="bg-paper py-16 sm:py-24"
        aria-labelledby="services-title"
      >
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="flex flex-wrap items-end justify-between gap-6">
            <div>
              <p className="eyebrow mb-4 text-cobalt">Services</p>
              <h2 id="services-title" className="display max-w-3xl text-3xl sm:text-6xl">
                Five services. <span className="accent-serif">One</span> flow
              </h2>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Instead of juggling separate freelancers for automation, design, documentation,
                support and search, you work with one team that understands how they connect.
              </p>
            </div>

            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt hover:underline"
            >
              All services <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <ol className="mt-10 grid gap-4 sm:mt-12 sm:grid-cols-2 lg:grid-cols-5">
            {SERVICES.map((s) => {
              const vis = SERVICE_VISUALS[s.id];
              const Icon = vis.icon;
              return (
                <li key={s.id}>
                  <Link
                    to={s.path}
                    className="group card-light flex h-full flex-col justify-between overflow-hidden p-5"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br ${vis.iconBg} ${vis.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <span className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                          {s.num}
                        </span>
                      </div>

                      <span className="mt-5 flex items-end justify-between gap-2 text-lg font-semibold leading-tight tracking-tight text-ink">
                        {s.title}
                        <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                      </span>
                      <p className="mt-2 text-xs leading-relaxed text-muted">{s.pitch}</p>
                    </div>

                    <div className="mt-5 flex items-center justify-between border-t border-rule pt-3 font-mono text-[10px] uppercase tracking-wider text-muted">
                      <span>{vis.badgeText}</span>
                      <span className="text-cobalt">{s.subs.length} modules</span>
                    </div>
                  </Link>
                </li>
              );
            })}
          </ol>

          <WeeklyRadarStrip />

          {/* Compact AI Lab + Discovery CTA strip */}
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
                <h3 className="display mt-2.5 text-2xl sm:text-4xl">
                  Ready to move from manual to <span className="accent-serif">flowing</span>
                </h3>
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
