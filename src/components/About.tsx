import { ArrowRight, ArrowUpRight, Globe, ShieldCheck } from "lucide-react";
import {
  AGENSI_AFFILIATE_HREF,
  AGENT_SKILL_KIT,
  AGENT_SKILL_KITS,
  APIFY_PROFILE_HREF,
  BOOK_EXTERNAL,
  BOOK_HREF,
  CORE_STACK,
  EXPERIENCE_HIGHLIGHTS,
  PROCESS,
} from "../content";
import { Link } from "../lib/router";
import { getToolIcon, PROCESS_ICONS } from "../lib/serviceVisuals";
import { BrandWordmark, LogoMark } from "./Logo";
import { PageHero } from "./PageHero";
import { Reveal } from "./Reveal";

export function About() {
  return (
    <>
      <PageHero
        id="about"
        eyebrow="Founder-led studio · AI, knowledge bases & support ops"
        title={
          <h1 className="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">
            About <BrandWordmark />
            <span className="mt-3 block font-sans text-base font-semibold tracking-tight text-cobalt-deep sm:text-xl">
              Practical AI Automation, Knowledge Base &amp; Support Operations Studio
            </span>
          </h1>
        }
        lead="Practical systems built directly by the founder doing the work, with no account managers and no bloated hand-offs."
        description="With more than seven years inside B2B SaaS technical support, knowledge management and BI reporting, Pixelflow removes manual operational bottlenecks without adding agency overhead."
      />

      <section className="bg-paper py-14 sm:py-20" aria-label="Studio background and process">
        <div className="mx-auto grid max-w-7xl grid-cols-1 gap-12 px-5 sm:px-8 lg:grid-cols-12">
          <div className="min-w-0 lg:col-span-7">
            <Reveal>
              <p className="eyebrow mb-3 text-cobalt">How we operate</p>
              <h2 className="display text-3xl text-ink sm:text-4xl">
                Direct collaboration, <span className="accent-serif">verifiable</span> delivery
              </h2>
              <p className="mt-4 text-base leading-relaxed text-muted sm:text-lg">
                We work directly alongside the people who run your operations, with no account
                managers and no bloated hand-offs. We map the bottleneck, ship in small reviewable
                steps and leave your team able to run and evolve the system confidently.
              </p>
            </Reveal>

            <ol className="mt-8 grid grid-cols-1 gap-5 sm:grid-cols-2">
              {PROCESS.map((p, i) => {
                const pi = PROCESS_ICONS[i % PROCESS_ICONS.length];
                const PIcon = pi.icon;
                return (
                  <Reveal key={p.step} delay={i * 0.06} className="h-full min-w-0">
                    <li className="group card-light h-full min-w-0 p-5 sm:p-6">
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
                      <h3 className="mt-4 text-xl font-semibold tracking-tight text-ink">
                        {p.title}
                      </h3>
                      <p className="mt-2 text-sm leading-relaxed text-muted">{p.text}</p>
                    </li>
                  </Reveal>
                );
              })}
            </ol>
          </div>

          <aside className="min-w-0 lg:col-span-5">
            <Reveal delay={0.1}>
              <div className="overflow-hidden rounded-3xl border border-rule bg-white shadow-sm">
                {/* Split-Stage Sapphire HUD Founder Header */}
                <div className="relative overflow-hidden bg-gradient-to-br from-[#091e47] via-[#0c2757] to-[#081b3d] px-5 py-5 text-white sm:px-6">
                  <div
                    className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55"
                    aria-hidden="true"
                  />
                  <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-sky-300/35 bg-sky-400/15 px-2.5 py-0.5 font-mono text-[10px] font-semibold tracking-wider text-sky-200 uppercase">
                      <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-sky-300" />
                      Founder &amp; Principal
                    </span>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-100 backdrop-blur-sm">
                      <Globe className="h-3 w-3 text-sky-300" />
                      Worldwide
                    </span>
                  </div>

                  <div className="relative z-10 mt-4 flex items-center gap-4">
                    <div className="flex h-14 w-14 shrink-0 items-center justify-center overflow-hidden rounded-2xl border border-sky-300/55 bg-gradient-to-br from-[#133f8e] via-[#0d2d6b] to-[#091f4e] p-1 shadow-[0_10px_24px_-6px_rgba(0,149,255,0.55),inset_0_1px_0_rgba(186,248,255,0.3)] sm:h-15 sm:w-15">
                      <LogoMark variant="compact" className="h-full w-full" />
                    </div>
                    <div className="min-w-0 flex-1">
                      <h2 className="text-xl font-semibold tracking-tight text-white">
                        Sulejman Leković
                      </h2>
                      <p className="mt-0.5 font-mono text-xs text-sky-200/90">
                        Based in Serbia · Working with SaaS &amp; SMB teams
                      </p>
                    </div>
                  </div>
                </div>

                {/* Crisp White Founder Body */}
                <div className="p-6 sm:p-7">
                  <p className="eyebrow text-cobalt">Experience &amp; highlights</p>
                  <ol className="mt-4 space-y-4">
                    {EXPERIENCE_HIGHLIGHTS.map((item) => (
                      <li
                        key={item.org}
                        className="relative border-l-2 border-rule pl-4 transition-colors hover:border-cobalt"
                      >
                        <span className="absolute -left-[5px] top-1.5 h-2 w-2 rounded-full bg-cobalt" />
                        <div className="flex flex-wrap items-baseline justify-between gap-x-2">
                          <span className="text-sm font-semibold text-ink">{item.org}</span>
                          <span className="font-mono text-[11px] font-medium text-cobalt">
                            {item.role}
                          </span>
                        </div>
                        <p className="mt-1 text-xs leading-relaxed text-muted">{item.summary}</p>
                      </li>
                    ))}
                  </ol>

                  <p className="eyebrow mt-7 text-cobalt">Core stack</p>
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {CORE_STACK.map((tool) => {
                      const ToolIcon = getToolIcon(tool);
                      return (
                        <li
                          key={tool}
                          className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-paper px-2.5 py-1 text-xs font-medium text-ink/85"
                        >
                          <ToolIcon className="h-3.5 w-3.5 text-cobalt" />
                          {tool}
                        </li>
                      );
                    })}
                  </ul>

                  <div className="mt-6 rounded-2xl border border-cobalt/25 bg-gradient-to-br from-cobalt/[0.06] via-sky-500/[0.05] to-emerald-500/[0.06] p-4">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
                        <ShieldCheck className="h-3.5 w-3.5 text-emerald-600" />
                        4 Verified Skills · {AGENT_SKILL_KIT.marketplace}
                      </span>
                      <span className="rounded-full border border-emerald-500/25 bg-emerald-500/10 px-2 py-0.5 font-mono text-[10px] font-semibold text-emerald-800">
                        Free
                      </span>
                    </div>
                    <ul className="mt-2.5 space-y-1.5">
                      {AGENT_SKILL_KITS.map((kit) => (
                        <li key={kit.href}>
                          <a
                            href={kit.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="group flex items-center justify-between gap-2 rounded-lg px-1.5 py-1 text-xs font-semibold text-ink transition hover:bg-white/70 hover:text-cobalt"
                          >
                            <span className="truncate">{kit.title}</span>
                            <ArrowUpRight className="h-3.5 w-3.5 shrink-0 text-cobalt opacity-75 transition group-hover:opacity-100" />
                          </a>
                        </li>
                      ))}
                    </ul>
                    <div className="mt-3 grid grid-cols-1 gap-2 sm:grid-cols-2">
                      <a
                        href={AGENSI_AFFILIATE_HREF}
                        target="_blank"
                        rel="noopener noreferrer sponsored"
                        className="inline-flex items-center justify-center gap-1.5 rounded-full bg-cobalt px-3 py-1.5 text-[11px] font-semibold text-white shadow-2xs transition hover:bg-cobalt-deep"
                      >
                        Agensi Skills
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                      <a
                        href={APIFY_PROFILE_HREF}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-1.5 rounded-full border border-cobalt/30 bg-white px-3 py-1.5 text-[11px] font-semibold text-cobalt shadow-2xs transition hover:border-cobalt hover:bg-cobalt/5"
                      >
                        Apify &amp; MCP Store
                        <ArrowUpRight className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </Reveal>
          </aside>
        </div>

        {/* Bottom Sapphire Conversion Band */}
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="on-dark relative mt-14 overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10">
            <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
            <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
              <div>
                <p className="eyebrow text-sky-300">Direct discovery call</p>
                <h2 className="display mt-2 max-w-xl text-2xl sm:text-4xl">
                  Ready to build your next <span className="accent-serif">workflow</span>?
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
    </>
  );
}
