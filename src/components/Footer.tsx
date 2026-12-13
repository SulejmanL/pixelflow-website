import { BOOK_EXTERNAL, BOOK_HREF, EMAIL, LINKS, SERVICES } from "../content";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="bg-paper text-ink">
      <div className="mx-auto max-w-7xl px-5 py-14 sm:px-8">
        <div className="grid grid-cols-2 gap-8 sm:gap-10 border-b border-rule pb-12 lg:grid-cols-[2fr_1fr_1.3fr_1fr]">
          <div className="col-span-2 flex flex-col items-start lg:col-span-1">
            <Logo />
            <a href={`mailto:${EMAIL}`} className="mt-5 inline-block text-sm text-muted underline-offset-4 hover:text-cobalt hover:underline">
              {EMAIL}
            </a>
            <p className="mt-3 max-w-xs text-sm text-muted">
              AI automation, web design, knowledge bases, CS operations and foundational SEO.
            </p>
          </div>

          <nav aria-label="Studio">
            <p className="eyebrow mb-4 text-muted">Studio</p>
            <ul className="space-y-2.5 text-sm">
              <li><a className="hover:text-cobalt" href="#services">Services</a></li>
              <li><a className="hover:text-cobalt" href="#work">Work</a></li>
              <li><a className="hover:text-cobalt" href="#about">About</a></li>
              <li><a className="hover:text-cobalt" href="#contact">Contact</a></li>
            </ul>
          </nav>

          <nav aria-label="Services">
            <p className="eyebrow mb-4 text-muted">Services</p>
            <ul className="space-y-2.5 text-sm">
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <a className="hover:text-cobalt" href={`#${s.anchor}`}>{s.title}</a>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Connect">
            <p className="eyebrow mb-4 text-muted">Connect</p>
            <ul className="space-y-2.5 text-sm">
              <li><a className="hover:text-cobalt" href={LINKS.linkedin} target="_blank" rel="noopener noreferrer">LinkedIn ↗</a></li>
              <li><a className="hover:text-cobalt" href={LINKS.github} target="_blank" rel="noopener noreferrer">GitHub ↗</a></li>
              <li>
                <a
                  className="hover:text-cobalt"
                  href={BOOK_HREF}
                  {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                >
                  Calendly ↗
                </a>
              </li>
            </ul>
          </nav>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 text-xs text-muted">
          <p>© 2026 pixelflow. All rights reserved.</p>
          <a href="#top" className="hover:text-cobalt">Back to top ↑</a>
        </div>
      </div>
    </footer>
  );
}
