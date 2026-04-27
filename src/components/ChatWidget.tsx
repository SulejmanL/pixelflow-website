import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Send, Loader2, Paperclip, Smile, Mic, Sparkles } from 'lucide-react';
import { Logo } from './Logo';

interface Message {
  id: string;
  type: 'user' | 'bot';
  text: string;
}

const BotAvatar = () => (
  <div className="w-10 h-10 rounded-full bg-black border border-cyan-500/30 flex items-center justify-center relative shadow-[0_0_15px_rgba(6,182,212,0.4)] shrink-0">
    <Sparkles className="w-5 h-5 text-cyan-400" />
    <div className="absolute -top-1 -right-1 w-3 h-3 bg-cyan-500 rounded-full blur-[2px]" />
  </div>
);

export const ChatWidget: React.FC = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<Message[]>([
    { 
      id: '1', 
      type: 'bot', 
      text: 'Hello! How can I help you evolve your business with AI today?' 
    }
  ]);
  const [inputValue, setInputValue] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [showLeadForm, setShowLeadForm] = useState(false);
  const [leadData, setLeadData] = useState({ email: '', brief: '' });
  
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading, showLeadForm]);

  const handleSend = async (text: string) => {
    if (!text.trim()) return;
    const userMsg: Message = { id: Date.now().toString(), type: 'user', text };
    setMessages(prev => [...prev, userMsg]);
    setInputValue('');
    setIsLoading(true);

    try {
      const lower = text.toLowerCase();
      if (lower.includes('service') || lower.includes('pricing') || lower.includes('integration') || lower.includes('hire')) {
         setTimeout(() => {
           setIsLoading(false);
           setMessages(prev => [...prev, {
             id: (Date.now()+1).toString(),
             type: 'bot',
             text: "Absolutely! To better understand your needs, could you provide your email address?"
           }]);
           setShowLeadForm(true);
         }, 1000);
         return;
      }

      const response = await fetch('https://n8n.srv1528732.hstgr.cloud/webhook/pixelflow-ai-consultant', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: text })
      });

      if (!response.ok) throw new Error('Neural link unstable');
      
      const data = await response.json();
      setMessages(prev => [...prev, {
        id: (Date.now()+1).toString(),
        type: 'bot',
        text: data.output || data[0]?.output || "Message received by neural core."
      }]);
    } catch (error) {
      setMessages(prev => [...prev, {
        id: (Date.now()+1).toString(),
        type: 'bot',
        text: "Neural link offline. Please try again or visit our 'Lab' for direct assistance."
      }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed bottom-8 right-8 z-[100] font-['Outfit']">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            initial={{ opacity: 0, y: 20, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 20, scale: 0.95 }}
            className="mb-6 w-[420px] h-[680px] bg-[#0c0c14]/98 backdrop-blur-3xl border-2 border-cyan-500/50 rounded-[2.5rem] shadow-[0_0_40px_rgba(6,182,212,0.3)] flex flex-col overflow-hidden relative"
          >
            {/* Header */}
            <div className="p-7 flex items-center justify-between border-b border-white/5 bg-white/[0.02]">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 bg-black border border-cyan-500/30 rounded-2xl flex items-center justify-center shadow-[0_0_20px_rgba(6,182,212,0.3)]">
                   <Logo className="w-10 h-10" />
                </div>
                <div>
                   <h3 className="text-xl font-bold text-white tracking-tight leading-none mb-1">Pixelflow AI Consultant</h3>
                   <span className="text-[10px] text-slate-500 font-bold uppercase tracking-widest">Innovation from Serbia</span>
                </div>
              </div>
              <div className="flex items-center gap-6">
                 <div className="w-5 h-5 bg-green-500 rounded-full shadow-[0_0_15px_#22c55e] animate-pulse" />
                 <button onClick={() => setIsOpen(false)}>
                   <X className="w-7 h-7 text-slate-500 hover:text-white transition-colors" />
                 </button>
              </div>
            </div>

            {/* Content Area */}
            <div 
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-6 space-y-8 scrollbar-hide bg-[url('https://www.transparenttextures.com/patterns/carbon-fibre.png')] bg-fixed"
            >
              {messages.map((msg, idx) => (
                <div key={msg.id} className={`flex gap-4 ${msg.type === 'bot' ? 'justify-start' : 'justify-end'}`}>
                  {msg.type === 'bot' && <BotAvatar />}
                  <div className={`max-w-[75%] p-5 rounded-[1.8rem] text-[15px] font-medium leading-relaxed shadow-xl ${
                    msg.type === 'bot' 
                      ? 'bg-gradient-to-br from-cyan-400 to-cyan-700 text-white rounded-tl-none' 
                      : 'bg-gradient-to-br from-purple-500 to-purple-900 text-white rounded-tr-none'
                  }`}>
                    {msg.text}
                  </div>
                </div>
              ))}

              {isLoading && (
                <div className="flex gap-4 items-center">
                  <BotAvatar />
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest animate-pulse">Typing AI...</span>
                </div>
              )}

              {showLeadForm && (
                <div className="flex gap-4 flex-col items-start ml-14">
                  <div className="w-full bg-[#15151e]/90 border border-white/10 p-7 rounded-[2rem] space-y-6 shadow-2xl">
                    <div className="space-y-4">
                       <label className="text-sm font-black text-slate-300 uppercase tracking-widest block">Email Address</label>
                       <input 
                         type="email" 
                         placeholder="your@email.com"
                         className="w-full bg-[#1e1e2d] border border-white/10 rounded-2xl p-4 text-white focus:border-cyan-500 outline-none transition-all placeholder:text-slate-600"
                         value={leadData.email}
                         onChange={(e) => setLeadData({...leadData, email: e.target.value})}
                       />
                    </div>
                    <button 
                      onClick={() => { setShowLeadForm(false); handleSend("Email submitted: " + leadData.email); }}
                      className="w-full bg-cyan-400 h-14 rounded-2xl text-black font-black uppercase tracking-[0.2em] hover:bg-white hover:scale-[1.02] active:scale-95 transition-all shadow-[0_0_20px_rgba(34,211,238,0.4)] flex items-center justify-center"
                    >
                      Next
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Footer */}
            <div className="p-8 bg-black/40 border-t border-white/5">
              <div className="relative flex items-center gap-4 bg-[#1e1e2d]/60 border border-white/10 rounded-3xl p-4 px-6 focus-within:border-cyan-500/50 transition-all">
                <input 
                  type="text"
                  placeholder="Type your message..."
                  className="flex-1 bg-transparent text-white text-sm outline-none placeholder:text-slate-500 placeholder:font-bold"
                  value={inputValue}
                  onChange={(e) => setInputValue(e.target.value)}
                  onKeyPress={(e) => e.key === 'Enter' && handleSend(inputValue)}
                />
                <div className="flex items-center gap-4 text-cyan-500/60">
                   <Paperclip className="w-5 h-5 cursor-pointer hover:text-cyan-400" />
                   <Smile className="w-5 h-5 cursor-pointer hover:text-cyan-400" />
                   <Mic className="w-5 h-5 cursor-pointer hover:text-cyan-400" />
                   <button onClick={() => handleSend(inputValue)} className="p-2 bg-cyan-500/10 rounded-xl hover:bg-cyan-500/20 transition-all">
                      <Send className="w-5 h-5 text-cyan-400" />
                   </button>
                </div>
              </div>
              <div className="mt-4 flex justify-center">
                <span className="text-[8px] font-black text-slate-700 uppercase tracking-widest">Secured by Pixelflow Neural Engine</span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        onClick={() => setIsOpen(!isOpen)}
        className="w-24 h-24 bg-black border-2 border-cyan-500/30 rounded-[2.5rem] shadow-[0_0_50px_rgba(6,182,212,0.4)] flex items-center justify-center relative group overflow-hidden"
      >
        <div className="absolute inset-0 bg-gradient-to-tr from-cyan-500/20 via-transparent to-purple-500/20 opacity-0 group-hover:opacity-100 transition-opacity duration-700" />
        <AnimatePresence mode="wait">
          {isOpen ? (
            <motion.div key="close" initial={{ rotate: -90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: 90, opacity: 0 }}>
              <X className="w-12 h-12 text-white" />
            </motion.div>
          ) : (
            <motion.div key="open" initial={{ rotate: 90, opacity: 0 }} animate={{ rotate: 0, opacity: 1 }} exit={{ rotate: -90, opacity: 0 }}>
              <Logo className="w-14 h-14" />
            </motion.div>
          )}
        </AnimatePresence>
      </motion.button>
    </div>
  );
};

