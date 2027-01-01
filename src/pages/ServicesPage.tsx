import {
  ArrowRight,
  ArrowUpRight,
  Bot,
  Clapperboard,
  FileSpreadsheet,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { PageHero } from "../components/PageHero";
import { ServiceStageVisual } from "../components/ServiceStageVisual";
import { BOOK_EXTERNAL, BOOK_HREF, PROCESS, SERVICES } from "../content";
import { getSubVisual, PROCESS_ICONS, SERVICE_VISUALS } from "../lib/serviceVisuals";
import { Link } from "../lib/router";

const KbDemoModal = lazy(() =>
  import("../components/KbDemoModal").then((m) => ({ default: m.KbDemoModal })),
);
const N8nLinterModal = lazy(() =>
  import("../components/N8nLinterModal").then((m) => ({ default: m.N8nLinterModal })),
);
const TicketTriageModal = lazy(() =>
  import("../components/TicketTriageModal").then((m) => ({ default: m.TicketTriageModal })),
);
const WbrGeneratorModal = lazy(() =>
  import("../components/WbrGeneratorModal").then((m) => ({ default: m.WbrGeneratorModal })),
);
const SeoAuditDemoModal = lazy(() =>
  import("../components/SeoAuditDemoModal").then((m) => ({ default: m.SeoAuditDemoModal })),
);

export function ServicesPage() {
  const [kbDemoOpen, setKbDemoOpen] = useState(false);
  const [linterOpen, setLinterOpen] = useState(false);
  const [triageOpen, setTriageOpen] = useState(false);
  const [wbrOpen, setWbrOpen] = useState(false);
  const [seoOpen, setSeoOpen] = useState(false);

  return (
    <>
      <PageHero
        eyebrow="Core capabilities · Principal-led technical systems"
        title={
          <h1 className="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">
            AI Automation, Docs, Support Ops &amp; Web <span className="accent-serif">Services</span>
          </h1>
        }
        lead="Five connected systems, scoped, built and verified directly with zero agency hand-offs."
        description="Pick a service below to inspect deliverables, stack integrations, interactive demos, FAQs and real production builds."
        actions={
          <>
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link to="/ai-lab" className="btn btn-ghost">
              <Sparkles className="h-4 w-4 text-cobalt" />
              Try the AI Lab
            </Link>
          </>
        }
      />

      <section className="bg-paper py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-6">
            {SERVICES.map((s, idx) => {
              const vis = SERVICE_VISUALS[s.id];
              const Icon = vis.icon;
              const spanClass =
                idx < 3
                  ? "lg:col-span-2"
                  : idx === 4
                    ? "md:col-span-2 lg:col-span-3"
                    : "lg:col-span-3";
              return (
                <article
                  key={s.id}
                  className={`group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-rule bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cobalt/45 hover:shadow-[0_26px_54px_-24px_rgba(20,72,255,0.3)] ${spanClass}`}
                >
                  {/* AI-Lab Split-Stage Sapphire HUD Header */}
                  <Link
                    to={s.path}
                    className="relative block overflow-hidden bg-[#091e47] px-4 pb-4 pt-4 text-white sm:px-5"
                  >
                    <div
                      className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${vis.stageAccent} opacity-95`}
                      aria-hidden="true"
                    />
                    <div
                      className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55"
                      aria-hidden="true"
                    />
                    <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-400/15 px-2.5 py-1 font-mono text-[10px] font-semibold tracking-wider text-sky-200 uppercase">
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
                        {vis.badgeText}
                      </span>
                      <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
                        {s.subs.length} MODULES
                      </span>
                    </div>

                    <ServiceStageVisual id={s.id} />
                  </Link>

                  {/* Crisp White Card Body */}
                  <div className="flex flex-1 flex-col justify-between p-5 sm:p-7">
                    <div className="min-w-0">
                      <div className="flex items-start gap-3.5">
                        <span
                          className={`mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${vis.iconBg} ${vis.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105 sm:h-12 sm:w-12`}
                        >
                          <Icon className="h-5 w-5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <span className="eyebrow text-cobalt">
                            {s.num} · {vis.badgeText}
                          </span>
                          <h2 className="display mt-0.5 text-xl text-ink sm:text-2xl">{s.title}</h2>
                        </div>
                      </div>

                      <p className="mt-4 text-base font-semibold text-ink">{s.pitch}</p>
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

                    <div className="mt-6 space-y-4 pt-2">
                      <p className="rounded-xl border-l-2 border-cobalt bg-paper-2/85 px-3 py-2 text-xs leading-snug text-ink/85">
                        <strong className="font-semibold text-cobalt">Best for:</strong> {s.bestFor}
                      </p>

                      <div className="flex flex-wrap items-center gap-2.5 border-t border-rule pt-4">
                        <Link to={s.path} className="btn btn-primary !px-4 !py-2.5 text-sm">
                          Explore {s.accent} <ArrowRight className="h-4 w-4" />
                        </Link>
                        {(s.id === "ai" || s.id === "kb") && (
                          <button
                            type="button"
                            onClick={() => setKbDemoOpen(true)}
                            className="btn btn-ghost !px-3.5 !py-2 text-xs"
                          >
                            <Sparkles className="h-3.5 w-3.5 text-cobalt" /> Test on your site
                          </button>
                        )}
                        {s.id === "ai" && (
                          <>
                            <button
                              type="button"
                              onClick={() => setLinterOpen(true)}
                              className="btn btn-ghost !px-3.5 !py-2 text-xs"
                            >
                              <ShieldCheck className="h-3.5 w-3.5 text-cobalt" /> Lint n8n JSON
                            </button>
                            <Link
                              to="/ai-lab"
                              className="btn btn-ghost !px-3.5 !py-2 text-xs"
                            >
                              <Clapperboard className="h-3.5 w-3.5 text-cobalt" /> AI Lab
                            </Link>
                          </>
                        )}
                        {s.id === "cs" && (
                          <>
                            <button
                              type="button"
                              onClick={() => setTriageOpen(true)}
                              className="btn btn-ghost !px-3.5 !py-2 text-xs"
                            >
                              <Bot className="h-3.5 w-3.5 text-cobalt" /> Test Ticket Triage
                            </button>
                            <button
                              type="button"
                              onClick={() => setWbrOpen(true)}
                              className="btn btn-ghost !px-3.5 !py-2 text-xs"
                            >
                              <FileSpreadsheet className="h-3.5 w-3.5 text-cobalt" /> CSV &rarr; WBR
                            </button>
                          </>
                        )}
                        {(s.id === "seo" || s.id === "web") && (
                          <button
                            type="button"
                            onClick={() => setSeoOpen(true)}
                            className="btn btn-ghost !px-3.5 !py-2 text-xs"
                          >
                            <Search className="h-3.5 w-3.5 text-cobalt" /> Live SEO Audit
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Process */}
      <section className="border-t border-rule bg-paper-2 py-16 sm:py-22">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-3 text-cobalt">How we work</p>
          <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
            Small, <span className="accent-serif">reviewable</span> steps
          </h2>
          <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {PROCESS.map((p, i) => {
              const pi = PROCESS_ICONS[i % PROCESS_ICONS.length];
              const PIcon = pi.icon;
              return (
                <li key={p.step} className="group card-light min-w-0 p-5 sm:p-6">
                  <div className="flex items-center justify-between">
                    <span
                      className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${pi.bg} ${pi.glow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                    >
                      <PIcon className="h-4.5 w-4.5" />
                    </span>
                    <span className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                      STEP {p.step}
                    </span>
                  </div>
                  <h3 className="mt-4 text-lg font-semibold text-ink">{p.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
                </li>
              );
            })}
          </ol>

          <div className="on-dark relative mt-14 overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10">
            <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow text-sky-300">Free 30-minute discovery call</p>
                <h2 className="display mt-2 max-w-xl text-2xl sm:text-4xl">
                  Not sure which system to <span className="accent-serif">start with</span>?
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
                <Link to="/contact" className="btn btn-ghost-dark">
                  Send a message <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {kbDemoOpen && (
        <Suspense fallback={null}>
          <KbDemoModal open={kbDemoOpen} onClose={() => setKbDemoOpen(false)} />
        </Suspense>
      )}
      {linterOpen && (
        <Suspense fallback={null}>
          <N8nLinterModal open={linterOpen} onClose={() => setLinterOpen(false)} />
        </Suspense>
      )}
      {triageOpen && (
        <Suspense fallback={null}>
          <TicketTriageModal open={triageOpen} onClose={() => setTriageOpen(false)} />
        </Suspense>
      )}
      {wbrOpen && (
        <Suspense fallback={null}>
          <WbrGeneratorModal open={wbrOpen} onClose={() => setWbrOpen(false)} />
        </Suspense>
      )}
      {seoOpen && (
        <Suspense fallback={null}>
          <SeoAuditDemoModal open={seoOpen} initialTab="audit" onClose={() => setSeoOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
