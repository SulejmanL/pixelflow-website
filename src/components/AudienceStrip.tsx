import { AUDIENCES } from "../content";
import { MovingBorderCard } from "./MovingBorderCard";

export function AudienceStrip() {
  return (
    <section className="bg-navy text-white" aria-label="Who we work with">
      <div className="mx-auto grid max-w-7xl gap-6 px-5 py-10 sm:px-8 md:grid-cols-[auto_1fr] md:items-center md:gap-12">
        <p className="eyebrow text-periwinkle">Built for</p>
        <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {AUDIENCES.map((a, i) => (
            <li key={a.label} className="h-full">
              <MovingBorderCard
                duration={7600 + i * 650}
                borderRadius="1rem"
                containerClassName="h-full"
                className="px-5 py-4"
              >
                <p className="font-semibold tracking-tight text-white">{a.label}</p>
                <p className="mt-1 text-sm text-slate-400">{a.note}</p>
              </MovingBorderCard>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
