# DESIGN.md — Pixelflow (`pixelflow.cloud`)

Production design system contract for Pixelflow (Principal-led AI & n8n Automation, Knowledge Bases, SupportOps, and Technical SEO/GEO studio). Benchmarked against **Linear** (single-accent restraint, high-signal product telemetry) and **Vercel** (polarity-flipped light/dark surface ladder, crisp stacked hairline elevation).

---

## 1. Visual Direction & Polarity Ladder

Pixelflow uses a **Light Architectural Canvas** with **Polarity-Flipped Sapphire HUD Stages** reserved exclusively for interactive system telemetry, workflow topologies, and conversion callouts.

| Token | Hex | Role |
| :--- | :--- | :--- |
| `--color-paper` | `#f6f8fc` | Default page canvas (cool technical paper) |
| `--color-surface` | `#ffffff` | Elevated cards, inputs, modals, dropdowns |
| `--color-paper-2` | `#ebf0f9` | Inset table headers, subtle pills, secondary strips |
| `--color-rule` | `#d5dfef` | Structural `1px` hairlines & dividers (non-interactive) |
| `--color-border-input` | `#8594ad` | Form inputs, selects, textareas (`>= 3.2:1` WCAG 1.4.11 contrast) |
| `--color-ink` | `#071024` | Primary display & body typography (`18.1:1` on white) |
| `--color-muted` | `#45526d` | Secondary body & helper captions (`7.4:1` on `#f6f8fc`) |
| `--color-navy` / `--color-obsidian` | `#091e47` / `#081b3d` | Polarity-flipped dark HUD stages & modal headers |

---

## 2. Chromatic Accent Discipline (Single-Axis Cobalt Rule)

- **Primary Brand Action (`--color-cobalt` `#005fcc` → `--color-cobalt-deep` `#004da8`)**: Used for primary CTAs (`>= 5.98:1` white-text contrast), active nav state, `:focus-visible` rings, and monochrome icon badges.
- **Electric Flow Accent (`--color-flow` `#00b8ff` / `--color-flow-bright` `#5ce1ff`)**: Decorative highlight on dark Sapphire stages and the primary Hero `<h1>` wordmark/display accent only. Never place white body/button text directly over `#0095ff` or `#00b8ff`.
- **Semantic Telemetry Only**: Emerald (`#059669`), Amber (`#d97706`), and Rose/rust (`#c2410c`) are reserved strictly for live diagnostic status, scores, and audit warnings—never decorative rainbow card icons. No off-brand purple (`#6366f1`) or neon pink (`#ec4899`).

---

## 3. Typography System

- **Display (`--font-display`)**: `Space Grotesk` (`600`, `700`), negative tracking `-0.03em` to `-0.04em`, tight leading `1.03–1.12`. Keep subtitles in a separate `<p>` outside `<h1>`.
- **Body (`--font-sans`)**: `Plus Jakarta Sans` (`400`, `500`, `600`, `700`), tracking `-0.011em`, comfortable line-height `1.55–1.65`.
- **Telemetry & Code (`--font-mono`)**: `JetBrains Mono` (`400`, `600`) with metric-matched fallback (`JetBrains Mono Fallback`), reserved for HUD eyebrows (`0.69rem–0.72rem` uppercase), node codes, scores, and code blocks.

---

## 4. Shape, Elevation & Accessibility Guardrails

- **Corner Radii**: `8px–12px` (`rounded-lg` / `rounded-xl`) for inputs and badges; `16px` (`1rem`, `.card-light` / `rounded-2xl`) for cards and modals; `9999px` (`rounded-full`) for primary pill CTAs and filter chips.
- **Elevation**: Stacked subtle neutral shadow (`0 1px 2px rgba(7,16,36,0.04), 0 4px 14px -10px rgba(7,16,36,0.12)`) + `1px solid var(--color-rule)`, lifting `-2px` on hover without exaggerated neon glows.
- **WCAG 2.2 AA**:
  - Visible `2px solid var(--color-cobalt)` `:focus-visible` ring on every interactive element (bright cyan `focus-visible:ring-flow-bright` on dark HUD stages).
  - Full keyboard focus trap, initial focus, `Escape` dismissal, and focus restoration on all modal dialogs (`LabModalShell`).
  - Strict `z-index` layering: Sticky `Nav` (`z-[70]`) and Modals (`z-[100]`) always sit above floating `pixelbot` (`z-[48]` bubble / `z-[65]` chat) and `CookieBanner` (`z-[45]`).
  - Respect `prefers-reduced-motion: reduce` across smooth scroll, CSS transitions, and animations.
