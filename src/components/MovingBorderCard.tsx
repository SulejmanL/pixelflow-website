import type { ReactNode } from "react";

type MovingBorderCardProps = {
  children: ReactNode;
  duration?: number;
  borderRadius?: string;
  className?: string;
  containerClassName?: string;
};

/**
 * Pure GPU-composited rotating sky-blue light border card.
 * Replaces per-frame JS SVG getPointAtLength() calls (which caused 720 forced
 * layout queries/sec on mobile) with a zero-CPU CSS keyframe rotation.
 */
export function MovingBorderCard({
  children,
  duration = 8000,
  borderRadius = "1rem",
  className = "",
  containerClassName = "",
}: MovingBorderCardProps) {
  return (
    <div
      className={`relative overflow-hidden bg-transparent p-[1.5px] ${containerClassName}`}
      style={{ borderRadius }}
    >
      <div
        className="pointer-events-none absolute inset-0 overflow-hidden"
        style={{ borderRadius }}
        aria-hidden="true"
      >
        <div
          className="moving-border-beam"
          style={{ animationDuration: `${duration}ms` }}
        />
      </div>

      <div
        className={`relative h-full w-full border border-white/[0.07] bg-[#070c1a]/95 ${className}`}
        style={{ borderRadius: `calc(${borderRadius} - 1.5px)` }}
      >
        {children}
      </div>
    </div>
  );
}
