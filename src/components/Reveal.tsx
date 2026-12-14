import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
  y?: number;
};

/**
 * Scroll reveal wrapper.
 * On mobile viewports (< 768px) renders visible immediately so refreshes and fast
 * touch scrolling never leave sections stuck at opacity: 0.
 */
export function Reveal({ children, delay = 0, className, y = 18 }: RevealProps) {
  const reduce = useReducedMotion();
  const skipMotion = reduce || (typeof window !== "undefined" && window.innerWidth < 768);

  if (skipMotion) {
    return <div className={className}>{children}</div>;
  }

  return (
    <motion.div
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: "some" }}
      transition={{ duration: 0.55, delay: Math.min(delay, 0.2), ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
