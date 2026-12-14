import { ArrowRight, ArrowUpRight } from "lucide-react";
import { Hero } from "../components/Hero";
import { AudienceStrip } from "../components/AudienceStrip";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICES } from "../content";
import { Link } from "../lib/router";

/**
 * Lean, high-speed Home page modeled on doyoueven.ai:
 * Hero -> Built for strip -> Five services overview -> Compact CTA.
 * Deep service breakdowns, work, about and contact live on dedicated routes.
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
                <span className="text-orange">.</span>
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

          <ol className="mt-10 grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule sm:mt-12 sm:grid-cols-2 lg:grid-cols-5">
            {SERVICES.map((s) => (
              <li key={s.id} className="bg-white">
                <Link
                  to={s.path}
                  className="group flex h-full flex-col justify-between gap-6 p-5 transition-colors hover:bg-paper-2 sm:gap-8"
                >
                  <span className="eyebrow text-cobalt">{s.num}</span>
                  <div>
                    <span className="flex items-end justify-between gap-2 text-lg font-semibold leading-tight tracking-tight text-ink">
                      {s.title}
                      <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                    </span>
                    <p className="mt-2.5 text-xs leading-relaxed text-muted">{s.pitch}</p>
                  </div>
                </Link>
              </li>
            ))}
          </ol>

          {/* Compact proof + conversion strip */}
          <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-3xl border border-rule bg-navy px-6 py-8 text-white sm:mt-16 sm:flex-row sm:items-center sm:px-10 sm:py-10">
            <div>
              <p className="eyebrow text-blue-300">Free 30-minute discovery call</p>
              <h3 className="display mt-2 text-2xl sm:text-4xl">
                Ready to move from manual to <span className="accent-serif text-blue-300">flowing</span>
                <span className="text-orange">.</span>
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
              <Link to="/work" className="btn btn-ghost-dark">
                See our work <ArrowRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
