import { motion, useMotionTemplate, useMotionValue } from "framer-motion";
import { useRef, useState, type PointerEvent, type ReactNode } from "react";

const DEFAULT_CHARS = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

function makeMatrixString(length: number, customChars: string): string {
  const chars = customChars || DEFAULT_CHARS;
  let result = "";
  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return result;
}

type EvervaultSectionProps = {
  id: string;
  className?: string;
  ariaLabelledBy?: string;
  customCharacters: string;
  gradientClass: string;
  children: ReactNode;
};

/**
 * Dark section wrapper with radial Evervault character matrix hover/tap effect.
 * Lazily generates matrix characters only on first pointer interaction so initial
 * mobile load & refresh pay zero DOM/layout cost.
 */
export function EvervaultSection({
  id,
  className = "",
  ariaLabelledBy,
  customCharacters,
  gradientClass,
  children,
}: EvervaultSectionProps) {
  const mouseX = useMotionValue(0);
  const mouseY = useMotionValue(0);
  const [active, setActive] = useState(false);
  const [seed, setSeed] = useState("");
  const lastScramble = useRef(0);

  const handlePointerMove = (e: PointerEvent<HTMLElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    mouseX.set(e.clientX - rect.left);
    mouseY.set(e.clientY - rect.top);
    if (!active) setActive(true);

    const now = performance.now();
    if (!seed || now - lastScramble.current > 70) {
      lastScramble.current = now;
      const len = window.innerWidth < 768 ? 1400 : 2400;
      setSeed(makeMatrixString(len, customCharacters));
    }
  };

  const handlePointerLeave = () => {
    setActive(false);
  };

  const maskImage = useMotionTemplate`radial-gradient(380px at ${mouseX}px ${mouseY}px, white, transparent)`;
  const maskStyle = { maskImage, WebkitMaskImage: maskImage };
  const fullText = seed ? seed + seed + seed : "";

  return (
    <section
      id={id}
      className={className}
      aria-labelledby={ariaLabelledBy}
      onPointerDown={handlePointerMove}
      onPointerMove={handlePointerMove}
      onPointerLeave={handlePointerLeave}
    >
      {seed && (
        <div className="pointer-events-none absolute inset-0 overflow-hidden select-none" aria-hidden="true">
          <motion.div
            style={maskStyle}
            className={`absolute inset-0 bg-gradient-to-r ${gradientClass} transition-opacity duration-500 ${
              active ? "opacity-90" : "opacity-0"
            }`}
          />
          <motion.div
            style={maskStyle}
            className={`absolute inset-0 mix-blend-overlay transition-opacity duration-500 ${
              active ? "opacity-100" : "opacity-0"
            }`}
          >
            <p className="absolute inset-0 font-mono text-xs font-bold leading-[1.15rem] tracking-wider break-all whitespace-pre-wrap text-white">
              {fullText}
            </p>
          </motion.div>
        </div>
      )}
      {children}
    </section>
  );
}
