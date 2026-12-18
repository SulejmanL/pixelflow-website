type LogoMarkProps = {
  className?: string;
  /** "hero" for large Constellation emblem; "compact" for navbar/footer/founder badge. */
  variant?: "compact" | "hero";
  /** Pulses luminous cyan-white glow when clicked in the Hero Constellation. */
  igniting?: boolean;
};

/**
 * Renders the authentic Pixelflow P-flow neon emblem served as responsive next-gen WebP
 * with lossless-alpha PNG fallback so mobile/desktop LCP & navbar icons stay razor-sharp at <30 KB.
 */
export function LogoMark({
  className = "h-10 w-10",
  variant = "compact",
  igniting = false,
}: LogoMarkProps) {
  const isHero = variant === "hero";

  return (
    <picture className="contents">
      {isHero ? (
        <source
          type="image/webp"
          srcSet="/pflow-emblem-144.webp 142w, /pflow-emblem-192.webp 176w, /pflow-emblem.webp 260w"
          sizes="(max-width: 639px) 81px, (max-width: 1023px) 150px, 175px"
        />
      ) : (
        <source
          type="image/webp"
          srcSet="/pflow-emblem-64.webp 56w, /pflow-emblem-96.webp 96w"
          sizes="32px"
        />
      )}
      <img
        src={isHero ? "/pflow-emblem-192.webp" : "/pflow-emblem-64.webp"}
        alt=""
        width={isHero ? 176 : 56}
        height={isHero ? 250 : 80}
        draggable={false}
        decoding="async"
        fetchPriority={isHero ? "high" : undefined}
        className={`object-contain select-none transition-all duration-300 ${
          isHero
            ? igniting
              ? "brightness-125 drop-shadow-[0_0_24px_rgba(140,240,255,0.88)]"
              : "drop-shadow-[0_0_14px_rgba(0,180,255,0.35)]"
            : ""
        } ${className}`}
        aria-hidden="true"
      />
    </picture>
  );
}

/**
 * Reusable brand wordmark: crisp `pixel` (Space Grotesk bold) + rounded electric-blue `flow` (Comfortaa bold).
 */
export function BrandWordmark({ dark = false }: { dark?: boolean }) {
  return (
    <span className="inline-flex items-baseline">
      <span
        className={`font-brand font-bold tracking-[-0.038em] ${dark ? "text-white" : "text-ink"}`}
      >
        pixel
      </span>
      <span
        className={
          dark
            ? "font-bold tracking-[-0.02em] text-[#5ce1ff]"
            : "bg-gradient-to-r from-[#0055d4] via-[#0088f0] to-[#00b8ff] bg-clip-text font-bold tracking-[-0.02em] text-transparent"
        }
        style={{ fontFamily: "var(--font-flow)" }}
      >
        flow
      </span>
    </span>
  );
}

/**
 * Full brand lockup: Royal Sapphire blue badge framing the authentic P-flow artwork + `pixelflow` wordmark.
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
        className="relative inline-flex h-[1.56em] w-[1.56em] shrink-0 items-center justify-center overflow-hidden rounded-[0.38em] border border-sky-400/55 bg-gradient-to-br from-[#133f8e] via-[#0d2d6b] to-[#091f4e] p-[0.06em] shadow-[0_8px_20px_-6px_rgba(0,119,230,0.52),inset_0_1px_0_rgba(186,248,255,0.3)]"
        aria-hidden="true"
      >
        <LogoMark variant="compact" className="h-full w-full" />
      </span>
      <BrandWordmark dark={dark} />
    </span>
  );
}
