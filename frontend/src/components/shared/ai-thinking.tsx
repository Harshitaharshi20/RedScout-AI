"use client";

import React from "react";
import { motion } from "framer-motion";
import { Sparkles } from "lucide-react";

export function AIThinkingAnimation({ message = "RedScout AI is analyzing..." }: { message?: string }) {
  return (
    <div className="flex flex-col items-center justify-center p-8 border border-accent-cyan/15 rounded-xl bg-accent-cyan-dim/5 select-none text-center">
      <div className="relative mb-5 flex items-center justify-center">
        {/* Pulsing AI aura */}
        <motion.div
          animate={{
            scale: [1, 1.2, 1],
            opacity: [0.15, 0.4, 0.15],
          }}
          transition={{
            duration: 2.5,
            repeat: Infinity,
            ease: "easeInOut",
          }}
          className="absolute w-16 h-16 rounded-full bg-accent-cyan"
        />
        <div className="relative w-11 h-11 rounded-full bg-bg-surface border border-accent-cyan/30 flex items-center justify-center shadow-[0_0_15px_rgba(34,211,238,0.2)]">
          <Sparkles className="w-5 h-5 text-accent-cyan animate-pulse" />
        </div>
      </div>
      
      {/* Shimmer text */}
      <p className="text-sm font-semibold tracking-wide text-accent-cyan animate-pulse">
        {message}
      </p>
      
      {/* Interactive loading dots */}
      <div className="flex items-center justify-center gap-1.5 mt-3">
        {[0, 1, 2].map((i) => (
          <motion.div
            key={i}
            animate={{
              y: [0, -4, 0]
            }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
              ease: "easeInOut"
            }}
            className="w-1.5 h-1.5 rounded-full bg-accent-cyan/80"
          />
        ))}
      </div>
    </div>
  );
}
export default AIThinkingAnimation;
