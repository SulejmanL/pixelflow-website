import { useEffect, useState, type ReactNode } from "react";
import { ArrowRight, ArrowUpRight, Bot, CheckCircle2, ChevronLeft, Globe, Search, Sparkles, Workflow } from "lucide-react";
import { RouteMeta } from "../components/RouteMeta";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICE_SUMMARIES } from "../contentCore";
import {
  RADAR_BASE,
  RADAR_CATEGORIES,
  RADAR_ISSUES,
  formatRadarDate,
  getRadarBySlug,
  type RadarCategory,
  type RadarIssue,
  type RadarItem,
} from "../lib/radar";
import { Link } from "../lib/router";

function IssueJsonLd({ issue }: { issue: RadarIssue }) {
  useEffect(() => {
    const routePath = `${RADAR_BASE}/${issue.slug}`;
    const prerender = document.getElementById("prerender-route-schema");
    if (prerender?.getAttribute("data-path") === routePath) {
      return;
    }
    const url = `https://pixelflow.cloud${routePath}`;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "radar-jsonld";
    el.text = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Article",
          headline: issue.title,
          description: issue.description,
          image: "https://pixelflow.cloud/og-image.png",
          datePublished: issue.publishedAt,
          dateModified: issue.publishedAt,
          keywords: issue.keywords.join(", "),
          mainEntityOfPage: url,
          author: {
            "@type": "Person",
            "@id": "https://pixelflow.cloud/#founder",
            name: "Sulejman Leković",
          },
          publisher: {
            "@type": "Organization",
            "@id": "https://pixelflow.cloud/#organization",
            name: "Pixelflow",
            url: "https://pixelflow.cloud/",
          },
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://pixelflow.cloud/" },
            { "@type": "ListItem", position: 2, name: "Weekly Radar", item: "https://pixelflow.cloud/radar" },
            { "@type": "ListItem", position: 3, name: issue.title, item: url },
          ],
        },
      ],
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [issue]);
  return null;
}

function CategoryStageVisual({ category }: { category: RadarCategory }) {
  if (category === "seo") {
    return (
      <div className="relative z-10 mt-3 flex h-24 items-center justify-center gap-2.5">
        <div className="flex items-center gap-1.5 rounded-xl border border-white/25 bg-white/95 px-2.5 py-1.5 text-[11px] font-semibold text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-1">
          <Search className="h-3.5 w-3.5 text-emerald-600" />
          <span>Core Update</span>
        </div>
        <div className="w-32 rounded-2xl border border-white/30 bg-white p-2 text-ink shadow-[0_12px_28px_-6px_rgba(16,185,129,0.45)] transition-transform duration-300 group-hover:translate-x-1 group-hover:-translate-y-0.5">
          <div className="flex items-center justify-between border-b border-rule pb-1">
            <span className="font-mono text-[8px] font-bold text-ink">INDEX.XML</span>
            <span className="rounded bg-emerald-500/15 px-1.5 py-0.5 font-mono text-[8px] font-bold text-emerald-700">
              LIVE
            </span>
          </div>
          <div className="mt-1.5 flex items-end gap-1">
            {[45, 70, 55, 90, 75, 100].map((h, i) => (
              <span
                key={i}
                className="flex-1 rounded-sm bg-gradient-to-t from-emerald-500 to-sky-400"
                style={{ height: `${Math.round((h / 100) * 18)}px` }}
              />
            ))}
          </div>
        </div>
      </div>
    );
  }

  if (category === "ai") {
    return (
      <div className="relative z-10 mt-3 flex h-24 items-center justify-center gap-2">
        <div className="flex items-center gap-1.5 rounded-xl border border-sky-300/35 bg-sky-500/20 px-2.5 py-1.5 text-[11px] font-semibold text-white backdrop-blur-sm transition-transform duration-300 group-hover:-translate-x-1">
          <Workflow className="h-3.5 w-3.5 text-sky-300" />
          <span>n8n 3.x</span>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-sky-300 transition-transform duration-300 group-hover:translate-x-0.5" />
        <div className="flex items-center gap-1.5 rounded-2xl border-2 border-white/35 bg-gradient-to-br from-[#1448ff] via-[#2563eb] to-[#06b6d4] px-3 py-2 text-[11px] font-semibold text-white shadow-[0_12px_28px_-6px_rgba(20,72,255,0.65)] transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:scale-105">
          <Bot className="h-4 w-4 text-sky-100" />
          <span>QuickJS + Policies</span>
        </div>
      </div>
    );
  }

  if (category === "ops") {
    return (
      <div className="relative z-10 mt-3 flex h-24 items-center justify-center gap-2">
        <div className="rounded-xl border border-white/25 bg-white/95 px-2.5 py-2 text-ink shadow-lg transition-transform duration-300 group-hover:-translate-x-1">
          <div className="flex items-center gap-1 text-[10px] font-semibold">
            <CheckCircle2 className="h-3.5 w-3.5 text-orange" />
            <span>Help Center</span>
          </div>
        </div>
        <ArrowRight className="h-3.5 w-3.5 shrink-0 text-orange-300 transition-transform duration-300 group-hover:translate-x-0.5" />
        <div className="rounded-2xl border-2 border-white/30 bg-gradient-to-br from-[#f97316] via-[#ec4899] to-[#6366f1] px-3 py-2 text-[11px] font-semibold text-white shadow-[0_12px_28px_-6px_rgba(249,115,22,0.55)] transition-transform duration-300 group-hover:translate-x-1 group-hover:scale-105">
          <span className="inline-flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 text-amber-200" />
            AI Simulator
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative z-10 mt-3 flex h-24 items-center justify-center">
      <div className="flex items-center gap-2 rounded-2xl border border-white/30 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition-transform duration-300 group-hover:scale-105">
        <Globe className="h-4 w-4 text-sky-300" />
        <span>Web &amp; Core Vitals</span>
      </div>
    </div>
  );
}

function RadarCard({ item, index }: { item: RadarItem; index: number }) {
  const cat = RADAR_CATEGORIES[item.category];
  const Icon = cat.icon;
  const service = SERVICE_SUMMARIES.find((s) => s.id === item.relatedServiceId);
  const num = String(index + 1).padStart(2, "0");

  return (
    <article className="group flex h-full min-w-0 flex-col overflow-hidden rounded-3xl border border-rule bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cobalt/45 hover:shadow-[0_26px_54px_-24px_rgba(20,72,255,0.32)]">
      {/* Dark AI-Lab-style HUD stage */}
      <div className="relative overflow-hidden bg-[#091e47] px-4 pb-4 pt-4 text-white sm:px-5">
        <div
          className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${cat.stage} opacity-95`}
          aria-hidden="true"
        />
        <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-55" aria-hidden="true" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-2">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 font-mono text-[10px] font-semibold uppercase tracking-wider ${cat.chip}`}
          >
            <Icon className="h-3 w-3 shrink-0" /> {cat.label}
          </span>
          <span className="shrink-0 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[10px] font-semibold text-white backdrop-blur-sm">
            SIGNAL {num}
          </span>
        </div>

        <CategoryStageVisual category={item.category} />
      </div>

      {/* Crisp white body with glowing gradient icon tile */}
      <div className="flex flex-1 flex-col p-5 sm:p-6">
        <div className="flex items-start gap-3.5">
          <span
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${cat.iconBg} ${cat.iconGlow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
          >
            <Icon className="h-5 w-5" />
          </span>
          <div className="min-w-0 flex-1">
            <p className="eyebrow text-cobalt">
              {num} · {cat.label}
            </p>
            <h3 className="mt-1 text-lg font-semibold leading-snug tracking-tight text-ink">
              {item.headline}
            </h3>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-muted">{item.summary}</p>

        <div className="mt-5 rounded-2xl border border-cobalt/20 bg-gradient-to-br from-cobalt/[0.06] to-sky-400/[0.05] p-4">
          <p className="eyebrow text-cobalt">Pixelflow take</p>
          <p className="mt-1.5 text-sm leading-relaxed text-ink/90">{item.whyItMatters}</p>
        </div>

        <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-rule pt-4 text-sm">
          {service && (
            <Link to={service.path} className="inline-flex items-center gap-1.5 font-semibold text-cobalt hover:underline">
              {service.title} <ArrowRight className="h-4 w-4" />
            </Link>
          )}
          <a
            href={item.sourceUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 text-xs font-medium text-muted hover:text-cobalt"
          >
            {item.sourceName} <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </article>
  );
}

function CtaBand() {
  return (
    <div className="on-dark relative mt-14 overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] px-6 py-8 text-white shadow-xl sm:px-10 sm:py-10">
      <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-45" aria-hidden="true" />
      <div className="relative z-10 flex flex-col items-start justify-between gap-6 sm:flex-row sm:items-center">
        <h2 className="display max-w-xl text-2xl sm:text-3xl">
          Want these changes turned into <span className="accent-serif">action</span> for your stack?
        </h2>
        <a
          href={BOOK_HREF}
          {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
          className="btn btn-primary"
        >
          Book a discovery call <ArrowUpRight className="h-4 w-4" />
        </a>
      </div>
    </div>
  );
}

function Hero({ eyebrow, title, children }: { eyebrow: string; title: React.ReactNode; children: React.ReactNode }) {
  return (
    <section className="relative isolate overflow-hidden border-b border-rule bg-paper text-ink">
      <div className="grid-bg absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-24 top-0 -z-10 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,rgba(0,184,255,0)_70%)]"
        aria-hidden="true"
      />
      <div className="mx-auto max-w-7xl px-5 pb-12 pt-28 sm:px-8 sm:pb-16 sm:pt-36">
        <span className="hud-pill">
          <span className="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
          <span>{eyebrow}</span>
        </span>
        {title}
        {children}
      </div>
    </section>
  );
}

export function RadarPage() {
  const [filter, setFilter] = useState<RadarCategory | "all">("all");
  const [latest, ...archive] = RADAR_ISSUES;
  const items = latest ? latest.items.filter((i) => filter === "all" || i.category === filter) : [];

  return (
    <>
      <Hero
        eyebrow="Weekly brief · AI, automation & search"
        title={
          <h1 className="display mt-6 max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">
            Weekly <span className="accent-serif">Radar</span>
          </h1>
        }
      >
        <p className="mt-5 max-w-2xl text-lg font-medium leading-snug text-ink/85 sm:text-xl">
          The few changes each week in AI, automation, Google Search and support tooling that actually
          affect SaaS and ops teams.
        </p>
        <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">
          Every item has a short summary, a practical take, and a link to the original source.
        </p>
      </Hero>

      {latest && (
        <section className="bg-paper py-14 sm:py-20" aria-labelledby="latest-issue">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-3 text-cobalt">
                  Latest · {latest.weekLabel}
                </p>
                <h2 id="latest-issue" className="display max-w-3xl text-3xl text-ink sm:text-4xl">
                  <Link to={`${RADAR_BASE}/${latest.slug}`} className="hover:text-cobalt">
                    {latest.title}
                  </Link>
                </h2>
                <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{latest.tldr}</p>
              </div>
            </div>

            <div
              className="-mx-5 mt-8 flex flex-nowrap gap-2 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0"
              role="group"
              aria-label="Filter by category"
            >
              {(["all", ...Object.keys(RADAR_CATEGORIES)] as (RadarCategory | "all")[]).map((c) => {
                const count =
                  c === "all"
                    ? latest.items.length
                    : latest.items.filter((item) => item.category === c).length;
                return (
                  <button
                    key={c}
                    type="button"
                    onClick={() => setFilter(c)}
                    aria-pressed={filter === c}
                    className={`inline-flex shrink-0 cursor-pointer items-center gap-2 whitespace-nowrap rounded-full border px-4 py-1.5 text-xs font-semibold transition ${
                      filter === c
                        ? "border-cobalt bg-cobalt text-white shadow-sm"
                        : "border-rule bg-white text-ink/85 hover:border-cobalt hover:text-cobalt"
                    }`}
                  >
                    <span>{c === "all" ? "All" : RADAR_CATEGORIES[c].label}</span>
                    <span
                      className={`rounded-full px-1.5 py-0.2 font-mono text-[10px] ${
                        filter === c ? "bg-white/20 text-white" : "bg-paper text-cobalt"
                      }`}
                    >
                      {count}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-3">
              {items.map((item, i) => (
                <RadarCard key={item.headline} item={item} index={i} />
              ))}
              {items.length === 0 && (
                <p className="text-sm text-muted">No items in this category this week.</p>
              )}
            </div>

            {archive.length > 0 && (
              <div className="mt-16">
                <p className="eyebrow mb-4 text-cobalt">Archive</p>
                <ul className="divide-y divide-rule rounded-2xl border border-rule bg-white">
                  {archive.map((i) => (
                    <li key={i.slug}>
                      <Link
                        to={`${RADAR_BASE}/${i.slug}`}
                        className="flex flex-wrap items-center justify-between gap-2 px-5 py-4 hover:bg-paper-2"
                      >
                        <span className="font-semibold text-ink">{i.title}</span>
                        <span className="font-mono text-xs text-muted">{i.weekLabel}</span>
                      </Link>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            <CtaBand />
          </div>
        </section>
      )}
    </>
  );
}

export function RadarIssuePage({ issue }: { issue: RadarIssue }) {
  const index = RADAR_ISSUES.findIndex((i) => i.slug === issue.slug);
  const newer = RADAR_ISSUES[index - 1];
  const older = RADAR_ISSUES[index + 1];

  return (
    <>
      <IssueJsonLd issue={issue} />
      <Hero
        eyebrow={`Issue #${String(issue.issueNumber).padStart(2, "0")} · ${issue.weekLabel}`}
        title={
          <h1 className="display mt-6 max-w-4xl text-3xl text-ink sm:text-5xl lg:text-6xl">
            {issue.title}
          </h1>
        }
      >
        <nav aria-label="Breadcrumb" className="mt-4 font-mono text-xs text-muted">
          <Link to="/" className="hover:text-cobalt">Home</Link> /{" "}
          <Link to={RADAR_BASE} className="hover:text-cobalt">Weekly Radar</Link> / {issue.weekLabel}
        </nav>
        <p className="mt-5 max-w-2xl text-lg font-medium leading-snug text-ink/85">{issue.tldr}</p>
        <p className="mt-3 font-mono text-xs text-muted">
          Published <time dateTime={issue.publishedAt}>{formatRadarDate(issue.publishedAt)}</time> by
          Sulejman Leković
        </p>
      </Hero>

      <section className="bg-paper py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
            {issue.items.map((item, i) => (
              <RadarCard key={item.headline} item={item} index={i} />
            ))}
          </div>

          <div className="mt-12 flex flex-wrap items-center justify-between gap-4 text-sm font-semibold">
            {older ? (
              <Link to={`${RADAR_BASE}/${older.slug}`} className="inline-flex items-center gap-1.5 text-cobalt hover:underline">
                <ChevronLeft className="h-4 w-4" /> {older.weekLabel}
              </Link>
            ) : (
              <span />
            )}
            <Link to={RADAR_BASE} className="text-cobalt hover:underline">All issues</Link>
            {newer ? (
              <Link to={`${RADAR_BASE}/${newer.slug}`} className="inline-flex items-center gap-1.5 text-cobalt hover:underline">
                {newer.weekLabel} <ArrowRight className="h-4 w-4" />
              </Link>
            ) : (
              <span />
            )}
          </div>

          <CtaBand />
        </div>
      </section>
    </>
  );
}

export function RadarIssueRoute({
  slug,
  path,
  fallback,
}: {
  slug: string;
  path: string;
  fallback: ReactNode;
}) {
  const issue = getRadarBySlug(slug);
  if (!issue) return <>{fallback}</>;
  return (
    <>
      <RouteMeta path={path} title={`${issue.title} | Pixelflow`} description={issue.description} />
      <RadarIssuePage issue={issue} />
    </>
  );
}
