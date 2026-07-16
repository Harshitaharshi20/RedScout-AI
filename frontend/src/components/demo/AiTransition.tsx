"use client";

import React, { useState, useEffect, useRef } from "react";
import { motion, AnimatePresence, useInView } from "framer-motion";
import { CheckCircle2, ChevronRight, Sparkles, Zap, Loader2 } from "lucide-react";
import Link from "next/link";
import { fadeUp } from "@/lib/motion";

interface AiTransitionProps {
  nextStepLabel: string;
  nextStepHref: string;
  steps: string[];
}

export function AiTransition({ nextStepLabel, nextStepHref, steps }: AiTransitionProps) {
  const [activeStep, setActiveStep] = useState(-1);
  const [isFinished, setIsFinished] = useState(false);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-100px" });

  useEffect(() => {
    if (!isInView) return;
    
    if (activeStep < steps.length) {
      const timer = setTimeout(() => {
        setActiveStep(prev => prev + 1);
      }, 700); // 700ms per step
      return () => clearTimeout(timer);
    } else {
      setIsFinished(true);
    }
  }, [isInView, activeStep, steps.length]);

  return (
    <div ref={ref} className="w-full max-w-xl mx-auto my-12 bg-white rounded-2xl border border-border-glass p-6 shadow-sm flex flex-col items-center justify-center min-h-[200px]">
      <div className="flex items-center gap-2 mb-6">
        <Sparkles className="w-4 h-4 text-[#111111]" />
        <span className="text-[10px] font-mono font-bold text-faint uppercase tracking-widest">RedScout AI Pipeline</span>
      </div>

      <div className="space-y-3 w-full max-w-sm mb-8">
        {steps.map((step, idx) => {
          const isActive = idx === activeStep;
          const isComplete = idx < activeStep;
          const isPending = idx > activeStep;

          if (isPending) return null;

          return (
            <motion.div
              key={idx}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center gap-3 text-sm font-mono"
            >
              <div className="w-5 h-5 flex items-center justify-center shrink-0">
                {isComplete ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500" />
                ) : isActive ? (
                  <Loader2 className="w-4 h-4 text-[#111111] animate-spin" />
                ) : null}
              </div>
              <span className={isComplete ? "text-faint line-through decoration-gray-300" : "text-text-main font-bold"}>
                {step}
              </span>
            </motion.div>
          );
        })}
        {isFinished && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex items-center gap-3 text-sm font-mono text-green-600 font-bold"
          >
            <div className="w-5 h-5 flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4" />
            </div>
            <span>Done ✓</span>
          </motion.div>
        )}
      </div>

      <AnimatePresence>
        {isFinished && (
          <motion.div
            initial={{ opacity: 0, scale: 0.9, y: 10 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Link href={nextStepHref}>
              <button className="group flex items-center gap-2 px-6 py-3 rounded-xl bg-[#111111] text-white font-bold text-sm hover:bg-[#2F2F2F] transition-all shadow-md active:scale-95">
                <Zap className="w-4 h-4 text-yellow-400" />
                <span>{nextStepLabel}</span>
                <ChevronRight className="w-4 h-4 opacity-50 group-hover:opacity-100 group-hover:translate-x-1 transition-all" />
              </button>
            </Link>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
