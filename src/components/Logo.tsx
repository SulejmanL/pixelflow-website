import { useId } from "react";

/**
 * High-craft neon cyan-blue P + flow emblem faithful to the brand artwork:
 * deep sapphire luminous fill, glowing cyan outer & inner outline,
 * signature curved flow channel in the stem, and rounded geometric 'flow' underneath.
 */
export function LogoMark({ className = "h-10 w-10" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 120 156" fill="none" className={className} aria-hidden="true">
      <defs>
        <filter id={`${id}-glow`} x="-25%" y="-25%" width="150%" height="150%">
          <feGaussianBlur stdDeviation="3.2" result="blur" />
          <feMerge>
            <feMergeNode in="blur" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
        <linearGradient id={`${id}-body`} x1="20" y1="12" x2="104" y2="112" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#0ea5ff" stopOpacity="0.68" />
          <stop offset="48%" stopColor="#0066db" stopOpacity="0.58" />
          <stop offset="100%" stopColor="#023482" stopOpacity="0.72" />
        </linearGradient>
        <linearGradient id={`${id}-neon`} x1="18" y1="10" x2="106" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#aef6ff" />
          <stop offset="45%" stopColor="#38d9ff" />
          <stop offset="100%" stopColor="#0ea5ff" />
        </linearGradient>
        <linearGradient id={`${id}-flow-fill`} x1="20" y1="118" x2="100" y2="148" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38d9ff" stopOpacity="0.38" />
          <stop offset="100%" stopColor="#0077e6" stopOpacity="0.45" />
        </linearGradient>
      </defs>

      {/* Soft ambient cyan halo behind the P */}
      <path
        d="M 27 14 H 67 C 90 14 104 28 104 51 C 104 74 90 88 67 88 H 49 V 104 C 49 107.5 46.5 110 43 110 H 27 C 23.5 110 21 107.5 21 104 V 20 C 21 16.5 23.5 14 27 14 Z M 47 34 V 68 H 66 C 77 68 83 61.5 83 51 C 83 40.5 77 34 66 34 H 47 Z"
        fillRule="evenodd"
        stroke="#00b8ff"
        strokeOpacity="0.45"
        strokeWidth="7.5"
        strokeLinejoin="round"
        filter={`url(#${id}-glow)`}
      />

      {/* Main luminous P body */}
      <path
        d="M 27 14 H 67 C 90 14 104 28 104 51 C 104 74 90 88 67 88 H 49 V 104 C 49 107.5 46.5 110 43 110 H 27 C 23.5 110 21 107.5 21 104 V 20 C 21 16.5 23.5 14 27 14 Z M 47 34 V 68 H 66 C 77 68 83 61.5 83 51 C 83 40.5 77 34 66 34 H 47 Z"
        fillRule="evenodd"
        fill={`url(#${id}-body)`}
        stroke={`url(#${id}-neon)`}
        strokeWidth="3.6"
        strokeLinejoin="round"
      />

      {/* Signature curved flow channel inside the P stem */}
      <path
        d="M 21 97 C 27 94 31 87 35 80 C 39 73 43 69 47 68"
        stroke="#aef6ff"
        strokeWidth="3"
        strokeLinecap="round"
        filter={`url(#${id}-glow)`}
      />
      <path
        d="M 48 69 C 42 74 39 81 39 91 C 39 99 41 105 44 110"
        stroke="#67e8f9"
        strokeWidth="2.5"
        strokeLinecap="round"
      />

      {/* Rounded geometric neon 'flow' wordmark */}
      <text
        x="61"
        y="144"
        textAnchor="middle"
        fontFamily="Comfortaa, Outfit, ui-sans-serif, sans-serif"
        fontWeight="700"
        fontSize="33"
        letterSpacing="1.2"
        fill={`url(#${id}-flow-fill)`}
        stroke={`url(#${id}-neon)`}
        strokeWidth="2.4"
        strokeLinejoin="round"
        filter={`url(#${id}-glow)`}
        style={{ paintOrder: "stroke fill" }}
      >
        flow
      </text>
    </svg>
  );
}

/**
 * Full brand lockup: glowing neon P-flow emblem paired with crisp `pixel` + rounded cyan `flow`.
 */
export function Logo({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  return (
    <span
      className={`inline-flex items-center gap-2.5 leading-none select-none ${
        dark ? "text-white" : "text-ink"
      } ${className}`}
      aria-label="pixelflow"
    >
      <span
        className="relative inline-flex h-[1.48em] w-[1.48em] shrink-0 items-center justify-center rounded-[0.36em] border border-sky-400/45 bg-gradient-to-b from-[#061533] to-[#030918] p-[0.12em] shadow-[0_6px_20px_-4px_rgba(0,184,255,0.6),inset_0_1px_0_rgba(174,246,255,0.28)]"
        aria-hidden="true"
      >
        <LogoMark className="h-full w-full" />
      </span>
      <span className="inline-flex items-baseline">
        <span className="font-brand font-bold tracking-[-0.035em]">pixel</span>
        <span
          className={
            dark
              ? "font-bold tracking-[-0.02em] text-[#5ce1ff] drop-shadow-[0_0_12px_rgba(56,224,255,0.45)]"
              : "bg-gradient-to-r from-[#0060df] via-[#0095f6] to-[#00c6ff] bg-clip-text font-bold tracking-[-0.02em] text-transparent"
          }
          style={{ fontFamily: "var(--font-flow)" }}
        >
          flow
        </span>
      </span>
    </span>
  );
}
