import { Building2, Cpu, SearchCheck, Sparkles, type LucideIcon } from "lucide-react";
import { AUDIENCES } from "../contentCore";

const AUDIENCE_ICONS: LucideIcon[] = [Cpu, SearchCheck, Building2, Sparkles];

export function AudienceStrip() {
  return (
    <section
      className="border-b border-rule bg-paper-2/70 text-ink"
      aria-label="Who we work with"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-5 px-5 py-8 sm:px-8 md:grid-cols-[auto_1fr] md:items-center md:gap-8">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-cobalt" aria-hidden="true" />
          <p className="eyebrow text-cobalt">Built for</p>
        </div>

        <ul className="grid grid-cols-1 gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((a, i) => {
            const Icon = AUDIENCE_ICONS[i % AUDIENCE_ICONS.length];
            return (
              <li
                key={a.label}
                className="flex min-w-0 items-start gap-3 rounded-2xl border border-rule bg-white px-4 py-3.5 shadow-2xs transition hover:border-cobalt/40"
              >
                <span className="mt-0.5 inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-cobalt/10 text-cobalt">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-sm font-semibold tracking-tight text-ink">{a.label}</p>
                  <p className="mt-0.5 text-xs text-muted">{a.note}</p>
                </div>
              </li>
            );
          })}
        </ul>
      </div>
    </section>
  );
}
