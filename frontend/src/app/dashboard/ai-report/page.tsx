"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Shield, TrendingUp, AlertTriangle,
  CheckCircle2, Sparkles, Zap, Award, BookOpen,
  ChevronDown, MessageSquare
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { AiEvidenceCard } from "@/components/demo/AiEvidenceCard";
import { AiTransition } from "@/components/demo/AiTransition";
import { AiLoadingState } from "@/components/demo/AiLoadingState";

/* ────────────────────────────────────────────────────────────── */
/*  Demo Data                                                     */
/* ────────────────────────────────────────────────────────────── */

const DEMO_REPORT = {
  executive_summary:
    "Harshita Sharma is an exceptional Backend Engineer candidate whose trajectory mirrors the demands of this role with extraordinary precision. Her 5-year career shows deliberate progression from contributor to system designer, with OSS contributions that signal technical ownership rarely seen at this experience level. RedScout's semantic analysis places her in the 94th percentile across all candidates evaluated for backend roles this quarter.",
  recommendation: {
    decision: "STRONG HIRE",
    confidence_score: 97,
    key_reason: "Exceptional system design depth, proven high-velocity learning, and founder-level ownership mentality."
  },
  strengths: [
    { title: "System Design Depth", description: "Successfully migrated a monolithic architecture to microservices on AWS, reducing latency by 40%." },
    { title: "OSS Contributions", description: "Maintains 'django-scale-utils' with over 2.3k stars, signaling deep Python ecosystem mastery." },
    { title: "Learning Velocity", description: "Acquired Docker and Redis expertise within 6 months while shipping production code." }
  ],
  risks: [
    { title: "Kubernetes Experience", description: "Limited hands-on K8s experience in production.", mitigation: "Given her high learning velocity (top 2%), she is expected to ramp up on K8s within 2-3 weeks with proper mentorship." }
  ],
  interview_questions: [
    { question: "Can you walk us through a time you had to optimize a slow database query in production? What tools did you use and what was the impact?", intent: "Assess deep PostgreSQL knowledge and practical optimization experience." },
    { question: "How would you design a rate limiter for our public API to prevent abuse while ensuring high availability?", intent: "Evaluate system design fundamentals and edge-case thinking." }
  ],
  future_growth: {
    trajectory: "On track for Staff/Principal level within 24-36 months.",
    next_skills: "Kubernetes, Advanced Distributed Tracing, Cross-team Architecture Leadership."
  }
};

/* ────────────────────────────────────────────────────────────── */
/*  Typewriter Component                                          */
/* ────────────────────────────────────────────────────────────── */

function TypingDecision({ onComplete }: { onComplete: () => void }) {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const sequence = async () => {
      await new Promise(r => setTimeout(r, 800));
      setStep(1);
      await new Promise(r => setTimeout(r, 800));
      setStep(2);
      await new Promise(r => setTimeout(r, 800));
      setStep(3); // revealed
      onComplete();
    };
    sequence();
  }, [onComplete]);

  return (
    <div className="flex flex-col items-center justify-center p-8 bg-[#111111] text-white rounded-2xl shadow-lg border border-[#2F2F2F] min-h-[160px]">
      {step < 3 ? (
        <div className="flex flex-col items-start gap-4 font-mono text-sm text-gray-300 w-full max-w-sm mx-auto">
          {step >= 0 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              Analyzing Long-Term Success... <span className="text-green-500">███████</span>
            </motion.div>
          )}
          {step >= 1 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              Evaluating Team Fit... <span className="text-green-500">██████████</span>
            </motion.div>
          )}
          {step >= 2 && (
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
              Predicting Retention... <span className="text-green-500">██████████████</span>
            </motion.div>
          )}
        </div>
      ) : (
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          className="flex flex-col items-center w-full"
        >
          <span className="text-[10px] font-mono font-bold text-gray-400 uppercase tracking-widest mb-2 block text-center">Decision Ready</span>
          <div className="flex items-center justify-center gap-3 w-full">
            <span className="w-4 h-4 rounded-full bg-green-500 animate-pulse shadow-[0_0_15px_rgba(34,197,94,0.5)]" />
            <span className="text-3xl font-display font-black tracking-widest text-green-400">STRONG HIRE</span>
          </div>
        </motion.div>
      )}
    </div>
  );
}

function ReportSection({ title, icon: Icon, children }: { title: string, icon: any, children: React.ReactNode }) {
  return (
    <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm">
      <div className="flex items-center gap-3 mb-6">
        <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center">
          <Icon className="w-5 h-5 text-[#111111]" />
        </div>
        <span className="font-display font-black text-xl text-[#111111]">{title}</span>
      </div>
      <div>{children}</div>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Page Component                                                */
/* ────────────────────────────────────────────────────────────── */

export default function HiringCopilotPage() {
  const searchParams = useSearchParams();
  const candidateId = searchParams.get("candidateId") || "d1";
  const name = candidateId === "d1" ? "Harshita Sharma" : candidateId === "d2" ? "Ananya Verma" : candidateId === "d3" ? "Rahul Patel" : "Priyanshu Singh";
  const role = candidateId === "d1" ? "Backend Engineer" : candidateId === "d2" ? "Full Stack Developer" : candidateId === "d3" ? "AI Engineer" : "Java Developer";

  const [mode, setMode] = useState<"empty" | "loading" | "results">("empty");
  const [decisionRevealed, setDecisionRevealed] = useState(false);

  return (
    <motion.div
      variants={staggerContainer(0.08)}
      initial="initial"
      animate="animate"
      className="max-w-4xl mx-auto space-y-6 pb-16 select-none"
    >
      <motion.div variants={fadeUp}>
        <AiEvidenceCard 
          candidateName={name}
          targetRole={role}
        />
      </motion.div>

      {/* Hero section */}
      <motion.div variants={fadeUp} className="flex items-start gap-3 mb-8">
        <div className="w-10 h-10 rounded-xl bg-purple-50 border border-purple-200 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Brain className="w-5 h-5 text-purple-600" />
        </div>
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <h1 className="text-2xl font-display font-black tracking-tight text-text-main">AI Hiring Decision Assistant</h1>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded-full bg-purple-50 text-purple-700 border border-purple-200">Executive Report</span>
          </div>
          <p className="text-sm text-muted">
            Comprehensive AI analysis focusing on business impact, long-term ROI, and structured recruiter reasoning.
          </p>
        </div>
      </motion.div>

      {/* Mode Switches */}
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
              <Sparkles className="w-6 h-6 text-gray-400" />
            </div>
            <h3 className="text-lg font-display font-bold text-text-main mb-2">Waiting for candidate intelligence...</h3>
            <p className="text-sm text-muted max-w-md mb-6">
              Select Generate Report to synthesize all prior evidence into a final hiring recommendation and business impact analysis.
            </p>
            <button
              onClick={() => setMode("loading")}
              className="flex items-center gap-2 px-6 py-3 rounded-xl bg-[#111111] text-white font-bold text-sm hover:bg-[#2F2F2F] hover:-translate-y-[2px] transition-all shadow-md active:scale-95"
            >
              <Zap className="w-4 h-4 text-yellow-400" />
              <span>Generate Report</span>
            </button>
          </motion.div>
        )}

        {mode === "loading" && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <AiLoadingState
              steps={[
                "Evaluating Business Impact...",
                "Synthesizing Interview Notes...",
                "Calculating Long-Term ROI...",
                "Generating Hiring Recommendation..."
              ]}
              durationPerStep={800}
              onComplete={() => setMode("results")}
            />
          </motion.div>
        )}

        {mode === "results" && (
          <motion.div key="results" variants={staggerContainer(0.1)} initial="initial" animate="animate" className="space-y-6">
            <motion.div variants={fadeUp}>
              <TypingDecision onComplete={() => setDecisionRevealed(true)} />
            </motion.div>

            <AnimatePresence>
              {decisionRevealed && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3 }}
                  className="space-y-4"
                >
                  <ReportSection title="Executive Summary" icon={BookOpen}>
                    <p className="text-gray-700 leading-relaxed text-sm font-semibold">{DEMO_REPORT.executive_summary}</p>
                  </ReportSection>

                  <ReportSection title="Business Impact & Strengths" icon={Award}>
                    <div className="grid gap-4">
                      {DEMO_REPORT.strengths.map((strength, idx) => (
                        <div key={idx} className="flex gap-3">
                          <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                          <div>
                            <h4 className="font-bold text-gray-900 text-sm">{strength.title}</h4>
                            <p className="text-gray-600 text-sm mt-1 leading-relaxed">{strength.description}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ReportSection>

                  <ReportSection title="Suggested Interview Questions" icon={MessageSquare}>
                    <div className="space-y-4">
                      {DEMO_REPORT.interview_questions.map((q, idx) => (
                        <div key={idx} className="p-4 rounded-xl border border-gray-200 bg-gray-50">
                          <p className="font-bold text-gray-900 text-sm italic">"{q.question}"</p>
                          <div className="mt-2 flex items-center gap-2">
                            <Zap className="w-3.5 h-3.5 text-blue-500" />
                            <span className="text-xs font-semibold text-blue-700">Intent: {q.intent}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </ReportSection>

                </motion.div>
              )}
            </AnimatePresence>
            
            {decisionRevealed && (
              <motion.div variants={fadeUp} className="pt-8">
                <AiTransition
                  nextStepLabel="Continue to Synapse Memory"
                  nextStepHref={`/dashboard/synapse-memory?candidateId=${candidateId}`}
                  steps={[
                    "Report Generated",
                    "Evaluating Candidate Progression...",
                    "Building Time-Series Memory...",
                    "Extracting Key Milestones..."
                  ]}
                />
              </motion.div>
            )}

          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
