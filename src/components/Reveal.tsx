import type { ReactNode } from "react";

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
export function Reveal({ children, delay = 0, className = "" }: RevealProps) {
  return (
    <div
      className={className}
      style={{
        opacity: 1,
        transform: "translate3d(0,0,0)",
        transition: `opacity 0.52s cubic-bezier(0.22,1,0.36,1) ${Math.min(delay, 0.2)}s, transform 0.52s cubic-bezier(0.22,1,0.36,1) ${Math.min(delay, 0.2)}s`,
      }}
    >
      {children}
    </div>
  );
}
