"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { usePathname } from "next/navigation";
import { CheckCircle2, Circle, Activity, Brain, ShieldCheck } from "lucide-react";
import { fadeUp } from "@/lib/motion";

const TIMELINE_STEPS = [
  { id: "parsed", label: "Resume", route: "/dashboard/candidates/matching" },
  { id: "graph", label: "Match", route: "/dashboard/hidden-talent" },
  { id: "hidden", label: "Hidden Talent", route: "/dashboard/ai-report" },
  { id: "interview", label: "Hiring", route: "/dashboard/synapse-memory" },
  { id: "memory", label: "Memory", route: "/dashboard/synapse-memory" },
  { id: "twin", label: "Career Twin", route: "/dashboard/career-twin" },
];

export function FloatingDemoRail() {
  const pathname = usePathname();
  const [activeStepIndex, setActiveStepIndex] = useState(-1);
  const [feedIndex, setFeedIndex] = useState(0);

  useEffect(() => {
    if (pathname.includes("/resumes/upload")) setActiveStepIndex(-1);
    else if (pathname.includes("/matching")) setActiveStepIndex(0);
    else if (pathname.includes("/hidden-talent")) setActiveStepIndex(1);
    else if (pathname.includes("/ai-report")) setActiveStepIndex(2);
    else if (pathname.includes("/synapse-memory")) setActiveStepIndex(3);
    else if (pathname.includes("/career-twin")) setActiveStepIndex(4);
    else setActiveStepIndex(-1); // Dashboard
  }, [pathname]);

  // Simulate a live activity feed pulsing every few seconds based on the route
  useEffect(() => {
    let targetFeedIndex = 0;
    if (activeStepIndex === 0) targetFeedIndex = 3;
    if (activeStepIndex === 1) targetFeedIndex = 4;
    if (activeStepIndex === 2) targetFeedIndex = 5;
    if (activeStepIndex >= 3) targetFeedIndex = 6;

    const currentFeedIndex = feedIndex;
    if (currentFeedIndex < targetFeedIndex) {
      const timer = setTimeout(() => {
        setFeedIndex(prev => prev + 1);
      }, 800);
      return () => clearTimeout(timer);
    }
  }, [activeStepIndex, feedIndex]);

  if (pathname === "/dashboard") return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      transition={{ delay: 0.3 }}
      className="fixed right-6 top-24 w-52 hidden xl:flex flex-col gap-4 z-40 select-none"
    >
      {/* 1. Persistent Candidate Card */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm overflow-hidden relative group">
        
        <div className="flex items-center gap-2 mb-3">
          <Brain className="w-3.5 h-3.5 text-[#111111]" />
          <span className="text-[10px] font-mono font-bold text-faint uppercase tracking-widest">Active Profile</span>
        </div>

        <h3 className="text-lg font-display font-black text-text-main leading-tight truncate">Harshita Sharma</h3>
        <p className="text-xs font-semibold text-muted mb-4">Backend Engineer</p>

        <div className="flex items-center justify-between pt-4 border-t border-gray-100">
          <div>
            <span className="block text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-0.5">Experience</span>
            <span className="text-sm font-bold text-text-main">3.2 Years</span>
          </div>
          <div className="text-right">
            <span className="block text-[9px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-0.5">Current Match</span>
            <span className="text-sm font-bold text-[#111111]">94%</span>
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-1.5 px-3 py-1.5 bg-green-50 border border-green-200 rounded-lg">
          <ShieldCheck className="w-3.5 h-3.5 text-green-600" />
          <span className="text-xs font-bold text-green-700">Strong Hire</span>
        </div>
      </div>

      {/* 2. AI Session Timeline */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm">
        <div className="flex items-center gap-2 mb-4">
          <Activity className="w-3.5 h-3.5 text-[#111111]" />
          <span className="text-[10px] font-mono font-bold text-faint uppercase tracking-widest">AI Session</span>
        </div>

        <div className="flex flex-col gap-3">
          {TIMELINE_STEPS.map((step, idx) => {
            const isCompleted = activeStepIndex >= idx;
            const isCurrent = activeStepIndex + 1 === idx && pathname.includes("/resumes/upload"); // edge case for upload
            return (
              <div key={step.id} className="flex items-start gap-2.5">
                {isCompleted ? (
                  <CheckCircle2 className="w-4 h-4 text-green-500 mt-0.5 flex-shrink-0" />
                ) : (
                  <Circle className="w-4 h-4 text-gray-300 mt-0.5 flex-shrink-0" />
                )}
                <span className={`text-xs font-bold ${isCompleted ? "text-text-main" : "text-gray-400"}`}>
                  {step.label}
                </span>
              </div>
            );
          })}
        </div>
      </div>

    </motion.div>
  );
}
