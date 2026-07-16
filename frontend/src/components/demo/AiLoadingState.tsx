"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Loader2 } from "lucide-react";

interface AiLoadingStateProps {
  steps: string[];
  onComplete: () => void;
  durationPerStep?: number;
}

export function AiLoadingState({ steps, onComplete, durationPerStep = 800 }: AiLoadingStateProps) {
  const [activeStep, setActiveStep] = useState(0);

  useEffect(() => {
    if (activeStep < steps.length) {
      const timer = setTimeout(() => {
        setActiveStep(prev => prev + 1);
      }, durationPerStep);
      return () => clearTimeout(timer);
    } else {
      onComplete();
    }
  }, [activeStep, steps.length, durationPerStep, onComplete]);

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.3 }}
      className="w-full flex flex-col items-center justify-center py-20"
    >
      <div className="flex flex-col items-center gap-6">
        {/* Animated Loader */}
        <div className="relative flex items-center justify-center w-16 h-16 rounded-2xl bg-[#111111]/5 border border-[#111111]/10">
          <Loader2 className="w-8 h-8 text-[#111111] animate-spin" />
          <motion.div 
            className="absolute inset-0 rounded-2xl bg-[#111111]/5"
            animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>

        {/* Rotating Text */}
        <div className="h-8 relative w-64 flex justify-center">
          <AnimatePresence mode="wait">
            {activeStep < steps.length && (
              <motion.span
                key={activeStep}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -10 }}
                transition={{ duration: 0.3 }}
                className="absolute font-mono font-bold text-sm tracking-widest text-[#111111] uppercase"
              >
                {steps[activeStep]}
              </motion.span>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Skeleton Blocks to mimic page loading */}
      <div className="w-full max-w-4xl mt-12 space-y-6 opacity-40">
        <div className="h-32 w-full bg-gray-100 rounded-2xl animate-pulse" />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="h-48 w-full bg-gray-100 rounded-2xl animate-pulse" />
          <div className="h-48 w-full bg-gray-100 rounded-2xl animate-pulse" />
        </div>
      </div>
    </motion.div>
  );
}
