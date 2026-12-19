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
const { SERVICES } = content;

const { renderRoute } = await import(
  pathToFileURL(join(root, "dist-ssr/entry-server.js")).href
);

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

async function renderDocument({
  title,
  description,
  path,
  jsonLd,
  headExtra = "",
  ogType = "website",
  noindex = false,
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

  const ssrHtml = await renderRoute(path);
  return html.replace('<div id="root"></div>', `<div id="root">${ssrHtml}</div>`);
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
writeRoute(
  "/",
  await renderDocument({
    path: "/",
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
  }),
);

// 2. Services overview (/services)
writeRoute(
  "/services",
  await renderDocument({
    path: "/services",
    title: "AI Automation, Docs, Support Ops & Web Services | Pixelflow",
    description:
      "Explore Pixelflow's five connected services: n8n & AI automation, knowledge base migration, customer support operations, fast React web design and technical SEO.",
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
  const serviceUrl = `${ORIGIN}${s.path}`;
  writeRoute(
    s.path,
    await renderDocument({
      path: s.path,
      title: s.seoTitle,
      description: s.seoDescription,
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
  await renderDocument({
    path: "/ai-lab",
    title: "AI Lab: Free AI Reels, Ad Creative & SOP Demos | Pixelflow",
    description:
      "Test Pixelflow's done-for-you AI systems live on your brand: AI 9:16 Reels, product photo to ad pack, and screen recording to Help Center SOP guide.",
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
  await renderDocument({
    path: "/work",
    title: "Case Studies: n8n, AI Support & KB Migration Work | Pixelflow",
    description:
      "Real SaaS case studies: ~600-card Guru knowledge base migration, Slack auto-draft bots, ~20 hr/week support automations and live WBR operations dashboards.",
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
  await renderDocument({
    path: "/about",
    title: "About Pixelflow & Sulejman Leković | AI & Support Ops Studio",
    description:
      "Meet founder Sulejman Leković and see how Pixelflow builds verifiable n8n automations, knowledge bases, support operations and fast React websites.",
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
  await renderDocument({
    path: "/contact",
    title: "Book an AI & Support Ops Discovery Call | Pixelflow",
    description:
      "Book a free 30-minute architecture call with Sulejman Leković or send a project brief for n8n automation, knowledge base migration, SupportOps or web design.",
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
writeRoute(
  "/radar",
  await renderDocument({
    path: "/radar",
    title: "Weekly Radar: AI, n8n & Google Search Brief | Pixelflow",
    description:
      "Weekly practical brief on AI agents, n8n workflow automation, Google Search updates and support tooling changes that affect B2B SaaS and ops teams.",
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
    await renderDocument({
      path: issuePath,
      ogType: "article",
      title: `${i.title} | Pixelflow`,
      description: i.description,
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
  await renderDocument({
    path: "/privacy",
    title: "Privacy Policy | Pixelflow",
    description:
      "How pixelflow.cloud handles personal data: contact form, chat assistant, analytics cookies, data sharing, retention and your rights.",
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
  await renderDocument({
    path: "/404",
    noindex: true,
    title: "Page Not Found (404) | Pixelflow",
    description:
      "The page you requested could not be found. Explore Pixelflow's AI automation, knowledge base migration, customer support operations and web design services.",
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
