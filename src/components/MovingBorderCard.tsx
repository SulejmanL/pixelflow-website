import {
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "framer-motion";
import { useRef, type ReactNode } from "react";

type MovingBorderCardProps = {
  children: ReactNode;
  duration?: number;
  borderRadius?: string;
  className?: string;
  containerClassName?: string;
};

/** Card with a rotating sky-blue light border inspired by the portfolio showcase. */
export function MovingBorderCard({
  children,
  duration = 8000,
  borderRadius = "1rem",
  className = "",
  containerClassName = "",
}: MovingBorderCardProps) {
  const pathRef = useRef<SVGRectElement | null>(null);
  const progress = useMotionValue<number>(0);
  const reduce = useReducedMotion();

  useAnimationFrame((time) => {
    if (reduce) return;
    const el = pathRef.current;
    if (!el) return;
    try {
      const len = el.getTotalLength();
      if (len > 0) {
        progress.set((time * (len / duration)) % len);
      }
    } catch {
      /* ignore pre-layout */
    }
  });

  const x = useTransform(progress, (val) => {
    try {
      return pathRef.current?.getPointAtLength(val).x ?? 0;
    } catch {
      return 0;
    }
  });

  const y = useTransform(progress, (val) => {
    try {
      return pathRef.current?.getPointAtLength(val).y ?? 0;
    } catch {
      return 0;
    }
  });

  const transform = useMotionTemplate`translateX(${x}px) translateY(${y}px) translateX(-50%) translateY(-50%)`;

  return (
    <div
      className={`relative overflow-hidden bg-transparent p-[1.5px] ${containerClassName}`}
      style={{ borderRadius }}
    >
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          borderRadius,
          padding: "1.5px",
          maskImage: "linear-gradient(black, black), linear-gradient(black, black)",
          WebkitMaskImage: "linear-gradient(black, black), linear-gradient(black, black)",
          maskClip: "content-box, border-box",
          WebkitMaskClip: "content-box, border-box",
          maskComposite: "exclude",
          WebkitMaskComposite: "xor",
        }}
        aria-hidden="true"
      >
        <svg
          xmlns="http://www.w3.org/2000/svg"
          preserveAspectRatio="none"
          className="absolute h-full w-full"
          width="100%"
          height="100%"
        >
          <rect
            fill="none"
            width="100%"
            height="100%"
            rx={borderRadius}
            ry={borderRadius}
            ref={pathRef}
          />
        </svg>
        <motion.div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            display: "inline-block",
            transform,
          }}
        >
          <div className="h-36 w-36 bg-[radial-gradient(#38bdf8_38%,#1448ff_55%,transparent_68%)]" />
        </motion.div>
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
