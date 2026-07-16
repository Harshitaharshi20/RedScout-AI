"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Sparkles, Check, AlertTriangle, ChevronDown,
  Target, Zap, Star, ShieldCheck, Activity, Briefcase, MapPin, Clock, ListChecks
} from "lucide-react";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { AiTransition } from "@/components/demo/AiTransition";
import { AiLoadingState } from "@/components/demo/AiLoadingState";
import { useSearchParams } from "next/navigation";

/* ─────────────────────────────────────────────────────── */
/*  Demo Data                                               */
/* ─────────────────────────────────────────────────────── */

const DEMO_JOB = {
  title: "Backend Engineer",
  experience: "2–4 Years",
  location: "Remote (India)",
  requiredSkills: ["Node.js", "FastAPI", "PostgreSQL", "Docker", "REST APIs", "Git"],
  preferredSkills: ["Kubernetes", "AWS", "CI/CD"],
};

const DEMO_CANDIDATES = [
  {
    id: "d1",
    name: "Harshita Sharma",
    matchScore: 94,
    decision: "Strong Hire",
    badgeColor: "bg-green-100 text-green-800 border-green-200",
    indicator: "🟢",
    explanation: "Excellent backend architecture experience. High semantic similarity. Strong learning velocity. Consistent GitHub activity."
  },
  {
    id: "d2",
    name: "Rahul Patel",
    matchScore: 82,
    decision: "Interview",
    badgeColor: "bg-yellow-100 text-yellow-800 border-yellow-200",
    indicator: "🟡",
    explanation: "Strong engineer. Needs deeper production Docker experience. Worth interviewing."
  },
  {
    id: "d3",
    name: "Priyanshu Singh",
    matchScore: 71,
    decision: "Hold",
    badgeColor: "bg-orange-100 text-orange-800 border-orange-200",
    indicator: "🟠",
    explanation: "Good Java foundation. Limited cloud-native experience. Potential for future hiring."
  },
  {
    id: "d4",
    name: "Ananya Verma",
    matchScore: 65,
    decision: "Reject",
    badgeColor: "bg-red-100 text-red-800 border-red-200",
    indicator: "🔴",
    explanation: "Excellent frontend developer. Does not satisfy backend hiring criteria. Recommend matching against Full Stack roles instead."
  },
];

/* ─────────────────────────────────────────────────────── */
/*  Sub-components                                          */
/* ─────────────────────────────────────────────────────── */

function CandidateCard({
  candidate, delay,
}: {
  candidate: (typeof DEMO_CANDIDATES)[0];
  delay: number;
}) {
  const scoreColor =
    candidate.matchScore >= 90 ? "text-green-600" :
    candidate.matchScore >= 80 ? "text-blue-600" :
    candidate.matchScore >= 70 ? "text-amber-600" : "text-gray-500";

  return (
    <motion.div
      variants={fadeUp}
      custom={delay}
      className="rounded-2xl border border-gray-200 bg-white shadow-sm p-6 flex flex-col hover:-translate-y-[2px] hover:shadow-md hover:border-gray-300 transition-all duration-300"
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="font-bold text-[#111111] text-lg">{candidate.name}</h3>
          <span className={`text-xs font-bold mt-1 ${scoreColor}`}>{candidate.decision}</span>
        </div>
        <div className="text-right">
          <span className={`text-2xl font-display font-black ${scoreColor}`}>{candidate.matchScore}%</span>
        </div>
      </div>
      <p className="text-sm text-gray-600 leading-relaxed">
        {candidate.explanation}
      </p>
    </motion.div>
  );
}

/* ─────────────────────────────────────────────────────── */
/*  Page Component                                          */
/* ─────────────────────────────────────────────────────── */

export default function SmartMatchPage() {
  const searchParams = useSearchParams();
  const runAi = searchParams.get("runAi") === "true";
  const [mode, setMode] = useState<"empty" | "loading" | "results">(runAi ? "loading" : "empty");

  useEffect(() => {
    if (runAi && mode === "empty") {
      setMode("loading");
    }
  }, [runAi, mode]);

  return (
    <motion.div
      variants={staggerContainer(0.08)}
      initial="initial"
      animate="animate"
      className="max-w-6xl mx-auto space-y-8 pb-16 select-none"
    >
      {/* Hero section */}
      <motion.div variants={fadeUp} className="flex items-center gap-2 mb-6">
        <Brain className="w-6 h-6 text-[#111111]" />
        <h1 className="text-3xl font-display font-black tracking-tight text-text-main">Smart Match</h1>
        <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-blue-50 text-blue-700 border border-blue-200 ml-2">Semantic AI</span>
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
              <Target className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-text-main mb-2">Building semantic understanding...</h3>
            <p className="text-sm text-muted max-w-md mb-6">
              Initialize the AI to map all candidate embeddings against the required job skills and predict performance fit.
            </p>
            <button
              onClick={() => setMode("loading")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#111111] text-white font-bold text-sm hover:bg-[#2F2F2F] hover:-translate-y-[2px] transition-all duration-300 shadow-md active:scale-95"
            >
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>Run AI Match</span>
            </button>
          </motion.div>
        )}

        {mode === "loading" && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <AiLoadingState
              steps={[
                "Processing Job Description...",
                "Constructing Ideal Skill Graph...",
                "Generating Semantic Embeddings...",
                "Comparing Candidates in Vector Space..."
              ]}
              durationPerStep={600}
              onComplete={() => setMode("results")}
            />
          </motion.div>
        )}

        {mode === "results" && (
          <motion.div key="results" variants={staggerContainer(0.1)} initial="initial" animate="animate">
            
            {/* Job Description Card */}
            <motion.div variants={fadeUp} className="mb-10 bg-white border border-border-glass rounded-2xl p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-4 pb-4 border-b border-gray-100">
                <Briefcase className="w-5 h-5 text-muted" />
                <h2 className="text-xl font-display font-bold">Hiring Position: <span className="text-[#111111]">{DEMO_JOB.title}</span></h2>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <div className="flex items-center gap-2 text-sm">
                    <Clock className="w-4 h-4 text-muted" />
                    <span className="font-bold text-muted w-24">Experience</span>
                    <span className="text-text-main font-semibold">{DEMO_JOB.experience}</span>
                  </div>
                  <div className="flex items-center gap-2 text-sm">
                    <MapPin className="w-4 h-4 text-muted" />
                    <span className="font-bold text-muted w-24">Location</span>
                    <span className="text-text-main font-semibold">{DEMO_JOB.location}</span>
                  </div>
                </div>

                <div className="space-y-4">
                  <div>
                    <div className="flex items-center gap-2 text-sm mb-2">
                      <ListChecks className="w-4 h-4 text-muted" />
                      <span className="font-bold text-muted">Required Skills</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {DEMO_JOB.requiredSkills.map(s => (
                        <span key={s} className="px-2 py-1 rounded bg-[#111111]/5 border border-[#111111]/10 text-[11px] font-bold text-text-main">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center gap-2 text-sm mb-2">
                      <Star className="w-4 h-4 text-muted" />
                      <span className="font-bold text-muted">Nice to Have</span>
                    </div>
                    <div className="flex flex-wrap gap-1.5">
                      {DEMO_JOB.preferredSkills.map(s => (
                        <span key={s} className="px-2 py-1 rounded bg-blue-50 border border-blue-100 text-[11px] font-bold text-blue-700">
                          {s}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div variants={fadeUp} className="mb-6 flex items-center justify-between">
              <h2 className="text-lg font-display font-black text-text-main">Semantic Match Analysis</h2>
            </motion.div>

            {/* Grid */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-12">
              {DEMO_CANDIDATES.map((candidate, idx) => (
                <CandidateCard
                  key={candidate.id}
                  candidate={candidate}
                  delay={idx}
                />
              ))}
            </div>

            {/* Recruiter Summary */}
            <motion.div variants={fadeUp} className="mb-10 bg-[#111111] text-white border border-[#2F2F2F] rounded-2xl p-8 shadow-lg relative overflow-hidden">
              <div className="absolute top-0 right-0 w-64 h-64 bg-white/5 rounded-full blur-[60px] pointer-events-none -translate-y-1/2 translate-x-1/4" />
              
              <div className="relative z-10">
                <div className="flex items-center gap-2 mb-6 pb-6 border-b border-white/10">
                  <Brain className="w-6 h-6 text-blue-400" />
                  <h2 className="text-xl font-display font-black tracking-widest uppercase">AI Hiring Summary</h2>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                  <div>
                    <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-1">Applicants Evaluated</p>
                    <p className="text-3xl font-display font-black">4</p>
                  </div>
                  <div className="flex flex-col gap-2 border-l border-white/10 pl-6">
                    <div className="flex justify-between text-sm font-bold">
                      <span className="text-green-400">Recommended</span>
                      <span>1</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold">
                      <span className="text-yellow-400">Interview</span>
                      <span>1</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold">
                      <span className="text-orange-400">Hold</span>
                      <span>1</span>
                    </div>
                    <div className="flex justify-between text-sm font-bold">
                      <span className="text-red-400">Rejected</span>
                      <span>1</span>
                    </div>
                  </div>
                  <div className="border-l border-white/10 pl-6">
                    <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-1">Average Match</p>
                    <p className="text-3xl font-display font-black">78%</p>
                  </div>
                  <div className="border-l border-white/10 pl-6">
                    <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-1">Decision Confidence</p>
                    <p className="text-3xl font-display font-black text-blue-400">97%</p>
                  </div>
                  <div className="col-span-2 md:col-span-4 mt-2">
                     <p className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest inline-flex items-center gap-1.5"><Zap className="w-3 h-3 text-yellow-400"/> Processing Time: 2.3 seconds</p>
                  </div>
                </div>
              </div>
            </motion.div>

            {/* Bottom transition */}
            <motion.div variants={fadeUp} className="pt-8">
              <AiTransition
                nextStepLabel="Continue to Hidden Talent"
                nextStepHref={`/dashboard/hidden-talent?runAi=true`}
                steps={[
                  "Harshita Sharma Selected",
                  "Analyzing Hidden Growth Signals...",
                  "Building Career Trajectory Model...",
                  "Preparing Explainability Notes..."
                ]}
              />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
