import { useEffect, useState } from "react";
import { CONSENT_OPEN_EVENT, getConsent, setConsent } from "../lib/consent";
import { Link } from "../lib/router";

export function CookieBanner() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      if (getConsent() === null) setOpen(true);
    }, 1200);
    const reopen = () => setOpen(true);
    window.addEventListener(CONSENT_OPEN_EVENT, reopen);
    return () => {
      window.clearTimeout(timer);
      window.removeEventListener(CONSENT_OPEN_EVENT, reopen);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open]);

  if (!open) return null;

  const choose = (value: "granted" | "denied") => {
    setConsent(value);
    setOpen(false);
  };

  return (
    <div
      role="dialog"
      aria-label="Cookie preferences"
      className="fixed bottom-4 left-4 right-20 z-[45] rounded-2xl border border-rule bg-white p-4 text-ink shadow-xl sm:right-auto sm:max-w-md"
    >
      <p className="text-sm leading-relaxed">
        We use Google Analytics cookies to understand how the site is used. They are off unless you
        accept. See our{" "}
        <Link to="/privacy" className="font-semibold text-cobalt-deep underline underline-offset-2">
          Privacy Policy
        </Link>
        .
      </p>
      <div className="mt-3 flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => choose("granted")}
          className="cursor-pointer rounded-full bg-cobalt-deep px-4 py-2 text-sm font-semibold text-white transition hover:bg-ink"
        >
          Accept analytics
        </button>
        <button
          type="button"
          onClick={() => choose("denied")}
          className="cursor-pointer rounded-full border border-rule bg-white px-4 py-2 text-sm font-semibold text-ink transition hover:border-cobalt-deep"
        >
          Decline
        </button>
      </div>
    </div>
  );
}
