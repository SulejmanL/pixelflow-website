import { Suspense, lazy, useCallback, useEffect, useState } from "react";
import { ArrowDown, ArrowUpRight, BookOpenText, Headset, LayoutTemplate, SearchCheck, Workflow } from "lucide-react";
import { motion, useReducedMotion } from "framer-motion";
import { BOOK_EXTERNAL, BOOK_HREF, SERVICES } from "../content";

const RibbonScene = lazy(() => import("./RibbonScene"));

const ICONS = {
  ai: Workflow,
  web: LayoutTemplate,
  kb: BookOpenText,
  cs: Headset,
  seo: SearchCheck,
} as const;

/** Static stand-in shown until WebGL is ready (or if it is unavailable). */
function RibbonFallback({ hidden }: { hidden: boolean }) {
  return (
    <svg
      viewBox="0 0 600 460"
      className={`pointer-events-none absolute inset-0 h-full w-full transition-opacity duration-300 ${
        hidden ? "opacity-0" : "opacity-100"
      }`}
      preserveAspectRatio="xMidYMid meet"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="fb-rib" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor="#1e40ef" />
          <stop offset="0.6" stopColor="#3b82f6" />
          <stop offset="1" stopColor="#8ec5ff" />
        </linearGradient>
        <linearGradient id="fb-flow" x1="0" y1="0" x2="1" y2="0">
          <stop offset="0" stopColor="#3b82f6" />
          <stop offset="0.55" stopColor="#38bdf8" />
          <stop offset="1" stopColor="#f97316" />
        </linearGradient>
      </defs>
      {/* Capital P emblem + flowing wave streams fallback */}
      <rect x="78" y="98" width="34" height="170" rx="17" fill="url(#fb-rib)" />
      <path
        d="M 95 115 H 164 A 49 49 0 0 1 164 213 H 112"
        fill="none"
        stroke="url(#fb-rib)"
        strokeWidth="34"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <rect x="78" y="284" width="34" height="34" rx="9" fill="#f97316" />
      <path
        d="M 218 168 C 310 135, 395 215, 575 152"
        fill="none"
        stroke="#1448ff"
        strokeWidth="12"
        strokeLinecap="round"
        opacity="0.75"
      />
      <path
        d="M 218 212 C 330 245, 425 148, 575 210"
        fill="none"
        stroke="#38bdf8"
        strokeWidth="8"
        strokeLinecap="round"
        opacity="0.7"
      />
      <path
        d="M 145 306 C 275 292, 395 245, 575 268"
        fill="none"
        stroke="#f97316"
        strokeWidth="6"
        strokeLinecap="round"
        opacity="0.75"
      />
      <text
        x="375"
        y="314"
        textAnchor="middle"
        fill="url(#fb-flow)"
        fillOpacity="0.6"
        fontFamily="Outfit, Plus Jakarta Sans, sans-serif"
        fontWeight="600"
        fontSize="44"
        letterSpacing="2"
      >
        flow
      </text>
    </svg>
  );
}

export function Hero() {
  const reduce = useReducedMotion();
  const [ready, setReady] = useState(false);
  const [mountScene, setMountScene] = useState(false);
  const onReady = useCallback(() => setReady(true), []);

  // Defer heavy Three.js chunk & WebGL init until after first paint so mobile loads instantly.
  useEffect(() => {
    const delay = window.innerWidth < 768 ? 140 : 40;
    const t = window.setTimeout(() => setMountScene(true), delay);
    return () => window.clearTimeout(t);
  }, []);

  const fade = (delay: number) =>
    reduce
      ? {}
      : {
          initial: { opacity: 0, y: 24 },
          animate: { opacity: 1, y: 0 },
          transition: { duration: 0.8, delay, ease: [0.22, 1, 0.36, 1] as const },
        };

  return (
    <section id="top" className="relative isolate overflow-hidden pt-24 sm:pt-28">
      <div className="grid-bg absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="absolute -right-32 top-10 -z-10 h-[34rem] w-[34rem] rounded-full bg-cobalt/15 blur-[120px]"
        aria-hidden="true"
      />

      <div className="mx-auto grid grid-cols-1 max-w-7xl items-center gap-4 px-5 pb-8 sm:px-8 lg:min-h-[44rem] lg:grid-cols-12 lg:pb-16">
        {/* Copy */}
        <div className="relative z-10 min-w-0 lg:col-span-5">
          <motion.p {...fade(0.05)} className="eyebrow mb-4 sm:mb-6 flex items-center gap-2.5 text-muted">
            <span className="pulse-dot inline-block h-2 w-2 rounded-full bg-cobalt" />
            AI · Web design · Knowledge base · CS ops · SEO
          </motion.p>

          <motion.h1
            {...fade(0.12)}
            className="display text-[2.65rem] leading-[1.03] text-ink sm:text-6xl lg:text-[4.4rem]"
          >
            From manual
            <br />
            to <span className="accent-serif text-[1.08em]">flowing</span>
            <span className="text-orange">.</span>
          </motion.h1>

          <motion.p {...fade(0.2)} className="mt-5 sm:mt-6 max-w-[30rem] text-base sm:text-lg leading-relaxed text-muted">
            We build AI workflows, fast websites, knowledge bases and support operations that scale
            with you.
          </motion.p>

          <motion.div {...fade(0.28)} className="mt-7 sm:mt-9 flex flex-wrap items-center gap-3">
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              className="btn btn-primary"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
            <a href="#services" className="btn btn-ghost">
              See services <ArrowDown className="h-4 w-4" />
            </a>
          </motion.div>
        </div>

        {/* Interactive scene */}
        <motion.div
          {...(reduce ? {} : { initial: { opacity: 0 }, animate: { opacity: 1 }, transition: { duration: 0.7, delay: 0.1 } })}
          className="relative -mx-5 min-w-0 h-[21rem] sm:mx-0 sm:h-[32rem] lg:col-span-7 lg:-mr-10 lg:h-[40rem]"
        >
          <RibbonFallback hidden={ready} />
          {mountScene && (
            <Suspense fallback={null}>
              <RibbonScene onReady={onReady} />
            </Suspense>
          )}
        </motion.div>
      </div>

      {/* Service chips */}
      <div className="mx-auto max-w-7xl px-5 pb-10 sm:px-8">
        <ul className="-mx-5 flex flex-nowrap gap-2.5 overflow-x-auto px-5 pb-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden sm:mx-0 sm:flex-wrap sm:overflow-visible sm:px-0 sm:pb-0">
          {SERVICES.map((s) => {
            const Icon = ICONS[s.id];
            return (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.anchor}`}
                  className="inline-flex items-center gap-2 whitespace-nowrap rounded-full border border-rule bg-white/80 px-4 py-2 text-sm font-medium text-ink/85 backdrop-blur transition hover:-translate-y-0.5 hover:border-cobalt hover:text-cobalt"
                >
                  <Icon className="h-4 w-4" />
                  {s.title}
                </a>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
