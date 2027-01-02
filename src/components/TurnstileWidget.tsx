import { useEffect, useRef, useState, useSyncExternalStore } from "react";

const emptySubscribe = () => () => {};

const SITE_KEY = "0x4AAAAAAG0jmWULcDo6PN9w";
// Cloudflare's public "always passes" key so the widget renders during local development.
const LOCAL_TEST_KEY = "1x00000000000000000000AA";
const SRC = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";

type TurnstileApi = {
  render: (
    el: HTMLElement,
    opts: {
      sitekey: string;
      callback: (token: string) => void;
      "expired-callback": () => void;
      "error-callback": () => void;
      theme?: "light" | "dark" | "auto";
      size?: "normal" | "flexible" | "compact";
    },
  ) => string;
  reset: (id?: string) => void;
  remove: (id?: string) => void;
};

declare global {
  interface Window {
    turnstile?: TurnstileApi;
  }
}

let loader: Promise<void> | null = null;
function loadTurnstile(): Promise<void> {
  if (window.turnstile) return Promise.resolve();
  if (!loader) {
    loader = new Promise<void>((resolve, reject) => {
      const s = document.createElement("script");
      s.src = SRC;
      s.async = true;
      s.onload = () => resolve();
      s.onerror = () => {
        loader = null;
        reject(new Error("turnstile"));
      };
      document.head.appendChild(s);
    });
  }
  return loader;
}

/** Cloudflare Turnstile checkbox. Calls onToken("") when the token expires or must be re-issued. */
export function TurnstileWidget({
  onToken,
  resetSignal = 0,
}: {
  onToken: (token: string) => void;
  resetSignal?: number;
}) {
  const box = useRef<HTMLDivElement>(null);
  const widgetId = useRef<string | undefined>(undefined);
  const cb = useRef(onToken);
  const [failed, setFailed] = useState(false);
  const isLocal = useSyncExternalStore(
    emptySubscribe,
    () => ["localhost", "127.0.0.1"].includes(window.location.hostname),
    () => false,
  );

  useEffect(() => {
    cb.current = onToken;
  }, [onToken]);

  useEffect(() => {
    let cancelled = false;
    const isLocal = ["localhost", "127.0.0.1"].includes(window.location.hostname);
    let currentSize: "compact" | "flexible" | null = null;

    const mountWidget = () => {
      if (cancelled || !box.current || !window.turnstile) return;
      const nextSize: "compact" | "flexible" =
        box.current.clientWidth > 0 && box.current.clientWidth < 300 ? "compact" : "flexible";
      if (currentSize === nextSize && widgetId.current) return;

      if (widgetId.current) {
        try {
          window.turnstile.remove(widgetId.current);
        } catch {
          /* ignore */
        }
        widgetId.current = undefined;
      }

      currentSize = nextSize;
      widgetId.current = window.turnstile.render(box.current, {
        sitekey: isLocal ? LOCAL_TEST_KEY : SITE_KEY,
        theme: "light",
        size: nextSize,
        callback: (t) => cb.current(t),
        "expired-callback": () => cb.current(""),
        "error-callback": () => cb.current(""),
      });
    };

    const ro = new ResizeObserver(() => {
      if (window.turnstile && box.current) mountWidget();
    });
    if (box.current) ro.observe(box.current);

    loadTurnstile()
      .then(() => {
        mountWidget();
      })
      .catch(() => {
        if (!cancelled) setFailed(true);
      });
    return () => {
      cancelled = true;
      ro.disconnect();
      if (widgetId.current && window.turnstile) {
        try {
          window.turnstile.remove(widgetId.current);
        } catch {
          /* widget already removed */
        }
      }
      widgetId.current = undefined;
    };
  }, []);

  useEffect(() => {
    if (resetSignal === 0) return;
    if (widgetId.current && window.turnstile) {
      try {
        window.turnstile.reset(widgetId.current);
      } catch {
        /* ignore */
      }
    }
    cb.current("");
  }, [resetSignal]);

  return (
    <div className="rounded-2xl border border-rule bg-paper/70 px-4 py-3.5">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
        <span className="font-mono text-[10px] font-semibold tracking-wider text-cobalt uppercase">
          Security verification
        </span>
        {isLocal && (
          <span className="rounded-full border border-cobalt/20 bg-cobalt/10 px-2 py-0.5 font-mono text-[10px] font-medium text-cobalt">
            Localhost test key
          </span>
        )}
      </div>
      <div ref={box} className="w-full max-w-full overflow-hidden pt-0.5" />
      {isLocal && (
        <p className="mt-3 text-[11px] leading-snug text-muted">
          Cloudflare shows the &ldquo;For testing only&rdquo; banner on localhost; on{" "}
          <span className="font-medium text-ink">pixelflow.cloud</span> it renders cleanly with the
          production key.
        </p>
      )}
      {failed && (
        <p className="mt-2.5 text-xs text-muted">
          Security check could not load. Disable ad blockers for this page and reload.
        </p>
      )}
    </div>
  );
}
