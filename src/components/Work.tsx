import { useMemo, useState } from "react";
import { PROJECTS, SERVICES, TESTIMONIALS, AUDIENCES, type ServiceId } from "../content";
import { MovingBorderCard } from "./MovingBorderCard";
import { Reveal } from "./Reveal";

export function AudienceStrip() {
  return (
    <section className="bg-navy text-white" aria-label="Who we work with">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-8 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
        <p className="eyebrow text-periwinkle">Built for</p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((a, i) => (
            <li key={a.label} className="h-full">
              <MovingBorderCard
                duration={7600 + i * 650}
                borderRadius="1rem"
                containerClassName="h-full"
                className="px-5 py-4"
              >
                <p className="font-semibold tracking-tight text-white">{a.label}</p>
                <p className="mt-1 text-sm text-slate-400">{a.note}</p>
              </MovingBorderCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function Work() {
  const [filter, setFilter] = useState<ServiceId | "all">("all");

  const shown = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.services.includes(filter))),
    [filter],
  );

  return (
    <section id="work" className="bg-paper py-16 sm:py-28" aria-labelledby="work-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow mb-5 text-cobalt">Selected work</p>
          <h2 id="work-title" className="display max-w-3xl text-3xl sm:text-6xl">
            Systems that <span className="accent-serif">shipped</span>
            <span className="text-orange">.</span>
          </h2>
          <p className="mt-6 max-w-2xl text-lg leading-relaxed text-muted">
            Real builds from support and operations work. Most are private, so details and demos are
            shared on a call.
          </p>
        </Reveal>

        <div className="-mx-5 mt-8 flex flex-nowrap gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-10 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0" role="group" aria-label="Filter projects by service">
          <button
            type="button"
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
              filter === "all" ? "border-ink bg-ink text-white" : "border-rule bg-white hover:border-cobalt"
            }`}
          >
            All
          </button>
          {SERVICES.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setFilter(s.id)}
              aria-pressed={filter === s.id}
              className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
                filter === s.id ? "border-ink bg-ink text-white" : "border-rule bg-white hover:border-cobalt"
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-5 md:grid-cols-2">
          {shown.length === 0 && (
            <p className="text-muted">No public projects for this service yet. Ask us about it.</p>
          )}
          {shown.map((p, i) => (
            <Reveal key={p.title} delay={i * 0.06}>
              <article className="card-light flex h-full flex-col p-6 sm:p-8">
                <div className="flex items-center justify-between gap-3">
                  <p className="eyebrow text-cobalt">{p.tag}</p>
                  <span className="eyebrow text-muted">{p.note}</span>
                </div>
                <h3 className="mt-5 text-2xl font-semibold tracking-tight">{p.title}</h3>
                <p className="mt-3 leading-relaxed text-muted">{p.text}</p>
                <ul className="mt-6 flex flex-wrap gap-2 pt-1">
                  {p.stack.map((s) => (
                    <li key={s} className="rounded-full border border-rule bg-paper px-3 py-1 font-mono text-xs text-ink/75">
                      {s}
                    </li>
                  ))}
                </ul>
              </article>
            </Reveal>
          ))}
        </div>

        <div className="mt-12 sm:mt-16 grid gap-5 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.quote} delay={i * 0.07}>
              <figure className="flex h-full flex-col justify-between rounded-2xl border border-rule bg-paper-2 p-6">
                <blockquote className="text-[0.98rem] leading-relaxed text-ink/90">“{t.quote}”</blockquote>
                <figcaption className="mt-5 border-t border-rule pt-4 text-sm">
                  <span className="font-semibold text-orange">{t.name}</span>
                  <span className="mt-0.5 block text-muted">{t.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
