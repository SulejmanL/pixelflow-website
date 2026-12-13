import { useId } from "react";

type LogoMarkProps = { className?: string };

/** P-Wave mark: a cobalt "p" whose bowl is a flowing ribbon, plus one orange pixel. */
export function LogoMark({ className = "h-8 w-8" }: LogoMarkProps) {
  const uid = useId().replace(/:/g, "");
  const grad = `pf-grad-${uid}`;
  const gloss = `pf-gloss-${uid}`;

  return (
    <svg viewBox="0 0 40 40" fill="none" className={className} aria-hidden="true">
      <defs>
        <linearGradient id={grad} x1="8" y1="6" x2="34" y2="30" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#0a2bd1" />
          <stop offset="0.55" stopColor="#1448ff" />
          <stop offset="1" stopColor="#7fa6ff" />
        </linearGradient>
        <linearGradient id={gloss} x1="14" y1="9" x2="30" y2="27" gradientUnits="userSpaceOnUse">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
          <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
        </linearGradient>
      </defs>
      {/* stem */}
      <rect x="8" y="6" width="6.4" height="22" rx="3.2" fill={`url(#${grad})`} />
      {/* flowing ribbon bowl */}
      <path
        d="M11.5 9.4 H21 a6.6 6.6 0 0 1 0 13.2 H14"
        stroke={`url(#${grad})`}
        strokeWidth="6.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      {/* ribbon highlight */}
      <path
        d="M16 9.4 H21 a6.6 6.6 0 0 1 5.4 2.8"
        stroke={`url(#${gloss})`}
        strokeWidth="2"
        strokeLinecap="round"
      />
      {/* orange pixel */}
      <rect x="8" y="30.4" width="6.4" height="6.4" rx="1.6" fill="#f97316" />
    </svg>
  );
}

/** Integrated [p]ixelflow wordmark where the P-Wave emblem replaces the initial letter "p". */
export function Logo({ className = "", dark = false }: { className?: string; dark?: boolean }) {
  const uid = useId().replace(/:/g, "");
  const grad = `pf-word-grad-${uid}`;
  const gloss = `pf-word-gloss-${uid}`;

  return (
    <span
      aria-label="pixelflow"
      className={`inline-block whitespace-nowrap font-brand text-[1.48rem] font-semibold leading-none tracking-[-0.03em] select-none ${
        dark ? "text-white" : "text-ink"
      } ${className}`}
    >
      <svg
        viewBox="0 0 575 780"
        fill="none"
        aria-hidden="true"
        className="inline-block"
        style={{ height: "0.78em", width: "auto", verticalAlign: "-0.22em", marginRight: "0.008em" }}
      >
        <defs>
          <linearGradient id={grad} x1="20" y1="40" x2="510" y2="560" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#0a2bd1" />
            <stop offset="0.55" stopColor="#1448ff" />
            <stop offset="1" stopColor="#7fa6ff" />
          </linearGradient>
          <linearGradient id={gloss} x1="212" y1="96" x2="464" y2="210" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#ffffff" stopOpacity="0.55" />
            <stop offset="1" stopColor="#ffffff" stopOpacity="0" />
          </linearGradient>
        </defs>
        <rect x="20" y="40" width="112" height="572" rx="56" fill={`url(#${grad})`} />
        <path
          d="M 76 168 C 76 112, 162 96, 294 96 A 204 204 0 0 1 294 504 H 196"
          stroke={`url(#${grad})`}
          strokeWidth="112"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <path
          d="M 212 96 H 294 A 204 204 0 0 1 464 188"
          stroke={`url(#${gloss})`}
          strokeWidth="32"
          strokeLinecap="round"
        />
        <rect x="20" y="654" width="112" height="112" rx="28" fill="#f97316" />
      </svg>
      <span aria-hidden="true">ixelflow</span>
    </span>
  );
}
