import { lazy, Suspense, useEffect } from "react";
import { Nav } from "./components/Nav";
import { Footer } from "./components/Footer";
import { HomePage } from "./pages/HomePage";
import { SERVICES } from "./content";
import { RouterProvider, useRouter } from "./lib/router";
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

function RouteMeta({ title, description, path }: { title: string; description: string; path: string }) {
  useEffect(() => {
    document.title = title;
    const meta = document.querySelector('meta[name="description"]');
    if (meta) meta.setAttribute("content", description);
    const canonical = document.querySelector('link[rel="canonical"]');
    if (canonical) {
      canonical.setAttribute("href", `https://pixelflow.cloud${path === "/" ? "/" : path}`);
    }
  }, [title, description, path]);
  return null;
}

function PageView() {
  const { path } = useRouter();
  const matchedService = SERVICES.find((s) => s.path === path);

  if (matchedService) {
    return (
      <>
        <RouteMeta
          path={matchedService.path}
          title={`${matchedService.title} | Pixelflow`}
          description={`${matchedService.pitch} ${matchedService.intro}`}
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
          title="Services | Pixelflow"
          description="Explore Pixelflow's five core services: AI Automations, Web Design, Knowledge Base Systems, CS Operations and Foundational SEO."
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
          title="AI Lab | Live Done-For-You AI Demos | Pixelflow"
          description="Try Pixelflow's done-for-you AI systems live: AI Reels, product photo to ad pack, and recording to help center article. We build, connect and run them for you."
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
          title="Weekly Radar | AI, Automation & Search Updates | Pixelflow"
          description="A weekly brief on AI, automation, Google Search and support tooling changes that matter to SaaS and ops teams, with practical takes and source links."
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
          title="Work & Testimonials | Pixelflow"
          description="Real automation, knowledge base, web and support operations systems shipped by Pixelflow."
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
          title="About | Pixelflow"
          description="Meet Sulejman Leković and the practical, verifiable process behind Pixelflow."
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
          title="Contact | Pixelflow"
          description="Book a 30-minute discovery call or send a message to Pixelflow."
        />
        <Suspense fallback={<div className="min-h-[60vh]" />}>
          <ContactPage />
        </Suspense>
      </>
    );
  }

  return (
    <>
      <RouteMeta
        path="/"
        title="Pixelflow | AI Automation, Web Design, Knowledge Base & CS Operations"
        description="Pixelflow is an AI automation, web design, knowledge base, customer support operations and foundational SEO studio for SaaS teams and growing businesses."
      />
      <HomePage />
    </>
  );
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
    </RouterProvider>
  );
}
