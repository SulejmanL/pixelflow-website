import { lazy, Suspense, useEffect, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  ArrowUpRight,
  BarChart3,
  BookOpenCheck,
  Bot,
  Calculator,
  Check,
  CheckCircle2,
  ChevronDown,
  FileSpreadsheet,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, PROJECTS, SERVICES, type Service } from "../content";
import {
  getProjectVisual,
  getSubVisual,
  getToolIcon,
  PROCESS_ICONS,
  SERVICE_VISUALS,
} from "../lib/serviceVisuals";
import { EvervaultSection, type EvervaultVariant } from "../components/EvervaultBackground";
import { PageHero } from "../components/PageHero";
import { ProjectStageVisual } from "../components/ServiceStageVisual";
import { Link } from "../lib/router";

const KbDemoModal = lazy(() =>
  import("../components/KbDemoModal").then((m) => ({ default: m.KbDemoModal })),
);
const SeoAuditDemoModal = lazy(() =>
  import("../components/SeoAuditDemoModal").then((m) => ({ default: m.SeoAuditDemoModal })),
);
const KbAuditDemoModal = lazy(() =>
  import("../components/KbAuditDemoModal").then((m) => ({ default: m.KbAuditDemoModal })),
);
const RoiCalculatorModal = lazy(() =>
  import("../components/RoiCalculatorModal").then((m) => ({ default: m.RoiCalculatorModal })),
);
const N8nLinterModal = lazy(() =>
  import("../components/N8nLinterModal").then((m) => ({ default: m.N8nLinterModal })),
);
const TicketTriageModal = lazy(() =>
  import("../components/TicketTriageModal").then((m) => ({ default: m.TicketTriageModal })),
);
const WbrGeneratorModal = lazy(() =>
  import("../components/WbrGeneratorModal").then((m) => ({ default: m.WbrGeneratorModal })),
);

const EVERVAULT_META: Record<
  Service["id"],
  { variant: EvervaultVariant; chars: string; gradient: string }
> = {
  ai: {
    variant: "matrix",
    chars: "n8n{AI}webhook.agent->llm[01]#flow$apiΣ75",
    gradient: "from-[#0066e6] via-[#00b8ff] to-[#38bdf8]",
  },
  web: {
    variant: "constellation",
    chars: "",
    gradient: "from-[#0077e6] via-[#38bdf8] to-[#06b6d4]",
  },
  kb: {
    variant: "kb-tree",
    chars: "",
    gradient: "from-[#0284c7] via-[#0ea5e9] to-[#38bdf8]",
  },
  cs: {
    variant: "cs-telemetry",
    chars: "",
    gradient: "from-[#10b981] via-[#0ea5e9] to-[#0077e6]",
  },
  seo: {
    variant: "seo-contours",
    chars: "",
    gradient: "from-[#0ea5e9] via-[#0077e6] to-[#2dd4bf]",
  },
};

function formatDeliverTitle(service: Service): string {
  if (service.id === "seo") return "technical SEO & GEO";
  if (service.id === "cs") return "support operations";
  if (service.id === "ai") return "AI & n8n automations";
  return service.title.toLowerCase();
}

function ServiceJsonLd({ service }: { service: Service }) {
  useEffect(() => {
    const prerender = document.getElementById("prerender-route-schema");
    if (prerender?.getAttribute("data-path") === service.path) {
      return;
    }
    const url = `https://pixelflow.cloud${service.path}`;
    const el = document.createElement("script");
    el.type = "application/ld+json";
    el.id = "service-jsonld";
    el.text = JSON.stringify({
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "Service",
          "@id": `${url}#service`,
          name: service.h1,
          serviceType: service.title,
          description: service.seoDescription,
          url,
          provider: { "@id": "https://pixelflow.cloud/#organization" },
          areaServed: "Worldwide",
        },
        {
          "@type": "BreadcrumbList",
          itemListElement: [
            { "@type": "ListItem", position: 1, name: "Home", item: "https://pixelflow.cloud/" },
            { "@type": "ListItem", position: 2, name: "Services", item: "https://pixelflow.cloud/services" },
            { "@type": "ListItem", position: 3, name: service.title, item: url },
          ],
        },
        {
          "@type": "FAQPage",
          mainEntity: service.faqs.map((f) => ({
            "@type": "Question",
            name: f.q,
            acceptedAnswer: { "@type": "Answer", text: f.a },
          })),
        },
      ],
    });
    document.head.appendChild(el);
    return () => el.remove();
  }, [service]);
  return null;
}

/**
 * Unified AI-Lab / Radar service page architecture:
 * 1. Crisp light architectural PageHero (eliminates harsh white-nav-over-dark-hero jump)
 * 2. High-contrast light Capabilities & Deliverables grid
 * 3. Framed Sapphire Evervault interactive showcase for Approach & Process
 * 4. Split-Stage Related Shipped Systems (when available)
 */
export function ServiceDetailPage({ serviceId }: { serviceId: Service["id"] }) {
  const [kbDemoOpen, setKbDemoOpen] = useState(false);
  const [seoModal, setSeoModal] = useState<"audit" | "compare" | null>(null);
  const [kbAuditOpen, setKbAuditOpen] = useState(false);
  const [roiOpen, setRoiOpen] = useState(false);
  const [linterOpen, setLinterOpen] = useState(false);
  const [triageOpen, setTriageOpen] = useState(false);
  const [wbrOpen, setWbrOpen] = useState(false);
  const service = SERVICES.find((s) => s.id === serviceId) ?? SERVICES[0];
  const ev = EVERVAULT_META[service.id];
  const vis = SERVICE_VISUALS[service.id];
  const ServiceIcon = vis.icon;

  const idx = SERVICES.findIndex((s) => s.id === service.id);
  const nextService = SERVICES[(idx + 1) % SERVICES.length];
  const relatedWork = PROJECTS.filter((p) => p.services.includes(service.id));
  const hasKbDemo = service.id === "ai" || service.id === "kb";

  return (
    <>
      <ServiceJsonLd service={service} />
      <PageHero
        id={service.anchor}
        topSlot={
          <nav aria-label="Breadcrumb" className="flex flex-wrap items-center gap-2 font-mono text-xs font-semibold text-muted">
            <Link to="/" className="transition hover:text-cobalt-deep">Home</Link>
            <span aria-hidden="true">/</span>
            <Link
              to="/services"
              className="inline-flex items-center gap-1.5 transition hover:text-cobalt-deep"
            >
              <ArrowLeft className="h-3.5 w-3.5" /> Services
            </Link>
            <span aria-hidden="true">/</span>
            <span className="text-ink">{service.title}</span>
          </nav>
        }
        eyebrow={`Service ${service.num} · ${vis.badgeText}`}
        statusRight={
          <span className="inline-flex items-center gap-1.5 rounded-full border border-rule bg-white px-3 py-1 font-mono text-xs font-semibold text-ink/80">
            {service.subs.length} deliverables
          </span>
        }
        title={
          <div className="flex flex-wrap items-center gap-3.5 sm:gap-4">
            <span
              className={`inline-flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${vis.iconBg} ${vis.iconGlow} text-white ring-1 ring-inset ring-white/30 sm:h-14 sm:w-14`}
            >
              <ServiceIcon className="h-5 w-5 sm:h-6 sm:w-6" />
            </span>
            <h1 className="display min-w-0 flex-1 basis-[14rem] text-3xl text-ink sm:text-5xl lg:text-6xl">
              {service.h1}
            </h1>
          </div>
        }
        lead={service.pitch}
        description={service.intro}
        actions={
          <>
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary"
            >
              Discuss this service <ArrowUpRight className="h-4 w-4" />
            </a>
            {hasKbDemo && (
              <button
                type="button"
                onClick={() => setKbDemoOpen(true)}
                className="btn btn-ghost"
              >
                <Sparkles className="h-4 w-4 text-cobalt" />
                Test KB bot on your site
              </button>
            )}
            {service.id === "kb" && (
              <button
                type="button"
                onClick={() => setKbAuditOpen(true)}
                className="btn btn-ghost"
              >
                <BookOpenCheck className="h-4 w-4 text-cobalt" />
                Audit Help Center
              </button>
            )}
            {service.id === "seo" && (
              <>
                <button
                  type="button"
                  onClick={() => setSeoModal("audit")}
                  className="btn btn-ghost"
                >
                  <Search className="h-4 w-4 text-cobalt" />
                  Test SEO on your site
                </button>
                <button
                  type="button"
                  onClick={() => setSeoModal("compare")}
                  className="btn btn-ghost"
                >
                  <BarChart3 className="h-4 w-4 text-cobalt" />
                  Compare 1–10 competitors
                </button>
              </>
            )}
            {service.id === "web" && (
              <button
                type="button"
                onClick={() => setSeoModal("audit")}
                className="btn btn-ghost"
              >
                <Search className="h-4 w-4 text-cobalt" />
                Test headers, speed &amp; SEO
              </button>
            )}
            {service.id === "ai" && (
              <button
                type="button"
                onClick={() => setLinterOpen(true)}
                className="btn btn-ghost"
              >
                <ShieldCheck className="h-4 w-4 text-cobalt" />
                Lint n8n workflow JSON
              </button>
            )}
            {service.id === "cs" && (
              <>
                <button
                  type="button"
                  onClick={() => setTriageOpen(true)}
                  className="btn btn-ghost"
                >
                  <Bot className="h-4 w-4 text-cobalt" />
                  Test ticket triage
                </button>
                <button
                  type="button"
                  onClick={() => setWbrOpen(true)}
                  className="btn btn-ghost"
                >
                  <FileSpreadsheet className="h-4 w-4 text-cobalt" />
                  CSV &rarr; WBR report
                </button>
              </>
            )}
            {(service.id === "cs" || service.id === "ai") && (
              <button
                type="button"
                onClick={() => setRoiOpen(true)}
                className="btn btn-ghost"
              >
                <Calculator className="h-4 w-4 text-cobalt" />
                Calculate ROI
              </button>
            )}
            {service.id === "ai" && (
              <Link to="/ai-lab" className="btn btn-ghost">
                Open AI Lab <ArrowRight className="h-4 w-4 text-cobalt" />
              </Link>
            )}
          </>
        }
      >
        <div className="mt-8 flex flex-col gap-4 border-t border-rule pt-6 lg:flex-row lg:items-center lg:justify-between">
          <p className="flex items-start gap-2 text-sm text-muted">
            <Check className="mt-0.5 h-4 w-4 shrink-0 text-cobalt" />
            <span>
              <strong className="font-semibold text-ink">Best for: </strong>
              {service.bestFor}
            </span>
          </p>

          <ul className="flex flex-wrap gap-1.5">
            {service.tools.map((tool) => {
              const ToolIcon = getToolIcon(tool);
              return (
                <li
                  key={tool}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rule bg-white px-2.5 py-1 text-xs font-medium text-ink/85 shadow-2xs"
                >
                  <ToolIcon className="h-3.5 w-3.5 text-cobalt" />
                  {tool}
                </li>
              );
            })}
          </ul>
        </div>
      </PageHero>

      {/* Capabilities & Deliverables */}
      <section className="bg-paper py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <p className="eyebrow mb-3 text-cobalt">Capabilities</p>
          <h2 className="display max-w-2xl text-3xl text-ink sm:text-5xl">
            What we <span className="accent-serif">build &amp; wire</span>
          </h2>

          <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {service.subs.map((sub, i) => {
              const isReelSub = service.id === "ai" && sub.title === "AI Reels & short video";
              const isN8nLintSub = service.id === "ai" && sub.title === "Workflow automation";
              const isTriageSub =
                (service.id === "ai" && sub.title === "Slack bots & internal tools") ||
                (service.id === "cs" &&
                  (sub.title === "Process & escalation design" || sub.title === "Tooling setup & integration"));
              const isWbrSub =
                (service.id === "ai" && sub.title === "Automated reporting") ||
                (service.id === "cs" && sub.title === "Metrics & reporting");
              const isKbQaSub =
                (service.id === "ai" && sub.title === "AI support assistants") ||
                (service.id === "kb" && sub.title === "AI-powered updates");
              const isKbAuditSub =
                (service.id === "kb" && sub.title === "Audit & cleanup") ||
                (service.id === "seo" && sub.title === "Search-ready help centers");
              const isSeoAuditSub =
                (service.id === "seo" && sub.title === "Technical SEO audit") ||
                (service.id === "web" && sub.title === "Launch & care");
              const isSeoCompareSub = service.id === "seo" && sub.title === "On-page foundations";
              const isRoiSub = service.id === "cs" && sub.title === "Team enablement";
              const showDemoBtn =
                isReelSub ||
                isN8nLintSub ||
                isTriageSub ||
                isWbrSub ||
                isKbQaSub ||
                isKbAuditSub ||
                isSeoAuditSub ||
                isSeoCompareSub ||
                isRoiSub;
              const subVis = getSubVisual(sub.title, service.id);
              const SubIcon = subVis.icon;
              return (
                <article key={sub.title} className="group card-light flex h-full min-w-0 flex-col p-5 sm:p-6">
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span
                      className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${subVis.bg} ${subVis.glow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                    >
                      <SubIcon className="h-5 w-5" />
                    </span>
                    <span className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-cobalt">
                      {service.num}.{i + 1}
                    </span>
                  </div>
                  <h3 className="text-xl font-semibold tracking-tight text-ink">{sub.title}</h3>
                  <p className="mt-2.5 text-sm leading-relaxed text-muted">{sub.text}</p>
                  {showDemoBtn && (
                    <div className="mt-auto pt-5">
                      {isReelSub ? (
                        <Link
                          to="/ai-lab"
                          className="inline-flex items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          See it in the AI Lab <ArrowRight className="h-3.5 w-3.5" />
                        </Link>
                      ) : isN8nLintSub ? (
                        <button
                          type="button"
                          onClick={() => setLinterOpen(true)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <ShieldCheck className="h-3.5 w-3.5" />
                          Lint an n8n workflow JSON <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : isTriageSub ? (
                        <button
                          type="button"
                          onClick={() => setTriageOpen(true)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <Bot className="h-3.5 w-3.5" />
                          Test live ticket triage <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : isWbrSub ? (
                        <button
                          type="button"
                          onClick={() => setWbrOpen(true)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <FileSpreadsheet className="h-3.5 w-3.5" />
                          Generate WBR from CSV <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : isSeoAuditSub ? (
                        <button
                          type="button"
                          onClick={() => setSeoModal("audit")}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <Search className="h-3.5 w-3.5" />
                          Run live cURL audit <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : isSeoCompareSub ? (
                        <button
                          type="button"
                          onClick={() => setSeoModal("compare")}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <BarChart3 className="h-3.5 w-3.5" />
                          Compare 1–10 competitors <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : isKbAuditSub ? (
                        <button
                          type="button"
                          onClick={() => setKbAuditOpen(true)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <BookOpenCheck className="h-3.5 w-3.5" />
                          Audit Help Center <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : isRoiSub ? (
                        <button
                          type="button"
                          onClick={() => setRoiOpen(true)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <Calculator className="h-3.5 w-3.5" />
                          Estimate team ROI <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setKbDemoOpen(true)}
                          className="inline-flex cursor-pointer items-center gap-1.5 rounded-full border border-cobalt/35 bg-cobalt/10 px-3.5 py-1.5 text-xs font-semibold text-cobalt transition hover:bg-cobalt hover:text-white"
                        >
                          <Sparkles className="h-3.5 w-3.5" />
                          Test on your site <ArrowRight className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  )}
                </article>
              );
            })}
          </div>
        </div>
      </section>

      {/* Related Shipped Systems (Split-Stage Cards) */}
      {relatedWork.length > 0 && (
        <section className="border-t border-rule bg-paper-2/70 py-14 sm:py-20">
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <p className="eyebrow mb-2 text-cobalt">Related work</p>
                <h2 className="display text-3xl text-ink sm:text-4xl">
                  Systems that <span className="accent-serif">shipped</span>
                </h2>
              </div>
              <Link
                to="/work"
                className="btn btn-ghost !px-4 !py-2 text-xs"
              >
                All projects <ArrowRight className="h-3.5 w-3.5 text-cobalt" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
              {relatedWork.map((p) => {
                const pVis = getProjectVisual(p.title, p.services[0] ?? service.id);
                const PIcon = pVis.icon;
                return (
                  <article
                    key={p.title}
                    className="group flex min-w-0 flex-col overflow-hidden rounded-3xl border border-rule bg-white shadow-sm transition-all duration-300 hover:-translate-y-1.5 hover:border-cobalt/45 hover:shadow-[0_26px_54px_-24px_rgba(20,72,255,0.3)]"
                  >
                    <ProjectStageVisual title={p.title} />
                    <div className="flex flex-1 flex-col p-5 sm:p-6">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="flex items-center gap-3">
                          <span
                            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br ${pVis.bg} ${pVis.glow} text-white ring-1 ring-inset ring-white/30`}
                          >
                            <PIcon className="h-5 w-5" />
                          </span>
                          <span className="eyebrow text-cobalt">{p.tag}</span>
                        </div>
                        <span className="rounded-full border border-rule bg-paper px-2.5 py-0.5 font-mono text-[10px] font-semibold text-muted">
                          {p.note}
                        </span>
                      </div>
                      <h3 className="mt-4 text-xl font-semibold tracking-tight text-ink">
                        {p.title}
                      </h3>
                      <p className="mt-2 inline-flex w-fit items-center gap-1.5 rounded-lg border border-emerald-500/25 bg-emerald-500/10 px-2.5 py-1 font-mono text-[11px] font-semibold text-emerald-800">
                        <CheckCircle2 className="h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        {p.metric}
                      </p>
                      <p className="mt-3 flex-1 text-sm leading-relaxed text-muted">{p.text}</p>
                      {p.link && (
                        <div className="mt-2.5">
                          <a
                            href={p.link.href}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-xs font-semibold text-cobalt underline-offset-4 transition hover:underline"
                          >
                            {p.link.label}
                            <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
                          </a>
                        </div>
                      )}
                      <ul className="mt-5 flex flex-wrap gap-1.5 border-t border-rule pt-4">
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
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* Service-specific Frequently Asked Questions */}
      {service.faqs.length > 0 && (
        <section
          id={`${service.anchor}-faq`}
          className="border-t border-rule bg-paper py-14 sm:py-20"
          aria-labelledby={`${service.anchor}-faq-heading`}
        >
          <div className="mx-auto max-w-7xl px-5 sm:px-8">
            <div className="max-w-2xl">
              <p className="eyebrow mb-3 text-cobalt-deep">Common questions</p>
              <h2
                id={`${service.anchor}-faq-heading`}
                className="display text-3xl text-ink sm:text-4xl"
              >
                {service.title} <span className="accent-serif">FAQ</span>
              </h2>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 lg:grid-cols-2">
              {service.faqs.map((faq, idx) => (
                <details
                  key={faq.q}
                  open={idx === 0}
                  className="group min-w-0 rounded-2xl border border-rule bg-white p-5 shadow-2xs transition hover:border-cobalt/40 sm:p-6"
                >
                  <summary className="flex cursor-pointer list-none items-start justify-between gap-4 text-base font-semibold leading-snug text-ink [&::-webkit-details-marker]:hidden">
                    <span>{faq.q}</span>
                    <ChevronDown className="mt-0.5 h-4 w-4 shrink-0 text-cobalt-deep transition-transform duration-200 group-open:rotate-180" />
                  </summary>
                  <p className="mt-3 border-t border-rule pt-3 text-sm leading-relaxed text-muted">
                    {faq.a}
                  </p>
                </details>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* Framed Sapphire Evervault Interactive Section */}
      <section className="border-t border-rule bg-paper py-14 sm:py-20">
        <div className="mx-auto max-w-7xl px-5 sm:px-8">
          <EvervaultSection
            id={`${service.anchor}-approach`}
            className="on-dark relative overflow-hidden rounded-3xl border border-sky-400/25 bg-gradient-to-br from-[#081b3d] via-[#0c2757] to-[#081d42] px-6 py-10 text-white shadow-xl sm:px-10 sm:py-14"
            variant={ev.variant}
            customCharacters={ev.chars}
            gradientClass={ev.gradient}
          >
            <div className="grid-bg-dark pointer-events-none absolute inset-0 opacity-40" aria-hidden="true" />
            <div className="relative z-10">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <p className="eyebrow text-sky-300">Principal-led delivery</p>
                <span className="hidden rounded-full border border-sky-300/25 bg-white/8 px-3 py-1 font-mono text-[10px] font-semibold tracking-wider text-sky-200 uppercase sm:inline-flex">
                  Interactive surface · Move cursor
                </span>
              </div>

              <h2 className="display mt-3 max-w-2xl text-3xl text-white sm:text-5xl">
                How we deliver <span className="accent-serif">{formatDeliverTitle(service)}</span>
              </h2>

              <ol className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
                {service.serviceSteps.map((p, i) => {
                  const pi = PROCESS_ICONS[i % PROCESS_ICONS.length];
                  const PIcon = pi.icon;
                  return (
                    <li key={p.step} className="group card-dark min-w-0 p-5 sm:p-6">
                      <div className="flex items-center justify-between">
                        <span
                          className={`inline-flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br ${pi.bg} ${pi.glow} text-white ring-1 ring-inset ring-white/30 transition-transform duration-300 group-hover:scale-105`}
                        >
                          <PIcon className="h-4.5 w-4.5" />
                        </span>
                        <span className="rounded-full border border-sky-300/20 bg-white/5 px-2.5 py-0.5 font-mono text-[10px] font-semibold text-sky-300">
                          STEP {p.step}
                        </span>
                      </div>
                      <h3 className="mt-4 text-lg font-semibold text-white">{p.title}</h3>
                      <p className="mt-2 text-sm leading-relaxed text-slate-300">{p.text}</p>
                    </li>
                  );
                })}
              </ol>

              {/* Bottom CTA + Next service switcher */}
              <div className="mt-12 flex flex-col items-start justify-between gap-6 rounded-2xl border border-white/15 bg-white/[0.05] p-6 backdrop-blur-sm sm:flex-row sm:items-center sm:p-8">
                <div>
                  <p className="eyebrow text-sky-300">Next step</p>
                  <h3 className="display mt-2 text-2xl text-white sm:text-3xl">
                    Let&apos;s map your workflow
                  </h3>
                  <div className="mt-5 flex flex-wrap items-center gap-3">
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

                <Link
                  to={nextService.path}
                  className="group flex w-full flex-col items-start rounded-2xl border border-white/18 bg-white/[0.07] px-5 py-4 transition hover:border-sky-300 sm:w-auto sm:items-end"
                >
                  <span className="eyebrow text-sky-200/80">
                    Next module · {nextService.num}
                  </span>
                  <span className="mt-1 inline-flex items-center gap-1.5 text-base font-semibold text-white group-hover:text-sky-300">
                    {nextService.title} <ArrowRight className="h-4 w-4" />
                  </span>
                </Link>
              </div>
            </div>
          </EvervaultSection>
        </div>
      </section>

      {kbDemoOpen && (
        <Suspense fallback={null}>
          <KbDemoModal open={kbDemoOpen} onClose={() => setKbDemoOpen(false)} />
        </Suspense>
      )}
      {seoModal && (
        <Suspense fallback={null}>
          <SeoAuditDemoModal
            open={Boolean(seoModal)}
            initialTab={seoModal}
            onClose={() => setSeoModal(null)}
          />
        </Suspense>
      )}
      {kbAuditOpen && (
        <Suspense fallback={null}>
          <KbAuditDemoModal open={kbAuditOpen} onClose={() => setKbAuditOpen(false)} />
        </Suspense>
      )}
      {roiOpen && (
        <Suspense fallback={null}>
          <RoiCalculatorModal open={roiOpen} onClose={() => setRoiOpen(false)} />
        </Suspense>
      )}
      {linterOpen && (
        <Suspense fallback={null}>
          <N8nLinterModal open={linterOpen} onClose={() => setLinterOpen(false)} />
        </Suspense>
      )}
      {triageOpen && (
        <Suspense fallback={null}>
          <TicketTriageModal open={triageOpen} onClose={() => setTriageOpen(false)} />
        </Suspense>
      )}
      {wbrOpen && (
        <Suspense fallback={null}>
          <WbrGeneratorModal open={wbrOpen} onClose={() => setWbrOpen(false)} />
        </Suspense>
      )}
    </>
  );
}
