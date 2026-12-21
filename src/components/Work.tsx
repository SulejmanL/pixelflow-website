import { useMemo, useState } from "react";
import { ArrowRight, ArrowUpRight, CheckCircle2, Quote } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, PROJECTS, SERVICES, TESTIMONIALS, type ServiceId } from "../content";
import { Link } from "../lib/router";
import { getProjectVisual, getToolIcon } from "../lib/serviceVisuals";
import { PageHero } from "./PageHero";
import { ProjectStageVisual } from "./ServiceStageVisual";
import { Reveal } from "./Reveal";

export function Work() {
  const [filter, setFilter] = useState<ServiceId | "all">("all");

  const counts = useMemo(() => {
    const map: Record<string, number> = { all: PROJECTS.length };
    for (const s of SERVICES) {
      map[s.id] = PROJECTS.filter((p) => p.services.includes(s.id)).length;
    }
    return map;
  }, []);

  const shown = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.services.includes(filter))),
    [filter],
  );

  return (
    <>
      <PageHero
        id="work"
        eyebrow="Case studies · Production SaaS & AI systems"
        title={
          <h1 className="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">
            Case Studies &amp; Systems That <span className="accent-serif">Shipped</span>
          </h1>
        }
        lead="Verified n8n automations, knowledge base migrations, AI support assistants and live operational dashboards running in production."
        description="Because most client pipelines operate inside private SaaS workspaces, full node architectures and live walkthroughs are shared directly on a discovery call."
      />

      <section className="bg-paper py-14 sm:py-20" aria-label="Projects and client feedback">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          {/* Gamified Filter Pills with Live Counts */}
          <div
            className="-mx-5 flex flex-nowrap gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
            role="group"
            aria-label="Filter projects by service"
          >
            <button
              type="button"
              onClick={() => setFilter("all")}
              aria-pressed={filter === "all"}
              className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                filter === "all"
                  ? "border-cobalt bg-cobalt text-white shadow-sm"
                  : "border-rule bg-white text-ink/85 hover:border-cobalt hover:text-cobalt"
              }`}
            >
              <span>All</span>
              <span
                className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                  filter === "all" ? "bg-white/20 text-white" : "bg-paper text-cobalt"
                }`}
              >
                {counts.all}
              </span>
            </button>

            {SERVICES.filter((s) => counts[s.id] > 0).map((s) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setFilter(s.id)}
                aria-pressed={filter === s.id}
                className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                  filter === s.id
                    ? "border-cobalt bg-cobalt text-white shadow-sm"
                    : "border-rule bg-white text-ink/85 hover:border-cobalt hover:text-cobalt"
                }`}
              >
                <span>{s.shortTitle ?? s.title}</span>
                <span
                  className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                    filter === s.id ? "bg-white/20 text-white" : "bg-paper text-cobalt"
                  }`}
                >
                  {counts[s.id]}
                </span>
              </button>
            ))}
          </div>

          {/* Split-Stage Project Cards */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            {shown.map((p, i) => {
              const pVis = getProjectVisual(p.title, p.services[0] ?? "ai");
              const Icon = pVis.icon;
              return (
                <Reveal key={p.title} delay={i * 0.05} className="h-full min-w-0">
                  <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-rule bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cobalt/45 hover:shadow-[0_26px_54px_-24px_rgba(20,72,255,0.3)]">
                    <ProjectStageVisual title={p.title} />

                    <div className="flex flex-1 flex-col p-5 sm:p-7">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex min-w-0 flex-1 items-start gap-3.5">
                          <span
                            className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${pVis.bg} ${pVis.glow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                          >
                            <Icon className="h-5 w-5" />
                          </span>
                          <div className="min-w-0 flex-1">
                            <p className="eyebrow text-cobalt">{p.tag}</p>
                            <h2 className="mt-0.5 text-lg leading-snug font-semibold tracking-tight text-ink sm:text-2xl">
                              {p.title}
                            </h2>
                          </div>
                        </div>
                        <span className="shrink-0 rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-muted">
                          {p.note}
                        </span>
                      </div>

                      <p className="mt-3.5 inline-flex w-fit items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        {p.metric}
                      </p>

                      <p className="mt-3 text-sm leading-relaxed text-muted sm:text-[0.95rem]">
                        {p.text}
                      </p>

                      {p.link && (
                        <div className="mt-3">
                          <a
                            href={p.link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-cobalt underline-offset-4 transition hover:underline"
                          >
                            {p.link.label}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      )}

                      <div className="mt-auto pt-6">
                        <ul className="flex flex-wrap gap-1.5 border-t border-rule pt-4">
                          {p.stack.map((tech) => {
                            const ToolIcon = getToolIcon(tech);
                            return (
                              <li
                                key={tech}
                                className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-ink/85"
                              >
                                <ToolIcon className="h-3.5 w-3.5 text-cobalt" />
                                {tech}
                              </li>
                            );
                          })}
                        </ul>
                      </div>
                    </div>
                  </article>
                </Reveal>
              );
            })}
          </div>

          {/* High-Contrast Editorial Testimonials */}
          <div className="mt-16">
            <p className="eyebrow mb-3 text-cobalt-deep">SaaS leadership endorsements</p>
            <h2 className="display max-w-2xl text-3xl text-ink sm:text-4xl">
              Trusted inside <span className="accent-serif">real SaaS operations</span>
            </h2>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {TESTIMONIALS.map((t, i) => (
                <Reveal key={t.name} delay={i * 0.06} className="h-full min-w-0">
                  <figure className="flex h-full min-w-0 flex-col justify-between rounded-3xl border border-rule bg-white p-5 shadow-sm sm:p-6">
                    <div>
                      <div className="mb-4 flex items-center justify-between">
                        <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cobalt/10 text-cobalt">
                          <Quote className="h-4 w-4" />
                        </span>
                        <span className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                          VERIFIED
                        </span>
                      </div>
                      <blockquote className="text-[0.95rem] leading-relaxed text-ink/90">
                        “{t.quote}”
                      </blockquote>
                    </div>
                    <figcaption className="mt-6 border-t border-rule pt-4 text-sm">
                      <span className="font-semibold text-ink">{t.name}</span>
                      <span className="mt-0.5 block text-xs text-muted">{t.role}</span>
                    </figcaption>
                  </figure>
                </Reveal>
              ))}
            </div>
          </div>

          {/* Sapphire Conversion CTA Band */}
          <div className="on-dark relative mt-14 overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10">
            <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow text-sky-300">See a live walkthrough</p>
                <h2 className="display mt-2 max-w-xl text-2xl sm:text-4xl">
                  Want a similar system <span className="accent-serif">wired for your team</span>?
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
