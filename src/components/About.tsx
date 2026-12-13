import { ArrowUpRight } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, CERTS, LINKS, PROCESS } from "../content";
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
            <div className="rounded-[1.4rem] border border-rule bg-white p-6 sm:p-8">
              <div className="flex items-center gap-4">
                <div className="flex h-16 w-16 items-center justify-center rounded-2xl bg-navy">
                  <LogoMark className="h-9 w-9" />
                </div>
                <div>
                  <p className="eyebrow text-cobalt">Founder</p>
                  <p className="text-xl font-semibold tracking-tight">Sulejman Lekovic</p>
                </div>
              </div>

              <p className="mt-6 text-[0.95rem] leading-relaxed text-muted">
                Customer Success &amp; AI Automation specialist. Based in Serbia, working with teams
                worldwide.
              </p>

              <p className="eyebrow mt-8 text-muted">Certifications</p>
              <ul className="mt-3 space-y-2.5 text-sm">
                {CERTS.map((c) => (
                  <li key={c} className="flex gap-3 border-t border-rule pt-2.5">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-orange" />
                    {c}
                  </li>
                ))}
              </ul>

              <div className="mt-8 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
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
