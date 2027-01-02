import { ArrowUpRight, CalendarDays } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF, EMAIL, LINKS, SERVICE_SUMMARIES } from "../contentCore";
import { Link } from "../lib/router";
import { CONSENT_OPEN_EVENT } from "../lib/consent";
import { Logo } from "./Logo";

function LinkedInIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
      <path d="M6.94 8.5H3.56V19.5H6.94V8.5ZM5.25 3.5C4.14 3.5 3.25 4.39 3.25 5.5C3.25 6.6 4.14 7.5 5.25 7.5C6.35 7.5 7.25 6.6 7.25 5.5C7.25 4.39 6.35 3.5 5.25 3.5ZM20.44 13.02C20.44 9.88 18.76 8.22 16.08 8.22C14.27 8.22 13.34 9.21 12.87 9.95V8.5H9.5C9.55 9.48 9.5 19.5 9.5 19.5H12.87V13.36C12.87 13.02 12.9 12.69 13 12.45C13.27 11.78 13.88 11.09 14.92 11.09C16.26 11.09 16.8 12.11 16.8 13.6V19.5H20.17V13.02H20.44Z" />
    </svg>
  );
}

function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" className="h-3.5 w-3.5 fill-current" aria-hidden="true">
      <path d="M12 2C6.48 2 2 6.58 2 12.23C2 16.75 4.87 20.58 8.84 21.93C9.34 22.02 9.52 21.71 9.52 21.44C9.52 21.2 9.51 20.39 9.51 19.53C7 20.09 6.35 18.43 6.15 17.85C6.04 17.56 5.55 16.67 5.12 16.43C4.77 16.24 4.27 15.77 5.11 15.76C5.9 15.75 6.47 16.5 6.66 16.81C7.57 18.37 9.02 17.93 9.6 17.66C9.69 16.99 9.95 16.54 10.24 16.28C8.01 16.02 5.68 15.14 5.68 11.24C5.68 10.13 6.07 9.21 6.71 8.5C6.61 8.24 6.26 7.19 6.81 5.79C6.81 5.79 7.65 5.52 9.56 6.84C10.36 6.61 11.21 6.5 12.06 6.5C12.91 6.5 13.76 6.61 14.56 6.84C16.47 5.51 17.31 5.79 17.31 5.79C17.86 7.19 17.51 8.24 17.41 8.5C18.05 9.21 18.44 10.12 18.44 11.24C18.44 15.15 16.1 16.02 13.87 16.28C14.24 16.6 14.56 17.22 14.56 18.18C14.56 19.56 14.55 20.67 14.55 21.44C14.55 21.71 14.73 22.03 15.23 21.93C19.2 20.58 22.06 16.75 22.06 12.23C22.06 6.58 17.52 2 12 2Z" />
    </svg>
  );
}

const CONNECT_LINKS = [
  {
    label: "LinkedIn",
    href: LINKS.linkedin,
    iconBg: "from-[#0a66c2] via-[#0077e6] to-[#38bdf8]",
    iconGlow: "shadow-[0_6px_14px_-4px_rgba(0,119,230,0.5)]",
    Icon: LinkedInIcon,
  },
  {
    label: "GitHub",
    href: LINKS.github,
    iconBg: "from-[#133f8e] via-[#0d2d6b] to-[#091f4e]",
    iconGlow: "shadow-[0_6px_14px_-4px_rgba(13,45,107,0.48)]",
    Icon: GitHubIcon,
  },
  {
    label: "Calendly",
    href: BOOK_HREF,
    external: BOOK_EXTERNAL,
    iconBg: "from-[#0066e6] via-[#0ea5e9] to-[#2dd4bf]",
    iconGlow: "shadow-[0_6px_14px_-4px_rgba(14,165,233,0.5)]",
    Icon: () => <CalendarDays className="h-3.5 w-3.5" aria-hidden="true" />,
  },
];

export function Footer() {
  return (
    <footer className="border-t border-rule bg-paper text-ink">
      <div className="mx-auto max-w-7xl px-5 pb-28 pt-12 sm:px-8 sm:pb-24 sm:pt-14">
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
              Principal-led AI &amp; n8n automation, knowledge bases, customer support operations,
              fast React websites and technical SEO &amp; GEO.
            </p>
          </div>

          <nav aria-label="Studio" className="min-w-0">
            <p className="eyebrow mb-4 text-cobalt">Studio</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link className="hover:text-cobalt" to="/services">Services</Link></li>
              <li><Link className="hover:text-cobalt" to="/work">Work</Link></li>
              <li><Link className="hover:text-cobalt" to="/ai-lab">AI Lab</Link></li>
              <li><Link className="hover:text-cobalt" to="/radar">Weekly Radar</Link></li>
              <li><Link className="hover:text-cobalt" to="/about">About</Link></li>
              <li><Link className="hover:text-cobalt" to="/contact">Contact</Link></li>
            </ul>
          </nav>

          <nav aria-label="Services" className="min-w-0">
            <p className="eyebrow mb-4 text-cobalt">Services</p>
            <ul className="space-y-2.5 text-sm">
              <li><Link className="font-medium hover:text-cobalt" to="/services">All services</Link></li>
              {SERVICE_SUMMARIES.map((s) => (
                <li key={s.id}>
                  <Link className="hover:text-cobalt" to={s.path}>{s.title}</Link>
                </li>
              ))}
            </ul>
          </nav>

          <nav aria-label="Connect" className="min-w-0">
            <p className="eyebrow mb-4 text-cobalt">Connect</p>
            <ul className="space-y-2.5 text-sm">
              {CONNECT_LINKS.map(({ label, href, external = true, iconBg, iconGlow, Icon }) => (
                <li key={label}>
                  <a
                    href={href}
                    {...(external ? { target: "_blank", rel: "noopener noreferrer" } : {})}
                    className="group inline-flex items-center gap-2.5 rounded-xl border border-transparent py-0.5 pr-2 font-medium text-ink/90 transition hover:text-cobalt"
                  >
                    <span
                      className={`inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-gradient-to-br ${iconBg} ${iconGlow} text-white ring-1 ring-inset ring-white/25 transition-transform duration-200 group-hover:scale-105`}
                    >
                      <Icon />
                    </span>
                    <span>{label}</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-cobalt" />
                  </a>
                </li>
              ))}
            </ul>
          </nav>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-2 pt-6 text-xs">
          <Link className="text-muted hover:text-cobalt" to="/privacy">
            Privacy Policy
          </Link>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new Event(CONSENT_OPEN_EVENT))}
            className="cursor-pointer text-muted hover:text-cobalt"
          >
            Cookie settings
          </button>
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3 pt-6 text-xs text-muted">
          <p>© 2026 pixelflow. All rights reserved.</p>
          <button
            type="button"
            onClick={() => {
              const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
              window.scrollTo({ top: 0, behavior: reduced ? "auto" : "smooth" });
            }}
            className="cursor-pointer rounded-full border border-rule bg-white px-3.5 py-2 font-mono text-[11px] font-semibold text-ink/85 transition hover:border-cobalt hover:text-cobalt sm:mr-20"
          >
            Back to top ↑
          </button>
        </div>
      </div>
    </footer>
  );
}
