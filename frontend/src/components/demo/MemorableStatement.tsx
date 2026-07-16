"use client";

import React from "react";
import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import Link from "next/link";
import { fadeUp } from "@/lib/motion";

interface MemorableStatementProps {
  statement: string;
  nextStepLabel: string;
  nextStepHref: string;
}

export function MemorableStatement({ statement, nextStepLabel, nextStepHref }: MemorableStatementProps) {
  return (
    <motion.div variants={fadeUp} className="pt-8 mt-12 border-t border-border-glass">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 p-8 rounded-2xl bg-[#111111] text-white overflow-hidden relative shadow-lg">
        <div className="absolute -bottom-24 -left-24 w-48 h-48 bg-white/5 rounded-full blur-[30px] pointer-events-none" />
        
        <div className="relative z-10 max-w-2xl">
          <div className="flex items-center gap-2 mb-3">
            <Sparkles className="w-4 h-4 text-green-400" />
            <span className="text-[10px] font-mono font-bold text-white/60 uppercase tracking-widest">RedScout Intelligence</span>
          </div>
          <h2 className="text-2xl md:text-3xl font-display font-black leading-tight text-white">
            "{statement}"
          </h2>
        </div>
        
        <div className="relative z-10 flex-shrink-0">
          <Link href={nextStepHref}>
            <button className="group flex items-center justify-center gap-3 px-8 py-4 rounded-xl bg-white text-[#111111] font-bold text-sm hover:bg-gray-100 transition-colors shadow-sm w-full md:w-auto">
              <span>{nextStepLabel}</span>
              <ArrowRight className="w-4 h-4 transition-transform group-hover:translate-x-1" />
            </button>
          </Link>
        </div>
      </div>
    </motion.div>
  );
}
