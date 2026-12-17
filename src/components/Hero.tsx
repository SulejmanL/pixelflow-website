import { ArrowDown, ArrowUpRight, BookOpenText, Headset, LayoutTemplate, SearchCheck, Workflow } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICES } from "../content";
import { Link } from "../lib/router";
import { ConstellationScene } from "./ConstellationScene";

const ICONS = {
  ai: Workflow,
  web: LayoutTemplate,
  kb: BookOpenText,
  cs: Headset,
  seo: SearchCheck,
} as const;

export function Hero() {
  return (
    <section id="top" className="relative isolate overflow-hidden pt-24 sm:pt-28">
      <div className="grid-bg absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-32 top-6 -z-10 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,rgba(0,149,255,0)_70%)]"
        aria-hidden="true"
      />

      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 pb-8 sm:px-8 lg:min-h-[42rem] lg:grid-cols-12 lg:gap-10 lg:pb-14">
        {/* Copy — always visible from 0ms for instant LCP on mobile & desktop */}
        <div className="relative z-10 min-w-0 lg:col-span-5">
          <p className="eyebrow mb-4 flex items-center gap-2.5 text-muted sm:mb-6">
            <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-cobalt" />
            AI · Web design · Knowledge base · CS ops · SEO
          </p>

          <h1 className="display text-[2.65rem] leading-[1.03] text-ink sm:text-6xl lg:text-[4.4rem]">
            From manual
            <br />
            to <span className="accent-serif text-[1.08em]">flowing</span>
          </h1>

          <p className="mt-5 max-w-[30rem] text-base leading-relaxed text-muted sm:mt-6 sm:text-lg">
            We build AI workflows, fast websites, knowledge bases and support operations that scale
            with you.
          </p>

          <div className="mt-7 flex flex-wrap items-center gap-3 sm:mt-9">
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
            <Link
              to="/ai-lab"
              className="btn btn-ghost"
            >
              Try the AI Lab
            </Link>
            <a href="#services-overview" className="btn btn-ghost">
              See services <ArrowDown className="h-4 w-4" />
            </a>
          </div>
        </div>

        {/* Interactive dark Evervault neural constellation panel */}
        <div className="relative min-w-0 h-[23rem] sm:h-[28rem] lg:col-span-7 lg:h-[33rem]">
          <ConstellationScene />
        </div>
      </div>

      {/* Service chips */}
      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <ul className="-mx-5 flex flex-nowrap gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {SERVICES.map((s) => {
            const Icon = ICONS[s.id];
            return (
              <li key={s.id} className="shrink-0">
                <Link
                  to={s.path}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-rule bg-white/80 px-4 py-2 text-sm font-medium text-ink/85 backdrop-blur transition hover:-translate-y-0.5 hover:border-cobalt hover:text-cobalt"
                >
                  <Icon className="h-4 w-4" />
                  {s.title}
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
