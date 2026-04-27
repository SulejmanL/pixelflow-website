import { motion } from "framer-motion";

export const Logo = ({ className = "w-10 h-10" }: { className?: string }) => {
  return (
    <div className={`relative group ${className}`}>
      {/* Background Glow */}
      <div className="absolute -inset-3 bg-gradient-to-tr from-primary via-secondary to-accent rounded-full blur-2xl opacity-0 group-hover:opacity-40 transition-opacity duration-700"></div>
      
      {/* The Hexagonal Cyber-Logo */}
      <svg
        viewBox="0 0 100 100"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="relative z-10 w-full h-full drop-shadow-[0_0_15px_rgba(30,144,255,0.5)]"
      >
        {/* Outer Hexagon Frame (Fragmented) */}
        <motion.path
          d="M50 5L89 27.5V72.5L50 95L11 72.5V27.5L50 5"
          stroke="url(#outer-hex-grad)"
          strokeWidth="1.5"
          strokeDasharray="4 2"
          initial={{ pathLength: 0, opacity: 0 }}
          animate={{ pathLength: 1, opacity: 0.3 }}
          transition={{ duration: 3, ease: "linear", repeat: Infinity }}
        />
        
        {/* The Geometric 'P/E' Hybrid Icon */}
        {/* Top bar with sharp corner */}
        <motion.path
          d="M32 30H72L65 42H35L32 30Z"
          fill="url(#segment-cyan)"
          className="drop-shadow-[0_0_8px_rgba(34,211,238,0.6)]"
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.8, ease: "easeOut" }}
        />
        
        {/* Main Vertical Spine and Curve */}
        <motion.path
          d="M32 30V65L50 78V52L68 42V30H32Z"
          fill="url(#segment-purple)"
          className="drop-shadow-[0_0_10px_rgba(139,92,246,0.6)]"
          initial={{ opacity: 0, x: -10 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3, duration: 1, ease: "circOut" }}
        />

        {/* Bottom Stabilizer */}
        <motion.path
          d="M32 65H52L45 78H25L32 65Z"
          fill="url(#segment-accent)"
          initial={{ opacity: 0, y: 10 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.6, duration: 0.8, ease: "backOut" }}
        />

        {/* Floating Neural Core */}
        <motion.circle
          cx="50" cy="50" r="2"
          fill="#fff"
          className="shadow-[0_0_15px_#fff]"
          animate={{ 
            scale: [1, 1.5, 1],
            opacity: [0.5, 1, 0.5] 
          }}
          transition={{ duration: 2, repeat: Infinity }}
        />
        
        <defs>
          <linearGradient id="outer-hex-grad" x1="50" y1="5" x2="50" y2="95" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22d3ee" />
            <stop offset="0.5" stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#f43f5e" />
          </linearGradient>
          <linearGradient id="segment-cyan" x1="32" y1="30" x2="72" y2="42" gradientUnits="userSpaceOnUse">
            <stop stopColor="#22d3ee" />
            <stop offset="1" stopColor="#0891b2" />
          </linearGradient>
          <linearGradient id="segment-purple" x1="32" y1="30" x2="68" y2="78" gradientUnits="userSpaceOnUse">
            <stop stopColor="#8b5cf6" />
            <stop offset="1" stopColor="#6366f1" />
          </linearGradient>
          <linearGradient id="segment-accent" x1="25" y1="65" x2="52" y2="78" gradientUnits="userSpaceOnUse">
             <stop stopColor="#6366f1" />
             <stop offset="1" stopColor="#f43f5e" />
          </linearGradient>
        </defs>
      </svg>
    </div>
  );
};
