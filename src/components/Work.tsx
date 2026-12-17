import { useMemo, useState } from "react";
import { PROJECTS, SERVICES, TESTIMONIALS, type ServiceId } from "../content";
import { getProjectVisual, getToolIcon } from "../lib/serviceVisuals";
import { Reveal } from "./Reveal";

export function Work() {
  const [filter, setFilter] = useState<ServiceId | "all">("all");

  const shown = useMemo(
    () => (filter === "all" ? PROJECTS : PROJECTS.filter((p) => p.services.includes(filter))),
    [filter],
  );

  return (
    <section id="work" className="bg-paper py-16 sm:py-24" aria-labelledby="work-title">
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <Reveal>
          <p className="eyebrow mb-4 text-cobalt">Selected work</p>
          <h2 id="work-title" className="display max-w-3xl text-3xl sm:text-6xl">
            Systems that <span className="accent-serif">shipped</span>
          </h2>
          <p className="mt-5 max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
            Real builds from support and operations work. Most are private, so details and demos are
            shared on a call.
          </p>
        </Reveal>

        <div
          className="-mx-5 mt-8 flex flex-nowrap gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:mt-10 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
          role="group"
          aria-label="Filter projects by service"
        >
          <button
            type="button"
            onClick={() => setFilter("all")}
            aria-pressed={filter === "all"}
            className={`shrink-0 whitespace-nowrap rounded-full border px-4 py-2 text-sm font-medium transition ${
              filter === "all" ? "border-cobalt bg-cobalt text-white" : "border-rule bg-white hover:border-cobalt"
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
                filter === s.id ? "border-cobalt bg-cobalt text-white" : "border-rule bg-white hover:border-cobalt"
              }`}
            >
              {s.title}
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-2">
          {shown.length === 0 && (
            <p className="text-muted">No public projects for this service yet. Ask us about it.</p>
          )}
          {shown.map((p, i) => {
            const pVis = getProjectVisual(p.title, p.services[0] ?? "ai");
            const Icon = pVis.icon;
            return (
              <Reveal key={p.title} delay={i * 0.05}>
                <article className="group card-light flex h-full flex-col p-6 sm:p-7">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3.5">
                      <span
                        className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${pVis.bg} ${pVis.glow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                      >
                        <Icon className="h-5 w-5" />
                      </span>
                      <p className="eyebrow text-cobalt">{p.tag}</p>
                    </div>
                    <span className="shrink-0 rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-muted">
                      {p.note}
                    </span>
                  </div>

                  <h3 className="mt-5 text-xl font-semibold tracking-tight text-ink sm:text-2xl">
                    {p.title}
                  </h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted sm:text-[0.95rem]">
                    {p.text}
                  </p>
                  <ul className="mt-auto flex flex-wrap gap-1.5 pt-6">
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
                </article>
              </Reveal>
            );
          })}
        </div>

        <div className="mt-12 grid gap-5 sm:mt-16 md:grid-cols-3">
          {TESTIMONIALS.map((t, i) => (
            <Reveal key={t.quote} delay={i * 0.06}>
              <figure className="flex h-full flex-col justify-between rounded-2xl border border-rule bg-white p-6 shadow-sm">
                <blockquote
                  className="bg-gradient-to-br from-[#0d9488] via-[#0284c7] to-[#0077e6] bg-clip-text text-[0.96rem] font-semibold leading-relaxed text-transparent"
                  style={{ fontFamily: "var(--font-flow)" }}
                >
                  “{t.quote}”
                </blockquote>
                <figcaption className="mt-5 border-t border-rule pt-4 text-sm">
                  <span className="font-semibold text-cobalt">{t.name}</span>
                  <span className="mt-0.5 block text-xs text-muted">{t.role}</span>
                </figcaption>
              </figure>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
