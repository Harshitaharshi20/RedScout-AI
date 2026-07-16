"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles, TrendingUp, ChevronDown, Check, Zap, Eye,
  ArrowDown, Brain, FileSearch, ArrowRight, ShieldCheck,
  Activity, Code2, Users2, Building2
} from "lucide-react";
import { useSearchParams, useRouter } from "next/navigation";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { AiEvidenceCard } from "@/components/demo/AiEvidenceCard";
import { AiTransition } from "@/components/demo/AiTransition";
import { AiLoadingState } from "@/components/demo/AiLoadingState";

/* ─────────────────────────────────────────────────────── */
/*  Demo Data                                               */
/* ─────────────────────────────────────────────────────── */

const DEMO_CANDIDATES = {
  "d1": {
    id: "d1",
    name: "Harshita Sharma",
    role: "Backend Engineer",
    atsRank: 42,
    redscoutRank: 2,
    promotionDelta: 40,
    estimatedConfidence: 97,
    businessImpact: "Expected to save $120k/yr via infrastructure optimization",
    learningVelocity: "Top 2% (94th Percentile)",
    openSource: "2.3k Stars, Python Ecosystem",
    transferableSkills: ["Microservices Architecture", "Technical Mentorship", "System Design"],
    whyAtssMissed: "Traditional ATS systems filtered out Harshita due to missing exact keywords like 'Kubernetes' and a title mismatch ('Data Engineer' in previous role). They failed to recognize her deep AWS architecture experience which perfectly substitutes the Kubernetes requirement for this specific team.",
    aiPromotion: "RedScout AI identified that her OSS project ('django-scale-utils') implements the exact distributed locking pattern we need. Her learning velocity suggests she can master the remaining missing skills in under 3 weeks.",
    aiSignals: ["OSS Maintainer", "High Learning Velocity", "Cross-domain Architecture"],
  },
  "d2": {
    id: "d2",
    name: "Ananya Verma",
    role: "Full Stack Developer",
    atsRank: 65,
    redscoutRank: 4,
    promotionDelta: 61,
    estimatedConfidence: 91,
    businessImpact: "Will accelerate feature delivery by 20% due to documentation quality",
    learningVelocity: "Top 8%",
    openSource: "Active contributor to Next.js docs",
    transferableSkills: ["Technical Writing", "Design Systems", "API Design"],
    whyAtssMissed: "Rejected automatically because her degree is in Literature, not Computer Science, and she lacked '5 years of enterprise Java' experience, despite having 6 years of modern full-stack JavaScript experience.",
    aiPromotion: "RedScout AI analyzed her portfolio repository and found her system design proposals were merged and adopted company-wide at her last job. Her ability to translate business requirements to architecture is exceptional.",
    aiSignals: ["Exceptional Documentation", "Design System Architecture"],
  },
  "d3": {
    id: "d3",
    name: "Rahul Patel",
    role: "AI Engineer",
    atsRank: 28,
    redscoutRank: 5,
    promotionDelta: 23,
    estimatedConfidence: 88,
    businessImpact: "High ROI: Can build, deploy, and monitor models independently",
    learningVelocity: "Top 12%",
    openSource: "Maintains 2 PyTorch utility libs",
    transferableSkills: ["Cloud Cost Optimization", "DevOps", "Data Engineering"],
    whyAtssMissed: "ATS ranked him low for a pure 'Machine Learning Engineer' role because his previous titles were 'Backend Developer' and 'DevOps Engineer'. It completely missed his active AI side projects.",
    aiPromotion: "RedScout AI recognized that his deep backend and DevOps background makes him an 'end-to-end' AI engineer. He doesn't just train models; he knows how to deploy them cost-effectively at scale.",
    aiSignals: ["Full-Stack AI", "Cost Optimization"],
  },
  "d4": {
    id: "d4",
    name: "Priyanshu Singh",
    role: "Java Developer",
    atsRank: 89,
    redscoutRank: 7,
    promotionDelta: 82,
    estimatedConfidence: 85,
    businessImpact: "Brings strong founder mentality to product engineering",
    learningVelocity: "Top 15%",
    openSource: "Startup Founder (Bootstrapped)",
    transferableSkills: ["Product Management", "Resource Constraint Adaptability"],
    whyAtssMissed: "Rejected by ATS for an 'employment gap' while he was building his own startup, and for missing 'Spring Boot 3.x' keywords on his resume.",
    aiPromotion: "RedScout AI evaluated the complexity of the product he built from scratch. A founder's adaptability and product-thinking is invaluable for this cross-functional role. The semantic engine easily mapped his older Spring experience to the current requirement.",
    aiSignals: ["Founder Mentality", "Product-Engineering Hybrid"],
  },
};

/* ─────────────────────────────────────────────────────── */
/*  Page Component                                          */
/* ─────────────────────────────────────────────────────── */

export default function HiddenTalentPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  
  // Enforce Universal Context
  const candidateId = searchParams.get("candidateId") || "d1";
  const candidate = DEMO_CANDIDATES[candidateId as keyof typeof DEMO_CANDIDATES] || DEMO_CANDIDATES["d1"];

  const [expanded, setExpanded] = useState(false);
  const [mode, setMode] = useState<"empty" | "loading" | "results">("empty");

  return (
    <motion.div
      variants={staggerContainer(0.08)}
      initial="initial"
      animate="animate"
      className="max-w-6xl mx-auto space-y-8 pb-16 select-none"
    >
      <motion.div variants={fadeUp}>
        <AiEvidenceCard 
          candidateName={candidate.name}
          targetRole={candidate.role}
        />
      </motion.div>

      {/* Hero section */}
      <motion.div variants={fadeUp} className="flex items-start gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-amber-50 border border-amber-200 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Eye className="w-5 h-5 text-amber-600" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-display font-black tracking-tight text-text-main">Hidden Talent Discovery Engine</h1>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">Anti-Bias Engine</span>
          </div>
          <p className="text-sm text-muted">
            Identifying exceptional candidates that traditional ATS keyword filters incorrectly rejected.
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
              <Eye className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-text-main mb-2">Select a candidate to begin evaluation.</h3>
            <p className="text-sm text-muted max-w-md mb-6">
              RedScout will analyze transferable skills, learning velocity, and overlooked experience to find hidden potential.
            </p>
            <button
              onClick={() => setMode("loading")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#111111] text-white font-bold text-sm hover:bg-[#2F2F2F] hover:-translate-y-[2px] transition-all duration-300 shadow-md active:scale-95"
            >
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>Discover Hidden Talent</span>
            </button>
          </motion.div>
        )}

        {mode === "loading" && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <AiLoadingState
              steps={[
                "Scanning ATS Rejections...",
                "Evaluating Transferable Skills...",
                "Measuring Learning Velocity...",
                "Finding Hidden Signals..."
              ]}
              durationPerStep={800}
              onComplete={() => setMode("results")}
            />
          </motion.div>
        )}

        {mode === "results" && (
          <motion.div key="results" variants={staggerContainer(0.1)} initial="initial" animate="animate" className="space-y-8">
            <motion.div variants={fadeUp} className="rounded-2xl border border-gray-200 bg-white shadow-sm overflow-hidden p-8 flex flex-col md:flex-row gap-12 items-center justify-center">
              
              {/* ATS vs RedScout */}
              <div className="flex flex-col items-center justify-center bg-gray-50 rounded-2xl border border-gray-200 p-10 w-full md:w-1/2 text-center">
                <span className="text-xs font-mono font-bold text-gray-400 uppercase tracking-widest mb-3">Traditional ATS</span>
                <span className="text-4xl font-display font-black text-gray-300 line-through decoration-gray-300 mb-6">Rejected</span>
                
                <div className="my-2 text-gray-300">
                  <ArrowDown className="w-5 h-5 animate-bounce" />
                </div>
                
                <span className="text-xs font-mono font-bold text-green-600 uppercase tracking-widest mb-3 mt-4">RedScout AI</span>
                <span className="text-5xl font-display font-black text-green-600">Strong Hire</span>
              </div>

              {/* Reasons */}
              <div className="w-full md:w-1/2 flex flex-col justify-center">
                <h3 className="text-2xl font-display font-black text-[#111111] mb-8">
                  Why did RedScout AI promote {candidate.name.split(" ")[0]}?
                </h3>
                
                <ul className="space-y-6 text-lg font-bold text-gray-700">
                  <li className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center flex-shrink-0">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <span>Learning Velocity</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center flex-shrink-0">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <span>Open Source</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center flex-shrink-0">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <span>Architecture Thinking</span>
                  </li>
                  <li className="flex items-center gap-4">
                    <div className="w-8 h-8 rounded-full bg-green-50 border border-green-200 flex items-center justify-center flex-shrink-0">
                      <Check className="w-4 h-4 text-green-600" />
                    </div>
                    <span>Backend Ownership</span>
                  </li>
                </ul>
              </div>

            </motion.div>

            {/* Bottom transition */}
            <motion.div variants={fadeUp}>
              <AiTransition
                nextStepLabel="Continue to Hiring Copilot"
                nextStepHref={`/dashboard/ai-report?candidateId=${candidateId}`}
                steps={[
                  "Candidate Promoted to Top 5",
                  "Evaluating Long-Term Trajectory...",
                  "Analyzing Interview Feedback...",
                  "Simulating Business Impact...",
                  "Generating Copilot Recommendation..."
                ]}
              />
            </motion.div>

          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
