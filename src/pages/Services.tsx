import { motion } from "framer-motion";
import { Cpu, Layout, Zap, Target, Rocket, CheckCircle2, ShieldCheck, Globe } from "lucide-react";

export const Services = () => {
  return (
    <div className="pt-32 pb-40 px-6 max-w-7xl mx-auto relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-32"
      >
        <h1 className="text-6xl md:text-8xl font-black text-white mb-10 tracking-tighter">
          Our <span className="text-primary">Ecosystem</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-3xl leading-relaxed">
          We don't just provide services; we build high-performance digital engines tailored for the next era of business efficiency. Based in Serbia, serving the global market.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-20">
        {/* AI & Automation Deep Dive */}
        <div className="space-y-12">
          <div className="flex items-center gap-6 mb-12">
            <div className="p-4 bg-primary/10 border border-primary/20 rounded-2xl">
              <Cpu className="w-10 h-10 text-primary" />
            </div>
            <h2 className="text-4xl font-bold text-white tracking-tight">AI & Automations</h2>
          </div>
          
          <div className="space-y-8">
             {[
               { title: "n8n Neural Pipelines", desc: "Custom autonomous workflows built with n8n to handle data migration, reporting, and team coordination." },
               { title: "SlackBot Intelligence", desc: "Transform your communication hub into a command center with custom AI-powered Slack integrations." },
               { title: "CRM Scalability", desc: "Automate lead capture, qualification, and follow-up sequences without human intervention." }
             ].map((item, idx) => (
               <motion.div 
                 key={item.title}
                 initial={{ opacity: 0, x: -20 }}
                 whileInView={{ opacity: 1, x: 0 }}
                 transition={{ delay: idx * 0.1 }}
                 className="flex gap-6 items-start p-6 bg-white/[0.02] border border-white/5 rounded-3xl"
               >
                 <Zap className="w-6 h-6 text-primary shrink-0 mt-1" />
                 <div>
                   <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                   <p className="text-slate-400 leading-relaxed font-medium">{item.desc}</p>
                 </div>
               </motion.div>
             ))}
          </div>
        </div>

        {/* Web Design Deep Dive */}
        <div className="space-y-12">
           <div className="flex items-center gap-6 mb-12">
            <div className="p-4 bg-secondary/10 border border-secondary/20 rounded-2xl">
              <Layout className="w-10 h-10 text-secondary" />
            </div>
            <h2 className="text-4xl font-bold text-white tracking-tight">Premium Web Design</h2>
          </div>

          <div className="space-y-8">
             {[
               { title: "High-Fidelity React UX", desc: "State-of-the-art web applications built with React 19 and Tailwind v4 for unparalleled performance." },
               { title: "Interactive 3D Spline", desc: "Immersive 3D environments and product viewers that engage users and drive conversions." },
               { title: "Conversion Architecture", desc: "Scientifically designed layouts that guide users through a seamless journey to lead generation." }
             ].map((item, idx) => (
               <motion.div 
                 key={item.title}
                 initial={{ opacity: 0, x: 20 }}
                 whileInView={{ opacity: 1, x: 0 }}
                 transition={{ delay: idx * 0.1 }}
                 className="flex gap-6 items-start p-6 bg-white/[0.02] border border-white/5 rounded-3xl"
               >
                 <Target className="w-6 h-6 text-secondary shrink-0 mt-1" />
                 <div>
                   <h3 className="text-xl font-bold text-white mb-2">{item.title}</h3>
                   <p className="text-slate-400 leading-relaxed font-medium">{item.desc}</p>
                 </div>
               </motion.div>
             ))}
          </div>
        </div>
      </div>

      {/* Trust Badges */}
      <div className="mt-40 grid grid-cols-2 md:grid-cols-4 gap-10 opacity-30 grayscale hover:grayscale-0 transition-all duration-700">
         <div className="flex flex-col items-center">
            <ShieldCheck className="w-12 h-12 mb-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Secure Architecture</span>
         </div>
         <div className="flex flex-col items-center">
            <Globe className="w-12 h-12 mb-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">Global Scalability</span>
         </div>
         <div className="flex flex-col items-center">
            <CheckCircle2 className="w-12 h-12 mb-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">99% Automation ROI</span>
         </div>
         <div className="flex flex-col items-center">
            <Rocket className="w-12 h-12 mb-4" />
            <span className="text-[10px] font-black uppercase tracking-widest">High-Speed VPC</span>
         </div>
      </div>
    </div>
  );
};
