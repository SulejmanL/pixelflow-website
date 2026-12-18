import { useEffect, useRef, useState, type ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
};

/**
 * Lightweight zero-dependency scroll reveal wrapper using IntersectionObserver + GPU CSS transitions.
 * Eliminates 118 KB of JS animation runtime, renders visible immediately for crawlers/SSR and mobile (< 768px),
 * and respects prefers-reduced-motion.
 */
export function Reveal({ children, delay = 0, className = "", y = 18 }: RevealProps) {
  const ref = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState<boolean>(() => {
    if (typeof window === "undefined" || typeof IntersectionObserver === "undefined") return true;
    if (window.innerWidth < 768) return true;
    return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  });

  useEffect(() => {
    if (visible) return;
    const el = ref.current;
    if (!el) return;

    const io = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisible(true);
          io.disconnect();
        }
      },
      { threshold: 0.05 },
    );
    io.observe(el);
    return () => io.disconnect();
  }, [visible]);

  return (
    <div
      ref={ref}
      className={className}
      style={
        visible
          ? {
              opacity: 1,
              transform: "translate3d(0,0,0)",
              transition: `opacity 0.52s cubic-bezier(0.22,1,0.36,1) ${Math.min(delay, 0.2)}s, transform 0.52s cubic-bezier(0.22,1,0.36,1) ${Math.min(delay, 0.2)}s`,
            }
          : {
              opacity: 0,
              transform: `translate3d(0,${y}px,0)`,
            }
      }
    >
      {children}
    </div>
  );
}
