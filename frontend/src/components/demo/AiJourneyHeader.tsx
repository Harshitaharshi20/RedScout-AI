"use client";

import React from "react";
import { Check, Circle, Sparkles, Brain, Shield, Clock, FileText } from "lucide-react";

export type JourneyStepId = "match" | "hidden" | "copilot" | "memory" | "twin";

const STEPS = [
  { id: "match", label: "Smart Match" },
  { id: "hidden", label: "Hidden Talent" },
  { id: "copilot", label: "Hiring Copilot" },
  { id: "memory", label: "Synapse Memory" },
  { id: "twin", label: "Career Twin" },
];

interface AiJourneyHeaderProps {
  currentStep: JourneyStepId;
  candidateName: string;
  targetRole: string;
  matchScore: number;
  aiConfidence: number;
  evidenceCount?: number;
  reasoningSteps?: number;
}

export function AiJourneyHeader({
  currentStep,
  candidateName,
  targetRole,
  matchScore,
  aiConfidence,
  evidenceCount = 12,
  reasoningSteps = 8,
}: AiJourneyHeaderProps) {
  const currentIndex = STEPS.findIndex((s) => s.id === currentStep);

  return (
    <div className="space-y-4 mb-8">
      {/* Progress Tracker */}
      <div className="flex items-center justify-between p-4 rounded-2xl border border-border-glass bg-white shadow-sm overflow-x-auto gap-4">
        <div className="flex items-center gap-3 min-w-max px-2">
          {STEPS.map((step, idx) => {
            const isDone = idx < currentIndex;
            const isActive = idx === currentIndex;
            const isPending = idx > currentIndex;

            return (
              <React.Fragment key={step.id}>
                <div className="flex items-center gap-2">
                  <div className={`w-5 h-5 rounded-full flex items-center justify-center flex-shrink-0 ${
                    isDone ? "bg-green-50 text-green-600 border border-green-200" :
                    isActive ? "bg-[#111111] text-white border border-[#111111] animate-pulse" :
                    "bg-gray-50 text-gray-400 border border-gray-200"
                  }`}>
                    {isDone ? <Check className="w-3 h-3" /> : isActive ? <span className="w-1.5 h-1.5 rounded-full bg-white" /> : <Circle className="w-3 h-3" />}
                  </div>
                  <span className={`text-[11px] font-mono font-bold uppercase tracking-widest ${
                    isDone ? "text-green-700" : isActive ? "text-[#111111]" : "text-gray-400"
                  }`}>
                    {step.label}
                  </span>
                </div>
                {idx < STEPS.length - 1 && (
                  <div className={`w-6 h-px ${isDone ? "bg-green-200" : "bg-gray-200"}`} />
                )}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {/* Candidate Summary Card */}
        <div className="md:col-span-2 p-5 rounded-2xl border border-border-glass bg-gradient-to-br from-[#F8F9FB] to-white shadow-sm flex flex-col justify-center">
          <div className="flex items-start justify-between gap-4">
            <div>
              <p className="text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-1">Active Candidate Context</p>
              <h2 className="text-xl font-display font-bold text-text-main">{candidateName}</h2>
              <p className="text-sm font-medium text-muted">{targetRole}</p>
            </div>
            <div className="flex items-center gap-4 text-center">
              <div>
                <span className="block text-xl font-display font-black text-green-600">{matchScore}%</span>
                <span className="text-[9px] font-mono font-bold text-faint uppercase tracking-widest">Match</span>
              </div>
              <div className="w-px h-8 bg-gray-200" />
              <div>
                <span className="block text-xl font-display font-black text-[#111111]">{aiConfidence}%</span>
                <span className="text-[9px] font-mono font-bold text-faint uppercase tracking-widest">Confidence</span>
              </div>
            </div>
          </div>
          <div className="mt-4 flex items-center gap-2">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#111111]/6 border border-[#111111]/12 text-[10px] font-mono font-bold text-[#111111] uppercase tracking-wide">
              <Sparkles className="w-3 h-3" />
              Hidden Talent Found
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-green-50 border border-green-200 text-[10px] font-mono font-bold text-green-700 uppercase tracking-wide">
              <Check className="w-3 h-3" />
              Verified Profile
            </span>
          </div>
        </div>

        {/* AI Credibility Header */}
        <div className="p-5 rounded-2xl border border-border-glass bg-[#111111] shadow-sm flex flex-col justify-between text-white relative overflow-hidden">
          <div className="absolute -top-12 -right-12 w-32 h-32 bg-white/5 rounded-full blur-[20px] pointer-events-none" />
          
          <div className="relative z-10 flex items-center gap-2 mb-4">
            <Brain className="w-4 h-4 text-white/80" />
            <h3 className="text-[10px] font-mono font-bold uppercase tracking-widest text-white/80">AI Reasoning Engine</h3>
          </div>
          
          <div className="relative z-10 grid grid-cols-2 gap-4">
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-white/60 uppercase"><Shield className="w-3 h-3" /> Confidence</p>
              <p className="text-lg font-display font-bold mt-0.5">{aiConfidence}%</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-white/60 uppercase"><Clock className="w-3 h-3" /> Generated</p>
              <p className="text-lg font-display font-bold mt-0.5 text-green-400">Just now</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-white/60 uppercase"><FileText className="w-3 h-3" /> Evidence</p>
              <p className="text-lg font-display font-bold mt-0.5">{evidenceCount} sources</p>
            </div>
            <div>
              <p className="flex items-center gap-1.5 text-[10px] font-mono font-bold text-white/60 uppercase"><Brain className="w-3 h-3" /> Steps</p>
              <p className="text-lg font-display font-bold mt-0.5">{reasoningSteps} steps</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
