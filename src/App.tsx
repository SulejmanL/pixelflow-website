import { BrowserRouter as Router, Routes, Route, Link, useLocation } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { NeuralBackground } from "./components/NeuralBackground";
import { SEO } from "./components/SEO";
import { Logo } from "./components/Logo";
import { ChatWidget } from "./components/ChatWidget";
import { Globe, MessageSquare, ArrowRight } from "lucide-react";
import { Home } from "./pages/Home";
import { Services } from "./pages/Services";
import { Portfolio } from "./pages/Portfolio";
import { Contact } from "./pages/Contact";
import "./index.css";

const Navbar = () => {
  const location = useLocation();
  
  return (
    <nav className="fixed top-0 w-full z-50 border-b border-white/5 backdrop-blur-xl bg-surface/30">
      <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3 group">
          <Logo className="w-10 h-10 group-hover:scale-110 transition-transform duration-500" />
          <span className="text-2xl font-black tracking-tighter text-white uppercase italic">PIXEL<span className="text-primary group-hover:text-white transition-colors">FLOW.</span></span>
        </Link>
        
        <div className="hidden md:flex items-center gap-10">
          {[
            { name: "Home", path: "/" },
            { name: "Services", path: "/services" },
            { name: "Portfolio", path: "/portfolio" },
            { name: "Contact", path: "/contact" }
          ].map((item) => (
            <Link
              key={item.name}
              to={item.path}
              className={`text-[10px] font-black uppercase tracking-[0.2em] transition-all hover:text-primary ${
                location.pathname === item.path ? "text-primary" : "text-slate-400"
              }`}
            >
              {item.name}
            </Link>
          ))}
          <Link to="/contact">
            <button className="relative group px-6 py-2">
              <div className="absolute inset-0 bg-primary rounded-full blur-md opacity-20 group-hover:opacity-40 transition-opacity"></div>
              <div className="relative bg-primary text-white border border-primary/20 px-6 py-2 rounded-full text-[10px] font-black uppercase tracking-widest hover:scale-105 active:scale-95 transition-all">
                The Lab
              </div>
            </button>
          </Link>
        </div>
      </div>
    </nav>
  );
};

const Footer = () => (
  <footer id="contact" className="py-32 border-t border-white/5 relative bg-surface/80 backdrop-blur-md">
    <div className="max-w-7xl mx-auto px-6 grid grid-cols-1 md:grid-cols-4 gap-20">
      <div className="md:col-span-2">
        <Link to="/" className="flex items-center gap-3 mb-10">
          <Logo className="w-10 h-10" />
          <span className="text-2xl font-black tracking-tighter text-white uppercase italic">PIXELFLOW.</span>
        </Link>
        <p className="text-slate-400 max-w-md leading-relaxed font-medium mb-12 text-lg">
          Pixelflow is a high-fidelity studio dedicated to evolving the digital neural network of modern businesses through AI and immersive design.
        </p>
        <div className="flex items-center gap-6">
          <a href="#" className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary hover:border-primary transition-all group">
            <Globe className="w-5 h-5 text-slate-400 group-hover:text-white" />
          </a>
          <a href="#" className="w-12 h-12 rounded-2xl bg-white/5 border border-white/10 flex items-center justify-center hover:bg-primary hover:border-primary transition-all group">
            <MessageSquare className="w-5 h-5 text-slate-400 group-hover:text-white" />
          </a>
        </div>
      </div>

      <div>
        <h4 className="text-white font-black text-sm uppercase tracking-[0.2em] mb-10">Exploration</h4>
        <ul className="space-y-5 text-slate-400 text-sm font-bold">
          {["Services", "Portfolio", "Our Process", "Careers", "Work With Us"].map(l => (
            <li key={l}>
              <Link to={`/${l.toLowerCase()}`} className="hover:text-primary transition-colors flex items-center gap-2">
                <ArrowRight className="w-3 h-3" /> {l}
              </Link>
            </li>
          ))}
        </ul>
      </div>

      <div>
        <h4 className="text-white font-black text-sm uppercase tracking-[0.2em] mb-10">HQ Serbia</h4>
        <ul className="space-y-6 text-slate-400 text-sm font-bold">
          <li className="flex items-start gap-4">
            <Globe className="w-5 h-5 text-primary shrink-0" />
            <span>www.pixelflow.cloud</span>
          </li>
          <li className="p-6 bg-primary/5 border border-primary/20 rounded-2xl">
              <p className="text-primary mb-2 uppercase tracking-widest text-[10px] font-black">Project Inquiry</p>
              <p className="text-white text-lg">hello@pixelflow.cloud</p>
          </li>
        </ul>
      </div>
    </div>

    <div className="max-w-7xl mx-auto px-6 pt-20 flex flex-col md:flex-row justify-between items-center gap-6 border-t border-white/5 mt-20 opacity-30 text-[10px] font-black uppercase tracking-[0.3em]">
      <p>© 2026 Pixelflow Agency. All rights reserved.</p>
      <div className="flex gap-10">
        <span className="hover:text-white cursor-help">Digital Neural Network v2.5</span>
        <span className="hover:text-white cursor-help italic">HQ: Serbia</span>
      </div>
    </div>
  </footer>
);

const AppContent = () => {
  const location = useLocation();

  return (
    <div className="relative min-h-screen bg-surface selection:bg-primary/30">
      <SEO 
        title="Pixelflow | Premium AI Automations & Web Design Agency Serbia"
        description="Pixelflow is a high-fidelity studio specializing in web design and AI-driven business automations based in Serbia."
      />
      
      <NeuralBackground />
      <Navbar />

      <main className="relative z-10 pt-20">
        <AnimatePresence mode="wait">
          <motion.div
            key={location.pathname}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.5, ease: "circOut" }}
          >
            <Routes>
              <Route path="/" element={<Home />} />
              <Route path="/services" element={<Services />} />
              <Route path="/portfolio" element={<Portfolio />} />
              <Route path="/contact" element={<Contact />} />
            </Routes>
          </motion.div>
        </AnimatePresence>
      </main>

      <Footer />
      <ChatWidget />
    </div>
  );
};

const App = () => (
  <Router>
    <AppContent />
  </Router>
);

export default App;
