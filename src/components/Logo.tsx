import { useId } from "react";

/** Standalone capital P + orange pixel mark for cards, badges, and favicons. */
export function LogoMark({ className = "h-8 w-8" }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={id} x1="8" y1="4" x2="34" y2="28" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0a2bd1" />
          <stop offset="0.55" stopColor="#1448ff" />
          <stop offset="1" stopColor="#7fa6ff" />
        </linearGradient>
      </defs>
      {/* Upper stem + capital P bowl */}
      <rect x="8.5" y="4.5" width="6.8" height="22.5" rx="3.4" fill={`url(#${id})`} />
      <path
        d="M 12 8 H 21.5 A 6.8 6.8 0 0 1 21.5 21.6 H 14.5"
        stroke={`url(#${id})`}
        strokeWidth="6.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* Signature orange pixel foot anchored on the baseline */}
      <rect x="8.5" y="29.4" width="6.8" height="6.8" rx="1.8" fill="#f97316" />
    </svg>
  );
}

/**
 * Full wordmark: geometric uppercase P mark sitting cleanly on the baseline
 * followed by `ixelflow` in Outfit Bold.
 */
export function Logo({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const gradId = useId();
  return (
    <span
      className={`inline-flex items-baseline font-brand font-bold leading-none tracking-[-0.035em] select-none ${
        dark ? "text-white" : "text-ink"
      } ${className}`}
      aria-label="pixelflow"
    >
      <svg
        viewBox="0 0 33 40"
        fill="none"
        aria-hidden="true"
        style={{
          height: "0.84em",
          width: "auto",
          verticalAlign: "-0.04em",
          marginRight: "0.02em",
        }}
      >
        <defs>
          <linearGradient id={gradId} x1="2" y1="2" x2="31" y2="28" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor={dark ? "#3b82f6" : "#0a2bd1"} />
            <stop offset="0.55" stopColor={dark ? "#60a5fa" : "#1448ff"} />
            <stop offset="1" stopColor={dark ? "#a5c8ff" : "#6ca0ff"} />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="7.2" height="26" rx="3.6" fill={`url(#${gradId})`} />
        <path
          d="M 5.6 5.6 H 17.8 A 9.4 9.4 0 0 1 17.8 24.4 H 9.2"
          stroke={`url(#${gradId})`}
          strokeWidth="7.2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <rect x="2" y="30.8" width="7.2" height="7.2" rx="2" fill="#f97316" />
      </svg>
      <span>ixelflow</span>
    </span>
  );
}
