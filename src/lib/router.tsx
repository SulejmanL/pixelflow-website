import {
  createContext,
  useCallback,
  useContext,
  useEffect,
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

  useEffect(() => {
    const canonicalPath = normalizePath(window.location.pathname);
    if (window.location.pathname !== canonicalPath && !(window.location.pathname === "/" && canonicalPath === "/")) {
      const suffix = `${window.location.search}${window.location.hash}`;
      window.history.replaceState({}, "", `${canonicalPath}${suffix}`);
    }

    const onPop = () => {
      setPath(normalizePath(window.location.pathname));
      window.scrollTo({ top: 0, behavior: "instant" as ScrollBehavior });
    };
    window.addEventListener("popstate", onPop);
    return () => window.removeEventListener("popstate", onPop);
  }, []);

  const navigate = useCallback((to: string) => {
    const [rawPath, hash] = to.split("#");
    const targetPath = normalizePath(rawPath || "/");
    const currentPath = normalizePath(window.location.pathname);

    if (targetPath !== currentPath) {
      window.history.pushState({}, "", hash ? `${targetPath}#${hash}` : targetPath);
      setPath(targetPath);
    } else if (hash) {
      window.history.replaceState({}, "", `${targetPath}#${hash}`);
    }

    if (hash) {
      requestAnimationFrame(() => {
        const el = document.getElementById(hash);
        if (el) el.scrollIntoView({ behavior: "smooth" });
      });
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
