// Post-build full-site static SEO prerenderer + XML sitemap generator.
// Prerenders all indexable routes + /radar issues + 404.html into dist/ with
// exact metadata, canonicals, Open Graph/Twitter cards, Schema.org JSON-LD and semantic HTML.
// Sources of truth: src/content.ts & src/data/radar.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ORIGIN = "https://pixelflow.cloud";
const OG_IMAGE = `${ORIGIN}/og-image.png`;
const BUILD_DATE = new Date().toISOString().slice(0, 10);

async function loadContent() {
  try {
    return await import(pathToFileURL(join(root, "src/content.ts")).href);
  } catch {
    // Fallback strip for older Node runtimes (< 22.6) without native TS stripping
    const coreRaw = readFileSync(join(root, "src/contentCore.ts"), "utf8")
      .replace(/export\s+type\s+[\s\S]*?;\n\n/g, "")
      .replace(/:\s*ServiceSummary\[\]/g, "");
    const detailRaw = readFileSync(join(root, "src/content.ts"), "utf8")
      .replace(/import\s+type\s+[\s\S]*?;\n/g, "")
      .replace(/export\s+\{[\s\S]*?\}\s+from\s+"\.\/contentCore\.ts";\n/g, "")
      .replace(/export\s+type\s+[\s\S]*?;\n\n/g, "")
      .replace(/:\s*(Service\[\]|ProcessStep\[\]|Project\[\]|PrivacySection\[\])/g, "");
    const combined = `${coreRaw}\n${detailRaw}`;
    const dataUrl = `data:text/javascript;base64,${Buffer.from(combined, "utf8").toString("base64")}`;
    return await import(dataUrl);
  }
}

const content = await loadContent();
const {
  SERVICES,
  PROJECTS,
  TESTIMONIALS,
  PROCESS,
  EXPERIENCE_HIGHLIGHTS,
  CORE_STACK,
  AUDIENCES,
  EMAIL,
  BOOK_HREF,
  PRIVACY_SECTIONS,
  PRIVACY_UPDATED,
} = content;

const issues = JSON.parse(readFileSync(join(root, "src/data/radar.json"), "utf8")).sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt),
);

// Always read clean Vite-built shell (strip any prior root children if re-run)
// The body <noscript> fallback is redundant once every route is prerendered, and its extra <h1> breaks
// the single-H1 rule for crawlers, so it is stripped from every prerendered page.
let rawTemplate = readFileSync(join(dist, "index.html"), "utf8")
  .replace(/\s*<noscript>\s*<main>[\s\S]*?<\/main>\s*<\/noscript>/, "")
  .replace(/<div id="root">[\s\S]*<\/div>(?=\s*(?:<script|<\/body>))/, '<div id="root"></div>');

// Inline Vite's compiled stylesheet directly into <head> ahead of JSON-LD and module scripts
// to eliminate the render-blocking CSS round-trip on mobile without any FOUC or CLS.
const cssLinkMatch = rawTemplate.match(
  /<link\s+rel="stylesheet"[^>]*href="\/(assets\/[^"]+\.css)"[^>]*>\s*/,
);
if (cssLinkMatch) {
  const cssContent = readFileSync(join(dist, cssLinkMatch[1]), "utf8")
    .trim()
    .replace(/<\/style/gi, "<\\/style");
  rawTemplate = rawTemplate.replace(cssLinkMatch[0], "");
  if (rawTemplate.includes('<script type="application/ld+json" id="pf-schema">')) {
    rawTemplate = rawTemplate.replace(
      '<script type="application/ld+json" id="pf-schema">',
      `<style id="pf-inline-css">${cssContent}</style>\n    <script type="application/ld+json" id="pf-schema">`,
    );
  } else {
    rawTemplate = rawTemplate.replace(
      "</head>",
      `    <style id="pf-inline-css">${cssContent}</style>\n  </head>`,
    );
  }
}

const esc = (s) =>
  String(s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const navLogoPictureHtml = `<picture class="contents"><source type="image/webp" srcset="/pflow-emblem-64.webp 56w, /pflow-emblem-96.webp 96w" sizes="32px" /><img src="/pflow-emblem-64.webp" alt="" width="56" height="80" draggable="false" decoding="async" class="h-full w-full object-contain select-none" aria-hidden="true" /></picture>`;

const navHtml = `<header class="fixed inset-x-0 top-0 z-50 border-b border-transparent bg-paper/80 backdrop-blur-md"><div class="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8"><a href="/" aria-label="pixelflow home" class="inline-flex items-center"><span class="inline-flex items-center gap-2.5 text-[1.32rem] leading-none text-ink select-none sm:text-[1.65rem]"><span class="relative inline-flex h-[1.56em] w-[1.56em] shrink-0 items-center justify-center overflow-hidden rounded-[0.38em] border border-sky-400/55 bg-gradient-to-br from-[#133f8e] via-[#0d2d6b] to-[#091f4e] p-[0.06em] shadow-[0_8px_20px_-6px_rgba(0,119,230,0.52),inset_0_1px_0_rgba(186,248,255,0.3)]" aria-hidden="true">${navLogoPictureHtml}</span><span class="inline-flex items-baseline"><span class="font-brand font-bold tracking-[-0.038em] text-ink">pixel</span><span class="bg-gradient-to-r from-[#0055d4] via-[#0088f0] to-[#00b8ff] bg-clip-text font-bold tracking-[-0.02em] text-transparent" style="font-family:var(--font-flow)">flow</span></span></span></a><nav aria-label="Primary" class="hidden items-center gap-2 md:flex"><ul class="flex items-center gap-3 text-sm font-medium"><li><a href="/services">Services</a></li>${SERVICES.map(
  (s) => `<li><a href="${s.path}">${esc(s.shortTitle ?? s.title)}</a></li>`,
).join(
  "",
)}<li><a href="/work">Work</a></li><li><a href="/ai-lab">AI Lab</a></li><li><a href="/radar">Weekly Radar</a></li><li><a href="/about">About</a></li><li><a href="/contact">Contact</a></li></ul></nav><div class="flex items-center gap-2"><a href="${esc(
  BOOK_HREF,
)}" target="_blank" rel="noopener noreferrer" class="btn btn-brand !px-3 !py-2 text-xs sm:!px-5 sm:!py-2.5 sm:text-sm whitespace-nowrap"><span class="h-2 w-2 shrink-0 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]" aria-hidden="true"></span>Book a call<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="hidden h-4 w-4 text-blue-200 sm:inline-block" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></a><span aria-hidden="true" class="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-white text-ink md:hidden"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-5 w-5"><line x1="4" x2="20" y1="12" y2="12"/><line x1="4" x2="20" y1="6" y2="6"/><line x1="4" x2="20" y1="18" y2="18"/></svg></span></div></div></header>`;

const footerHtml = `<footer class="border-t border-rule bg-paper px-5 py-12 text-sm text-muted sm:px-8"><div class="mx-auto max-w-7xl"><p>Pixelflow: Principal-led AI &amp; n8n automation, knowledge base migration, customer support operations, fast React websites and technical SEO.</p><p class="mt-2">Contact: <a href="mailto:${esc(
  EMAIL,
)}">${esc(EMAIL)}</a> · <a href="${esc(BOOK_HREF)}">Book a 30-minute discovery call</a></p><p class="mt-2"><a href="/privacy">Privacy Policy</a></p></div></footer>`;

function breadcrumbSchema(items) {
  return {
    "@type": "BreadcrumbList",
    itemListElement: items.map(([name, path], idx) => ({
      "@type": "ListItem",
      position: idx + 1,
      name,
      item: `${ORIGIN}${path}`,
    })),
  };
}

function renderDocument({
  title,
  description,
  path,
  body,
  jsonLd,
  headExtra = "",
  ogType = "website",
  noindex = false,
  fullBleedMain = false,
}) {
  const url = `${ORIGIN}${path === "/" ? "/" : path}`;
  let html = rawTemplate
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:type" content=")[^"]*(")/, `$1${ogType}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`);

  if (headExtra) {
    html = html.replace("</head>", `    ${headExtra}\n  </head>`);
  }

  if (noindex) {
    html = html.replace("</head>", '    <meta name="robots" content="noindex, nofollow" />\n  </head>');
  }

  if (jsonLd) {
    html = html.replace(
      "</head>",
      `    <script type="application/ld+json" id="prerender-route-schema" data-path="${esc(path)}">${JSON.stringify(
        jsonLd,
      )}</script>\n  </head>`,
    );
  }

  const mainClass = fullBleedMain
    ? ""
    : ' class="mx-auto max-w-7xl px-5 pt-24 pb-16 sm:px-8 sm:pt-28"';
  const shell = `${navHtml}<main id="main-content"${mainClass}>${body}</main>${footerHtml}`;
  return html.replace('<div id="root"></div>', `<div id="root">${shell}</div>`);
}

function writeRoute(routePath, html) {
  if (routePath === "/") {
    writeFileSync(join(dist, "index.html"), html);
    return;
  }
  const rel = routePath.replace(/^\//, "");
  const outFile = join(dist, `${rel}.html`);
  mkdirSync(dirname(outFile), { recursive: true });
  writeFileSync(outFile, html);
}

// 1. Homepage (/)
const latestIssue = issues[0];
const heroStageShellHtml = `<div class="h-full w-full rounded-[1.85rem] border border-rule bg-white p-2 shadow-[0_26px_60px_-26px_rgba(20,72,255,0.28)] sm:p-2.5"><div class="relative h-full w-full overflow-hidden rounded-[1.4rem] border border-sky-400/25 bg-gradient-to-br from-[#091e47] via-[#0c2757] to-[#081b3d] select-none" aria-hidden="true"><div class="grid-bg-dark pointer-events-none absolute inset-0 opacity-60"></div><div class="pointer-events-none absolute inset-0" style="background:radial-gradient(ellipse 62% 58% at 20% 52%, rgba(0,149,255,0.28), transparent 72%), radial-gradient(ellipse 48% 46% at 80% 24%, rgba(56,189,248,0.18), transparent 70%), radial-gradient(ellipse 48% 48% at 78% 76%, rgba(52,211,153,0.14), transparent 70%)"></div><div class="pointer-events-none absolute inset-x-3 top-3 z-20 flex items-center justify-between gap-2 sm:inset-x-4 sm:top-3.5"><span class="inline-flex min-w-0 items-center gap-1.5 rounded-full border border-emerald-400/35 bg-emerald-400/15 px-2.5 py-1 font-mono text-[9.5px] font-semibold tracking-wider text-emerald-200 uppercase backdrop-blur-sm sm:text-[10px]"><span class="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]"></span><span class="truncate"><span class="hidden sm:inline">Live topology · </span>5 systems</span></span></div><div class="absolute left-[2%] top-[49%] z-20 -translate-y-1/2 rounded-2xl p-1 sm:left-[5.5%] sm:top-[52%] sm:p-1.5"><picture class="contents"><source type="image/webp" srcset="/pflow-emblem-144.webp 142w, /pflow-emblem-192.webp 176w, /pflow-emblem.webp 260w" sizes="(max-width: 639px) 81px, (max-width: 1023px) 150px, 175px" /><img src="/pflow-emblem-192.webp" alt="" width="176" height="250" decoding="async" class="h-[7.2rem] w-auto object-contain select-none drop-shadow-[0_0_14px_rgba(0,180,255,0.35)] sm:h-[13.4rem] lg:h-[15.6rem]" aria-hidden="true" /></picture></div></div></div>`;

writeRoute(
  "/",
  renderDocument({
    path: "/",
    fullBleedMain: true,
    title: "Pixelflow | AI & n8n Automation, Knowledge Base & Support Ops",
    description:
      "Principal-led studio building n8n & AI workflow automations, knowledge base migrations, customer support operations, fast React websites and technical SEO.",
    headExtra:
      '<link rel="preload" as="image" type="image/webp" imagesrcset="/pflow-emblem-144.webp 142w, /pflow-emblem-192.webp 176w, /pflow-emblem.webp 260w" imagesizes="(max-width: 639px) 81px, (max-width: 1023px) 150px, 175px" media="(min-width: 640px)" fetchpriority="high" />',
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${ORIGIN}/#webpage`,
          url: `${ORIGIN}/`,
          name: "Pixelflow | AI & n8n Automation, Knowledge Base & Support Ops",
          isPartOf: { "@id": `${ORIGIN}/#website` },
          about: { "@id": `${ORIGIN}/#organization` },
        },
        ...SERVICES.map((s) => ({
          "@type": "Service",
          "@id": `${ORIGIN}${s.path}#service`,
          name: s.h1,
          serviceType: s.title,
          url: `${ORIGIN}${s.path}`,
          provider: { "@id": `${ORIGIN}/#organization` },
          areaServed: "Worldwide",
        })),
      ],
    },
    body: `<section id="top" class="relative isolate overflow-hidden border-b border-rule bg-paper pt-24 sm:pt-28"><div class="grid-bg absolute inset-0 -z-10" aria-hidden="true"></div><div class="pointer-events-none absolute -right-28 top-4 -z-10 h-[36rem] w-[36rem] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,rgba(0,149,255,0)_70%)]" aria-hidden="true"></div><div class="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-5 pb-8 sm:px-8 lg:min-h-[39rem] lg:grid-cols-12 lg:gap-10 lg:pb-10"><div class="relative z-10 min-w-0 lg:col-span-5"><span class="hud-pill"><span class="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt-deep" aria-hidden="true"></span><span>n8n &amp; AI · Knowledge Bases · Support Ops · Web &amp; SEO</span></span><h1 class="display mt-5 text-[2.45rem] leading-[1.04] text-ink sm:mt-6 sm:text-6xl lg:text-[4.35rem]">From manual<br />to <span class="accent-serif">flowing</span><span class="mt-3 block font-sans text-[0.98rem] font-semibold leading-snug tracking-[-0.015em] text-cobalt-deep sm:mt-4 sm:text-lg">AI &amp; n8n Automation, Knowledge Bases &amp; Support Ops for SaaS</span></h1><p class="mt-4 max-w-[31rem] text-base leading-relaxed text-muted sm:mt-5 sm:text-lg">Principal-led studio building n8n workflows, docs-grounded AI assistants, knowledge base migrations, support operations and fast React websites, without manual copy-pasting.</p><div class="mt-6 flex flex-col gap-2.5 sm:mt-7 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3"><a href="${esc(
      BOOK_HREF,
    )}" target="_blank" rel="noopener noreferrer" class="btn btn-primary w-full justify-center sm:w-auto">Book a discovery call <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4" aria-hidden="true"><path d="M7 7h10v10"/><path d="M7 17 17 7"/></svg></a><a href="/ai-lab" class="btn btn-ghost w-full justify-center sm:w-auto"><svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" class="h-4 w-4 text-cobalt" aria-hidden="true"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z"/><path d="M20 3v4"/><path d="M22 5h-4"/><path d="M4 17v2"/><path d="M5 18H3"/></svg>Try the AI Lab</a></div><p class="mt-6 font-mono text-[11px] font-medium tracking-wide text-muted"><span class="text-cobalt-deep">●</span> Direct founder delivery · Free 30-min discovery call</p></div><div class="relative min-w-0 h-[26rem] sm:h-[29rem] lg:col-span-7 lg:h-[33.5rem]">${heroStageShellHtml}</div></div></section><div class="mx-auto max-w-7xl px-5 py-16 sm:px-8"><section><h2>Built for</h2><ul>${AUDIENCES.map(
      (a) => `<li><strong>${esc(a.label)}:</strong> ${esc(a.note)}</li>`,
    ).join(
      "",
    )}</ul></section><section><h2>AI workflows, docs, support &amp; web in one flow</h2><p>Instead of juggling separate freelancers for n8n automation, knowledge base migration, helpdesk operations, React web design and technical SEO, you work directly with one hands-on studio that wires them together.</p><ol>${SERVICES.map(
      (s) =>
        `<li><h3><a href="${s.path}">${esc(s.title)}</a></h3><p>${esc(s.pitch)}</p><p>Tools: ${esc(
          s.tools.join(", "),
        )}</p></li>`,
    ).join("")}</ol><p><a href="/services">Explore all services</a></p></section>${
      latestIssue
        ? `<section><h2>This week in AI, automation &amp; search (${esc(
            latestIssue.weekLabel,
          )})</h2><ul>${latestIssue.items
            .map((it) => `<li><a href="/radar/${esc(latestIssue.slug)}">${esc(it.headline)}</a></li>`)
            .join("")}</ul><p><a href="/radar">All Weekly Radar issues</a></p></section>`
        : ""
    }</div>`,
  }),
);

// 2. Services overview (/services)
writeRoute(
  "/services",
  renderDocument({
    path: "/services",
    title: "AI Automation, Docs, Support Ops & Web Services | Pixelflow",
    description:
      "Explore Pixelflow's five connected services: n8n & AI automation, knowledge base migration, customer support operations, fast React web design and technical SEO.",
    body: `<section><h1 class="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">AI Automation, Docs, Support Ops &amp; Web Services</h1><p>Five connected systems, scoped, built and verified directly with zero agency hand-offs.</p></section><section>${SERVICES.map(
      (s) =>
        `<article><h2><a href="${s.path}">${esc(s.title)}</a></h2><p><strong>${esc(
          s.pitch,
        )}</strong></p><p>${esc(s.intro)}</p><ul>${s.subs
          .map((sub) => `<li><strong>${esc(sub.title)}:</strong> ${esc(sub.text)}</li>`)
          .join("")}</ul><p><strong>Best for:</strong> ${esc(s.bestFor)}</p></article>`,
    ).join("")}</section><section><h2>Small, reviewable steps</h2><ol>${PROCESS.map(
      (p) => `<li><h3>${esc(p.step)}. ${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`,
    ).join("")}</ol></section>`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${ORIGIN}/services#webpage`,
          url: `${ORIGIN}/services`,
          name: "Pixelflow Services: AI Automation, Knowledge Base, Support Ops, Web Design & Technical SEO",
          isPartOf: { "@id": `${ORIGIN}/#website` },
        },
        breadcrumbSchema([
          ["Home", "/"],
          ["Services", "/services"],
        ]),
      ],
    },
  }),
);

// 3. Individual Service Detail Pages (5 core commercial pages)
for (const s of SERVICES) {
  const related = PROJECTS.filter((p) => p.services.includes(s.id));
  const serviceUrl = `${ORIGIN}${s.path}`;
  writeRoute(
    s.path,
    renderDocument({
      path: s.path,
      title: s.seoTitle,
      description: s.seoDescription,
      body: `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/services">Services</a> / ${esc(
        s.title,
      )}</nav><section><h1 class="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">${esc(s.h1)}</h1><p><strong>${esc(s.pitch)}</strong></p><p>${esc(
        s.intro,
      )}</p><p><strong>Best for:</strong> ${esc(s.bestFor)}</p><p><strong>Core stack:</strong> ${esc(
        s.tools.join(", "),
      )}</p></section><section><h2>What we build &amp; wire</h2>${s.subs
        .map((sub) => `<article><h3>${esc(sub.title)}</h3><p>${esc(sub.text)}</p></article>`)
        .join("")}</section>${
        related.length > 0
          ? `<section><h2>Systems that shipped</h2>${related
              .map(
                (p) =>
                  `<article><h3>${esc(p.title)}</h3><p><strong>Outcome:</strong> ${esc(
                    p.metric,
                  )} (${esc(p.note)})</p><p>${esc(p.text)}</p></article>`,
              )
              .join("")}<p><a href="/work">View all case studies</a></p></section>`
          : ""
      }<section><h2>${esc(s.title)} FAQ</h2>${s.faqs
        .map((f) => `<details><summary>${esc(f.q)}</summary><p>${esc(f.a)}</p></details>`)
        .join("")}</section><section><h2>How we deliver ${esc(s.title)}</h2><ol>${s.serviceSteps
        .map((st) => `<li><h3>${esc(st.step)}. ${esc(st.title)}</h3><p>${esc(st.text)}</p></li>`)
        .join("")}</ol></section>`,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Service",
            "@id": `${serviceUrl}#service`,
            name: s.h1,
            serviceType: s.title,
            description: s.seoDescription,
            url: serviceUrl,
            provider: { "@id": `${ORIGIN}/#organization` },
            areaServed: "Worldwide",
          },
          breadcrumbSchema([
            ["Home", "/"],
            ["Services", "/services"],
            [s.title, s.path],
          ]),
          {
            "@type": "FAQPage",
            mainEntity: s.faqs.map((f) => ({
              "@type": "Question",
              name: f.q,
              acceptedAnswer: { "@type": "Answer", text: f.a },
            })),
          },
        ],
      },
    }),
  );
}

// 4. AI Lab (/ai-lab)
writeRoute(
  "/ai-lab",
  renderDocument({
    path: "/ai-lab",
    title: "AI Lab: Free AI Reels, Ad Creative & SOP Demos | Pixelflow",
    description:
      "Test Pixelflow's done-for-you AI systems live on your brand: AI 9:16 Reels, product photo to ad pack, and screen recording to Help Center SOP guide.",
    body: `<section><h1 class="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">The AI Lab: Live Done-For-You AI Reels, Product Ad Pack &amp; Video-to-SOP Generators</h1><p>Test our done-for-you AI systems live on your own brand in under two minutes. If you like what an engine produces, we wire the full automated pipeline into your stack and run it for you end-to-end.</p></section><section><h2>Interactive AI Engines</h2><article><h3>01. AI Reels Engine</h3><p>Paste your URL or product photo and get a ready-to-post 9:16 Reel with native audio and 3 viral hooks. Done-for-you monthly Reels pipeline wired directly to your store or content calendar.</p></article><article><h3>02. Photo to Ad Pack</h3><p>Drop one plain product photo and generate 3 studio shots, a vertical 9:16 video ad and ad headlines. Auto-generates full ad packs for every new product in Shopify or Google Sheets.</p></article><article><h3>03. Voice &amp; Video to SOP</h3><p>Turn any Loom screen recording, voice note or rough notes into a step-by-step Help Center guide with edge-case FAQs and 1-click Markdown for Notion, Guru or Zendesk.</p></article></section>`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${ORIGIN}/ai-lab#webpage`,
          url: `${ORIGIN}/ai-lab`,
          name: "Pixelflow AI Lab: Live Done-For-You AI Demos",
          isPartOf: { "@id": `${ORIGIN}/#website` },
        },
        breadcrumbSchema([
          ["Home", "/"],
          ["AI Lab", "/ai-lab"],
        ]),
      ],
    },
  }),
);

// 5. Work & Case Studies (/work)
writeRoute(
  "/work",
  renderDocument({
    path: "/work",
    title: "Case Studies: n8n, AI Support & KB Migration Work | Pixelflow",
    description:
      "Real SaaS case studies: ~600-card Guru knowledge base migration, Slack auto-draft bots, ~20 hr/week support automations and live WBR operations dashboards.",
    body: `<section><h1 class="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">Case Studies &amp; Systems That Shipped</h1><p>Verified n8n automations, knowledge base migrations, AI support assistants and live operational dashboards running in production.</p></section><section><h2>Production Systems</h2>${PROJECTS.map(
      (p) =>
        `<article><h3>${esc(p.title)}</h3><p><strong>${esc(p.metric)}</strong> · ${esc(
          p.note,
        )}</p><p>${esc(p.text)}</p><p>Stack: ${esc(p.stack.join(", "))}</p></article>`,
    ).join("")}</section><section><h2>Trusted inside real SaaS operations</h2>${TESTIMONIALS.map(
      (t) =>
        `<blockquote><p>“${esc(t.quote)}”</p><footer>${esc(t.name)}, ${esc(t.role)}</footer></blockquote>`,
    ).join("")}</section>`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${ORIGIN}/work#webpage`,
          url: `${ORIGIN}/work`,
          name: "Pixelflow Case Studies & Production Systems",
          isPartOf: { "@id": `${ORIGIN}/#website` },
        },
        breadcrumbSchema([
          ["Home", "/"],
          ["Work", "/work"],
        ]),
      ],
    },
  }),
);

// 6. About (/about)
writeRoute(
  "/about",
  renderDocument({
    path: "/about",
    title: "About Pixelflow & Sulejman Leković | AI & Support Ops Studio",
    description:
      "Meet founder Sulejman Leković and see how Pixelflow builds verifiable n8n automations, knowledge bases, support operations and fast React websites.",
    body: `<section><h1 class="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">About Pixelflow: Practical AI Automation, Knowledge Base &amp; Support Operations Studio</h1><p>Practical systems built directly by the founder doing the work, with no account managers and no bloated hand-offs. With more than seven years inside B2B SaaS technical support, knowledge management and BI reporting, Pixelflow removes manual operational bottlenecks without adding agency overhead.</p></section><section><h2>Direct collaboration, verifiable delivery</h2><ol>${PROCESS.map(
      (p) => `<li><h3>${esc(p.step)}. ${esc(p.title)}</h3><p>${esc(p.text)}</p></li>`,
    ).join(
      "",
    )}</ol></section><section><h2>Founder &amp; Principal: Sulejman Leković</h2><p>Based in Serbia · Working worldwide with B2B SaaS &amp; SMB teams.</p><ul>${EXPERIENCE_HIGHLIGHTS.map(
      (e) => `<li><strong>${esc(e.org)} (${esc(e.role)}):</strong> ${esc(e.summary)}</li>`,
    ).join("")}</ul><p>Core stack: ${esc(CORE_STACK.join(", "))}</p></section>`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "AboutPage",
          "@id": `${ORIGIN}/about#webpage`,
          url: `${ORIGIN}/about`,
          name: "About Pixelflow & Founder Sulejman Leković",
          mainEntity: { "@id": `${ORIGIN}/#organization` },
          isPartOf: { "@id": `${ORIGIN}/#website` },
        },
        breadcrumbSchema([
          ["Home", "/"],
          ["About", "/about"],
        ]),
      ],
    },
  }),
);

// 7. Contact (/contact)
writeRoute(
  "/contact",
  renderDocument({
    path: "/contact",
    title: "Book an AI & Support Ops Discovery Call | Pixelflow",
    description:
      "Book a free 30-minute architecture call with Sulejman Leković or send a project brief for n8n automation, knowledge base migration, SupportOps or web design.",
    body: `<section><h1 class="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">Book a Call or Send a Brief</h1><p>Tell us which manual workflow, help center migration or web build is slowing your team down. Reply within 1 business day directly from Sulejman Leković.</p><p><a href="${esc(
      BOOK_HREF,
    )}">Book a 30-minute discovery call on Calendly</a> · Email: <a href="mailto:${esc(EMAIL)}">${esc(
      EMAIL,
    )}</a></p></section><section><h2>What happens next</h2><ol><li><strong>Reply within 1 business day:</strong> Direct, practical feedback, never an automated sales drip.</li><li><strong>30-minute discovery call:</strong> Map your bottleneck live and confirm whether an n8n pipeline, KB overhaul or web build fits best.</li><li><strong>Clear scope &amp; deliverables:</strong> Small, reviewable milestones so you see working output early.</li></ol></section>`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "ContactPage",
          "@id": `${ORIGIN}/contact#webpage`,
          url: `${ORIGIN}/contact`,
          name: "Contact Pixelflow: Book a Discovery Call",
          mainEntity: { "@id": `${ORIGIN}/#organization` },
          isPartOf: { "@id": `${ORIGIN}/#website` },
        },
        breadcrumbSchema([
          ["Home", "/"],
          ["Contact", "/contact"],
        ]),
      ],
    },
  }),
);

// 8. Weekly Radar hub (/radar) + individual issues (/radar/:slug)
const itemsHtml = (issue) =>
  issue.items
    .map(
      (i) =>
        `<article><h2>${esc(i.headline)}</h2><p>${esc(i.summary)}</p><p><strong>Pixelflow take:</strong> ${esc(
          i.whyItMatters,
        )}</p><p><a href="${esc(i.sourceUrl)}" rel="noopener noreferrer">Source: ${esc(
          i.sourceName,
        )}</a></p></article>`,
    )
    .join("");

writeRoute(
  "/radar",
  renderDocument({
    path: "/radar",
    title: "Weekly Radar: AI, n8n & Google Search Brief | Pixelflow",
    description:
      "Weekly practical brief on AI agents, n8n workflow automation, Google Search updates and support tooling changes that affect B2B SaaS and ops teams.",
    body: `<section><h1 class="display max-w-4xl text-4xl text-ink sm:text-6xl lg:text-7xl">Weekly Radar: AI, n8n &amp; Search Updates</h1><p>The few changes each week in AI, n8n automation, Google Search and support tooling that actually affect B2B SaaS and ops teams.</p><ul>${issues
      .map((i) => `<li><a href="/radar/${esc(i.slug)}">${esc(i.title)}</a> (${esc(i.weekLabel)})</li>`)
      .join("")}</ul></section>`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "CollectionPage",
          "@id": `${ORIGIN}/radar#webpage`,
          url: `${ORIGIN}/radar`,
          name: "Pixelflow Weekly Radar: AI, Automation & Search Updates",
          isPartOf: { "@id": `${ORIGIN}/#website` },
        },
        breadcrumbSchema([
          ["Home", "/"],
          ["Weekly Radar", "/radar"],
        ]),
      ],
    },
  }),
);

for (const i of issues) {
  const issuePath = `/radar/${i.slug}`;
  const issueUrl = `${ORIGIN}${issuePath}`;
  writeRoute(
    issuePath,
    renderDocument({
      path: issuePath,
      ogType: "article",
      title: `${i.title} | Pixelflow`,
      description: i.description,
      body: `<nav aria-label="Breadcrumb"><a href="/">Home</a> / <a href="/radar">Weekly Radar</a> / ${esc(
        i.weekLabel,
      )}</nav><article><h1 class="display max-w-4xl text-3xl text-ink sm:text-5xl lg:text-6xl">${esc(i.title)}</h1><p>${esc(i.tldr)}</p><p>Published <time datetime="${esc(
        i.publishedAt,
      )}">${esc(i.publishedAt)}</time> by Sulejman Leković</p>${itemsHtml(i)}</article>`,
      jsonLd: {
        "@context": "https://schema.org",
        "@graph": [
          {
            "@type": "Article",
            headline: i.title,
            description: i.description,
            image: OG_IMAGE,
            datePublished: i.publishedAt,
            dateModified: i.publishedAt,
            keywords: i.keywords.join(", "),
            mainEntityOfPage: issueUrl,
            author: {
              "@type": "Person",
              "@id": `${ORIGIN}/#founder`,
              name: "Sulejman Leković",
            },
            publisher: {
              "@type": "Organization",
              "@id": `${ORIGIN}/#organization`,
              name: "Pixelflow",
              url: `${ORIGIN}/`,
            },
          },
          breadcrumbSchema([
            ["Home", "/"],
            ["Weekly Radar", "/radar"],
            [i.title, issuePath],
          ]),
        ],
      },
    }),
  );
}

// 8b. Privacy Policy (/privacy)
writeRoute(
  "/privacy",
  renderDocument({
    path: "/privacy",
    title: "Privacy Policy | Pixelflow",
    description:
      "How pixelflow.cloud handles personal data: contact form, chat assistant, analytics cookies, data sharing, retention and your rights.",
    body: `<section><h1 class="display max-w-3xl text-4xl text-ink sm:text-6xl">Privacy Policy</h1><p>Updated ${esc(PRIVACY_UPDATED)}. What personal data this site collects, why, and how you stay in control.</p></section>${PRIVACY_SECTIONS.map(
      (s) =>
        `<section><h2>${esc(s.title)}</h2>${(s.paragraphs ?? [])
          .map((p) => `<p>${esc(p)}</p>`)
          .join("")}${
          s.items ? `<ul>${s.items.map((i) => `<li>${esc(i)}</li>`).join("")}</ul>` : ""
        }</section>`,
    ).join("")}`,
    jsonLd: {
      "@context": "https://schema.org",
      "@graph": [
        {
          "@type": "WebPage",
          "@id": `${ORIGIN}/privacy#webpage`,
          url: `${ORIGIN}/privacy`,
          name: "Pixelflow Privacy Policy",
          isPartOf: { "@id": `${ORIGIN}/#website` },
        },
        breadcrumbSchema([
          ["Home", "/"],
          ["Privacy Policy", "/privacy"],
        ]),
      ],
    },
  }),
);

// 9. True HTTP 404 Page (dist/404.html)
writeRoute(
  "/404",
  renderDocument({
    path: "/404",
    noindex: true,
    title: "Page Not Found (404) | Pixelflow",
    description:
      "The page you requested could not be found. Explore Pixelflow's AI automation, knowledge base migration, customer support operations and web design services.",
    body: `<section><h1 class="display max-w-3xl text-4xl text-ink sm:text-6xl">This route doesn't exist (404)</h1><p>The link may have moved or the URL was mistyped.</p><p><a href="/">Back to homepage</a> · <a href="/services">Explore services</a> · <a href="/ai-lab">Try the AI Lab</a></p></section>`,
  }),
);

// 10. Clean XML Sitemap (only canonical 200-OK URLs; no deprecated priority/changefreq noise)
const latestRadarDate = issues[0]?.publishedAt ?? BUILD_DATE;
const sitemapEntries = [
  ["/", latestRadarDate],
  ["/services", BUILD_DATE],
  ...SERVICES.map((s) => [s.path, BUILD_DATE]),
  ["/ai-lab", BUILD_DATE],
  ["/work", BUILD_DATE],
  ["/about", BUILD_DATE],
  ["/contact", BUILD_DATE],
  ["/privacy", BUILD_DATE],
  ["/radar", latestRadarDate],
  ...issues.map((i) => [`/radar/${i.slug}`, i.publishedAt]),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${sitemapEntries
  .map(
    ([p, lastmod]) =>
      `  <url>\n    <loc>${ORIGIN}${p === "/" ? "/" : p}</loc>\n    <lastmod>${lastmod}</lastmod>\n  </url>`,
  )
  .join("\n")}\n</urlset>\n`;

writeFileSync(join(dist, "sitemap.xml"), sitemapXml);
writeFileSync(join(root, "public/sitemap.xml"), sitemapXml);

console.log(
  `Prerendered ${sitemapEntries.length} canonical page(s) + 404.html, and updated sitemap.xml.`,
);
