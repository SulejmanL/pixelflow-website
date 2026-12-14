import { ArrowUpRight } from "lucide-react";
import {
  BOOK_EXTERNAL,
  BOOK_HREF,
  CORE_STACK,
  EXPERIENCE_HIGHLIGHTS,
  LINKS,
  PROCESS,
} from "../content";
import { Reveal } from "./Reveal";
import { LogoMark } from "./Logo";

export function About() {
  return (
    <section id="about" className="bg-paper-2 py-16 sm:py-28" aria-labelledby="about-title">
      <div className="mx-auto grid max-w-7xl gap-14 px-5 sm:px-8 lg:grid-cols-12">
        <div className="lg:col-span-7">
          <Reveal>
            <p className="eyebrow mb-5 text-cobalt">About the studio</p>
            <h2 id="about-title" className="display text-3xl sm:text-6xl">
              About <span className="accent-serif">pixelflow</span>
              <span className="text-orange">.</span>
            </h2>
            <p className="mt-5 sm:mt-6 text-base sm:text-lg leading-relaxed text-muted">
              We are an independent AI automation, web design and support operations studio. With
              more than seven years inside SaaS support, technical troubleshooting and operations, we
              build the workflows, documentation and websites that make growing teams faster.
            </p>
            <p className="mt-4 text-base sm:text-lg leading-relaxed text-muted">
              We work directly alongside the people who run your operations — no account managers
              and no bloated hand-offs. We map the bottleneck, ship in small reviewable steps and
              leave your team able to run the system confidently.
            </p>
          </Reveal>

          <ol className="mt-12 grid gap-4 sm:grid-cols-2">
            {PROCESS.map((p, i) => (
              <Reveal key={p.step} delay={i * 0.07}>
                <li className="card-light h-full p-6">
                  <p className="eyebrow text-cobalt">{p.step}</p>
                  <h3 className="mt-3 text-xl font-semibold tracking-tight">{p.title}</h3>
                  <p className="mt-2 text-[0.95rem] leading-relaxed text-muted">{p.text}</p>
                </li>
              </Reveal>
            ))}
          </ol>
        </div>

        <aside className="lg:col-span-5">
          <Reveal delay={0.1}>
            <div className="rounded-[1.5rem] border border-rule bg-white p-6 shadow-sm sm:p-8">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-navy shadow-md shadow-navy/15">
                  <LogoMark className="h-9 w-9" />
                </div>
                <div>
                  <p className="eyebrow text-cobalt">Founder</p>
                  <p className="text-xl font-semibold tracking-tight text-ink">Sulejman Leković</p>
                  <p className="mt-0.5 text-xs text-muted">Based in Serbia · Working worldwide</p>
                </div>
              </div>

              <p className="eyebrow mt-8 text-muted">Experience &amp; highlights</p>
              <ol className="mt-4 space-y-4">
                {EXPERIENCE_HIGHLIGHTS.map((item) => (
                  <li
                    key={item.org}
                    className="relative border-l-2 border-rule pl-4 transition-colors hover:border-cobalt"
                  >
                    <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-orange" />
                    <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                      <span className="text-sm font-semibold text-ink">{item.org}</span>
                      <span className="font-mono text-[11px] text-cobalt">{item.role}</span>
                    </div>
                    <p className="mt-1 text-xs leading-relaxed text-muted">{item.summary}</p>
                  </li>
                ))}
              </ol>

              <p className="eyebrow mt-7 text-muted">Core stack</p>
              <ul className="mt-3 flex flex-wrap gap-1.5">
                {CORE_STACK.map((tool) => (
                  <li
                    key={tool}
                    className="rounded-full border border-rule bg-paper px-3 py-1 font-mono text-[11px] font-medium text-ink/85"
                  >
                    {tool}
                  </li>
                ))}
              </ul>

              <div className="mt-7 flex flex-wrap gap-x-6 gap-y-2 border-t border-rule pt-5 text-sm font-semibold">
                {[
                  { label: "LinkedIn", href: LINKS.linkedin, external: true },
                  { label: "GitHub", href: LINKS.github, external: true },
                  { label: "Calendly", href: BOOK_HREF, external: BOOK_EXTERNAL },
                ].map((l) => (
                  <a
                    key={l.label}
                    href={l.href}
                    {...(l.external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="inline-flex items-center gap-1 underline decoration-cobalt decoration-2 underline-offset-4 transition hover:text-cobalt"
                  >
                    {l.label} <ArrowUpRight className="h-3.5 w-3.5" />
                  </a>
                ))}
              </div>
            </div>
          </Reveal>
        </aside>
      </div>
    </section>
  );
}
