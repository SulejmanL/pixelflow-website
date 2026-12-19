import { useEffect } from "react";

function setMetaAttr(selector: string, attr: string, value: string) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

export function RouteMeta({
  title,
  description,
  path,
  noindex = false,
}: {
  title: string;
  description: string;
  path: string;
  noindex?: boolean;
}) {
  useEffect(() => {
    const url = `https://pixelflow.cloud${path === "/" ? "/" : path}`;
    document.title = title;
    setMetaAttr('meta[name="description"]', "content", description);
    setMetaAttr('link[rel="canonical"]', "href", url);
    setMetaAttr('meta[property="og:title"]', "content", title);
    setMetaAttr('meta[property="og:description"]', "content", description);
    setMetaAttr('meta[property="og:url"]', "content", url);
    setMetaAttr('meta[name="twitter:title"]', "content", title);
    setMetaAttr('meta[name="twitter:description"]', "content", description);

    // Remove build-time route schema if user navigates client-side to a different route
    const prerenderSchema = document.getElementById("prerender-route-schema");
    if (prerenderSchema && prerenderSchema.getAttribute("data-path") !== path) {
      prerenderSchema.remove();
    }

    let robots = document.querySelector('meta[name="robots"]');
    if (noindex) {
      if (!robots) {
        robots = document.createElement("meta");
        robots.setAttribute("name", "robots");
        document.head.appendChild(robots);
      }
      robots.setAttribute("content", "noindex, nofollow");
    } else if (robots) {
      robots.remove();
    }
  }, [title, description, path, noindex]);
  return null;
}
