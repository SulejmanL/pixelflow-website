import { motion } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { GlassCard } from "../components/ui/GlassCard";

const projects = [
  {
    title: "WanderCheap SlackBot",
    type: "AI Automation",
    desc: "A neural pipeline that monitors flight data and sends automated alerts via Slack.",
    tech: "n8n, Gemini AI, Slack SDK",
    image: "https://images.unsplash.com/photo-1549144464-3238127339d0?auto=format&fit=crop&q=80",
    link: "#"
  },
  {
    title: "Neural Portfolio Engine",
    type: "Web Design",
    desc: "A high-fidelity project portal with interactive 3D elements and liquid animations.",
    tech: "React 19, Spline, Tailwind v4",
    image: "https://images.unsplash.com/photo-1550751827-4bd374c3f58b?auto=format&fit=crop&q=80",
    link: "#"
  },
  {
    title: "Reporting AI Ecosystem",
    type: "AI Automation",
    desc: "Automated business insights generation across multi-channel CRM data.",
    tech: "n8n, Python, Google Sheets",
    image: "https://images.unsplash.com/photo-1551288049-bb8c803er9a?auto=format&fit=crop&q=80",
    link: "#"
  }
];

export const Portfolio = () => {
  return (
    <div className="pt-32 pb-40 px-6 max-w-7xl mx-auto relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-32"
      >
        <h1 className="text-6xl md:text-8xl font-black text-white mb-10 tracking-tighter">
          Our <span className="text-primary italic">Proof.</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-3xl leading-relaxed">
          Explore our successful deployments of AI and high-fidelity web experiences. We build for performance, conversion, and scalability.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-12">
        {projects.map((project) => (
          <GlassCard key={project.title} className="group overflow-hidden border-white/5 p-0">
             <div className="aspect-video relative overflow-hidden">
                <img src={project.image} alt={project.title} className="w-full h-full object-cover grayscale group-hover:grayscale-0 group-hover:scale-110 transition-all duration-1000" />
                <div className="absolute top-4 left-4 flex gap-2">
                   <div className="px-3 py-1 bg-black/50 backdrop-blur-md rounded-full text-[10px] font-bold text-primary uppercase tracking-widest border border-primary/20">
                      {project.type}
                   </div>
                </div>
             </div>
             
             <div className="p-8">
                <h3 className="text-2xl font-black text-white mb-4 tracking-tight uppercase">{project.title}</h3>
                <p className="text-slate-400 font-medium text-sm mb-8 leading-relaxed">
                  {project.desc}
                </p>
                <div className="flex gap-4 mb-8 opacity-40 grayscale group-hover:opacity-100 group-hover:grayscale-0 transition-all">
                   <span className="text-[10px] font-black text-white uppercase tracking-tighter">{project.tech}</span>
                </div>
                <button className="flex items-center gap-2 text-primary font-black uppercase tracking-widest text-xs group-hover:gap-4 transition-all">
                   View Case Study <ArrowRight className="w-4 h-4" />
                </button>
             </div>
          </GlassCard>
        ))}
      </div>

       <div className="mt-40 p-20 bg-primary/5 rounded-[3rem] border border-primary/10 relative overflow-hidden group">
          <div className="absolute top-0 right-0 w-80 h-80 bg-primary/10 rounded-full blur-[100px] -translate-y-1/2 translate-x-1/2 group-hover:bg-primary/20 transition-all duration-1000" />
          <div className="relative z-10 flex flex-col md:flex-row items-center justify-between gap-12 text-center md:text-left">
             <div className="max-w-xl">
                <h2 className="text-3xl md:text-4xl font-black text-white mb-6 tracking-tight">Got a complex problem?</h2>
                <p className="text-slate-400 text-lg font-medium">
                  We specialize in building solutions that other agencies find impossible. Let's build your next competitive advantage.
                </p>
             </div>
             <button className="px-12 py-5 bg-primary text-white rounded-full font-black text-lg uppercase tracking-widest shadow-2xl hover:scale-105 transition-all">
                Start Blueprinting
             </button>
          </div>
       </div>
    </div>
  );
};
