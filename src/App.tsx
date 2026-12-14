import { lazy, Suspense } from "react";
import { Nav } from "./components/Nav";
import { Hero } from "./components/Hero";
import { Services } from "./components/Services";

const AudienceStrip = lazy(() =>
  import("./components/Work").then((m) => ({ default: m.AudienceStrip })),
);
const Work = lazy(() => import("./components/Work").then((m) => ({ default: m.Work })));
const About = lazy(() => import("./components/About").then((m) => ({ default: m.About })));
const Contact = lazy(() => import("./components/Contact").then((m) => ({ default: m.Contact })));
const Footer = lazy(() => import("./components/Footer").then((m) => ({ default: m.Footer })));

export default function App() {
  return (
    <>
      <a
        href="#services"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[60] focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-white"
      >
        Skip to content
      </a>
      <Nav />
      <main>
        <Hero />
        <Suspense fallback={null}>
          <AudienceStrip />
        </Suspense>
        <Services />
        <Suspense fallback={null}>
          <Work />
          <About />
          <Contact />
        </Suspense>
      </main>
      <Suspense fallback={null}>
        <Footer />
      </Suspense>
    </>
  );
}
