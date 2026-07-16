"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Database, GitCommit, Search, Briefcase, Award, MessageSquare, Shield, ShieldCheck, Zap
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { AiEvidenceCard } from "@/components/demo/AiEvidenceCard";
import { AiTransition } from "@/components/demo/AiTransition";
import { AiLoadingState } from "@/components/demo/AiLoadingState";

/* ────────────────────────────────────────────────────────────── */
/*  Demo Data                                                     */
/* ────────────────────────────────────────────────────────────── */

const TIMELINE_DATA = [
  {
    id: "t1",
    date: "Dec 2021",
    type: "Resume Parsed",
    title: "Initial Profile Generation",
    icon: Briefcase,
    color: "bg-blue-50 text-blue-600 border-blue-200",
    impactScore: 72,
    aiObservation: "Junior Developer with basic Python exposure.",
    reason: "Missing advanced distributed systems keywords.",
    evidence: "First resume version only listed 'REST APIs' and 'Flask'."
  },
  {
    id: "t2",
    date: "Aug 2022",
    type: "GitHub Sync",
    title: "Open Source Activity Detected",
    icon: GitCommit,
    color: "bg-purple-50 text-purple-600 border-purple-200",
    impactScore: 81,
    aiObservation: "High learning velocity detected via frequent, high-quality commits.",
    reason: "Started contributing to 'django-scale-utils'.",
    evidence: "Merged 14 PRs related to caching and database optimization."
  },
  {
    id: "t3",
    date: "Mar 2023",
    type: "Interview Note",
    title: "Technical Screen Feedback",
    icon: MessageSquare,
    color: "bg-amber-50 text-amber-600 border-amber-200",
    impactScore: 85,
    aiObservation: "Demonstrated strong theoretical system design, lacks practical scale.",
    reason: "Interviewer noted good fundamental understanding but hesitation on AWS bottlenecks.",
    evidence: "Feedback Score: 3.5/5 on System Design."
  },
  {
    id: "t4",
    date: "Feb 2024",
    type: "LinkedIn Update",
    title: "Role Change: Backend Engineer",
    icon: Award,
    color: "bg-green-50 text-green-600 border-green-200",
    impactScore: 94,
    aiObservation: "Closed the AWS experience gap. Ready for senior responsibility.",
    reason: "Led monolith to microservices migration at CurrentCo.",
    evidence: "Resume update highlights 40% latency reduction via AWS Lambda & Redis."
  }
];

/* ────────────────────────────────────────────────────────────── */
/*  Timeline Node Component                                       */
/* ────────────────────────────────────────────────────────────── */

function TimelineNode({ data, isLast, idx }: { data: typeof TIMELINE_DATA[0], isLast: boolean, idx: number }) {
  const Icon = data.icon;
  return (
    <motion.div variants={fadeUp} custom={idx} className="relative flex gap-6 group hover:-translate-y-[2px] transition-all duration-300">
      {/* Line */}
      {!isLast && (
        <div className="absolute left-[23px] top-12 bottom-[-16px] w-px bg-gray-200 transition-colors" />
      )}
      
      {/* Icon */}
      <div className={`w-12 h-12 rounded-xl border flex items-center justify-center shrink-0 shadow-sm relative z-10 bg-white ${data.color.replace('bg-', 'border-').replace('text-', 'text-')}`}>
        <Icon className={`w-5 h-5 ${data.color.split(' ')[1]}`} />
      </div>

      {/* Content */}
      <div className="flex-1 pb-10">
        <div className="flex items-start justify-between mb-2">
          <div>
            <div className="flex items-center gap-3 mb-1">
              <h3 className="font-bold text-text-main text-lg">{data.title}</h3>
              <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold uppercase tracking-widest border ${data.color}`}>
                {data.type}
              </span>
            </div>
            <p className="text-sm text-faint font-mono tracking-wide">{data.date}</p>
          </div>
          <div className="flex flex-col items-center justify-center px-3 py-1.5 rounded-lg bg-gray-50 border border-gray-100">
            <span className="text-xs font-mono font-bold text-faint uppercase tracking-widest mb-0.5">Impact Score</span>
            <span className="text-lg font-display font-black text-[#111111]">{data.impactScore}</span>
          </div>
        </div>
        
        <div className="mt-4 p-5 rounded-xl border border-gray-200 bg-white shadow-sm space-y-4 hover:border-gray-300 transition-colors">
          <div>
            <p className="text-[10px] font-mono font-bold uppercase tracking-widest text-faint mb-1.5 flex items-center gap-1.5"><Database className="w-3.5 h-3.5" /> AI Observation</p>
            <p className="text-sm font-semibold text-text-main">{data.aiObservation}</p>
          </div>

        </div>
      </div>
    </motion.div>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Page Component                                                */
/* ────────────────────────────────────────────────────────────── */

export default function SynapseMemoryPage() {
  const searchParams = useSearchParams();
  const candidateId = searchParams.get("candidateId") || "d1";
  
  const [mode, setMode] = useState<"empty" | "loading" | "results">("empty");

  return (
    <motion.div
      variants={staggerContainer(0.08)}
      initial="initial"
      animate="animate"
      className="max-w-4xl mx-auto space-y-6 pb-16 select-none"
    >
      <motion.div variants={fadeUp}>
        <AiEvidenceCard 
          candidateName="Harshita Sharma"
          targetRole="Backend Engineer"
        />
      </motion.div>

      {/* Hero section */}
      <motion.div variants={fadeUp} className="flex items-start gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-indigo-50 border border-indigo-200 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Database className="w-5 h-5 text-indigo-600" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-display font-black tracking-tight text-text-main">Candidate Intelligence Memory</h1>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">Continuous AI</span>
          </div>
          <p className="text-sm text-muted">
            Tracking longitudinal candidate growth, learning velocity, and historical evaluation context.
          </p>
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
              <Database className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-text-main mb-2">Retrieving historical candidate memory...</h3>
            <p className="text-sm text-muted max-w-md mb-6">
              Synthesize past interviews, resume versions, and external data sources to build a longitudinal growth graph.
            </p>
            <button
              onClick={() => setMode("loading")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#111111] text-white font-bold text-sm hover:bg-[#2F2F2F] hover:-translate-y-[2px] transition-all duration-300 shadow-md active:scale-95"
            >
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>Synthesize Memory</span>
            </button>
          </motion.div>
        )}

        {mode === "loading" && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <AiLoadingState
              steps={[
                "Connecting Data Sources...",
                "Retrieving Interview History...",
                "Analyzing Longitudinal Growth...",
                "Constructing Intelligence Timeline..."
              ]}
              durationPerStep={800}
              onComplete={() => setMode("results")}
            />
          </motion.div>
        )}

        {mode === "results" && (
          <motion.div key="results" variants={staggerContainer(0.1)} initial="initial" animate="animate">
            <div className="mt-8 ml-2">
              {TIMELINE_DATA.map((node, idx) => (
                <TimelineNode key={node.id} data={node} isLast={idx === TIMELINE_DATA.length - 1} idx={idx} />
              ))}
            </div>

            {/* Bottom transition */}
            <motion.div variants={fadeUp} className="pt-8">
              <AiTransition
                nextStepLabel="Continue to Career Twin"
                nextStepHref={`/dashboard/career-twin?candidateId=${candidateId}`}
                steps={[
                  "Memory Graph Established",
                  "Analyzing Future Trends...",
                  "Predicting Trajectory...",
                  "Generating Career Twin..."
                ]}
              />
              <div className="text-center mt-4">
                <h2 className="text-2xl md:text-3xl font-display font-black leading-tight text-[#111111]">
                  "Great recruiters don't just read resumes.<br />They remember potential."
                </h2>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
