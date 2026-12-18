import { useEffect, type ReactNode } from "react";
import { ArrowUpRight, X, type LucideIcon } from "lucide-react";
import { BOOK_EXTERNAL, BOOK_HREF } from "../content";

type Props = {
  titleId: string;
  title: string;
  subtitle: string;
  icon: LucideIcon;
  footerText: string;
  onClose: () => void;
  children: ReactNode;
};

/** Shared frame for the AI Lab demo modals (header, scroll body, conversion footer). */
export function LabModalShell({ titleId, title, subtitle, icon: Icon, footerText, onClose, children }: Props) {
  useEffect(() => {
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [onClose]);

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-obsidian/75 p-0 backdrop-blur-md sm:p-5"
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="flex h-[100dvh] w-full flex-col overflow-hidden bg-paper text-ink shadow-2xl sm:h-auto sm:max-h-[92vh] sm:max-w-3xl sm:rounded-3xl sm:border sm:border-rule">
        <div className="flex items-center justify-between gap-3 border-b border-white/10 bg-navy px-5 py-4 text-white">
          <div className="flex items-center gap-3">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-cobalt/25 text-blue-300">
              <Icon className="h-4 w-4" />
            </span>
            <div>
              <h3 id={titleId} className="text-base font-semibold tracking-tight">
                {title}
              </h3>
              <p className="text-xs text-slate-300">{subtitle}</p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close demo"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl text-slate-300 transition hover:bg-white/10 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-5 sm:p-6">{children}</div>

        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-rule bg-paper-2 py-3 pl-5 pr-20 text-xs sm:px-5">
          <span className="text-muted">{footerText}</span>
          <a
            href={BOOK_HREF}
            {...(BOOK_EXTERNAL ? { target: "_blank", rel: "noopener noreferrer" } : {})}
            onClick={onClose}
            className="inline-flex items-center gap-1 font-semibold text-cobalt hover:underline"
          >
            Book a 30-min call <ArrowUpRight className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
