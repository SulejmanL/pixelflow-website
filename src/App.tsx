import { lazy, Suspense, useEffect } from "react";
import { ArrowRight, Compass, Sparkles } from "lucide-react";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { PageHero } from "./components/PageHero";
import { HomePage } from "./pages/HomePage";
import { SERVICES } from "./content";
import { Link, RouterProvider, useRouter } from "./lib/router";
import { CookieBanner } from "./components/CookieBanner";
import { getRadarBySlug } from "./lib/radar";

const ServicesPage = lazy(() =>
  import("./pages/ServicesPage").then((m) => ({ default: m.ServicesPage })),
);
const ServiceDetailPage = lazy(() =>
  import("./pages/ServiceDetailPage").then((m) => ({ default: m.ServiceDetailPage })),
);
const AILabPage = lazy(() =>
  import("./pages/AILabPage").then((m) => ({ default: m.AILabPage })),
);
const RadarPage = lazy(() =>
  import("./pages/RadarPage").then((m) => ({ default: m.RadarPage })),
);
const RadarIssuePage = lazy(() =>
  import("./pages/RadarPage").then((m) => ({ default: m.RadarIssuePage })),
);
const WorkPage = lazy(() =>
  import("./pages/SectionPages").then((m) => ({ default: m.WorkPage })),
);
const AboutPage = lazy(() =>
  import("./pages/SectionPages").then((m) => ({ default: m.AboutPage })),
);
const ContactPage = lazy(() =>
  import("./pages/SectionPages").then((m) => ({ default: m.ContactPage })),
);
const PrivacyPage = lazy(() =>
  import("./pages/PrivacyPage").then((m) => ({ default: m.PrivacyPage })),
);

function setMetaAttr(selector: string, attr: string, value: string) {
  const el = document.querySelector(selector);
  if (el) el.setAttribute(attr, value);
}

function RouteMeta({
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

function NotFoundPage({ path }: { path: string }) {
  return (
    <>
      <RouteMeta
        path={path}
        title="Page Not Found (404) | Pixelflow"
        description="The page you requested could not be found. Explore Pixelflow's AI automation, knowledge base migration, customer support operations and web design services."
        noindex
      />
      <PageHero
        eyebrow="Error 404 · Route not found"
        title={
          <h1 className="display max-w-3xl text-4xl text-ink sm:text-6xl">
            This route doesn&apos;t <span className="accent-serif">exist</span>
          </h1>
        }
        lead="The link may have moved or the URL was mistyped."
        description="Jump back to the homepage, inspect our five core technical services, or test a live engine inside the AI Lab."
        actions={
          <>
            <Link to="/" className="btn btn-primary">
              <Compass className="h-4 w-4" /> Back to homepage
            </Link>
            <Link to="/services" className="btn btn-ghost">
              Explore services <ArrowRight className="h-4 w-4 text-cobalt-deep" />
            </Link>
            <Link to="/ai-lab" className="btn btn-ghost">
              <Sparkles className="h-4 w-4 text-cobalt-deep" /> Try the AI Lab
            </Link>
          </>
        }
      />
    </>
  );
}

function PageView() {
  const { path } = useRouter();

  if (path === "/") {
    return (
      <>
        <RouteMeta
          path="/"
          title="Pixelflow | AI & n8n Automation, Knowledge Base & Support Ops"
          description="Principal-led studio building n8n & AI workflow automations, knowledge base migrations, customer support operations, fast React websites and technical SEO."
        />
        <HomePage />
      </>
    );
  }

  const matchedService = SERVICES.find(
    (s) => s.path === path || s.legacyPaths?.includes(path),
  );

  if (matchedService) {
    return (
      <>
        <RouteMeta
          path={matchedService.path}
          title={matchedService.seoTitle}
          description={matchedService.seoDescription}
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ServiceDetailPage service={matchedService} />
        </Suspense>
      </>
    );
  }

  if (path === "/services") {
    return (
      <>
        <RouteMeta
          path="/services"
          title="AI Automation, Docs, Support Ops & Web Services | Pixelflow"
          description="Explore Pixelflow's five connected services: n8n & AI automation, knowledge base migration, customer support operations, fast React web design and technical SEO."
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ServicesPage />
        </Suspense>
      </>
    );
  }

  if (path === "/ai-lab") {
    return (
      <>
        <RouteMeta
          path="/ai-lab"
          title="AI Lab: Free AI Reels, Ad Creative & SOP Demos | Pixelflow"
          description="Test Pixelflow's done-for-you AI systems live on your brand: AI 9:16 Reels, product photo to ad pack, and screen recording to Help Center SOP guide."
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <AILabPage />
        </Suspense>
      </>
    );
  }

  if (path === "/radar") {
    return (
      <>
        <RouteMeta
          path="/radar"
          title="Weekly Radar: AI, n8n & Google Search Brief | Pixelflow"
          description="Weekly practical brief on AI agents, n8n workflow automation, Google Search updates and support tooling changes that affect B2B SaaS and ops teams."
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <RadarPage />
        </Suspense>
      </>
    );
  }

  if (path.startsWith("/radar/")) {
    const issue = getRadarBySlug(path.slice("/radar/".length));
    if (issue) {
      return (
        <>
          <RouteMeta path={path} title={`${issue.title} | Pixelflow`} description={issue.description} />
          <Suspense fallback={<div className="min-h-[60vh]" />}>
            <RadarIssuePage issue={issue} />
          </Suspense>
        </>
      );
    }
  }

  if (path === "/work") {
    return (
      <>
        <RouteMeta
          path="/work"
          title="Case Studies: n8n, AI Support & KB Migration Work | Pixelflow"
          description="Real SaaS case studies: ~600-card Guru knowledge base migration, Slack auto-draft bots, ~20 hr/week support automations and live WBR operations dashboards."
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <WorkPage />
        </Suspense>
      </>
    );
  }

  if (path === "/about") {
    return (
      <>
        <RouteMeta
          path="/about"
          title="About Pixelflow & Sulejman Leković | AI & Support Ops Studio"
          description="Meet founder Sulejman Leković and see how Pixelflow builds verifiable n8n automations, knowledge bases, support operations and fast React websites."
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <AboutPage />
        </Suspense>
      </>
    );
  }

  if (path === "/contact") {
    return (
      <>
        <RouteMeta
          path="/contact"
          title="Book an AI & Support Ops Discovery Call | Pixelflow"
          description="Book a free 30-minute architecture call with Sulejman Leković or send a project brief for n8n automation, knowledge base migration, SupportOps or web design."
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ContactPage />
        </Suspense>
      </>
    );
  }

  if (path === "/privacy") {
    return (
      <>
        <RouteMeta
          path="/privacy"
          title="Privacy Policy | Pixelflow"
          description="How pixelflow.cloud handles personal data: contact form, chat assistant, analytics cookies, data sharing, retention and your rights."
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <PrivacyPage />
        </Suspense>
      </>
    );
  }

  return <NotFoundPage path={path} />;
}

export default function App() {
  return (
    <RouterProvider>
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Nav />
      <main id="main-content">
        <PageView />
      </main>
      <Footer />
      <CookieBanner />
    </RouterProvider>
  );
}
