"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Brain, FileText, CheckCircle2, FileSearch, ShieldCheck,
  Zap, Database, Code2, Network, BrainCircuit, Activity
} from "lucide-react";
import { fadeUp } from "@/lib/motion";

interface AiEvidenceCardProps {
  candidateName: string;
  targetRole: string;
}

export function AiEvidenceCard({ candidateName, targetRole }: AiEvidenceCardProps) {
  return (
    <div className="w-full bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col md:flex-row mb-10">
      
      {/* Left section: Candidate Context & Confidence */}
      <div className="w-full md:w-1/3 bg-white border-r border-gray-100 p-6 flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-4">
            <div className="w-6 h-6 rounded bg-[#111111]/8 border border-[#111111]/15 flex items-center justify-center">
              <Brain className="w-3.5 h-3.5 text-[#111111]" />
            </div>
            <span className="text-[10px] font-mono font-bold text-faint uppercase tracking-widest">Active Evaluation</span>
          </div>
          
          <h2 className="text-2xl font-display font-black text-text-main leading-tight mb-1">
            {candidateName}
          </h2>
          <p className="text-sm font-semibold text-muted">
            {targetRole}
          </p>
        </div>

        <div className="mt-8 pt-6 border-t border-gray-100 border-dashed">
          <div className="flex flex-col gap-4">
            <div className="flex items-end gap-3">
              <div>
                <span className="text-4xl font-display font-black text-[#111111] leading-none">94%</span>
              </div>
              <div className="pb-1">
                <span className="text-[10px] font-mono font-bold text-[#111111] uppercase tracking-widest flex items-center gap-1">
                  <Activity className="w-3 h-3" /> Semantic Match Score
                </span>
              </div>
            </div>
            
            <div className="flex flex-col gap-2">
              <span className="text-[10px] font-mono font-bold text-green-600 uppercase tracking-widest flex items-center gap-1 mb-1">
                <ShieldCheck className="w-3 h-3" /> AI Decision Confidence
              </span>
              <div className="flex items-center gap-3">
                <span className="text-xl font-display font-black text-green-600 leading-none">97%</span>
                <span className="font-mono text-green-600 tracking-tighter text-sm">■■■■■■■■■■■□</span>
                <span className="text-xs font-bold text-green-700">High Confidence</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right section: Evidence & Metrics Grid */}
      <div className="flex-1 p-6 grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-6">
        
        {/* Evidence Sources */}
        <div className="md:col-span-2">
          <span className="text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-3 block flex items-center gap-2">
            <FileSearch className="w-3.5 h-3.5" /> Evidence Sources
          </span>
          <div className="flex flex-wrap gap-2">
            {["Resume", "GitHub", "LinkedIn", "Projects", "Semantic Embeddings", "Explainability Engine"].map((source) => (
              <span key={source} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-md bg-[#111111]/4 border border-[#111111]/10 text-xs font-semibold text-text-main">
                <CheckCircle2 className="w-3 h-3 text-green-500" />
                {source}
              </span>
            ))}
          </div>
        </div>

        {/* Metric columns */}
        <div className="space-y-4">
          <div>
            <span className="block text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <BrainCircuit className="w-3 h-3" /> Reasoning Steps
            </span>
            <span className="text-base font-bold text-text-main">14 Automated Steps</span>
          </div>
          
          <div>
            <span className="block text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <FileText className="w-3 h-3" /> Documents Analysed
            </span>
            <span className="text-base font-bold text-text-main">4 Core Documents</span>
          </div>

          <div>
            <span className="block text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <Activity className="w-3 h-3" /> Last Updated
            </span>
            <span className="text-base font-bold text-text-main">Just now</span>
          </div>
        </div>

        <div className="space-y-4">
          <div>
            <span className="block text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <Network className="w-3 h-3" /> Embedding Size
            </span>
            <span className="text-base font-bold text-text-main">384-dimensional Vector</span>
          </div>
          
          <div>
            <span className="block text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <Zap className="w-3 h-3" /> Hidden Signals Found
            </span>
            <span className="text-base font-bold text-green-600">6 High-Value Signals</span>
          </div>

          <div>
            <span className="block text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-1 flex items-center gap-1.5">
              <Code2 className="w-3 h-3" /> Tech Stack Validation
            </span>
            <span className="text-base font-bold text-text-main">Verified across repositories</span>
          </div>
        </div>

      </div>
    </div>
  );
}
