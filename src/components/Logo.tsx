import { useId } from "react";

/** Standalone glowing cyan-blue P + flow emblem for cards, badges, and favicons. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 156" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={`${id}-stroke`} x1="20" y1="12" x2="102" y2="146" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#7dd3fc" />
          <stop offset="0.55" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#0ea5e9" />
        </linearGradient>
        <linearGradient id={`${id}-fill`} x1="22" y1="14" x2="98" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#38bdf8" stopOpacity="0.32" />
          <stop offset="0.6" stopColor="#0284c7" stopOpacity="0.22" />
          <stop offset="1" stopColor="#0369a1" stopOpacity="0.28" />
        </linearGradient>
      </defs>

      {/* Main P body with rounded outer & inner geometry */}
      <path
        d="M 27 14 H 67 C 90 14 104 28 104 51 C 104 74 90 88 67 88 H 49 V 104 C 49 107.5 46.5 110 43 110 H 27 C 23.5 110 21 107.5 21 104 V 20 C 21 16.5 23.5 14 27 14 Z M 47 34 V 68 H 66 C 77 68 83 61.5 83 51 C 83 40.5 77 34 66 34 H 47 Z"
        fillRule="evenodd"
        fill={`url(#${id}-fill)`}
        stroke={`url(#${id}-stroke)`}
        strokeWidth="3.8"
        strokeLinejoin="round"
      />

      {/* Signature internal curved flow channel inside the P stem */}
      <path
        d="M 21 97 C 28 94 33 85 37 78 C 40 72 43 69 47 68"
        stroke="#7dd3fc"
        strokeWidth="2.8"
        strokeLinecap="round"
      />
      <path
        d="M 48 70 C 42 74 39 81 39 91 C 39 99 41 105 44 110"
        stroke="#a5f3fc"
        strokeWidth="2.4"
        strokeLinecap="round"
      />

      {/* Outlined glowing 'flow' wordmark beneath P */}
      <text
        x="61"
        y="144"
        textAnchor="middle"
        fontFamily="Outfit, 'Space Grotesk', ui-sans-serif, system-ui, sans-serif"
        fontWeight="700"
        fontSize="35"
        letterSpacing="1.5"
        fill="#0ea5e9"
        fillOpacity="0.24"
        stroke="#7dd3fc"
        strokeWidth="2.2"
        strokeLinejoin="round"
        style={{ paintOrder: "stroke fill" }}
      >
        flow
      </text>
    </svg>
  );
}

/**
 * Full wordmark: glowing P-flow emblem badge paired with refined `pixelflow` in Outfit.
 */
export function Logo({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 font-brand leading-none tracking-[-0.035em] select-none ${
        dark ? "text-white" : "text-ink"
      } ${className}`}
      aria-label="pixelflow"
    >
      <span
        className="inline-flex h-[1.32em] w-[1.32em] shrink-0 items-center justify-center rounded-[0.32em] border border-sky-400/35 bg-[#070f24] p-[0.14em] shadow-[0_6px_18px_-6px_rgba(14,165,233,0.55)]"
        aria-hidden="true"
      >
        <LogoMark className="h-full w-full" />
      </span>
      <span className="inline-flex items-baseline">
        <span className="font-bold">pixel</span>
        <span
          className={
            dark
              ? "font-semibold text-sky-300"
              : "bg-gradient-to-r from-[#0284c7] via-[#0ea5e9] to-[#38bdf8] bg-clip-text font-semibold text-transparent"
          }
        >
          flow
        </span>
      </span>
    </span>
  );
}
