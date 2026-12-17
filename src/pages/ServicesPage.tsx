import { ArrowRight, ArrowUpRight, Clapperboard, Sparkles } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { BOOK_EXTERNAL, BOOK_HREF, PROCESS, SERVICES } from "../content";
import { getSubVisual, PROCESS_ICONS, SERVICE_VISUALS } from "../lib/serviceVisuals";
import { Link } from "../lib/router";

const KbDemoModal = lazy(() =>
  import("../components/KbDemoModal").then((m) => ({ default: m.KbDemoModal })),
);

export function ServicesPage() {
  const [kbDemoOpen, setKbDemoOpen] = useState(false);

  return (
    <div className="bg-paper pt-24 sm:pt-32">
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24">
        <p className="eyebrow mb-4 text-cobalt">All services</p>
        <h1 className="display max-w-3xl text-4xl text-ink sm:text-6xl">
          Five services. <span className="accent-serif">One</span> flow
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          Pick a dedicated service page to explore deliverables, tools, related work and how we
          build it with your team.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {SERVICES.map((s) => {
            const vis = SERVICE_VISUALS[s.id];
            const Icon = vis.icon;
            return (
              <article
                key={s.id}
                className="group card-light flex flex-col justify-between p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${vis.iconBg} ${vis.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <div>
                        <span className="eyebrow text-cobalt">
                          {s.num} · {vis.badgeText}
                        </span>
                        <h2 className="display mt-0.5 text-2xl text-ink">{s.title}</h2>
                      </div>
                    </div>
                    <span className="shrink-0 rounded-full border border-rule bg-paper px-2.5 py-1 font-mono text-[10px] font-semibold text-cobalt">
                      {s.subs.length} modules
                    </span>
                  </div>

                  <p className="mt-5 text-base font-semibold text-ink">{s.pitch}</p>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{s.intro}</p>

                  <ul className="mt-5 flex flex-wrap gap-1.5">
                    {s.subs.map((sub) => {
                      const SubIcon = getSubVisual(sub.title, s.id).icon;
                      return (
                        <li
                          key={sub.title}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-ink/85"
                        >
                          <SubIcon className="h-3.5 w-3.5 text-cobalt" />
                          {sub.title}
                        </li>
                      );
                    })}
                  </ul>
                </div>

                <div className="mt-7 flex flex-wrap items-center gap-2.5 border-t border-rule pt-5">
                  <Link to={s.path} className="btn btn-primary !px-4 !py-2.5 text-sm">
                    Explore {s.accent} <ArrowRight className="h-4 w-4" />
                  </Link>
                  {(s.id === "ai" || s.id === "kb") && (
                    <button
                      type="button"
                      onClick={() => setKbDemoOpen(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-4 py-2 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                    >
                      <Sparkles className="h-3.5 w-3.5" /> Test on your site
                    </button>
                  )}
                  {s.id === "ai" && (
                    <Link
                      to="/ai-lab"
                      className="inline-flex items-center gap-1.5 rounded-full border border-sky-400/40 bg-sky-500/10 px-4 py-2 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                    >
                      <Clapperboard className="h-3.5 w-3.5" /> Visit the AI Lab
                    </Link>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Process */}
      <section className="border-t border-rule bg-paper-2 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-4 text-cobalt">How we work</p>
          <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
            Small, <span className="accent-serif">reviewable</span> steps
          </h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((p, i) => {
              const pi = PROCESS_ICONS[i % PROCESS_ICONS.length];
              const PIcon = pi.icon;
              return (
                <li key={p.step} className="group card-light p-6">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${pi.bg} ${pi.glow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                    >
                      <PIcon className="h-4.5 w-4.5" />
                    </span>
                    <span className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                      {p.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-ink">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
                </li>
              );
            })}
          </ol>

          <div className="mt-12 flex flex-wrap items-center gap-3">
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link to="/contact" className="btn btn-ghost">
              Send a message <ArrowRight className="h-4 w-4" />
            </Link>
          </div>
        </div>
      </section>

      {kbDemoOpen && (
        <Suspense fallback={null}>
          <KbDemoModal open={kbDemoOpen} onClose={() => setKbDemoOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
