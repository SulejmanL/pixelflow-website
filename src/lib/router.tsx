import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
  type AnchorHTMLAttributes,
  type MouseEvent,
  type ReactNode,
} from "react";

type RouterCtx = {
  path: string;
  navigate: (to: string) => void;
};

const Ctx = createContext<RouterCtx>({ path: "/", navigate: () => {} });

const LEGACY_REDIRECTS: Record<string, string> = {
  "/cs-operations": "/support-operations",
  "/seo": "/technical-seo",
};

function normalizePath(p: string): string {
  const clean = p.split("#")[0].split("?")[0] || "/";
  const trimmed = clean.length > 1 && clean.endsWith("/") ? clean.slice(0, -1) : clean;
  return LEGACY_REDIRECTS[trimmed] ?? trimmed;
}

// eslint-disable-next-line react-refresh/only-export-components
export function scrollToSection(id: string) {
  if (typeof window === "undefined") return;
  const el = document.getElementById(id);
  if (!el) return;
  const headerEl = document.querySelector("header");
  const headerOffset = (headerEl ? headerEl.getBoundingClientRect().height : 72) + 16;
  const top = Math.max(0, el.getBoundingClientRect().top + window.scrollY - headerOffset);
  const prefersReduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
  window.scrollTo({ top, behavior: prefersReduced ? "auto" : "smooth" });
}

export function RouterProvider({
  children,
  initialPath,
}: {
  children: ReactNode;
  initialPath?: string;
}) {
  const [path, setPath] = useState<string>(() =>
    normalizePath(initialPath ?? (typeof window !== "undefined" ? window.location.pathname : "/")),
  );
  const lastPathRef = useRef(path);

  useEffect(() => {
    const canonicalPath = normalizePath(window.location.pathname);
    lastPathRef.current = canonicalPath;
    if (window.location.pathname !== canonicalPath && !(window.location.pathname === "/" && canonicalPath === "/")) {
      const suffix = `${window.location.search}${window.location.hash}`;
      window.history.replaceState({}, "", `${canonicalPath}${suffix}`);
    }

    const initialHash = window.location.hash.replace(/^#/, "");
    if (initialHash) {
      requestAnimationFrame(() => scrollToSection(initialHash));
    }

    const onPop = () => {
      const nextPath = normalizePath(window.location.pathname);
      const pathChanged = nextPath !== lastPathRef.current;
      lastPathRef.current = nextPath;
      setPath(nextPath);

      const hash = window.location.hash.replace(/^#/, "");
      if (hash) {
        requestAnimationFrame(() => scrollToSection(hash));
      } else if (pathChanged) {
        window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
      }
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    const [rawPath, hash] = to.split("#");
    const currentPath = normalizePath(window.location.pathname);
    const targetPath = rawPath ? normalizePath(rawPath) : currentPath;

    if (targetPath !== currentPath) {
      window.history.pushState({}, "", hash ? `${targetPath}#${hash}` : targetPath);
      lastPathRef.current = targetPath;
      setPath(targetPath);
    } else if (hash) {
      window.history.replaceState({}, "", `${targetPath}#${hash}`);
    }

    if (hash) {
      requestAnimationFrame(() => scrollToSection(hash));
    } else {
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    }
  }, []);

  return <Ctx.Provider value={{ path, navigate }}>{children}</Ctx.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useRouter() {
  return useContext(Ctx);
}

type LinkProps = Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "href"> & {
  to: string;
};

export function Link({ to, onClick, ...rest }: LinkProps) {
  const { navigate } = useRouter();
  const handleClick = (e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e);
    if (
      e.defaultPrevented ||
      e.button !== 0 ||
      e.metaKey ||
      e.ctrlKey ||
      e.shiftKey ||
      e.altKey ||
      rest.target === "_blank"
    ) {
      return;
    }
    e.preventDefault();
    navigate(to);
  };
  return <a href={to} onClick={handleClick} {...rest} />;
}
