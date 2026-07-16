"use client";

import React, { useState, useEffect } from "react";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain, Shield, TrendingUp, Target, AlertTriangle,
  CheckCircle2, XCircle, Sparkles, Award, BookOpen,
  ChevronDown, Clock, Star, Layers, MessageSquare,
  GraduationCap, Code2, Users, BarChart3, HelpCircle,
  FileText, Activity, ShieldAlert
} from "lucide-react";
import {
  Radar, RadarChart, PolarGrid, PolarAngleAxis, PolarRadiusAxis, ResponsiveContainer
} from "recharts";
import { interviewApi, jobsApi, candidatesApi, intelligenceApi } from "@/lib/api-services";
import { Button } from "@/components/ui/button";

/* ────────────────────────────────────────────────────────────── */
/*  Types                                                         */
/* ────────────────────────────────────────────────────────────── */

interface InterviewQuestion {
  question: string;
  why_ask: string;
  expected_answer: string;
  red_flags: string[];
  rubric: Record<string, string>;
}

interface InterviewGuide {
  executive_summary: string;
  strengths: string[];
  risks: string[];
  radar_scores: {
    communication: number;
    technical: number;
    leadership: number;
    ownership: number;
    learning: number;
    culture: number;
  };
  difficulty_level: string;
  recommended_duration_minutes: number;
  expected_salary_confidence: string;
  hiring_recommendation: {
    decision: string;
    confidence: number;
    reason: string;
  };
  recruiter_tips: {
    verify: string[];
    challenge: string[];
    ignore: string[];
  };
  interview_questions: {
    technical: InterviewQuestion[];
    behavioural: InterviewQuestion[];
    projects: InterviewQuestion[];
    architecture: InterviewQuestion[];
    problem_solving: InterviewQuestion[];
    weak_areas: InterviewQuestion[];
    hidden_talent_validation: InterviewQuestion[];
    follow_up_questions: InterviewQuestion[];
  };
  interview_flow: {
    introduction: string;
    technical: string;
    projects: string;
    system_design: string;
    behaviour: string;
    closing: string;
  };
}

/* ────────────────────────────────────────────────────────────── */
/*  Animations                                                    */
/* ────────────────────────────────────────────────────────────── */

const fadeUp = {
  initial: { opacity: 0, y: 20 },
  animate: { opacity: 1, y: 0 },
  transition: { duration: 0.5, ease: [0.16, 1, 0.3, 1] as const },
};

const stagger = {
  animate: { transition: { staggerChildren: 0.05 } },
};

/* ────────────────────────────────────────────────────────────── */
/*  Helpers                                                       */
/* ────────────────────────────────────────────────────────────── */

function GlassCard({ children, className = "", delay = 0 }: {
  children: React.ReactNode; className?: string; delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay, duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
      className={`rounded-2xl border border-border-glass bg-white shadow-sm p-6 ${className}`}
    >
      {children}
    </motion.div>
  );
}

function SectionHeader({ icon: Icon, title, color = "var(--purple)" }: {
  icon: React.ElementType; title: string; color?: string;
}) {
  return (
    <div className="flex items-center gap-3 mb-6">
      <div className="w-9 h-9 rounded-xl flex items-center justify-center" style={{ background: `${color}15` }}>
        <Icon size={18} style={{ color }} />
      </div>
      <h3 className="font-display text-base font-bold tracking-tight text-text-main">{title}</h3>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Expandable Question Accordion                                 */
/* ────────────────────────────────────────────────────────────── */

function ExpandableQuestionCard({ question }: { question: InterviewQuestion }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <div className="border border-border-glass rounded-xl overflow-hidden bg-white shadow-sm transition-all hover:shadow-md">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="w-full flex items-center justify-between p-4 bg-gray-50/50 hover:bg-gray-100/50 transition-colors text-left font-semibold text-text-main cursor-pointer"
      >
        <span className="text-sm pr-4 leading-snug">{question.question}</span>
        <motion.div
          animate={{ rotate: isOpen ? 180 : 0 }}
          transition={{ duration: 0.2 }}
          className="shrink-0"
        >
          <ChevronDown size={18} className="text-faint" />
        </motion.div>
      </button>

      <AnimatePresence initial={false}>
        {isOpen && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25, ease: "easeInOut" }}
            className="overflow-hidden border-t border-border-glass bg-white"
          >
            <div className="p-5 space-y-4 pl-12 bg-white">
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-muted block mb-1">Why ask this question</span>
                <p className="text-xs text-text-secondary leading-relaxed font-medium">{question.why_ask}</p>
              </div>
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-muted block mb-1">Expected strong answer</span>
                <p className="text-xs text-text-secondary leading-relaxed font-medium">{question.expected_answer}</p>
              </div>
              {question.red_flags && question.red_flags.length > 0 && (
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-red-500 block mb-1">Red Flags to watch out for</span>
                  <ul className="list-disc pl-4 space-y-1">
                    {question.red_flags.map((flag, idx) => (
                      <li key={idx} className="text-xs text-red-600 font-semibold">{flag}</li>
                    ))}
                  </ul>
                </div>
              )}
              {question.rubric && (
                <div>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-[#111111] block mb-2">Scoring Rubric (1-5)</span>
                  <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
                    {Object.entries(question.rubric).map(([score, desc]) => (
                      <div key={score} className="p-2.5 rounded-xl bg-gray-50 border border-border-glass text-center flex flex-col justify-between">
                        <span className="text-xs font-bold text-text-main">{score}</span>
                        <span className="text-[10px] text-muted font-medium mt-1 leading-snug break-words" title={desc}>{desc}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

/* ────────────────────────────────────────────────────────────── */
/*  Main View                                                     */
/* ────────────────────────────────────────────────────────────── */

export default function InterviewSimulatorPage() {
  const searchParams = useSearchParams();
  const initialJobId = searchParams ? searchParams.get("jobId") || "" : "";
  const initialCandidateId = searchParams ? searchParams.get("candidateId") || "" : "";

  // Selection states
  const [selectedJobId, setSelectedJobId] = useState(initialJobId);
  const [selectedCandidateId, setSelectedCandidateId] = useState(initialCandidateId);
  const [isSelecting, setIsSelecting] = useState(!initialJobId || !initialCandidateId);

  // Lists
  const [jobs, setJobs] = useState<any[]>([]);
  const [candidates, setCandidates] = useState<any[]>([]);

  const [guide, setGuide] = useState<InterviewGuide | null>(null);
  const [candidateName, setCandidateName] = useState("");
  const [jobTitle, setJobTitle] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  // Loading Steps Sequence
  const [currentStepIndex, setCurrentStepIndex] = useState(0);
  const [isDataLoaded, setIsDataLoaded] = useState(false);

  const loaderSteps = [
    { text: "Reading Resume", icon: "📄" },
    { text: "Checking Skills", icon: "✓" },
    { text: "Comparing Experience", icon: "✓" },
    { text: "Matching Job Requirements", icon: "✓" },
    { text: "Finding Hidden Talent", icon: "✓" },
    { text: "Creating Interview Questions", icon: "✓" },
    { text: "Preparing Recruiter Warmup Flow", icon: "✓" },
    { text: "Done", icon: "🎉" }
  ];

  // Load jobs list
  useEffect(() => {
    async function loadJobs() {
      try {
        const res = await jobsApi.list();
        setJobs(res.data.data.items || []);
      } catch (err) {
        console.error("Failed to load jobs", err);
      }
    }
    loadJobs();
  }, []);

  // Load candidates when job selection changes
  useEffect(() => {
    async function loadCandidatesForJob() {
      if (!selectedJobId) {
        setCandidates([]);
        return;
      }
      try {
        const res = await intelligenceApi.getMatch(selectedJobId);
        const rawMatches = res.data.data;
        if (Array.isArray(rawMatches) && rawMatches.length > 0) {
          const mapped = rawMatches.map((m: any) => ({
            id: m.candidate_id,
            name: m.candidate_name || "Unknown Candidate"
          }));
          setCandidates(mapped);
          if (mapped.length > 0 && !selectedCandidateId) {
            setSelectedCandidateId(mapped[0].id);
          }
        } else {
          const allRes = await candidatesApi.list();
          setCandidates(allRes.data.data.items || []);
          if (allRes.data.data.items && allRes.data.data.items.length > 0 && !selectedCandidateId) {
            setSelectedCandidateId(allRes.data.data.items[0].id);
          }
        }
      } catch {
        try {
          const allRes = await candidatesApi.list();
          setCandidates(allRes.data.data.items || []);
          if (allRes.data.data.items && allRes.data.data.items.length > 0 && !selectedCandidateId) {
            setSelectedCandidateId(allRes.data.data.items[0].id);
          }
        } catch (err) {
          console.error("Failed to load candidates", err);
        }
      }
    }
    loadCandidatesForJob();
  }, [selectedJobId]);

  const handleGenerate = async () => {
    if (!selectedJobId || !selectedCandidateId) {
      setError("Please select a Job and a Candidate");
      return;
    }
    setIsSelecting(false);
    setLoading(true);
    setError("");
    setGuide(null);
    setCurrentStepIndex(0);
    setIsDataLoaded(false);

    try {
      const [jobRes, candRes, guideRes] = await Promise.allSettled([
        jobsApi.get(selectedJobId),
        candidatesApi.get(selectedCandidateId),
        interviewApi.generateGuide(selectedJobId, selectedCandidateId),
      ]);

      if (jobRes.status === "fulfilled") setJobTitle(jobRes.value.data.data.title);
      if (candRes.status === "fulfilled") setCandidateName(candRes.value.data.data.name);

      if (guideRes.status === "fulfilled") {
        setGuide(guideRes.value.data.data as unknown as InterviewGuide);
        setIsDataLoaded(true);
      } else {
        setError("Failed to generate AI interview simulator details.");
        setLoading(false);
      }
    } catch {
      setError("An unexpected error occurred.");
      setLoading(false);
    }
  };

  // Auto-trigger if initial params exist
  useEffect(() => {
    if (initialJobId && initialCandidateId) {
      handleGenerate();
    }
  }, [initialJobId, initialCandidateId]);

  // Animated Loader Timer
  useEffect(() => {
    if (!loading) return;

    const timer = setInterval(() => {
      setCurrentStepIndex((prev) => {
        if (prev < loaderSteps.length - 2) {
          return prev + 1;
        }
        if (isDataLoaded && prev < loaderSteps.length - 1) {
          return prev + 1;
        }
        return prev;
      });
    }, 550);

    return () => clearInterval(timer);
  }, [loading, isDataLoaded]);

  // Finish Loading Transitions
  useEffect(() => {
    if (isDataLoaded && currentStepIndex === loaderSteps.length - 1) {
      const timeout = setTimeout(() => {
        setLoading(false);
      }, 1000);
      return () => clearTimeout(timeout);
    }
  }, [isDataLoaded, currentStepIndex]);

  /* ── Loader View ────────────────────────────────────────────── */
  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[80vh] py-12 max-w-lg mx-auto">
        <GlassCard className="w-full relative overflow-hidden bg-white border border-border-glass shadow-md p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#111111]/10 flex items-center justify-center text-[#111111]">
              <Brain size={20} className="animate-pulse" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-text-main">AI Hiring Coach</h2>
              <p className="text-xs text-muted">Building recruiter interview warmup workspace...</p>
            </div>
          </div>

          <div className="space-y-4 relative pl-4 border-l border-gray-100 ml-4 py-2">
            {loaderSteps.map((step, idx) => {
              const isCompleted = idx < currentStepIndex;
              const isActive = idx === currentStepIndex;
              const isPending = idx > currentStepIndex;

              return (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, x: -10 }}
                  animate={{ 
                    opacity: isPending ? 0.35 : 1,
                    x: 0,
                    scale: isActive ? 1.02 : 1
                  }}
                  transition={{ duration: 0.3 }}
                  className={`flex items-center gap-3 text-sm ${isActive ? 'font-bold text-text-main' : 'text-muted'}`}
                >
                  <span className={`w-5 h-5 rounded-full flex items-center justify-center text-xs font-mono select-none ${
                    isCompleted ? 'bg-green-100 text-green-600 font-bold' :
                    isActive ? 'bg-[#111111]/10 text-[#111111] border border-[#111111] animate-pulse font-bold' :
                    'bg-gray-100 text-gray-400'
                  }`}>
                    {step.icon === "✓" && isCompleted ? "✓" : step.icon}
                  </span>
                  <span>{step.text}</span>
                </motion.div>
              );
            })}
          </div>

          <div className="h-1 bg-gray-100 rounded-full overflow-hidden mt-8">
            <motion.div
              initial={{ width: 0 }}
              animate={{ width: `${(currentStepIndex / (loaderSteps.length - 1)) * 100}%` }}
              transition={{ duration: 0.3 }}
              className="h-full bg-[#111111]"
            />
          </div>
        </GlassCard>
      </div>
    );
  }

  /* ── Selection State ───────────────────────────────────────── */
  if (isSelecting) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[65vh] max-w-lg mx-auto py-12">
        <GlassCard className="w-full relative overflow-hidden bg-white border border-border-glass shadow-md p-8">
          <div className="flex items-center gap-4 mb-6">
            <div className="w-10 h-10 rounded-xl bg-[#111111]/10 flex items-center justify-center text-[#111111]">
              <Brain size={20} className="animate-pulse" />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-text-main">AI Interview Simulator</h2>
              <p className="text-xs text-muted">Generate a Recruiter Interview Guide</p>
            </div>
          </div>

          <div className="space-y-6">
            <div className="space-y-2">
              <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Select Target Job Position</label>
              <select
                value={selectedJobId}
                onChange={(e) => {
                  setSelectedJobId(e.target.value);
                  setSelectedCandidateId("");
                }}
                className="w-full px-4 py-3 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all"
              >
                <option value="">-- Choose Position --</option>
                {jobs.map((j) => (
                  <option key={j.id} value={j.id}>{j.title}</option>
                ))}
              </select>
            </div>

            <div className="space-y-2">
              <label className="text-xs uppercase font-mono font-bold tracking-wider text-muted">Select Candidate</label>
              <select
                value={selectedCandidateId}
                onChange={(e) => setSelectedCandidateId(e.target.value)}
                disabled={!selectedJobId}
                className="w-full px-4 py-3 rounded-xl border border-border-glass bg-gray-50/50 hover:bg-gray-50 text-sm focus:outline-none focus:ring-1 focus:ring-[#111111] transition-all disabled:opacity-50"
              >
                <option value="">-- Choose Candidate --</option>
                {candidates.map((c) => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>

            {error && <p className="text-xs font-semibold text-danger">{error}</p>}

            <Button
              onClick={handleGenerate}
              disabled={!selectedJobId || !selectedCandidateId}
              className="w-full py-3 rounded-xl font-bold transition-all bg-[#111111] text-white hover:bg-[#2F2F2F] disabled:opacity-50 cursor-pointer shadow-md"
            >
              Generate Interview Guide
            </Button>
          </div>
        </GlassCard>
      </div>
    );
  }

  /* ── Error View ─────────────────────────────────────────────── */
  if (error || !guide) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[60vh] gap-4">
        <AlertTriangle size={48} className="text-amber" />
        <h2 className="font-display text-xl font-bold">{error || "No guide available"}</h2>
        <p className="text-muted text-sm max-w-md text-center mb-2">
          Failed to generate AI Interview Guide. Try selecting another Candidate or Job.
        </p>
        <Button
          onClick={() => setIsSelecting(true)}
          className="px-6 py-2.5 rounded-xl bg-[#111111] text-white hover:bg-[#2F2F2F]"
        >
          Go Back to Selection
        </Button>
      </div>
    );
  }

  // Radar scores
  const radarData = [
    { subject: "Communication", A: guide.radar_scores.communication, fullMark: 5 },
    { subject: "Technical", A: guide.radar_scores.technical, fullMark: 5 },
    { subject: "Leadership", A: guide.radar_scores.leadership, fullMark: 5 },
    { subject: "Ownership", A: guide.radar_scores.ownership, fullMark: 5 },
    { subject: "Learning", A: guide.radar_scores.learning, fullMark: 5 },
    { subject: "Culture", A: guide.radar_scores.culture, fullMark: 5 },
  ];

  // Questions grouping
  const questionGroups = [
    { label: "Technical", icon: Code2, questions: guide.interview_questions.technical, color: "#06B6D4" },
    { label: "Behavioral", icon: Users, questions: guide.interview_questions.behavioural, color: "#3B82F6" },
    { label: "Projects", icon: Layers, questions: guide.interview_questions.projects, color: "#8B5CF6" },
    { label: "Architecture", icon: Target, questions: guide.interview_questions.architecture, color: "#10B981" },
    { label: "Problem Solving", icon: HelpCircle, questions: guide.interview_questions.problem_solving, color: "var(--cyan)" },
    { label: "Weak Areas", icon: AlertTriangle, questions: guide.interview_questions.weak_areas, color: "#F59E0B" },
    { label: "Hidden Talent Validation", icon: Sparkles, questions: guide.interview_questions.hidden_talent_validation, color: "var(--cyan)" },
    { label: "Follow-up Questions", icon: MessageSquare, questions: guide.interview_questions.follow_up_questions, color: "#6B7280" },
  ];

  // Flow Timeline steps
  const flowSteps = [
    { label: "Introduction", value: guide.interview_flow.introduction, time: "0-5 Mins" },
    { label: "Technical Review", value: guide.interview_flow.technical, time: "5-20 Mins" },
    { label: "Projects Deep Dive", value: guide.interview_flow.projects, time: "20-30 Mins" },
    { label: "System Design", value: guide.interview_flow.system_design, time: "30-45 Mins" },
    { label: "Behavioural Fit", value: guide.interview_flow.behaviour, time: "45-55 Mins" },
    { label: "Closing QA", value: guide.interview_flow.closing, time: "55-60 Mins" },
  ];

  const rec = guide.hiring_recommendation;
  const tips = guide.recruiter_tips;

  return (
    <motion.div
      initial="initial"
      animate="animate"
      variants={stagger}
      className="max-w-6xl mx-auto space-y-8 pb-16"
    >
      {/* ── HERO HEADER ────────────────────────────────────────── */}
      <GlassCard delay={0}>
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div className="space-y-3">
            <div className="flex items-center gap-3">
              <motion.p {...fadeUp} className="text-xs font-mono uppercase tracking-[0.2em] text-muted">
                Hiring Coach Warmup Guidance
              </motion.p>
              <Button
                onClick={() => setIsSelecting(true)}
                className="py-1 px-2.5 rounded-lg border border-border-glass text-[10px] font-mono font-bold text-muted hover:text-text-main hover:bg-black/[0.04] transition-colors cursor-pointer"
              >
                Change Candidate
              </Button>
            </div>
            <motion.h1 {...fadeUp} className="font-display text-3xl md:text-4xl font-extrabold text-text-main tracking-tight">
              {candidateName || "Candidate Simulator"}
            </motion.h1>
            <motion.p {...fadeUp} className="text-muted text-sm flex items-center gap-2 font-medium">
              <Target size={14} className="text-[#111111]" />
              {jobTitle || "Job Position"}
            </motion.p>
          </div>

          <div className="flex flex-col items-end gap-3 shrink-0">
            <div className={`px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase tracking-wider ${
              rec.decision === "Green" ? "bg-green-50 text-green-600 border border-green-100" :
              rec.decision === "Yellow" ? "bg-yellow-50 text-yellow-600 border border-yellow-100" :
              "bg-red-50 text-red-600 border border-red-100"
            }`}>
              Hiring Verdict: {rec.decision}
            </div>
            
            <div className="flex items-center gap-4 mt-2">
              <div className="text-center">
                <div className="font-display text-3xl font-black text-text-main">{guide.difficulty_level}</div>
                <div className="text-[10px] uppercase tracking-widest text-muted font-bold mt-0.5">Difficulty</div>
              </div>
              <div className="w-px h-10 bg-gray-200" />
              <div className="text-center">
                <div className="font-display text-3xl font-black text-[#111111]">{guide.recommended_duration_minutes}m</div>
                <div className="text-[10px] uppercase tracking-widest text-muted font-bold mt-0.5">Duration</div>
              </div>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* ── RADAR + EXECUTIVE SUMMARY ─────────────────────────── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        {/* Executive Summary */}
        <div className="lg:col-span-7 space-y-6">
          <GlassCard className="h-full flex flex-col justify-between" delay={0.1}>
            <div>
              <SectionHeader icon={FileText} title="Executive Interview Summary" color="var(--purple)" />
              <p className="text-text-main leading-relaxed text-[15px] font-medium mt-2">
                {guide.executive_summary}
              </p>

              {/* Strengths & Risks */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                <div className="p-4 rounded-xl bg-green-50/50 border border-green-100 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-green-700">
                    <CheckCircle2 size={14} />
                    <span>Top Strengths</span>
                  </div>
                  <ul className="space-y-1">
                    {guide.strengths.map((str, idx) => (
                      <li key={idx} className="text-xs text-green-800 font-medium list-disc ml-3">{str}</li>
                    ))}
                  </ul>
                </div>

                <div className="p-4 rounded-xl bg-red-50/50 border border-red-100 space-y-2">
                  <div className="flex items-center gap-2 text-xs font-bold text-red-700">
                    <ShieldAlert size={14} />
                    <span>Top Risks</span>
                  </div>
                  <ul className="space-y-1">
                    {guide.risks.map((risk, idx) => (
                      <li key={idx} className="text-xs text-red-800 font-medium list-disc ml-3">{risk}</li>
                    ))}
                  </ul>
                </div>
              </div>
            </div>
            
            <div className="pt-4 border-t border-border-glass mt-6 flex justify-between items-center text-xs text-muted">
              <span>Salary Confidence Range: <strong className="text-text-main">{guide.expected_salary_confidence}</strong></span>
              <span>AI Guidance Confidence: <strong className="text-[#111111]">{rec.confidence}%</strong></span>
            </div>
          </GlassCard>
        </div>

        {/* Radar Chart */}
        <div className="lg:col-span-5">
          <GlassCard className="h-full flex flex-col justify-between" delay={0.15}>
            <div>
              <SectionHeader icon={Activity} title="Candidate Radar Profile" color="var(--cyan)" />
              <p className="text-xs text-muted leading-relaxed mb-4">Competency breakdown mapped directly from parsed profile attributes.</p>
            </div>
            <div className="h-64 w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <RadarChart cx="50%" cy="50%" outerRadius="80%" data={radarData}>
                  <PolarGrid stroke="#e5e7eb" />
                  <PolarAngleAxis dataKey="subject" tick={{ fill: '#4B5563', fontSize: 10, fontWeight: 600 }} />
                  <PolarRadiusAxis angle={30} domain={[0, 5]} tick={{ fill: '#9CA3AF', fontSize: 8 }} />
                  <Radar name="Candidate" dataKey="A" stroke="var(--purple)" fill="var(--purple)" fillOpacity={0.2} />
                </RadarChart>
              </ResponsiveContainer>
            </div>
          </GlassCard>
        </div>
      </div>

      {/* ── INTERVIEW FLOW TIMELINE ──────────────────────────── */}
      <GlassCard delay={0.2}>
        <SectionHeader icon={Clock} title="Structured Recruiter Warmup Flow" color="var(--purple)" />
        <div className="grid grid-cols-1 md:grid-cols-6 gap-4 relative">
          {flowSteps.map((step, idx) => (
            <div key={idx} className="p-4 rounded-xl border border-border-glass bg-white shadow-sm flex flex-col justify-between h-full hover:shadow-md transition-shadow">
              <div>
                <span className="text-[10px] font-mono font-bold text-[#111111] uppercase tracking-wider block mb-1.5">{step.time}</span>
                <h4 className="text-sm font-bold text-text-main font-display mb-1">{step.label}</h4>
                <p className="text-xs text-muted leading-relaxed font-medium">{step.value}</p>
              </div>
            </div>
          ))}
        </div>
      </GlassCard>

      {/* ── ACCORDION QUESTIONS ──────────────────────────────── */}
      <GlassCard delay={0.25}>
        <SectionHeader icon={MessageSquare} title="AI Inferred Interview Questions" color="var(--cyan)" />
        <div className="space-y-6">
          {questionGroups.map((group) => {
            if (!group.questions || group.questions.length === 0) return null;
            return (
              <div key={group.label} className="space-y-3">
                <div className="flex items-center gap-2">
                  <group.icon size={14} style={{ color: group.color }} />
                  <span className="text-sm font-bold text-text-main">{group.label} Questions</span>
                </div>
                <div className="space-y-3 pl-4 border-l-2 border-gray-100">
                  {group.questions.map((q, idx) => (
                    <ExpandableQuestionCard key={idx} question={q} />
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      </GlassCard>

      {/* ── HIRING ADVICE ────────────────────────────────────── */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <GlassCard className="border-green-100 bg-green-50/20" delay={0.3}>
          <div className="flex items-center gap-2.5 text-green-700 font-bold text-sm mb-3">
            <CheckCircle2 size={18} />
            <span>Green Flags (Proceed)</span>
          </div>
          <p className="text-xs text-green-800 leading-relaxed font-medium">
            Excellent alignment with required skills and experiences. Transferable competencies indicate high growth potential. Verify core values match and outline career growth paths to secure offer closure.
          </p>
        </GlassCard>

        <GlassCard className="border-yellow-100 bg-yellow-50/20" delay={0.35}>
          <div className="flex items-center gap-2.5 text-yellow-700 font-bold text-sm mb-3">
            <AlertTriangle size={18} />
            <span>Yellow Flags (Caution)</span>
          </div>
          <p className="text-xs text-yellow-800 leading-relaxed font-medium">
            Candidate is missing key secondary tools. Ensure you probe their learning agility, reference their project portfolio during technical screens, and validation expected onboarding and ramp up times.
          </p>
        </GlassCard>

        <GlassCard className="border-red-100 bg-red-50/20" delay={0.4}>
          <div className="flex items-center gap-2.5 text-red-700 font-bold text-sm mb-3">
            <ShieldAlert size={18} />
            <span>Red Flags (Evaluate)</span>
          </div>
          <p className="text-xs text-red-800 leading-relaxed font-medium">
            Significant gaps on production-level scaling. Verify exact contributions to larger system architectures. Assess communication clarity during stress questions and outline onboarding risk vectors.
          </p>
        </GlassCard>
      </div>

      {/* ── RECRUITER COACHING TIPS ──────────────────────────── */}
      <GlassCard delay={0.45}>
        <SectionHeader icon={BookOpen} title="Hiring Coach Recruiter Tips" color="var(--purple)" />
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-4 rounded-xl bg-gray-50 border border-border-glass">
            <span className="text-xs font-bold text-text-main block mb-2 font-display uppercase tracking-wider">What to Verify</span>
            <ul className="space-y-2">
              {tips.verify.map((item, idx) => (
                <li key={idx} className="text-xs text-muted font-medium flex items-start gap-2">
                  <span className="text-[#111111] font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 border border-border-glass">
            <span className="text-xs font-bold text-text-main block mb-2 font-display uppercase tracking-wider">What to Challenge</span>
            <ul className="space-y-2">
              {tips.challenge.map((item, idx) => (
                <li key={idx} className="text-xs text-muted font-medium flex items-start gap-2">
                  <span className="text-[#111111] font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="p-4 rounded-xl bg-gray-50 border border-border-glass">
            <span className="text-xs font-bold text-text-main block mb-2 font-display uppercase tracking-wider">What to Ignore</span>
            <ul className="space-y-2">
              {tips.ignore.map((item, idx) => (
                <li key={idx} className="text-xs text-muted font-medium flex items-start gap-2">
                  <span className="text-[#111111] font-bold">•</span>
                  <span>{item}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </GlassCard>
    </motion.div>
  );
}
