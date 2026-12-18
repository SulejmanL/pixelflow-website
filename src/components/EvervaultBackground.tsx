import { useId, useRef, useState, type CSSProperties, type PointerEvent, type ReactNode } from "react";

const DEFAULT_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function makeMatrixString(length: number, customChars: string): string {
  const chars = customChars || DEFAULT_CHARS;
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

export type EvervaultVariant =
  | "matrix"
  | "constellation"
  | "kb-tree"
  | "cs-telemetry"
  | "seo-contours";

type EvervaultSectionProps = {
  id: string;
  className?: string;
  ariaLabelledBy?: string;
  variant?: EvervaultVariant;
  customCharacters?: string;
  gradientClass: string;
  children: ReactNode;
};

function ThematicSvgPattern({
  variant,
  patternId,
}: {
  variant: Exclude<EvervaultVariant, "matrix">;
  patternId: string;
}) {
  if (variant === "constellation") {
    return (
      <svg className="h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={patternId} width="220" height="220" patternUnits="userSpaceOnUse">
            {/* Subtle background dot matrix */}
            <g fill="#ffffff" fillOpacity="0.22">
              <circle cx="11" cy="11" r="0.9" />
              <circle cx="55" cy="11" r="0.9" />
              <circle cx="99" cy="11" r="0.9" />
              <circle cx="143" cy="11" r="0.9" />
              <circle cx="187" cy="11" r="0.9" />
              <circle cx="11" cy="77" r="0.9" />
              <circle cx="99" cy="77" r="0.9" />
              <circle cx="187" cy="77" r="0.9" />
              <circle cx="55" cy="143" r="0.9" />
              <circle cx="143" cy="143" r="0.9" />
              <circle cx="11" cy="209" r="0.9" />
              <circle cx="99" cy="209" r="0.9" />
              <circle cx="187" cy="209" r="0.9" />
            </g>

            {/* Seamless neural constellation edges (with edge-wrap pairs) */}
            <g stroke="#ffffff" strokeOpacity="0.46" strokeWidth="1.15" fill="none">
              <line x1="28" y1="34" x2="118" y2="26" />
              <line x1="118" y1="26" x2="186" y2="52" />
              <line x1="28" y1="34" x2="72" y2="104" />
              <line x1="118" y1="26" x2="72" y2="104" />
              <line x1="186" y1="52" x2="158" y2="128" />
              <line x1="72" y1="104" x2="158" y2="128" />
              <line x1="72" y1="104" x2="28" y2="168" />
              <line x1="72" y1="104" x2="112" y2="188" />
              <line x1="158" y1="128" x2="112" y2="188" />
              <line x1="158" y1="128" x2="192" y2="184" />
              <line x1="28" y1="168" x2="112" y2="188" />
              <line x1="112" y1="188" x2="192" y2="184" />
              {/* Seamless horizontal wraps */}
              <line x1="186" y1="52" x2="248" y2="34" />
              <line x1="-34" y1="52" x2="28" y2="34" />
              <line x1="192" y1="184" x2="248" y2="168" />
              <line x1="-28" y1="184" x2="28" y2="168" />
              {/* Seamless vertical wraps */}
              <line x1="112" y1="188" x2="118" y2="246" />
              <line x1="112" y1="-32" x2="118" y2="26" />
              <line x1="28" y1="168" x2="28" y2="254" />
              <line x1="28" y1="-52" x2="28" y2="34" />
            </g>

            {/* Secondary dashed geometric diagonals */}
            <g stroke="#ffffff" strokeOpacity="0.3" strokeWidth="1" strokeDasharray="3 4" fill="none">
              <line x1="28" y1="34" x2="158" y2="128" />
              <line x1="186" y1="52" x2="72" y2="104" />
              <line x1="28" y1="168" x2="158" y2="128" />
            </g>

            {/* Soft outer node halos */}
            <g fill="#ffffff" fillOpacity="0.16">
              <circle cx="28" cy="34" r="9.5" />
              <circle cx="186" cy="52" r="9" />
              <circle cx="72" cy="104" r="11" />
              <circle cx="112" cy="188" r="9.5" />
            </g>

            {/* Crisp hub orbit rings */}
            <g stroke="#ffffff" strokeOpacity="0.65" strokeWidth="1.1" fill="none">
              <circle cx="28" cy="34" r="5.5" />
              <circle cx="186" cy="52" r="5" />
              <circle cx="72" cy="104" r="6.5" />
              <circle cx="112" cy="188" r="5.5" />
            </g>

            {/* Bright glowing node cores */}
            <g fill="#ffffff" fillOpacity="0.92">
              <circle cx="28" cy="34" r="2.4" />
              <circle cx="118" cy="26" r="2.2" />
              <circle cx="186" cy="52" r="2.4" />
              <circle cx="72" cy="104" r="2.8" />
              <circle cx="158" cy="128" r="2.2" />
              <circle cx="28" cy="168" r="2.1" />
              <circle cx="112" cy="188" r="2.5" />
              <circle cx="192" cy="184" r="2.1" />
            </g>

            {/* Subtle Pixelflow micro-pixel square vertices */}
            <g fill="#ffffff" fillOpacity="0.55">
              <rect x="116" y="24" width="4" height="4" rx="1" />
              <rect x="156" y="126" width="4" height="4" rx="1" />
              <rect x="190" y="182" width="4" height="4" rx="1" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    );
  }

  if (variant === "kb-tree") {
    return (
      <svg className="h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={patternId} width="240" height="220" patternUnits="userSpaceOnUse">
            {/* Subtle structural grid dots */}
            <g fill="#ffffff" fillOpacity="0.18">
              <circle cx="12" cy="12" r="0.9" />
              <circle cx="120" cy="12" r="0.9" />
              <circle cx="228" cy="12" r="0.9" />
              <circle cx="12" cy="110" r="0.9" />
              <circle cx="120" cy="110" r="0.9" />
              <circle cx="228" cy="110" r="0.9" />
            </g>

            {/* Orthogonal wiki/doc hierarchy connectors (wrapping seamlessly) */}
            <g stroke="#ffffff" strokeOpacity="0.48" strokeWidth="1.2" fill="none" strokeLinecap="round" strokeLinejoin="round">
              {/* Root Card 1 -> Child Card 2 */}
              <path d="M 86 40 H 112 V 58 H 136" />
              {/* Root Card 1 -> Nested Card 3 */}
              <path d="M 46 62 V 148 H 64" />
              {/* Card 2 -> Tag Chip */}
              <path d="M 174 82 V 146" strokeDasharray="3 4" strokeOpacity="0.38" />
              {/* Card 3 -> Tag Chip */}
              <path d="M 140 156 H 164" />
              {/* Seamless horizontal wrap Card 2 -> Card 1 */}
              <path d="M 212 58 H 240" />
              <path d="M 0 58 H 10 V 40 H 18" />
              {/* Seamless vertical wrap Card 3 -> Card 1 */}
              <path d="M 100 174 V 202 H 46 V 220" />
              <path d="M 46 0 V 18" />
            </g>

            {/* Card 1: Root taxonomy doc */}
            <rect x="18" y="18" width="68" height="44" rx="7" fill="#ffffff" fillOpacity="0.07" stroke="#ffffff" strokeOpacity="0.56" strokeWidth="1.2" />
            <circle cx="29" cy="29" r="2.2" fill="#ffffff" fillOpacity="0.88" />
            <rect x="36" y="27.2" width="32" height="3.2" rx="1.6" fill="#ffffff" fillOpacity="0.72" />
            <rect x="27" y="38" width="48" height="2.4" rx="1.2" fill="#ffffff" fillOpacity="0.38" />
            <rect x="27" y="46" width="36" height="2.4" rx="1.2" fill="#ffffff" fillOpacity="0.32" />

            {/* Card 2: Synced knowledge article */}
            <rect x="136" y="34" width="76" height="48" rx="7" fill="#ffffff" fillOpacity="0.07" stroke="#ffffff" strokeOpacity="0.58" strokeWidth="1.2" />
            <rect x="145" y="44" width="16" height="4" rx="2" fill="#ffffff" fillOpacity="0.8" />
            <rect x="165" y="44" width="34" height="4" rx="2" fill="#ffffff" fillOpacity="0.5" />
            <rect x="145" y="55" width="56" height="2.4" rx="1.2" fill="#ffffff" fillOpacity="0.36" />
            <rect x="145" y="63" width="44" height="2.4" rx="1.2" fill="#ffffff" fillOpacity="0.32" />
            <rect x="145" y="71" width="30" height="2.4" rx="1.2" fill="#ffffff" fillOpacity="0.28" />

            {/* Card 3: AI-updated doc card */}
            <rect x="64" y="126" width="76" height="48" rx="7" fill="#ffffff" fillOpacity="0.07" stroke="#ffffff" strokeOpacity="0.56" strokeWidth="1.2" />
            <circle cx="75" cy="138" r="2.4" fill="#ffffff" fillOpacity="0.9" />
            <rect x="82" y="136.2" width="44" height="3.4" rx="1.7" fill="#ffffff" fillOpacity="0.68" />
            <rect x="73" y="148" width="56" height="2.4" rx="1.2" fill="#ffffff" fillOpacity="0.38" />
            <rect x="73" y="156" width="40" height="2.4" rx="1.2" fill="#ffffff" fillOpacity="0.32" />

            {/* Tag / Category pill */}
            <rect x="164" y="146" width="52" height="20" rx="10" fill="#ffffff" fillOpacity="0.09" stroke="#ffffff" strokeOpacity="0.52" strokeWidth="1.1" />
            <circle cx="174" cy="156" r="2" fill="#ffffff" fillOpacity="0.9" />
            <rect x="180" y="154.5" width="26" height="3" rx="1.5" fill="#ffffff" fillOpacity="0.62" />

            {/* Glowing connector port nodes */}
            <g fill="#ffffff" fillOpacity="0.18">
              <circle cx="112" cy="40" r="6" />
              <circle cx="46" cy="148" r="6" />
              <circle cx="174" cy="82" r="5.5" />
            </g>
            <g fill="#ffffff" fillOpacity="0.92">
              <circle cx="86" cy="40" r="2.2" />
              <circle cx="112" cy="40" r="2.4" />
              <circle cx="136" cy="58" r="2.2" />
              <circle cx="46" cy="62" r="2.2" />
              <circle cx="46" cy="148" r="2.4" />
              <circle cx="64" cy="148" r="2.2" />
              <circle cx="140" cy="156" r="2.2" />
              <circle cx="164" cy="156" r="2.2" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    );
  }

  if (variant === "cs-telemetry") {
    return (
      <svg className="h-full w-full" aria-hidden="true">
        <defs>
          <pattern id={patternId} width="260" height="200" patternUnits="userSpaceOnUse">
            {/* Subtle SLA telemetry grid */}
            <g stroke="#ffffff" strokeOpacity="0.13" strokeWidth="0.9">
              <line x1="0" y1="50" x2="260" y2="50" />
              <line x1="0" y1="100" x2="260" y2="100" strokeDasharray="3 5" strokeOpacity="0.2" />
              <line x1="0" y1="150" x2="260" y2="150" />
              <line x1="65" y1="0" x2="65" y2="200" strokeDasharray="2 6" />
              <line x1="130" y1="0" x2="130" y2="200" strokeDasharray="2 6" />
              <line x1="195" y1="0" x2="195" y2="200" strokeDasharray="2 6" />
            </g>

            {/* Primary SLA heartbeat / response-speed waveform (seamless 0 -> 260) */}
            <path
              d="M 0 100 H 42 L 56 100 L 66 78 L 76 116 L 88 54 L 100 124 L 112 88 L 122 100 H 178 L 190 82 L 200 112 L 210 68 L 222 108 L 234 94 L 244 100 H 260"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.68"
              strokeWidth="1.45"
              strokeLinecap="round"
              strokeLinejoin="round"
            />

            {/* Secondary smooth CSAT / resolution stability wave (seamless 0 -> 260) */}
            <path
              d="M 0 152 C 44 152, 65 130, 110 132 C 155 134, 182 162, 224 154 C 240 151, 250 152, 260 152"
              fill="none"
              stroke="#ffffff"
              strokeOpacity="0.34"
              strokeWidth="1.15"
              strokeDasharray="4 4"
            />

            {/* Mini SLA KPI metric bar cluster (top-right) */}
            <g fill="#ffffff" fillOpacity="0.45">
              <rect x="148" y="34" width="5" height="14" rx="2" />
              <rect x="157" y="26" width="5" height="22" rx="2" fillOpacity="0.65" />
              <rect x="166" y="20" width="5" height="28" rx="2" fillOpacity="0.82" />
              <rect x="175" y="29" width="5" height="19" rx="2" fillOpacity="0.55" />
            </g>

            {/* Mini live status pill (bottom-left) */}
            <rect
              x="16"
              y="164"
              width="62"
              height="18"
              rx="9"
              fill="#ffffff"
              fillOpacity="0.07"
              stroke="#ffffff"
              strokeOpacity="0.44"
              strokeWidth="1"
            />
            <circle cx="26" cy="173" r="2.3" fill="#ffffff" fillOpacity="0.92" />
            <rect x="33" y="171.5" width="34" height="3" rx="1.5" fill="#ffffff" fillOpacity="0.52" />

            {/* Glowing pulse peaks */}
            <g fill="#ffffff" fillOpacity="0.16">
              <circle cx="88" cy="54" r="10" />
              <circle cx="210" cy="68" r="9" />
              <circle cx="110" cy="132" r="7" />
            </g>
            <g stroke="#ffffff" strokeOpacity="0.72" strokeWidth="1.15" fill="none">
              <circle cx="88" cy="54" r="5.5" />
              <circle cx="210" cy="68" r="5" />
            </g>
            <g fill="#ffffff" fillOpacity="0.95">
              <circle cx="88" cy="54" r="2.5" />
              <circle cx="210" cy="68" r="2.3" />
              <circle cx="110" cy="132" r="2.1" />
              <circle cx="168.5" cy="20" r="1.8" />
            </g>
          </pattern>
        </defs>
        <rect width="100%" height="100%" fill={`url(#${patternId})`} />
      </svg>
    );
  }

  // variant === "seo-contours"
  return (
    <svg className="h-full w-full" aria-hidden="true">
      <defs>
        <pattern id={patternId} width="260" height="220" patternUnits="userSpaceOnUse">
          {/* Subtle vertical ranking-tier grid guides */}
          <g stroke="#ffffff" strokeOpacity="0.12" strokeWidth="0.9">
            <line x1="65" y1="0" x2="65" y2="220" strokeDasharray="2 6" />
            <line x1="130" y1="0" x2="130" y2="220" strokeDasharray="2 6" />
            <line x1="195" y1="0" x2="195" y2="220" strokeDasharray="2 6" />
            <line x1="0" y1="110" x2="260" y2="110" strokeDasharray="2 6" />
          </g>

          {/* Layered topographic elevation contours (seamless periodic wave layers) */}
          <g fill="none" stroke="#ffffff" strokeLinecap="round">
            <path
              d="M 0 38 C 48 16, 86 58, 134 36 C 182 14, 218 56, 260 38"
              strokeOpacity="0.34"
              strokeWidth="1.1"
            />
            <path
              d="M 0 74 C 52 50, 90 92, 140 68 C 188 46, 220 88, 260 74"
              strokeOpacity="0.46"
              strokeWidth="1.2"
            />
            <path
              d="M 0 116 C 54 88, 94 134, 144 108 C 194 82, 222 128, 260 116"
              strokeOpacity="0.62"
              strokeWidth="1.4"
            />
            <path
              d="M 0 156 C 56 130, 96 174, 148 148 C 198 124, 224 168, 260 156"
              strokeOpacity="0.44"
              strokeWidth="1.15"
            />
            <path
              d="M 0 194 C 50 172, 92 212, 142 188 C 192 164, 224 206, 260 194"
              strokeOpacity="0.3"
              strokeWidth="1.05"
              strokeDasharray="4 5"
            />
          </g>

          {/* Ascending organic ranking climb trajectory */}
          <path
            d="M 24 176 L 84 142 L 144 108 L 204 62 L 242 28"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.72"
            strokeWidth="1.35"
            strokeDasharray="3 4"
          />

          {/* Subtle upward rank-lift chevron at peak */}
          <path
            d="M 234 29 L 242 28 L 241 36"
            fill="none"
            stroke="#ffffff"
            strokeOpacity="0.88"
            strokeWidth="1.4"
            strokeLinecap="round"
            strokeLinejoin="round"
          />

          {/* Minimalist search lens glyph (top-left quiet zone) */}
          <g stroke="#ffffff" strokeOpacity="0.48" strokeWidth="1.25" fill="none" strokeLinecap="round">
            <circle cx="42" cy="48" r="8" />
            <line x1="48" y1="54" x2="54" y2="60" />
          </g>

          {/* Glowing elevation / ranking milestone nodes */}
          <g fill="#ffffff" fillOpacity="0.16">
            <circle cx="144" cy="108" r="10.5" />
            <circle cx="204" cy="62" r="9.5" />
            <circle cx="84" cy="142" r="7.5" />
          </g>
          <g stroke="#ffffff" strokeOpacity="0.75" strokeWidth="1.15" fill="none">
            <circle cx="144" cy="108" r="5.8" />
            <circle cx="204" cy="62" r="5" />
          </g>
          <g fill="#ffffff" fillOpacity="0.95">
            <circle cx="24" cy="176" r="2.2" />
            <circle cx="84" cy="142" r="2.4" />
            <circle cx="144" cy="108" r="2.8" />
            <circle cx="204" cy="62" r="2.5" />
          </g>
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}

/**
 * Dark section wrapper with radial Evervault spotlight hover/tap reveal.
 * Supports 5 service-specific themes:
 * - "matrix": live scrambling code/token stream (AI Automations)
 * - "constellation": glowing neural mesh & pixel vertices (Web Design)
 * - "kb-tree": connected knowledge doc cards & wiki branches (Knowledge Base)
 * - "cs-telemetry": SLA heartbeat waves, live KPI bars & status badges (CS Operations)
 * - "seo-contours": topographic ranking elevation contours, search lens & climb curve (Foundational SEO)
 *
 * Lazily mounts the overlay only on first pointer interaction so initial mobile
 * load & refresh pay zero DOM/layout cost.
 */
export function EvervaultSection({
  id,
  className = "",
  ariaLabelledBy,
  variant = "matrix",
  customCharacters = DEFAULT_CHARS,
  gradientClass,
  children,
}: EvervaultSectionProps) {
  const patternId = useId();
  const sectionRef = useRef<HTMLElement>(null);
  const [active, setActive] = useState(false);
  const [mounted, setMounted] = useState(false);
  const [seed, setSeed] = useState("");
  const lastScramble = useRef(0);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const el = sectionRef.current ?? e.currentTarget;
    const rect = el.getBoundingClientRect();
    el.style.setProperty("--ev-x", `${Math.round(e.clientX - rect.left)}px`);
    el.style.setProperty("--ev-y", `${Math.round(e.clientY - rect.top)}px`);
    if (!mounted) setMounted(true);
    if (!active) setActive(true);

    if (variant === "matrix") {
      const now = performance.now();
      if (!seed || now - lastScramble.current > 70) {
        lastScramble.current = now;
        const len = window.innerWidth < 768 ? 1400 : 2400;
        setSeed(makeMatrixString(len, customCharacters));
      }
    }
  };

  const handlePointerLeave = () => {
    setActive(false);
  };

  const radialMask = "radial-gradient(340px at var(--ev-x, 0px) var(--ev-y, 0px), white, transparent)";
  const maskStyle: CSSProperties = { maskImage: radialMask, WebkitMaskImage: radialMask };
  const isMatrix = variant === "matrix";
  const fullText = isMatrix && seed ? seed + seed + seed : "";

  return (
    <section
      ref={sectionRef}
      id={id}
      className={className}
      aria-labelledby={ariaLabelledBy}
      onPointerDown={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {mounted && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <div
            style={maskStyle}
            className={`absolute inset-0 bg-gradient-to-r ${gradientClass} transition-opacity duration-500 ${
              active ? (isMatrix ? "opacity-25" : "opacity-30") : "opacity-0"
            }`}
          />
          <div
            style={maskStyle}
            className={`absolute inset-0 transition-opacity duration-500 ${
              isMatrix ? "mix-blend-screen" : ""
            } ${active ? (isMatrix ? "opacity-30" : "opacity-45") : "opacity-0"}`}
          >
            {isMatrix ? (
              <p className="absolute inset-0 font-mono text-xs font-medium leading-[1.2rem] tracking-wider break-all whitespace-pre-wrap text-sky-200/80">
                {fullText}
              </p>
            ) : (
              <ThematicSvgPattern variant={variant} patternId={patternId} />
            )}
          </div>
        </div>
      )}
      <div
        className="pointer-events-none absolute inset-0 bg-gradient-to-b from-obsidian/20 via-transparent to-obsidian/35"
        aria-hidden="true"
      />
      {children}
    </section>
  );
}
