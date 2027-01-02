// Post-build CI assertion gate for Pixelflow's static SSR prerender, SEO metadata,
// CSP/security header parity (public/_headers <-> netlify.toml), and secret hygiene.
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join, dirname } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const dist = join(root, "dist");

const INDEXABLE_HTML_FILES = [
  "index.html",
  "services.html",
  "ai-automations.html",
  "web-design.html",
  "knowledge-base.html",
  "support-operations.html",
  "technical-seo.html",
  "ai-lab.html",
  "work.html",
  "about.html",
  "contact.html",
  "radar.html",
  "privacy.html",
];

const radarJsonPath = join(root, "src/data/radar.json");
if (existsSync(radarJsonPath)) {
  const radarData = JSON.parse(readFileSync(radarJsonPath, "utf8"));
  const issues = Array.isArray(radarData) ? radarData : radarData.issues || [];
  for (const issue of issues) {
    if (issue?.slug) INDEXABLE_HTML_FILES.push(`radar/${issue.slug}.html`);
  }
}

const errors = [];
const fail = (msg) => errors.push(msg);

// 1. Verify all indexable prerendered HTML routes
for (const rel of INDEXABLE_HTML_FILES) {
  const full = join(dist, rel);
  if (!existsSync(full)) {
    fail(`Missing prerendered route file: dist/${rel}`);
    continue;
  }
  const html = readFileSync(full, "utf8");

  const h1Matches = html.match(/<h1\b/gi) || [];
  if (h1Matches.length !== 1) {
    fail(`dist/${rel}: expected exactly 1 <h1>, found ${h1Matches.length}`);
  }

  if (!html.includes('<style id="pf-inline-css">')) {
    fail(`dist/${rel}: missing inlined render-critical stylesheet (<style id="pf-inline-css">)`);
  }

  if (!/<link\s+rel="canonical"\s+href="https:\/\/pixelflow\.cloud\/[^"]*"/i.test(html)) {
    fail(`dist/${rel}: missing or invalid canonical URL`);
  }

  if (/<meta\s+name="robots"\s+content="noindex/i.test(html)) {
    fail(`dist/${rel}: indexable page unexpectedly contains noindex meta tag`);
  }

  const ldScripts = [...html.matchAll(/<script[^>]+type="application\/ld\+json"[^>]*>([\s\S]*?)<\/script>/gi)];
  if (ldScripts.length === 0) {
    fail(`dist/${rel}: missing Schema.org JSON-LD block`);
  }
  for (const [, rawJson] of ldScripts) {
    try {
      JSON.parse(rawJson);
    } catch (e) {
      fail(`dist/${rel}: invalid JSON-LD block (${e.message})`);
    }
  }
}

// 2. Verify 404.html exists and is marked noindex
const notFoundPath = join(dist, "404.html");
if (!existsSync(notFoundPath)) {
  fail("Missing dist/404.html");
} else {
  const html404 = readFileSync(notFoundPath, "utf8");
  if (!/<meta\s+name="robots"\s+content="noindex/i.test(html404)) {
    fail("dist/404.html must include a noindex meta robots directive");
  }
}

// 3. Verify sitemap.xml, llms.txt & bot-knowledge.txt
for (const asset of ["sitemap.xml", "llms.txt", "bot-knowledge.txt"]) {
  const p = join(dist, asset);
  if (!existsSync(p)) {
    fail(`Missing generated dist/${asset}`);
  } else if (readFileSync(p, "utf8").trim().length < 100) {
    fail(`dist/${asset} appears unexpectedly short/empty`);
  }
}
const botKb = existsSync(join(dist, "bot-knowledge.txt"))
  ? readFileSync(join(dist, "bot-knowledge.txt"), "utf8")
  : "";
if (!botKb.startsWith("COMPANY: Pixelflow")) {
  fail('dist/bot-knowledge.txt must start with "COMPANY: Pixelflow" for Flo cache validation');
}

// 4. Verify security header parity between public/_headers and netlify.toml
const headersTxt = readFileSync(join(root, "public/_headers"), "utf8");
const netlifyTxt = readFileSync(join(root, "netlify.toml"), "utf8");
const REQUIRED_HEADERS = [
  "X-Frame-Options",
  "X-Content-Type-Options",
  "Referrer-Policy",
  "Permissions-Policy",
  "Strict-Transport-Security",
  "Content-Security-Policy",
];
for (const h of REQUIRED_HEADERS) {
  if (!headersTxt.includes(h)) fail(`public/_headers missing ${h}`);
  if (!netlifyTxt.includes(h)) fail(`netlify.toml missing ${h}`);
}

// 5. Scan built dist/ assets for accidental live secret patterns (excluding explicit DEMO/EXAMPLE fixtures)
const SECRET_RE = /\b(?!sk-(?:test|proj|live)-(?:DEMO|EXAMPLE))(?:sk-live-[A-Za-z0-9]{20,}|sk-proj-[A-Za-z0-9_-]{20,}|AIzaSy[A-Za-z0-9_-]{33}|ghp_[A-Za-z0-9]{30,}|xoxb-[0-9]{10,}-[A-Za-z0-9-]+)\b/;
function scanDir(dir) {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) {
      scanDir(full);
    } else if (/\.(html|js|css|txt|xml|json)$/i.test(entry.name)) {
      const text = readFileSync(full, "utf8");
      const m = text.match(SECRET_RE);
      if (m) fail(`Potential secret pattern leaked in ${full}: ${m[0].slice(0, 10)}...`);
    }
  }
}
if (existsSync(dist)) scanDir(dist);

if (errors.length > 0) {
  console.error("Prerender & Security Verification FAILED:");
  for (const e of errors) console.error(`  - ${e}`);
  process.exit(1);
}

console.log(
  `Verified ${INDEXABLE_HTML_FILES.length} prerendered routes + 404.html, JSON-LD, single-H1, CSP header parity, and zero leaked secrets.`,
);
