import { ArrowRight, Radar } from "lucide-react";
import { RADAR_BASE, RADAR_CATEGORIES, RADAR_ISSUES } from "../lib/radar";
import { Link } from "../lib/router";

/** Compact homepage widget: latest Weekly Radar issue, three headlines. */
export function WeeklyRadarStrip() {
  const issue = RADAR_ISSUES[0];
  if (!issue) return null;

  return (
    <div className="mt-12 overflow-hidden rounded-3xl border border-rule bg-white shadow-sm sm:mt-16">
      <div className="relative overflow-hidden bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] px-6 py-6 text-white sm:px-8">
        <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-50" aria-hidden="true" />
        <div
          className="pointer-events-none absolute -right-20 -top-20 h-56 w-56 rounded-full bg-sky-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center gap-2 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-3 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider text-emerald-200">
            <span className="pulse-dot h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" aria-hidden="true" />
            Weekly Radar · {issue.weekLabel}
          </span>
          <Link
            to={`${RADAR_BASE}/${issue.slug}`}
            className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-sky-100 backdrop-blur-sm transition hover:bg-white/20 hover:text-white"
          >
            Read the full brief <ArrowRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <h3 className="display relative z-10 mt-4 text-2xl sm:text-3xl">
          This week in AI, automation &amp; <span className="accent-serif">search</span>
        </h3>
      </div>

      <ul className="grid grid-cols-1 divide-y divide-rule sm:grid-cols-3 sm:divide-x sm:divide-y-0">
        {issue.items.slice(0, 3).map((item) => {
          const cat = RADAR_CATEGORIES[item.category];
          const Icon = cat.icon;
          return (
            <li key={item.headline} className="group min-w-0 p-5 transition-colors hover:bg-paper/60 sm:p-6">
              <div className="flex items-center gap-2.5">
                <span
                  className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br ${cat.iconBg} ${cat.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                >
                  <Icon className="h-4 w-4" />
                </span>
                <p className="eyebrow text-cobalt">{cat.label}</p>
              </div>
              <Link
                to={`${RADAR_BASE}/${issue.slug}`}
                className="mt-3 block text-base font-semibold leading-snug text-ink transition-colors group-hover:text-cobalt"
              >
                {item.headline}
              </Link>
            </li>
          );
        })}
      </ul>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-rule bg-paper px-5 py-3 text-xs text-muted sm:px-8">
        <span className="inline-flex items-center gap-1.5">
          <Radar className="h-3.5 w-3.5 text-cobalt" /> Curated weekly for SaaS, support and ops teams
        </span>
        <Link to={RADAR_BASE} className="font-semibold text-cobalt hover:underline">
          All issues
        </Link>
      </div>
    </div>
  );
}
