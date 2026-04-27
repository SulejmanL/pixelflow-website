import React from "react";
import { motion } from "framer-motion";

export const GlowingWave = () => {
  return (
    <div className="absolute inset-0 pointer-events-none z-0 overflow-hidden">
      <motion.svg
        viewBox="0 0 1440 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="w-full h-full opacity-30"
        preserveAspectRatio="none"
      >
        <motion.path
          d="M0 450C120 400 240 300 360 300C480 300 600 500 720 500C840 500 960 300 1080 300C1200 300 1320 400 1440 450V600H0V450Z"
          fill="url(#wave-gradient)"
          initial={{ d: "M0 450C120 400 240 300 360 300C480 300 600 500 720 500C840 500 960 300 1080 300C1200 300 1320 400 1440 450V600H0V450Z" }}
          animate={{
            d: [
              "M0 450C120 400 240 300 360 300C480 300 600 500 720 500C840 500 960 300 1080 300C1200 300 1320 400 1440 450V600H0V450Z",
              "M0 480C120 452 240 350 360 350C480 350 600 500 720 500C840 500 960 350 1080 350C1200 350 1320 452 1440 480V600H0V480Z",
              "M0 450C120 400 240 300 360 300C480 300 600 500 720 500C840 500 960 300 1080 300C1200 300 1320 400 1440 450V600H0V450Z"
            ]
          }}
          transition={{
            duration: 10,
            repeat: Infinity,
            ease: "easeInOut"
          }}
        />
        <defs>
          <linearGradient id="wave-gradient" x1="720" y1="300" x2="720" y2="600" gradientUnits="userSpaceOnUse">
            <stop stopColor="#1E90FF" stopOpacity="0.4" />
            <stop offset="1" stopColor="#6366F1" stopOpacity="0" />
          </linearGradient>
        </defs>
      </motion.svg>
      
      {/* Reverse Wave for layered depth */}
      <motion.svg
        viewBox="0 0 1440 600"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="absolute bottom-0 left-0 w-full h-full opacity-20 rotate-180"
        preserveAspectRatio="none"
      >
        <path
          d="M0 450C120 400 240 300 360 300C480 300 600 500 720 500C840 500 960 300 1080 300C1200 300 1320 400 1440 450V600H0V450Z"
          fill="url(#wave-gradient-rev)"
        />
        <defs>
          <linearGradient id="wave-gradient-rev" x1="720" y1="300" x2="720" y2="600" gradientUnits="userSpaceOnUse">
            <stop stopColor="#F97316" stopOpacity="0.3" />
            <stop offset="1" stopColor="#F97316" stopOpacity="0" />
          </linearGradient>
        </defs>
      </motion.svg>
    </div>
  );
};
