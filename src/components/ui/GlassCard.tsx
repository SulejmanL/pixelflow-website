import React from "react";
import { cn } from "../../lib/utils";
import { motion } from "framer-motion";

interface GlassCardProps {
  children: React.ReactNode;
  className?: string;
  glowColor?: string;
}

export const GlassCard = ({ children, className, glowColor = "rgba(30, 144, 255, 0.3)" }: GlassCardProps) => {
  return (
    <motion.div
      whileHover={{ y: -5, scale: 1.01 }}
      transition={{ type: "spring", stiffness: 300 }}
      className={cn(
        "glass-card p-8 group relative overflow-hidden",
        className
      )}
    >
      {/* Decorative Glow Trace */}
      <div 
        className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
        style={{
          background: `radial-gradient(600px circle at var(--mouse-x, 0) var(--mouse-y, 0), ${glowColor}, transparent 40%)`
        }}
      />
      
      <div className="relative z-10">
        {children}
      </div>
    </motion.div>
  );
};
