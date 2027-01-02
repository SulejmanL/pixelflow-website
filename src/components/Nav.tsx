import { useEffect, useRef, useState } from "react";
import { ArrowUpRight, ChevronDown, Menu, X } from "lucide-react";
import { Logo } from "./Logo";
import { BOOK_EXTERNAL, BOOK_HREF, EMAIL, SERVICE_SUMMARIES } from "../contentCore";
import { Link, useRouter } from "../lib/router";

const TOP_LINKS = [
  { label: "Work", to: "/work" },
  { label: "AI Lab", to: "/ai-lab" },
  { label: "Radar", to: "/radar" },
  { label: "About", to: "/about" },
  { label: "Contact", to: "/contact" },
];

export function Nav() {
  const { path } = useRouter();
  const [open, setOpen] = useState(false);
  const [servicesOpen, setServicesOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const dropdownRef = useRef<HTMLDivElement>(null);

  const isServiceRoute =
    path === "/services" || SERVICE_SUMMARIES.some((s) => s.path === path);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 12);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? "hidden" : "";
    if (open) {
      document.documentElement.dataset.pfMenuOpen = "1";
    } else {
      delete document.documentElement.dataset.pfMenuOpen;
    }
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      delete document.documentElement.dataset.pfMenuOpen;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!servicesOpen) return;
    const onOutside = (e: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(e.target as Node)) {
        setServicesOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setServicesOpen(false);
    };
    document.addEventListener("mousedown", onOutside);
    window.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onOutside);
      window.removeEventListener("keydown", onKey);
    };
  }, [servicesOpen]);

  const closeAll = () => {
    setOpen(false);
    setServicesOpen(false);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-[70] transition-all duration-300 ${
        scrolled || open || servicesOpen
          ? "border-b border-rule/90 bg-paper/95 shadow-[0_10px_28px_-18px_rgba(7,16,36,0.22)] backdrop-blur-xl"
          : "border-b border-transparent bg-paper/80 backdrop-blur-md"
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 sm:h-20 sm:px-8">
        <Link
          to="/"
          aria-label="pixelflow home"
          onClick={closeAll}
          className="group inline-flex items-center"
        >
          <Logo className="text-[1.32rem] sm:text-[1.65rem] transition-transform duration-200 group-hover:scale-[1.02]" />
        </Link>

        <nav className="hidden items-center gap-2 md:flex" aria-label="Primary">
          {/* Services dropdown (doyoueven.ai model) */}
          <div
            ref={dropdownRef}
            className="relative"
            onMouseEnter={() => setServicesOpen(true)}
            onMouseLeave={() => setServicesOpen(false)}
            onBlur={(e) => {
              if (!e.currentTarget.contains(e.relatedTarget as Node | null)) {
                setServicesOpen(false);
              }
            }}
          >
            <button
              type="button"
              onClick={() => setServicesOpen((v) => !v)}
              aria-expanded={servicesOpen}
              className={`inline-flex items-center gap-1.5 rounded-full px-4 py-2 font-sans text-[0.94rem] font-medium tracking-[-0.01em] transition-all ${
                isServiceRoute
                  ? "bg-cobalt/10 font-semibold text-cobalt ring-1 ring-inset ring-cobalt/20"
                  : "text-ink/85 hover:bg-paper-2 hover:text-cobalt"
              }`}
            >
              Services
              <ChevronDown
                className={`h-4 w-4 transition-transform duration-200 ${
                  servicesOpen ? "rotate-180" : ""
                }`}
              />
            </button>

            {servicesOpen && (
              <div className="absolute left-0 top-full w-72 pt-1.5">
                <div className="rounded-2xl border border-rule bg-white p-2 shadow-xl shadow-ink/10">
                  <Link
                    to="/services"
                    onClick={closeAll}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-semibold transition-colors ${
                      path === "/services"
                        ? "bg-paper-2 text-cobalt"
                        : "text-ink hover:bg-paper-2"
                    }`}
                  >
                    <span>All services</span>
                    <ArrowUpRight className="h-3.5 w-3.5 text-muted" />
                  </Link>
                  <div className="my-1.5 h-px bg-rule" />
                  {SERVICE_SUMMARIES.map((s) => (
                    <Link
                      key={s.id}
                      to={s.path}
                      onClick={closeAll}
                      className={`flex items-center gap-3 rounded-xl px-3.5 py-2.5 text-sm transition-colors ${
                        path === s.path
                          ? "bg-paper-2 font-semibold text-cobalt"
                          : "text-ink/85 hover:bg-paper-2 hover:text-ink"
                      }`}
                    >
                      <span className="font-mono text-[11px] font-medium text-cobalt">
                        {s.num}
                      </span>
                      <span>{s.title}</span>
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </div>

          {TOP_LINKS.map((item) => {
            const isCurrent = path === item.to || (item.to === "/radar" && path.startsWith("/radar/"));
            return (
              <Link
                key={item.to}
                to={item.to}
                aria-current={isCurrent ? "page" : undefined}
                onClick={closeAll}
                className={`rounded-full px-4 py-2 font-sans text-[0.94rem] font-medium tracking-[-0.01em] transition-all ${
                  isCurrent
                    ? "bg-cobalt/10 font-semibold text-cobalt ring-1 ring-inset ring-cobalt/20"
                    : "text-ink/85 hover:bg-paper-2 hover:text-cobalt"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <a
            href={BOOK_HREF}
            {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            className="group btn btn-brand !px-3 !py-2 text-xs sm:!px-5 sm:!py-2.5 sm:text-sm whitespace-nowrap"
          >
            <span
              className="h-2 w-2 shrink-0 rounded-full bg-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.85)]"
              aria-hidden="true"
            />
            Book a call
            <ArrowUpRight className="hidden h-4 w-4 text-blue-200 transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-white sm:inline-block" />
          </a>
          <button
            type="button"
            className="ml-1 inline-flex h-10 w-10 items-center justify-center rounded-full border border-rule bg-white md:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
            onClick={() => setOpen((v) => !v)}
          >
            {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {open && (
        <nav
          className="max-h-[calc(100dvh-4rem)] overflow-y-auto border-t border-rule bg-paper px-5 pb-24 pt-4 md:hidden"
          aria-label="Mobile"
        >
          <div className="border-b border-rule pb-3">
            <Link
              to="/services"
              onClick={closeAll}
              className={`block py-3 text-xl font-semibold tracking-tight ${
                path === "/services" ? "text-cobalt" : "text-ink"
              }`}
            >
              Services
            </Link>
            <div className="grid grid-cols-1 gap-1 pl-1 pb-2">
              {SERVICE_SUMMARIES.map((s) => (
                <Link
                  key={s.id}
                  to={s.path}
                  onClick={closeAll}
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-sm font-medium ${
                    path === s.path ? "bg-white text-cobalt" : "text-muted hover:text-ink"
                  }`}
                >
                  <span className="font-mono text-xs text-cobalt">{s.num}</span>
                  <span>{s.title}</span>
                </Link>
              ))}
            </div>
          </div>

          {TOP_LINKS.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              onClick={closeAll}
              className={`block border-b border-rule py-4 text-xl font-semibold tracking-tight ${
                path === item.to ? "text-cobalt" : "text-ink"
              }`}
            >
              {item.label}
            </Link>
          ))}

          <div className="mt-6 flex flex-col gap-3">
            <a
              href={BOOK_HREF}
              {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
              onClick={closeAll}
              className="btn btn-primary w-full justify-center"
            >
              Book a discovery call <ArrowUpRight className="h-4 w-4" />
            </a>
            <a
              href={`mailto:${EMAIL}`}
              className="text-center font-mono text-xs text-muted hover:text-ink"
            >
              {EMAIL}
            </a>
          </div>
        </nav>
      )}
    </header>
  );
}
