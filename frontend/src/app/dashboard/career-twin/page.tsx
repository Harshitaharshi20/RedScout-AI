"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Users2, Sparkles, Zap, Check, Brain, Milestone,
  Target, Award, TrendingUp
} from "lucide-react";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { useSearchParams } from "next/navigation";
import { AiEvidenceCard } from "@/components/demo/AiEvidenceCard";
import { AiLoadingState } from "@/components/demo/AiLoadingState";

/* ─────────────────────────────────────────────────────── */
/*  Data                                                    */
/* ─────────────────────────────────────────────────────── */

const CAREER_TWIN_SIMULATIONS = {
  "d1": {
    name: "Harshita Sharma",
    avatar: "HS",
    currentRole: "Backend Engineer",
    targetRole: "Staff Engineer",
    aiConfidence: 97,
    timeline: [
      {
        time: "Today",
        role: "Backend Engineer",
        salary: "Baseline",
        skills: "Python, Django, AWS",
        leadership: "45%",
        promotion: "Nearing",
        risk: "Low",
        confidence: 97
      },
      {
        time: "3 Months",
        role: "Senior Backend Engineer",
        salary: "+15%",
        skills: "+ Kubernetes Mastery",
        leadership: "60%",
        promotion: "Ready",
        risk: "Low",
        confidence: 94
      },
      {
        time: "6 Months",
        role: "Senior Backend Engineer",
        salary: "+15%",
        skills: "+ Distributed Systems",
        leadership: "75%",
        promotion: "Promoted",
        risk: "Low",
        confidence: 91
      },
      {
        time: "1 Year",
        role: "Tech Lead",
        salary: "+30%",
        skills: "+ Cross-team Architecture",
        leadership: "85%",
        promotion: "On Track",
        risk: "Low",
        confidence: 88
      },
      {
        time: "2 Years",
        role: "Staff Engineer",
        salary: "+55%",
        skills: "+ Org-wide Leadership",
        leadership: "95%",
        promotion: "Eligible",
        risk: "Low",
        confidence: 85
      }
    ]
  }
};

/* ─────────────────────────────────────────────────────── */
/*  Page                                                    */
/* ─────────────────────────────────────────────────────── */

export default function CareerTwinPage() {
  const searchParams = useSearchParams();
  const candidateId = searchParams.get("candidateId") || "d1";
  
  // Enforce Harshita Sharma as the primary demo data
  const simulation = CAREER_TWIN_SIMULATIONS["d1"];
  
  const [activeStep, setActiveStep] = useState(0);
  const [mode, setMode] = useState<"empty" | "loading" | "results">("empty");
  const [showFinal, setShowFinal] = useState(false);

  // Auto animate through the timeline steps once in results mode
  useEffect(() => {
    if (mode !== "results") return;
    
    let interval: NodeJS.Timeout;
    if (activeStep < simulation.timeline.length - 1) {
      interval = setTimeout(() => {
        setActiveStep(prev => prev + 1);
      }, 1500);
    } else {
      interval = setTimeout(() => setShowFinal(true), 1500);
    }
    return () => clearTimeout(interval);
  }, [activeStep, simulation.timeline.length, mode]);

  return (
    <motion.div
      variants={staggerContainer(0.08)}
      initial="initial"
      animate="animate"
      className="max-w-6xl mx-auto space-y-10 pb-20 select-none"
    >
      <motion.div variants={fadeUp}>
        <AiEvidenceCard 
          candidateName={simulation.name}
          targetRole={simulation.currentRole}
        />
      </motion.div>

      {/* Hero */}
      <motion.div variants={fadeUp} className="flex items-start gap-3">
        <div className="w-10 h-10 rounded-xl bg-teal-50 border border-teal-200 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Users2 className="w-5 h-5 text-teal-600" />
        </div>
        <div>
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h1 className="text-2xl font-display font-black tracking-tight text-text-main">Career Growth Intelligence</h1>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-teal-50 text-teal-700 border border-teal-200">Trajectory Predictor</span>
          </div>
          <p className="text-sm text-muted">Predicting candidate growth, readiness, and future business impact over 24 months.</p>
        </div>
      </motion.div>

      <AnimatePresence mode="wait">
        {mode === "empty" && (
          <motion.div
            key="empty"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center justify-center py-16 px-6 text-center border border-dashed border-gray-300 rounded-3xl bg-gray-50"
          >
            <div className="w-12 h-12 rounded-2xl bg-white shadow-sm border border-gray-200 flex items-center justify-center mb-4">
              <TrendingUp className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-text-main mb-2">Build a digital career twin...</h3>
            <p className="text-sm text-muted max-w-md mb-6">
              Simulate this candidate's career progression, future skill acquisition, and promotion readiness for the next 24 months.
            </p>
            <button
              onClick={() => setMode("loading")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#111111] text-white font-bold text-sm hover:bg-[#2F2F2F] hover:-translate-y-[2px] transition-all duration-300 shadow-md active:scale-95"
            >
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>Generate Career Twin</span>
            </button>
          </motion.div>
        )}

        {mode === "loading" && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <AiLoadingState
              steps={[
                "Analyzing Learning Velocity...",
                "Mapping Promotion Trajectories...",
                "Predicting Skill Acquisition...",
                "Generating Career Simulation..."
              ]}
              durationPerStep={800}
              onComplete={() => setMode("results")}
            />
          </motion.div>
        )}

        {mode === "results" && (
          <motion.div key="results" variants={fadeUp} className="rounded-2xl border border-gray-200 bg-white p-8 shadow-sm overflow-hidden hover:-translate-y-[2px] hover:shadow-md hover:border-gray-300 transition-all duration-300">
            <div className="flex items-center justify-between mb-10">
              <h3 className="font-display font-black text-text-main text-xl flex items-center gap-2">
                <Milestone className="w-6 h-6 text-[#111111]" />
                Career Trajectory Simulation
              </h3>
              <div className="px-4 py-1.5 bg-[#111111] text-white text-xs font-bold rounded-lg shadow-md">
                Target Node: {simulation.targetRole}
              </div>
            </div>

            {/* Timeline navigation */}
            <div className="flex items-center justify-between mb-10 relative px-4">
              <div className="absolute top-1/2 left-8 right-8 h-1 bg-gray-100 -translate-y-1/2 z-0 rounded-full" />
              <motion.div 
                className="absolute top-1/2 left-8 h-1 bg-[#111111] -translate-y-1/2 z-0 origin-left rounded-full"
                initial={{ scaleX: 0 }}
                animate={{ scaleX: activeStep / (simulation.timeline.length - 1) }}
                transition={{ duration: 0.5, ease: "easeInOut" }}
                style={{ width: "calc(100% - 4rem)" }}
              />

              {simulation.timeline.map((step, idx) => (
                <button
                  key={idx}
                  onClick={() => setActiveStep(idx)}
                  className="relative z-10 flex flex-col items-center gap-3 outline-none group/btn"
                >
                  <div className={`w-10 h-10 rounded-full border-4 flex items-center justify-center transition-all duration-300 ${
                    idx <= activeStep ? "bg-[#111111] border-white shadow-lg text-white scale-110" : "bg-white border-gray-200 text-transparent hover:border-gray-300"
                  }`}>
                    {idx <= activeStep && <Check className="w-5 h-5" />}
                  </div>
                  <span className={`text-xs font-bold tracking-widest uppercase transition-colors duration-300 ${
                    idx === activeStep ? "text-[#111111]" : idx < activeStep ? "text-gray-500" : "text-gray-400 group-hover/btn:text-gray-600"
                  }`}>
                    {step.time}
                  </span>
                </button>
              ))}
            </div>

            {/* Timeline Content */}
            <div className="relative min-h-[240px]">
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeStep}
                  initial={{ opacity: 0, y: 10, scale: 0.98 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0, y: -10, scale: 0.98 }}
                  transition={{ duration: 0.3 }}
                  className="grid grid-cols-1 md:grid-cols-3 gap-6"
                >
                  {/* Expected Role & Salary */}
                  <div className="p-6 rounded-2xl bg-gray-50 border border-gray-200 shadow-inner flex flex-col justify-center">
                    <span className="text-[10px] font-mono font-bold text-faint uppercase tracking-widest mb-3 flex items-center gap-1.5"><Target className="w-3 h-3" /> Expected Role</span>
                    <span className="text-2xl font-display font-black text-text-main leading-tight mb-2">{simulation.timeline[activeStep].role}</span>
                    <span className="text-sm font-bold text-green-600">Salary Est: {simulation.timeline[activeStep].salary}</span>
                  </div>

                  {/* Skills Acquired */}
                  <div className="p-6 rounded-2xl bg-blue-50 border border-blue-100 shadow-inner flex flex-col justify-center">
                    <span className="text-[10px] font-mono font-bold text-blue-500 uppercase tracking-widest mb-3 flex items-center gap-1.5"><Award className="w-3 h-3" /> Skill Progression</span>
                    <span className="text-xl font-display font-bold text-blue-900 leading-tight">
                      {simulation.timeline[activeStep].skills}
                    </span>
                  </div>

                  {/* Metrics */}
                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-sm flex flex-col justify-center items-center text-center">
                      <span className="text-3xl font-black font-display text-[#111111]">{simulation.timeline[activeStep].leadership}</span>
                      <span className="text-[9px] font-mono font-bold text-muted uppercase tracking-widest mt-2">Leadership Ready</span>
                    </div>
                    <div className="p-4 rounded-xl bg-white border border-gray-200 shadow-sm flex flex-col justify-center items-center text-center">
                      <span className="text-3xl font-black font-display text-amber-600">{simulation.timeline[activeStep].confidence}%</span>
                      <span className="text-[9px] font-mono font-bold text-muted uppercase tracking-widest mt-2">Prediction Confidence</span>
                    </div>
                    <div className="col-span-2 p-4 rounded-xl bg-[#111111] text-white flex items-center justify-between px-6 shadow-md">
                      <span className="text-xs font-bold text-gray-300 uppercase tracking-widest">Promotion Risk</span>
                      <span className="text-sm font-mono font-bold text-green-400">{simulation.timeline[activeStep].risk} Risk</span>
                    </div>
                  </div>
                </motion.div>
              </AnimatePresence>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FINAL DEMO SCREEN */}
      <AnimatePresence>
        {showFinal && (
          <motion.div 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1 }}
            className="flex flex-col items-center justify-center pt-24 pb-32 text-center"
          >
            <div className="w-16 h-16 rounded-full bg-[#111111] flex items-center justify-center shadow-[0_0_40px_rgba(17,17,17,0.4)] mb-8">
              <Brain className="w-8 h-8 text-white" />
            </div>
            
            <div className="space-y-6 max-w-2xl mx-auto w-full">
              <h2 className="text-3xl md:text-4xl font-display font-black leading-tight text-[#111111]">
                RedScout AI<br />
                <span className="text-xl md:text-2xl text-gray-500 font-medium mt-2 block">The AI Recruiter That Remembers</span>
              </h2>
              
              <div className="text-lg md:text-xl text-gray-600 space-y-2 font-medium my-8 py-8 border-y border-gray-100">
                <p>One Resume</p>
                <p>Five AI Engines</p>
                <p>One Hiring Decision</p>
                <p className="mt-4 text-sm font-mono uppercase tracking-widest text-gray-400">Built for India Runs Hackathon</p>
              </div>

              <h2 className="text-2xl md:text-3xl font-display font-black leading-tight text-[#111111]">
                Every Resume tells a story.<br />
                Most ATS systems stop at keywords.<br />
                RedScout AI discovers potential.<br />
                <span className="text-gray-400 block mt-12 text-xl font-bold">Thank You.</span>
              </h2>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
