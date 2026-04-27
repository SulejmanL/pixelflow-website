import { useState } from "react";
import { motion } from "framer-motion";
import { Send, MessageSquare, Globe, Mail, MapPin } from "lucide-react";
import { GlassCard } from "../components/ui/GlassCard";

export const Contact = () => {
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    company: "",
    message: "",
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    console.log("Form submitted:", formData);
    // Add submission logic here
  };

  return (
    <div className="pt-32 pb-40 px-6 max-w-7xl mx-auto relative z-10">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8 }}
        className="mb-32"
      >
        <h1 className="text-6xl md:text-8xl font-black text-white mb-10 tracking-tighter">
          Initialize <span className="text-primary italic">Contact.</span>
        </h1>
        <p className="text-xl md:text-2xl text-slate-400 font-medium max-w-3xl leading-relaxed">
          Ready to evolve your digital neural network? Our team in Serbia is ready to build your next competitive advantage.
        </p>
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-20">
        {/* Contact Form */}
        <div className="relative group">
          <div className="absolute -inset-4 bg-gradient-to-r from-primary/20 to-secondary/20 rounded-[3rem] blur-3xl opacity-0 group-hover:opacity-40 transition-opacity" />
          <GlassCard className="p-12 border-white/5 relative z-10">
             <form onSubmit={handleSubmit} className="space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Full Name</label>
                      <input 
                        type="text" 
                        placeholder="John Doe"
                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-primary transition-all font-medium"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                      />
                   </div>
                   <div className="space-y-3">
                      <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Email Address</label>
                      <input 
                        type="email" 
                        placeholder="john@example.com"
                        className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-primary transition-all font-medium"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                      />
                   </div>
                </div>
                
                <div className="space-y-3">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Company / Project Name</label>
                   <input 
                     type="text" 
                     placeholder="TechCorp AI"
                     className="w-full bg-white/[0.03] border border-white/10 rounded-2xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-primary transition-all font-medium"
                     value={formData.company}
                     onChange={(e) => setFormData({ ...formData, company: e.target.value })}
                   />
                </div>

                <div className="space-y-3">
                   <label className="text-[10px] font-black text-slate-400 uppercase tracking-widest ml-4">Message / Requirements</label>
                   <textarea 
                     rows={6}
                     placeholder="Tell us about your digital goals..."
                     className="w-full bg-white/[0.03] border border-white/10 rounded-3xl px-6 py-4 text-white placeholder:text-white/20 focus:outline-none focus:border-primary transition-all font-medium resize-none"
                     value={formData.message}
                     onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                   />
                </div>

                <button 
                  type="submit"
                  className="w-full py-6 bg-primary text-white rounded-full font-black text-lg uppercase tracking-widest shadow-2xl hover:scale-[1.02] active:scale-[0.98] transition-all flex items-center justify-center gap-4"
                >
                   Finalize Inquiry <Send className="w-5 h-5" />
                </button>
             </form>
          </GlassCard>
        </div>

        {/* Info Sidebar */}
        <div className="space-y-16">
           <div className="space-y-12">
              <h2 className="text-3xl font-black text-white tracking-tight">Evolve with Pixelflow</h2>
              <p className="text-slate-400 text-lg leading-relaxed font-medium">
                 We respond to all high-fidelity inquiries within 24 hours. Let's outline your digital evolution together.
              </p>
           </div>

           <div className="space-y-10">
              <div className="flex items-center gap-6 group">
                 <div className="w-14 h-14 bg-primary/10 border border-primary/20 rounded-2xl flex items-center justify-center group-hover:bg-primary group-hover:scale-110 transition-all duration-500">
                    <Mail className="w-6 h-6 text-primary group-hover:text-white" />
                 </div>
                 <div>
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Email</h4>
                    <p className="text-xl font-bold text-white tracking-tight uppercase">hello@pixelflow.cloud</p>
                 </div>
              </div>

               <div className="flex items-center gap-6 group">
                 <div className="w-14 h-14 bg-secondary/10 border border-secondary/20 rounded-2xl flex items-center justify-center group-hover:bg-secondary group-hover:scale-110 transition-all duration-500">
                    <Globe className="w-6 h-6 text-secondary group-hover:text-white" />
                 </div>
                 <div>
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Global Scope</h4>
                    <p className="text-xl font-bold text-white tracking-tight uppercase">serving worldwide</p>
                 </div>
              </div>

               <div className="flex items-center gap-6 group text-primary italic">
                 <div className="w-14 h-14 bg-primary/5 border border-primary/10 rounded-2xl flex items-center justify-center">
                    <MapPin className="w-6 h-6 text-primary" />
                 </div>
                 <div>
                    <h4 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-1">Headquarters</h4>
                    <p className="text-xl font-bold text-white tracking-tight uppercase">Serbia, Balkans</p>
                 </div>
              </div>
           </div>

           <div className="p-12 bg-white/[0.02] border border-white/5 rounded-3xl space-y-6 relative overflow-hidden">
              <div className="absolute top-0 right-0 w-24 h-24 bg-primary/5 rounded-full blur-2xl" />
              <h4 className="text-white font-black uppercase text-sm tracking-widest flex items-center gap-3"><MessageSquare className="w-5 h-5 text-primary" /> Why Pixelflow?</h4>
              <p className="text-slate-400 font-medium leading-relaxed italic">
                 "We don't just build software. We build the future of human-machine interaction, starting from the heart of Serbian innovation."
              </p>
           </div>
        </div>
      </div>
    </div>
  );
};
