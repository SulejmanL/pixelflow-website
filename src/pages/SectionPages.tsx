import { About } from "../components/About";
import { Contact } from "../components/Contact";
import { Work } from "../components/Work";

export function WorkPage() {
  return (
    <div className="pt-16 sm:pt-20">
      <Work />
    </div>
  );
}

export function AboutPage() {
  return (
    <div className="pt-16 sm:pt-20">
      <About />
    </div>
  );
}

export function ContactPage() {
  return (
    <div className="pt-16 sm:pt-20">
      <Contact />
    </div>
  );
}
