import type { ReactNode } from "react";

type PageHeroProps = {
  id?: string;
  eyebrow: string;
  statusRight?: ReactNode;
  topSlot?: ReactNode;
  title: ReactNode;
  lead?: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  children?: ReactNode;
};

/**
 * Unified AI-Lab / Radar architectural light Hero:
 * crisp paper canvas, faint engineering grid, soft top-right cyan radial aura,
 * cobalt HUD status pill with live pulse dot, and clear bottom rule divider.
 */
export function PageHero({
  id,
  eyebrow,
  statusRight,
  topSlot,
  title,
  lead,
  description,
  actions,
  children,
}: PageHeroProps) {
  return (
    <section
      id={id}
      className="relative isolate overflow-hidden border-b border-rule bg-paper text-ink"
    >
      <div className="grid-bg absolute inset-0 -z-10" aria-hidden="true" />
      <div
        className="pointer-events-none absolute -right-24 top-0 -z-10 h-[32rem] w-[32rem] rounded-full bg-[radial-gradient(circle,rgba(0,184,255,0.16)_0%,rgba(0,184,255,0)_70%)]"
        aria-hidden="true"
      />
      <div className="relative z-10 mx-auto max-w-7xl px-5 pb-12 pt-28 sm:px-8 sm:pb-16 sm:pt-34">
        {topSlot && <div className="mb-5">{topSlot}</div>}

        <div className="flex flex-wrap items-center justify-between gap-3">
          <span className="hud-pill">
            <span className="pulse-dot h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt" aria-hidden="true" />
            <span>{eyebrow}</span>
          </span>
          {statusRight}
        </div>

        <div className="mt-6">{title}</div>

        {lead && (
          <p className="mt-5 max-w-2xl text-lg font-medium leading-snug text-ink/88 sm:text-xl">
            {lead}
          </p>
        )}

        {description && (
          <p className="mt-3 max-w-2xl text-base leading-relaxed text-muted">{description}</p>
        )}

        {actions && <div className="mt-8 flex flex-wrap items-center gap-3">{actions}</div>}

        {children}
      </div>
    </section>
  );
}
