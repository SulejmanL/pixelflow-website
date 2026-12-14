import { lazy, Suspense, useState } from "react";
import { ArrowLeft, ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, PROCESS, PROJECTS, SERVICES, type Service } from "../content";
import { EvervaultSection } from "../components/EvervaultBackground";
import { Link } from "../lib/router";

const KbDemoModal = lazy(() =>
  import("../components/KbDemoModal").then((m) => ({ default: m.KbDemoModal })),
);

const THEME = {
  light: {
    wrap: "bg-paper text-ink",
    dark: false,
    muted: "text-muted",
    card: "card-light",
    chip: "border-rule bg-white text-ink/80",
  },
  tint: {
    wrap: "bg-paper-2 text-ink",
    dark: false,
    muted: "text-muted",
    card: "card-light",
    chip: "border-rule bg-white text-ink/80",
  },
  dark: {
    wrap: "bg-obsidian text-white",
    dark: true,
    muted: "text-slate-400",
    card: "card-dark",
    chip: "border-white/15 bg-white/5 text-slate-200",
  },
  navy: {
    wrap: "bg-navy text-white",
    dark: true,
    muted: "text-slate-400",
    card: "card-dark",
    chip: "border-white/15 bg-white/5 text-slate-200",
  },
} as const;

const EVERVAULT_META: Partial<Record<Service["id"], { chars: string; gradient: string }>> = {
  ai: {
    chars: "n8n{AI}webhook.agent->llm[01]#flow$apiΣ75",
    gradient: "from-[#3b82f6] via-[#8b5cf6] to-[#fb923c]",
  },
  cs: {
    chars: "95%CSAT#ticket.sla->triage@ops$metricsΣ72",
    gradient: "from-[#00a3e0] via-[#10b981] to-[#f97316]",
  },
};

/**
 * Focused single-service page modeled on doyoueven.ai/custom-ai-applications:
 * Clean hero + deliverables (+ live KB demo where relevant) -> Related work -> Approach -> Bottom CTA.
 */
export function ServiceDetailPage({ service }: { service: Service }) {
  const [kbDemoOpen, setKbDemoOpen] = useState(false);
  const t = THEME[service.theme];
  const ev = EVERVAULT_META[service.id];
  const numColor = t.dark ? "text-orange" : "text-cobalt";

  const idx = SERVICES.findIndex((s) => s.id === service.id);
  const nextService = SERVICES[(idx + 1) % SERVICES.length];
  const relatedWork = PROJECTS.filter((p) => p.services.includes(service.id));
  const hasKbDemo = service.id === "ai" || service.id === "kb";

  const heroContent = (
    <div className="relative z-10 mx-auto max-w-7xl px-5 pb-16 pt-28 sm:px-8 sm:pb-24 sm:pt-36">
      <Link
        to="/services"
        className={`mb-8 inline-flex items-center gap-2 text-xs font-semibold tracking-wide transition ${
          t.dark ? "text-slate-300 hover:text-white" : "text-muted hover:text-cobalt"
        }`}
      >
        <ArrowLeft className="h-3.5 w-3.5" /> All services
      </Link>

      <div className="grid gap-12 lg:grid-cols-12 lg:gap-16">
        {/* Left: service overview */}
        <div className="min-w-0 lg:col-span-5">
          <p className={`eyebrow mb-4 ${numColor}`}>{service.num} · Service</p>
          <h1 className="display text-4xl sm:text-6xl">
            {service.title}
            <span className="text-orange">.</span>
          </h1>
          <p className="mt-5 text-xl font-medium leading-snug">{service.pitch}</p>
          <p className={`mt-4 text-base leading-relaxed ${t.muted}`}>{service.intro}</p>

          <p className={`mt-6 flex items-start gap-2.5 text-sm leading-relaxed ${t.muted}`}>
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-orange" />
            <span>
              <strong className={t.dark ? "text-white" : "text-ink"}>Best for: </strong>
              {service.bestFor}
            </span>
          </p>

          <ul className="mt-6 flex flex-wrap gap-2">
            {service.tools.map((tool) => (
              <li key={tool} className={`rounded-full border px-3 py-1 font-mono text-xs ${t.chip}`}>
                {tool}
              </li>
            ))}
          </ul>

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className={`btn ${t.dark ? "btn-primary" : "btn-dark"}`}
            >
              Discuss this service <ArrowUpRight className="h-4 w-4" />
            </a>
            {hasKbDemo && (
              <button
                type="button"
                onClick={() => setKbDemoOpen(true)}
                className={`btn ${t.dark ? "btn-ghost-dark" : "btn-ghost"}`}
              >
                <span className="h-2 w-2 rounded-full bg-orange" />
                Test on your site <ArrowRight className="h-4 w-4" />
              </button>
            )}
          </div>
        </div>

        {/* Right: 4 capabilities */}
        <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-7">
          {service.subs.map((sub, i) => {
            const showDemoBtn =
              (service.id === "ai" && sub.title === "AI support assistants") ||
              (service.id === "kb" && sub.title === "AI-powered updates");
            return (
              <article key={sub.title} className={`${t.card} flex h-full flex-col p-5 sm:p-7`}>
                <p className={`eyebrow mb-4 ${numColor}`}>
                  {service.num}.{i + 1}
                </p>
                <h2 className="text-xl font-semibold tracking-tight">{sub.title}</h2>
                <p className={`mt-3 text-[0.95rem] leading-relaxed ${t.muted}`}>{sub.text}</p>
                {showDemoBtn && (
                  <div className="mt-auto pt-5">
                    <button
                      type="button"
                      onClick={() => setKbDemoOpen(true)}
                      className={`inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold transition hover:-translate-y-0.5 ${
                        t.dark
                          ? "border-cobalt/60 bg-cobalt/15 text-blue-200 hover:border-cobalt hover:bg-cobalt hover:text-white"
                          : "border-cobalt/40 bg-cobalt/10 text-cobalt hover:bg-cobalt hover:text-white"
                      }`}
                    >
                      <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                      Test on your site <ArrowRight className="h-3.5 w-3.5" />
                    </button>
                  </div>
                )}
              </article>
            );
          })}
        </div>
      </div>
    </div>
  );

  return (
    <>
      {ev ? (
        <EvervaultSection
          id={service.anchor}
          className={`relative overflow-hidden ${t.wrap} on-dark`}
          customCharacters={ev.chars}
          gradientClass={ev.gradient}
        >
          {heroContent}
        </EvervaultSection>
      ) : (
        <section id={service.anchor} className={`relative overflow-hidden ${t.wrap}`}>
          {heroContent}
        </section>
      )}

      {/* Approach / Process */}
      <section className="border-t border-rule bg-paper py-16 sm:py-24">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-4 text-cobalt">Approach</p>
          <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
            How we deliver {service.title.toLowerCase()}
            <span className="text-orange">.</span>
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

          {relatedWork.length > 0 && (
            <div className="mt-16">
              <div className="flex flex-wrap items-end justify-between gap-4">
                <div>
                  <p className="eyebrow mb-2 text-cobalt">Related work</p>
                  <h3 className="display text-2xl text-ink sm:text-3xl">Systems that shipped</h3>
                </div>
                <Link
                  to="/work"
                  className="inline-flex items-center gap-1.5 text-sm font-semibold text-cobalt hover:underline"
                >
                  All projects <ArrowRight className="h-4 w-4" />
                </Link>
              </div>

              <div className="mt-6 grid gap-5 md:grid-cols-2">
                {relatedWork.map((p) => (
                  <article key={p.title} className="card-light flex flex-col p-6">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="eyebrow text-cobalt">{p.tag}</span>
                      <span className="font-mono text-xs text-muted">{p.note}</span>
                    </div>
                    <h4 className="mt-3 text-xl font-semibold tracking-tight text-ink">
                      {p.title}
                    </h4>
                    <p className="mt-2.5 flex-1 text-sm leading-relaxed text-muted">{p.text}</p>
                    <ul className="mt-4 flex flex-wrap gap-1.5">
                      {p.stack.map((tech) => (
                        <li
                          key={tech}
                          className="rounded-full bg-paper-2 px-2.5 py-0.5 font-mono text-xs text-muted"
                        >
                          {tech}
                        </li>
                      ))}
                    </ul>
                  </article>
                ))}
              </div>
            </div>
          )}

          {/* Bottom CTA + Next service */}
          <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-3xl border border-rule bg-paper-2 p-7 sm:flex-row sm:items-center sm:p-10">
            <div>
              <p className="eyebrow text-cobalt">Next step</p>
              <h3 className="display mt-2 text-2xl text-ink sm:text-4xl">
                Let&apos;s map your workflow<span className="text-orange">.</span>
              </h3>
              <div className="mt-5 flex flex-wrap items-center gap-3">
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

            <Link
              to={nextService.path}
              className="group flex flex-col items-start rounded-2xl border border-rule bg-white px-5 py-4 transition hover:border-cobalt sm:items-end"
            >
              <span className="eyebrow text-muted">Next service · {nextService.num}</span>
              <span className="mt-1 inline-flex items-center gap-1.5 text-base font-semibold text-ink group-hover:text-cobalt">
                {nextService.title} <ArrowRight className="h-4 w-4" />
              </span>
            </Link>
          </div>
        </div>
      </section>

      {kbDemoOpen && (
        <Suspense fallback={null}>
          <KbDemoModal open={kbDemoOpen} onClose={() => setKbDemoOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
