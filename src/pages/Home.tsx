import { motion } from "framer-motion";
import { ArrowRight, Cpu, Layout, Lightbulb, Zap, Target, Rocket } from "lucide-react";
import { GlowingWave } from "../components/GlowingWave";
import { GlassCard } from "../components/ui/GlassCard";
import { ThreeWave } from "../components/ThreeWave";

export const Home = () => {
  return (
    <div className="relative">
      {/* Hero Section */}
      <section className="min-h-screen flex flex-col items-center justify-center px-6 pt-20 overflow-hidden relative">
        <GlowingWave />
        <ThreeWave />
        
        <div className="text-center max-w-5xl mx-auto relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1, ease: [0.22, 1, 0.36, 1] }}
          >
            <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-primary text-[10px] font-black uppercase tracking-[0.2em] mb-10">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Innovation from Serbia • Impact Worldwide
            </div>
            <h1 className="text-6xl md:text-[7rem] font-black text-white leading-[0.95] mb-10 tracking-tighter">
              Evolving Your <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-primary via-secondary to-accent">
                Digital Presence
              </span>
            </h1>
            <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-3xl mx-auto leading-relaxed mb-14">
              Pixelflow is a high-fidelity studio specializing in <span className="text-white">AI Automations</span> and <span className="text-white">Premium Web Experiences</span>. We bridge the gap between creative design and machine efficiency to scale your business operations globally.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-6 justify-center">
              <button className="group relative px-12 py-5 bg-primary text-white rounded-full font-black text-lg uppercase tracking-widest shadow-2xl hover:shadow-primary/40 hover:-translate-y-1 transition-all flex items-center gap-3">
                Explore Tech <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </button>
              <button className="px-12 py-5 bg-white/5 border border-white/10 text-white rounded-full font-black text-lg uppercase tracking-widest backdrop-blur-md hover:bg-white/10 transition-all">
                The Portfolio
              </button>
            </div>
          </motion.div>
        </div>

        <div className="absolute bottom-10 left-1/2 -translate-x-1/2 opacity-30">
          <div className="w-6 h-10 border-2 border-white/20 rounded-full flex justify-center pt-2">
            <motion.div 
              animate={{ y: [0, 10, 0] }}
              transition={{ duration: 1.5, repeat: Infinity }}
              className="w-1 h-2 bg-primary rounded-full" 
            />
          </div>
        </div>
      </section>

      {/* Services Summary Section */}
      <section className="py-40 px-6 max-w-7xl mx-auto relative z-10">
        <div className="mb-24 flex flex-col md:flex-row md:items-end justify-between gap-8">
          <div className="max-w-2xl">
            <h2 className="text-4xl md:text-6xl font-black text-white mb-8 tracking-tighter">Core Capabilities</h2>
            <p className="text-slate-400 text-lg font-medium leading-relaxed">
              We build autonomous engines that drive growth. Our multidisciplinary team in Serbia leverages state-of-the-art AI technology to transform how businesses operate.
            </p>
          </div>
          <div className="h-px flex-1 bg-gradient-to-r from-primary/50 to-transparent hidden md:block mb-6 ml-12" />
        </div>
        
        <div className="grid grid-cols-1 md:grid-cols-3 gap-10">
          <GlassCard className="border-primary/10 group">
            <div className="w-16 h-16 bg-primary/10 rounded-2xl flex items-center justify-center mb-10 group-hover:scale-110 transition-transform">
              <Cpu className="text-primary w-8 h-8" />
            </div>
            <h3 className="text-3xl font-black text-white mb-6 tracking-tight">AI & Automations</h3>
            <p className="text-slate-400 leading-relaxed mb-10 font-medium">
              Intelligent neural workflows that eliminate operational friction. From custom pipelines to AI integrations, we automate the mundane so you can focus on the mission.
            </p>
            <ul className="space-y-4 mb-10">
              {["Autonomous Sales Pipelines", "Slack Intelligence Ecosystems", "AI-Powered Customer Support"].map(t => (
                <li key={t} className="flex items-center gap-3 text-sm font-bold text-slate-300">
                  <Zap className="w-4 h-4 text-primary" /> {t}
                </li>
              ))}
            </ul>
            <button className="text-primary font-black uppercase tracking-widest text-xs flex items-center gap-2 group-hover:gap-4 transition-all">
              View Solutions <ArrowRight className="w-4 h-4" />
            </button>
          </GlassCard>

          <GlassCard className="border-secondary/10 group" glowColor="rgba(99, 102, 241, 0.3)">
            <div className="w-16 h-16 bg-secondary/10 rounded-2xl flex items-center justify-center mb-10 group-hover:scale-110 transition-transform">
              <Layout className="text-secondary w-8 h-8" />
            </div>
            <h3 className="text-3xl font-black text-white mb-6 tracking-tight">Premium Web Design</h3>
            <p className="text-slate-400 leading-relaxed mb-10 font-medium">
              High-fidelity digital experiences crafted with React, Vite, and Tailwind v4. We prioritize aesthetic excellence and lighting-fast performance.
            </p>
             <ul className="space-y-4 mb-10">
              {["Interactive 3D Environments", "Liquid Animation Systems", "Responsive High-Fidelity UI"].map(t => (
                <li key={t} className="flex items-center gap-3 text-sm font-bold text-slate-300">
                  <Target className="w-4 h-4 text-secondary" /> {t}
                </li>
              ))}
            </ul>
            <button className="text-secondary font-black uppercase tracking-widest text-xs flex items-center gap-2 group-hover:gap-4 transition-all">
              Explore Studio <ArrowRight className="w-4 h-4" />
            </button>
          </GlassCard>

          <GlassCard className="border-accent/10 group" glowColor="rgba(249, 115, 22, 0.3)">
            <div className="w-16 h-16 bg-accent/10 rounded-2xl flex items-center justify-center mb-10 group-hover:scale-110 transition-transform">
              <Lightbulb className="text-accent w-8 h-8" />
            </div>
            <h3 className="text-3xl font-black text-white mb-6 tracking-tight">Strategic Consulting</h3>
            <p className="text-slate-400 leading-relaxed mb-10 font-medium">
              Technical audits and strategy roadmaps to integrate AI into your specific business framework for maximum ROI and scalability.
            </p>
             <ul className="space-y-4 mb-10">
              {["AI Integration Audits", "Scalable Tech Architecture", "Digital Transformation Roadmap"].map(t => (
                <li key={t} className="flex items-center gap-3 text-sm font-bold text-slate-300">
                  <Rocket className="w-4 h-4 text-accent" /> {t}
                </li>
              ))}
            </ul>
            <button className="text-accent font-black uppercase tracking-widest text-xs flex items-center gap-2 group-hover:gap-4 transition-all">
              Get Expert Advice <ArrowRight className="w-4 h-4" />
            </button>
          </GlassCard>
        </div>
      </section>
    </div>
  );
};
