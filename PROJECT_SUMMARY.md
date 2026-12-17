# Pixelflow Redesign (`pixelflow.cloud`)

## Overview
Complete ground-up rebuild of `pixelflow.cloud` combining editorial light/dark Swiss-grid clarity (inspired by `doyoueven.ai`) with obsidian/orange highlights from Sulejman Lekovic's portfolio (`sulejmanlekovic.netlify.app`), centered around the **"Ribbon of Pixels"** brand identity.

## Visual & Brand Identity
- **Logo**: Custom P-Wave SVG mark (`src/components/Logo.tsx`, `public/favicon.svg`) pairing a cobalt-blue ribbon-loop `"p"` with an orange pixel node and lowercase `pixelflow` wordmark.
- **Palette**: Off-white `#f8f9fb` (`paper`), cool tint `#eef1f8` (`paper-2`), obsidian `#050810`, deep navy `#0b1122`, cobalt `#1448ff`, periwinkle `#92b6ff`, and orange `#f97316`.
- **Typography**: `Inter` + italic `Instrument Serif` display accent + `JetBrains Mono` uppercase eyebrows.

## Architecture & Sections
- **Interactive 3D Hero (`src/components/Hero.tsx`, `src/components/RibbonScene.tsx`)**: Lazy-loaded Three.js scene with parallel-transport rounded-edge cobalt ribbon, glowing surface trace lines, voxel pixel stream dissolving into the ribbon, and 3D orange data packets. Supports drag-to-orbit, pointer pixel repulsion, click-to-pulse, and an SVG fallback.
- **5 Service Sections (`src/components/Services.tsx`, `src/content.ts`)**: Alternating light/tint/dark/navy sections, each with 4 dedicated subsections (`01` AI Automations, `02` Web Design, `03` Knowledge Base Systems, `04` CS Operations, `05` Foundational SEO).
- **Work & Proof (`src/components/Work.tsx`)**: Filterable case studies (Knowledge Base migration & auto-update Slack bot, AI support chatbot, Slack bot automations, reporting/operations dashboards) plus LinkedIn recommendations.
- **About & Founder (`src/components/About.tsx`)**: `Sulejman + Pixelflow` positioning, 4-step workflow (`Map`, `Build`, `Verify`, `Hand over`), certifications, and external links.
- **Contact & SEO (`src/components/Contact.tsx`, `index.html`, `netlify.toml`)**: Netlify Forms integration (`sulejman@pixelflow.cloud`), Calendly-ready `CALENDLY_URL` slot in `src/content.ts`, canonical/OG meta tags, `ProfessionalService` JSON-LD, `robots.txt`, and `sitemap.xml`.
