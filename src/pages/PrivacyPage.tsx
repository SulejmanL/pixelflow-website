import { PageHero } from "../components/PageHero";
import { PRIVACY_SECTIONS, PRIVACY_UPDATED } from "../content";

export function PrivacyPage() {
  return (
    <>
      <PageHero
        id="privacy"
        eyebrow={`Privacy · Updated ${PRIVACY_UPDATED}`}
        title={
          <h1 className="display max-w-3xl text-4xl text-ink sm:text-6xl">
            Privacy <span className="accent-serif">Policy</span>
          </h1>
        }
        lead="What personal data this site collects, why, and how you stay in control."
      />
      <section className="bg-paper py-14 sm:py-20" aria-label="Privacy policy">
        <div className="mx-auto max-w-3xl space-y-10 px-5 sm:px-8">
          {PRIVACY_SECTIONS.map((s) => (
            <article key={s.title}>
              <h2 className="display text-2xl text-ink sm:text-3xl">{s.title}</h2>
              {s.paragraphs?.map((p) => (
                <p key={p} className="mt-3 text-base leading-relaxed text-muted">
                  {p}
                </p>
              ))}
              {s.items && (
                <ul className="mt-3 list-disc space-y-2 pl-5 text-base leading-relaxed text-muted">
                  {s.items.map((i) => (
                    <li key={i}>{i}</li>
                  ))}
                </ul>
              )}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
