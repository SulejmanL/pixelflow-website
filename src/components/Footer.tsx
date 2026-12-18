import { BOOK_EXTERNAL, BOOK_HREF, EMAIL, LINKS, SERVICES } from "../content";
import { Link } from "../lib/router";
import { Logo } from "./Logo";

export function Footer() {
  return (
    <footer className="border-t border-rule bg-paper text-ink">
      <div className="mx-auto max-w-7xl px-5 pb-24 pt-12 sm:px-8 sm:py-14">
        <div className="grid grid-cols-2 gap-8 border-b border-rule pb-12 sm:gap-10 lg:grid-cols-[2fr_1fr_1.3fr_1fr]">
          <div className="col-span-2 flex flex-col items-start lg:col-span-1">
            <Link to="/" aria-label="pixelflow home">
              <Logo className="text-[1.45rem]" />
            </Link>
            <a
              href={`mailto:${EMAIL}`}
              className="mt-5 inline-block text-sm text-muted underline-offset-4 hover:text-cobalt hover:underline"
            >
              {EMAIL}
            </a>
            <p className="mt-3 max-w-xs text-sm text-muted">
              AI automation, web design, knowledge bases, CS operations and foundational SEO.
            </p>
          </div>

          <nav aria-label="Studio">
            <p className="eyebrow mb-4 text-cobalt">Studio</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link className="hover:text-cobalt" to="/services">Services</Link></li>
              <li><Link className="hover:text-cobalt" to="/work">Work</Link></li>
              <li><Link className="hover:text-cobalt" to="/about">About</Link></li>
              <li><Link className="hover:text-cobalt" to="/ai-lab">AI Lab</Link></li>
              <li><Link className="hover:text-cobalt" to="/radar">Weekly Radar</Link></li>
              <li><Link className="hover:text-cobalt" to="/contact">Contact</Link></li>
            </ul>
          </nav>

          <nav aria-label="Services">
            <p className="eyebrow mb-4 text-cobalt">Services</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link className="font-medium hover:text-cobalt" to="/services">All services</Link></li>
              {SERVICES.map((s) => (
                <li key={s.id}>
                  <Link className="hover:text-cobalt" to={s.path}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Connect">
            <p className="eyebrow mb-4 text-cobalt">Connect</p>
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
          <button
            type="button"
            onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            className="cursor-pointer rounded-full border border-rule bg-white px-3.5 py-1.5 font-mono text-[11px] font-semibold text-ink/85 transition hover:border-cobalt hover:text-cobalt"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
