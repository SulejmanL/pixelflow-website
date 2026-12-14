import { lazy, Suspense, useState } from "react";
import { ArrowRight, ArrowUpRight, Check } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICES, type Service } from "../content";
import { EvervaultSection } from "./EvervaultBackground";
import { Reveal } from "./Reveal";

const KbDemoModal = lazy(() =>
  import("./KbDemoModal").then((m) => ({ default: m.KbDemoModal })),
);

const THEME = {
  light: { wrap: "bg-paper text-ink", dark: false, muted: "text-muted", card: "card-light", chip: "border-rule bg-white text-ink/80" },
  tint: { wrap: "bg-paper-2 text-ink", dark: false, muted: "text-muted", card: "card-light", chip: "border-rule bg-white text-ink/80" },
  dark: { wrap: "bg-obsidian text-white", dark: true, muted: "text-slate-400", card: "card-dark", chip: "border-white/15 bg-white/5 text-slate-200" },
  navy: { wrap: "bg-navy text-white", dark: true, muted: "text-slate-400", card: "card-dark", chip: "border-white/15 bg-white/5 text-slate-200" },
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

function ServiceSection({
  service,
  onOpenKbDemo,
}: {
  service: Service;
  onOpenKbDemo?: () => void;
}) {
  const t = THEME[service.theme];
  const numColor = t.dark ? "text-orange" : "text-cobalt";
  const ev = EVERVAULT_META[service.id];

  const inner = (
    <>
      {t.dark && (
        <div
          className={`grid-bg-dark absolute inset-0 ${ev ? "opacity-60" : ""}`}
          aria-hidden="true"
        />
      )}
      <div className="relative z-10 mx-auto grid grid-cols-1 max-w-7xl gap-12 px-5 py-16 sm:px-8 sm:py-28 lg:grid-cols-12 lg:gap-16">
        {/* Left: story */}
        <div className="min-w-0 lg:col-span-5">
          <div className="lg:sticky lg:top-28">
            <Reveal>
              <p className={`eyebrow mb-5 ${numColor}`}>Service {service.num} / 05</p>
              <h3
                id={`${service.anchor}-title`}
                className="display text-3xl sm:text-5xl"
              >
                {service.title.split(service.accent)[0]}
                <span className="accent-serif">{service.accent}</span>
                {service.title.split(service.accent)[1]}
                <span className="text-orange">.</span>
              </h3>
              <p className="mt-5 text-xl font-medium leading-snug tracking-tight">{service.pitch}</p>
              <p className={`mt-4 leading-relaxed ${t.muted}`}>{service.intro}</p>

              <div className={`mt-8 flex items-start gap-3 rounded-xl border p-4 text-sm ${t.dark ? "border-white/10 bg-white/[0.03]" : "border-rule bg-white"}`}>
                <Check className={`mt-0.5 h-4 w-4 shrink-0 ${numColor}`} />
                <p>
                  <span className="font-semibold">Best for: </span>
                  <span className={t.muted}>{service.bestFor}</span>
                </p>
              </div>

              <ul className="mt-6 flex flex-wrap gap-2" aria-label="Tools">
                {service.tools.map((tool) => (
                  <li key={tool} className={`rounded-full border px-3 py-1 font-mono text-xs ${t.chip}`}>
                    {tool}
                  </li>
                ))}
              </ul>

              <a
                href={BOOK_HREF}
                {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                className={`btn mt-6 sm:mt-8 ${t.dark ? "btn-ghost-dark" : "btn-dark"}`}
              >
                Discuss this service <ArrowUpRight className="h-4 w-4" />
              </a>
            </Reveal>
          </div>
        </div>

        {/* Right: subsections */}
        <div className="grid min-w-0 gap-5 sm:grid-cols-2 lg:col-span-7">
          {service.subs.map((sub, i) => {
            const isKbDemoCard =
              Boolean(onOpenKbDemo) && sub.title === "AI support assistants";
            return (
              <Reveal key={sub.title} delay={i * 0.07}>
                <article className={`${t.card} flex h-full flex-col p-5 sm:p-7`}>
                  <p className={`eyebrow mb-4 ${numColor}`}>
                    {service.num}.{i + 1}
                  </p>
                  <h4 className="text-xl font-semibold tracking-tight">{sub.title}</h4>
                  <p className={`mt-3 text-[0.95rem] leading-relaxed ${t.muted}`}>{sub.text}</p>
                  {isKbDemoCard && (
                    <div className="mt-auto pt-5">
                      <button
                        type="button"
                        onClick={onOpenKbDemo}
                        className="inline-flex items-center gap-2 rounded-full border border-cobalt/60 bg-cobalt/15 px-4 py-2 text-xs font-semibold text-blue-200 transition hover:-translate-y-0.5 hover:border-cobalt hover:bg-cobalt hover:text-white"
                      >
                        <span className="h-1.5 w-1.5 rounded-full bg-orange" />
                        Test on your site <ArrowRight className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  )}
                </article>
              </Reveal>
            );
          })}
        </div>
      </div>
    </>
  );

  if (ev) {
    return (
      <EvervaultSection
        id={service.anchor}
        className={`relative overflow-hidden ${t.wrap} ${t.dark ? "on-dark" : ""}`}
        ariaLabelledBy={`${service.anchor}-title`}
        customCharacters={ev.chars}
        gradientClass={ev.gradient}
      >
        {inner}
      </EvervaultSection>
    );
  }

  return (
    <section
      id={service.anchor}
      className={`relative overflow-hidden ${t.wrap} ${t.dark ? "on-dark" : ""}`}
      aria-labelledby={`${service.anchor}-title`}
    >
      {inner}
    </section>
  );
}

export function Services() {
  const [kbDemoOpen, setKbDemoOpen] = useState(false);

  return (
    <div id="services">
      <section className="bg-paper py-16 sm:py-28" aria-labelledby="services-title">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <Reveal>
            <p className="eyebrow mb-5 text-cobalt">Services</p>
            <h2 id="services-title" className="display max-w-3xl text-3xl sm:text-6xl">
              Five services. <span className="accent-serif">One</span> flow
              <span className="text-orange">.</span>
            </h2>
            <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
              Instead of juggling separate freelancers for automation, design, documentation, support
              and search, you work with one team that understands how they connect.
            </p>
          </Reveal>

          <ol className="mt-12 grid gap-px overflow-hidden rounded-2xl border border-rule bg-rule sm:grid-cols-2 lg:grid-cols-5">
            {SERVICES.map((s) => (
              <li key={s.id} className="bg-white">
                <a
                  href={`#${s.anchor}`}
                  className="group flex h-full flex-col justify-between gap-5 p-5 transition-colors hover:bg-paper-2 sm:gap-8"
                >
                  <span className="eyebrow text-cobalt">{s.num}</span>
                  <span className="flex items-end justify-between gap-2 text-lg font-semibold leading-tight tracking-tight">
                    {s.title}
                    <ArrowUpRight className="h-4 w-4 shrink-0 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                  </span>
                </a>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {SERVICES.map((service) => (
        <ServiceSection
          key={service.id}
          service={service}
          onOpenKbDemo={service.id === "ai" ? () => setKbDemoOpen(true) : undefined}
        />
      ))}

      {kbDemoOpen && (
        <Suspense fallback={null}>
          <KbDemoModal open={kbDemoOpen} onClose={() => setKbDemoOpen(false)} />
        </Suspense>
      )}
    </div>
  );
}
