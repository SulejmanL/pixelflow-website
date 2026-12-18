// Post-build: prerender /radar pages into dist/ and add them to dist/sitemap.xml.
// Source of truth: src/data/radar.json
import { readFileSync, writeFileSync, mkdirSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");
const ORIGIN = "https://pixelflow.cloud";

const issues = JSON.parse(readFileSync(join(root, "src/data/radar.json"), "utf8")).sort((a, b) =>
  b.publishedAt.localeCompare(a.publishedAt),
);
const template = readFileSync(join(dist, "index.html"), "utf8");

const esc = (s) =>
  String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function page({ title, description, path, body, jsonLd }) {
  const url = `${ORIGIN}${path}`;
  let html = template
    .replace(/<title>[\s\S]*?<\/title>/, `<title>${esc(title)}</title>`)
    .replace(/(<meta\s+name="description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<link rel="canonical" href=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:url" content=")[^"]*(")/, `$1${url}$2`)
    .replace(/(<meta property="og:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta\s+property="og:description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`)
    .replace(/(<meta name="twitter:title" content=")[^"]*(")/, `$1${esc(title)}$2`)
    .replace(/(<meta\s+name="twitter:description"\s+content=")[^"]*(")/, `$1${esc(description)}$2`);
  if (jsonLd) {
    html = html.replace("</head>", `<script type="application/ld+json">${JSON.stringify(jsonLd)}</script></head>`);
  }
  return html.replace('<div id="root"></div>', `<div id="root"><main>${body}</main></div>`);
}

const itemsHtml = (issue) =>
  issue.items
    .map(
      (i) =>
        `<article><h2>${esc(i.headline)}</h2><p>${esc(i.summary)}</p><p><strong>Pixelflow take:</strong> ${esc(
          i.whyItMatters,
        )}</p><p><a href="${esc(i.sourceUrl)}" rel="noopener noreferrer">Source: ${esc(i.sourceName)}</a></p></article>`,
    )
    .join("");

function write(path, html) {
  const dir = join(dist, path);
  mkdirSync(dir, { recursive: true });
  writeFileSync(join(dir, "index.html"), html);
}

write(
  "radar",
  page({
    title: "Weekly Radar | AI, Automation & Search Updates | Pixelflow",
    description:
      "A weekly brief on AI, automation, Google Search and support tooling changes that matter to SaaS and ops teams, with practical takes and source links.",
    path: "/radar",
    body: `<h1>Weekly Radar</h1><p>The few changes each week in AI, automation, Google Search and support tooling that affect SaaS and ops teams.</p><ul>${issues
      .map((i) => `<li><a href="/radar/${i.slug}">${esc(i.title)}</a> (${esc(i.weekLabel)})</li>`)
      .join("")}</ul>`,
  }),
);

for (const i of issues) {
  write(
    `radar/${i.slug}`,
    page({
      title: `${i.title} | Pixelflow`,
      description: i.description,
      path: `/radar/${i.slug}`,
      body: `<h1>${esc(i.title)}</h1><p>${esc(i.tldr)}</p>${itemsHtml(i)}`,
      jsonLd: {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: i.title,
        description: i.description,
        datePublished: i.publishedAt,
        dateModified: i.publishedAt,
        keywords: i.keywords.join(", "),
        mainEntityOfPage: `${ORIGIN}/radar/${i.slug}`,
        author: { "@type": "Person", name: "Sulejman Lekovic" },
        publisher: { "@type": "Organization", name: "pixelflow", url: `${ORIGIN}/` },
      },
    }),
  );
}

// Sitemap
const sitemapPath = join(dist, "sitemap.xml");
let sitemap = readFileSync(sitemapPath, "utf8").replace(
  /\s*<url>\s*<loc>https:\/\/pixelflow\.cloud\/radar[^<]*<\/loc>[\s\S]*?<\/url>/g,
  "",
);
const entry = (loc, lastmod, freq, prio) =>
  `  <url>\n    <loc>${loc}</loc>\n    <lastmod>${lastmod}</lastmod>\n    <changefreq>${freq}</changefreq>\n    <priority>${prio}</priority>\n  </url>\n`;
const extra =
  entry(`${ORIGIN}/radar`, issues[0].publishedAt, "weekly", "0.8") +
  issues.map((i) => entry(`${ORIGIN}/radar/${i.slug}`, i.publishedAt, "monthly", "0.7")).join("");
sitemap = sitemap.replace("</urlset>", `${extra}</urlset>`);
writeFileSync(sitemapPath, sitemap);

console.log(`Prerendered /radar + ${issues.length} issue page(s), sitemap updated.`);
