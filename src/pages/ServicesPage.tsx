import { ArrowRight, ArrowUpRight, Clapperboard, Sparkles } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { BOOK_EXTERNAL, BOOK_HREF, PROCESS, SERVICES } from "../content";
import { Link } from "../lib/router";

const KbDemoModal = lazy(() =>
  import("../components/KbDemoModal").then((m) => ({ default: m.KbDemoModal })),
);

const ReelDemoModal = lazy(() =>
  import("../components/ReelDemoModal").then((m) => ({ default: m.ReelDemoModal })),
);

export function ServicesPage() {
  const [kbDemoOpen, setKbDemoOpen] = useState(false);
  const [reelDemoOpen, setReelDemoOpen] = useState(false);

  return (
    <div className="bg-paper pt-24 sm:pt-32">
      <section className="mx-auto max-w-7xl px-5 pb-16 sm:px-8 sm:pb-24">
        <p className="eyebrow mb-4 text-cobalt">All services</p>
        <h1 className="display max-w-3xl text-4xl text-ink sm:text-6xl">
          Five services. <span className="accent-serif">One</span> flow
          <span className="text-orange">.</span>
        </h1>
        <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
          Pick a dedicated service page to explore deliverables, tools, related work and how we
          build it with your team.
        </p>

        <div className="mt-12 grid gap-6 md:grid-cols-2">
          {SERVICES.map((s) => (
            <article
              key={s.id}
              className="card-light flex flex-col justify-between p-6 sm:p-8"
            >
              <div>
                <div className="flex items-center justify-between gap-3">
                  <span className="eyebrow text-cobalt">{s.num}</span>
                  <span className="font-mono text-xs text-muted">{s.subs.length} capabilities</span>
                </div>
                <h2 className="display mt-3 text-2xl text-ink sm:text-3xl">{s.title}</h2>
                <p className="mt-3 text-base font-medium text-ink/85">{s.pitch}</p>
                <p className="mt-2.5 text-sm leading-relaxed text-muted">{s.intro}</p>

                <ul className="mt-5 flex flex-wrap gap-2">
                  {s.subs.map((sub) => (
                    <li
                      key={sub.title}
                      className="rounded-full border border-rule bg-paper px-3 py-1 text-xs font-medium text-ink/80"
                    >
                      {sub.title}
                    </li>
                  ))}
                </ul>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-3 border-t border-rule pt-5">
                <Link to={s.path} className="btn btn-dark !px-4 !py-2.5 text-sm">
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
                  <button
                    type="button"
                    onClick={() => setReelDemoOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-orange/40 bg-orange/10 px-4 py-2 text-xs font-semibold text-ink transition hover:bg-orange hover:text-white"
                  >
                    <Clapperboard className="h-3.5 w-3.5" /> Try a free AI Reel
                  </button>
                )}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* Process */}
      <section className="border-t border-rule bg-paper-2 py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-4 text-cobalt">How we work</p>
          <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
            Small, reviewable steps<span className="text-orange">.</span>
          </h2>
          <ol className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((p) => (
              <li key={p.step} className="rounded-2xl border border-rule bg-white p-6">
                <span className="eyebrow text-cobalt">{p.step}</span>
                <h3 className="mt-3 text-lg font-semibold text-ink">{p.title}</h3>
                <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
              </li>
            ))}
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
      {reelDemoOpen && (
        <Suspense fallback={null}>
          <ReelDemoModal open={reelDemoOpen} onClose={() => setReelDemoOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
