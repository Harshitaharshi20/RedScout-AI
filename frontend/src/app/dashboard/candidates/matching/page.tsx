"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  Sparkles,
  Cpu,
  UserCheck,
  Play,
  Share2,
  Table,
  Check,
  AlertTriangle,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScoreRing } from "@/components/shared/score-ring";
import { ScoreBar } from "@/components/shared/score-bar";
import { AnimatedGradientBorder } from "@/components/shared/animated-gradient-border";
import { useNotificationStore } from "@/stores/notification-store";
import { jobsApi, intelligenceApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import type { JobSummaryResponse, CandidateMatchResult } from "@/types/api";

export default function CandidateMatchingWorkspacePage() {
  const searchParams = useSearchParams();
  const initialJobId = searchParams ? searchParams.get("job_id") : null;
  const addNotification = useNotificationStore((state) => state.addNotification);

  // App States
  const [jobs, setJobs] = useState<JobSummaryResponse[]>([]);
  const [selectedJobId, setSelectedJobId] = useState<string>("");
  const [isMatching, setIsMatching] = useState(false);
  const [matchingComplete, setMatchingComplete] = useState(false);
  
  // Selection
  const [rankedCandidates, setRankedCandidates] = useState<CandidateMatchResult[]>([]);
  const [selectedCandidateId, setSelectedCandidateId] = useState<string>("");

  // Load active positions on mount
  useEffect(() => {
    async function loadPositions() {
      try {
        const res = await jobsApi.list();
        const items = res.data.data.items;
        setJobs(items);
        
        if (items.length > 0) {
          const preselected = items.find(j => j.id === initialJobId) || items[0];
          setSelectedJobId(preselected.id);
        }
      } catch (err: any) {
        addNotification({
          type: "danger",
          title: "Failed to Load Positions",
          message: err?.response?.data?.detail || "Could not retrieve jobs dropdown."
        });
      }
    }
    loadPositions();
  }, [initialJobId, addNotification]);

  // Attempt to check if cached matching results exist
  useEffect(() => {
    async function checkCachedMatch() {
      if (!selectedJobId) return;
      setMatchingComplete(false);
      setRankedCandidates([]);
      
      try {
        const res = await intelligenceApi.getMatch(selectedJobId);
        const rawMatches = res.data.data;
        if (Array.isArray(rawMatches) && rawMatches.length > 0) {
          const mapped: CandidateMatchResult[] = rawMatches.map((m: any) => ({
            candidate_id: m.candidate_id,
            candidate_name: m.candidate_name || "Unknown Candidate",
            overall_score: m.ranking?.overall_score || 0,
            skill_match_score: m.ranking?.breakdown?.skill_score || 0,
            experience_match_score: m.ranking?.breakdown?.experience_score || 0,
            explanation: m.explanation?.why_ranked_high || "",
            hidden_talents: m.hidden_talent?.transferable_skills || [],
            matched_skills: m.explanation?.strengths || [],
            missing_skills: m.explanation?.missing_skills || [],
          }));
          setRankedCandidates(mapped);
          setSelectedCandidateId(mapped[0].candidate_id);
          setMatchingComplete(true);
        }
      } catch (err) {
        // Ignored: No cached match available is expected, user will click Run Matching.
      }
    }
    checkCachedMatch();
  }, [selectedJobId]);

  const triggerMatching = async () => {
    if (!selectedJobId) {
      addNotification({
        type: "warning",
        title: "No Position Selected",
        message: "Please select a target position to match against."
      });
      return;
    }

    setIsMatching(true);
    setMatchingComplete(false);
    
    try {
      addNotification({
        type: "info",
        title: "AI Match Started",
        message: "Computing requirements vectors and searching local FAISS space..."
      });

      const res = await intelligenceApi.runMatch(selectedJobId);
      const rawMatches = res.data.data;
      
      if (Array.isArray(rawMatches) && rawMatches.length > 0) {
        const mapped: CandidateMatchResult[] = rawMatches.map((m: any) => ({
          candidate_id: m.candidate_id,
          candidate_name: m.candidate_name || "Unknown Candidate",
          overall_score: m.ranking?.overall_score || 0,
          skill_match_score: m.ranking?.breakdown?.skill_score || 0,
          experience_match_score: m.ranking?.breakdown?.experience_score || 0,
          explanation: m.explanation?.why_ranked_high || "",
          hidden_talents: m.hidden_talent?.transferable_skills || [],
          matched_skills: m.explanation?.strengths || [],
          missing_skills: m.explanation?.missing_skills || [],
        }));
        setRankedCandidates(mapped);
        setSelectedCandidateId(mapped[0].candidate_id);
      } else {
        setRankedCandidates([]);
      }
      setMatchingComplete(true);
      
      addNotification({
        type: "ai",
        title: "Matching Completed",
        message: "Hiring vectors computed and structured explanations mapped."
      });
    } catch (err: any) {
      addNotification({
        type: "danger",
        title: "Matching Failed",
        message: err?.response?.data?.detail || "AI matching engine failed to calculate results."
      });
    } finally {
      setIsMatching(false);
    }
  };

  const selectedCandidate = rankedCandidates.find(c => c.candidate_id === selectedCandidateId);
  const selectedJob = jobs.find(j => j.id === selectedJobId);

  return (
    <motion.div
      variants={staggerContainer()}
      initial="initial"
      animate="animate"
      className="space-y-8 select-none"
    >
      {/* SECTION 1: Page Header */}
      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Candidate Intelligence</h1>
          <p className="text-xs text-text-tertiary mt-1">Run vector matching and explain decision-making metrics.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={triggerMatching} variant="brand" size="sm" className="flex items-center gap-1.5" disabled={isMatching}>
            {isMatching ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Play className="w-3.5 h-3.5 fill-accent-cyan text-accent-cyan" />
            )}
            <span>{isMatching ? "Computing Matches..." : "Run Matching"}</span>
          </Button>
        </div>
      </motion.div>

      {/* SECTION 2: Job Selection Area */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-3 gap-6 items-start">
        <Card className="md:col-span-1">
          <CardHeader className="pb-4">
            <CardTitle className="text-xs font-bold text-text-tertiary uppercase">Target Position</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4">
            <select
              value={selectedJobId}
              onChange={(e) => setSelectedJobId(e.target.value)}
              className="w-full h-10 px-3 rounded-lg border border-border-default bg-bg-surface text-sm text-text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus"
            >
              {jobs.map((job) => (
                <option key={job.id} value={job.id}>{job.title}</option>
              ))}
            </select>
          </CardContent>
        </Card>

        {selectedJob && (
          <Card className="md:col-span-2">
            <CardContent className="p-6 text-xs text-text-secondary leading-relaxed space-y-3">
              <p><strong>Gemini JD Profile:</strong> High-performance position profile resolved in state: <span className="text-brand-300 font-bold">{selectedJob.status}</span>.</p>
              <div className="text-[10px] text-text-tertiary">
                Created: {new Date(selectedJob.created_at).toLocaleDateString()}
              </div>
            </CardContent>
          </Card>
        )}
      </motion.div>

      {/* Split Workspace layouts */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Column (5 columns) - Matching timeline & Top Candidates list */}
        <div className="lg:col-span-5 space-y-6">
          <AnimatePresence mode="wait">
            
            {/* SECTION 3: Matching Progress timeline */}
            {isMatching && (
              <motion.div
                key="matching"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
              >
                <Card className="border-accent-cyan/15 bg-accent-cyan-dim/5">
                  <CardHeader>
                    <CardTitle className="text-sm font-bold text-accent-cyan flex items-center gap-2">
                      <Cpu className="w-4 h-4 animate-pulse" />
                      <span>Computing Similarity Matrices</span>
                    </CardTitle>
                    <CardDescription>Matching embeddings against candidate vectors.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4 flex flex-col items-center justify-center py-12">
                    <Loader2 className="w-8 h-8 animate-spin text-accent-cyan mb-2" />
                    <p className="text-xs font-bold text-text-secondary">Searching FAISS index and generating Gemini explainability reports...</p>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* SECTION 4: Top Candidates cards list */}
            {matchingComplete && rankedCandidates.length > 0 && (
              <motion.div
                key="candidates"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                className="space-y-4"
              >
                <h3 className="text-xs font-bold text-text-tertiary uppercase tracking-wider">Top Candidates Found</h3>
                {rankedCandidates.map((cand, idx) => {
                  const isSelected = cand.candidate_id === selectedCandidateId;
                  const hasTalents = cand.hidden_talents && cand.hidden_talents.length > 0;
                  
                  return (
                    <Card
                      key={cand.candidate_id}
                      onClick={() => setSelectedCandidateId(cand.candidate_id)}
                      className={`cursor-pointer transition-all duration-200 ${
                        isSelected 
                          ? "border-brand-500 bg-brand-500/5 shadow-glow" 
                          : "hover:border-border-default"
                      }`}
                    >
                      <CardContent className="p-5 flex items-center justify-between gap-4">
                        <div className="flex items-center gap-3">
                          <div className="w-7 h-7 rounded-full bg-brand-500/10 border border-brand-500/20 flex items-center justify-center font-bold text-xs text-brand-300">
                            {idx + 1}
                          </div>
                          <div>
                            <div className="flex items-center gap-2">
                              <h4 className="text-sm font-bold text-text-primary">{cand.candidate_name}</h4>
                              {hasTalents && (
                                <span className="text-[9px] flex items-center gap-0.5 px-1 py-0.5 rounded bg-accent-cyan-dim/40 text-accent-cyan border border-accent-cyan/20 animate-pulse">
                                  <Sparkles className="w-2.5 h-2.5" />
                                  <span>Talent</span>
                                </span>
                              )}
                            </div>
                          </div>
                        </div>
                        <ScoreRing score={Math.round(cand.overall_score)} size={48} />
                      </CardContent>
                    </Card>
                  );
                })}
              </motion.div>
            )}

            {matchingComplete && rankedCandidates.length === 0 && (
              <div className="text-center py-6 text-xs text-text-tertiary italic">
                No matched candidates found for this position. Please upload candidate resumes first.
              </div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Column (7 columns) - Candidate score breakdown, Explainability, Matrix */}
        <div className="lg:col-span-7 space-y-6">
          <AnimatePresence mode="wait">
            {matchingComplete && selectedCandidate && (
              <motion.div
                key="explanations"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="space-y-6"
              >
                {/* SECTION 5 & 6: Score Breakdown & Similarity visualization */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-bold text-text-primary">Match Vectors Breakdown</CardTitle>
                    <CardDescription>Visualizing scores evaluated across all vectors.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    {/* Visual Semantic Similarity indicator (Section 6) */}
                    <div className="space-y-1.5 p-3 rounded-lg bg-bg-surface/50 border border-border-subtle">
                      <div className="flex justify-between items-center text-xs font-semibold text-accent-cyan">
                        <span className="flex items-center gap-1">
                          <Brain className="w-3.5 h-3.5 animate-pulse" />
                          <span>Semantic Vector Similarity</span>
                        </span>
                        <span>{Math.round(selectedCandidate.overall_score)}%</span>
                      </div>
                      <Progress value={selectedCandidate.overall_score} colorMapped={false} className="h-1.5" />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
                      <ScoreBar label="Skills Competency Match" value={Math.round(selectedCandidate.skill_match_score)} />
                      <ScoreBar label="Professional Experience Match" value={Math.round(selectedCandidate.experience_match_score)} />
                    </div>
                  </CardContent>
                </Card>

                {/* SECTION 7: Premium Hidden Talent Panel */}
                {selectedCandidate.hidden_talents && selectedCandidate.hidden_talents.length > 0 && (
                  <AnimatedGradientBorder>
                    <div className="p-6 space-y-4 select-none">
                      <h3 className="text-sm font-bold text-text-primary flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-accent-cyan animate-pulse" />
                        <span>✨ Hidden Talents Mapped</span>
                      </h3>
                      <p className="text-xs text-text-secondary leading-relaxed">
                        <strong>Growth Potential Flagged.</strong> The candidate holds high cross-capabilities to pivot:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {selectedCandidate.hidden_talents.map((t, idx) => (
                          <Badge variant="info" key={idx}>{t}</Badge>
                        ))}
                      </div>
                    </div>
                  </AnimatedGradientBorder>
                )}

                {/* SECTION 8: ChatGPT-style Explainability Assessor */}
                <Card>
                  <CardHeader className="border-b border-border-subtle pb-3">
                    <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                      <Brain className="w-4 h-4 text-brand-400" />
                      <span>AI Decision Transparency Assistant</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="pt-4 space-y-4 text-xs text-text-secondary leading-relaxed">
                    <div className="p-3 rounded-lg bg-bg-surface border border-border-subtle">
                      <p className="font-semibold text-text-primary mb-1">AI Recommendation Rationale:</p>
                      <p>{selectedCandidate.explanation}</p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                      {selectedCandidate.matched_skills && selectedCandidate.matched_skills.length > 0 && (
                        <div>
                          <h4 className="font-bold text-success flex items-center gap-1 mb-1">
                            <Check className="w-3.5 h-3.5" />
                            <span>Matched Skills</span>
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedCandidate.matched_skills.map((s, i) => <Badge key={i} variant="brand">{s}</Badge>)}
                          </div>
                        </div>
                      )}
                      {selectedCandidate.missing_skills && selectedCandidate.missing_skills.length > 0 && (
                        <div>
                          <h4 className="font-bold text-danger flex items-center gap-1 mb-1">
                            <AlertTriangle className="w-3.5 h-3.5" />
                            <span>Missing Skills</span>
                          </h4>
                          <div className="flex flex-wrap gap-1.5">
                            {selectedCandidate.missing_skills.map((r, i) => <Badge key={i} variant="danger" className="text-danger border-danger/25">{r}</Badge>)}
                          </div>
                        </div>
                      )}
                    </div>
                  </CardContent>
                </Card>

                {/* Compare Workspace */}
                <Card>
                  <CardHeader>
                    <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                      <Table className="w-4 h-4 text-text-tertiary" />
                      <span>Candidate Comparison Matrix</span>
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="overflow-x-auto p-0 border-t border-border-subtle select-none">
                    <table className="w-full text-left border-collapse text-xs font-semibold text-text-secondary">
                      <thead>
                        <tr className="border-b border-border-subtle bg-bg-elevated/40">
                          <th className="p-3">Candidate</th>
                          <th className="p-3">Overall Match</th>
                          <th className="p-3">Skill Match</th>
                          <th className="p-3">Experience Match</th>
                          <th className="p-3">Recommendation</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rankedCandidates.map(c => (
                          <tr key={c.candidate_id} className="border-b border-border-subtle hover:bg-bg-elevated/20">
                            <td className="p-3 text-text-primary font-bold">{c.candidate_name}</td>
                            <td className="p-3 text-brand-300">{Math.round(c.overall_score)}%</td>
                            <td className="p-3">{Math.round(c.skill_match_score)}%</td>
                            <td className="p-3">{Math.round(c.experience_match_score)}%</td>
                            <td className="p-3">
                              <Badge variant={c.overall_score >= 80 ? "success" : "info"}>
                                {c.overall_score >= 80 ? "Recommended" : "Consider"}
                              </Badge>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Waiting state banner */}
            {!isMatching && !matchingComplete && (
              <motion.div
                key="waiting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                <Card className="border-dashed border-border-default/80 bg-bg-surface/10 py-16 text-center">
                  <CardContent className="flex flex-col items-center justify-center gap-4">
                    <div className="w-12 h-12 rounded-lg bg-bg-elevated border border-border-subtle flex items-center justify-center text-text-tertiary">
                      <Brain className="w-6 h-6 animate-pulse" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-text-primary">Workspace Ready</h3>
                      <p className="text-xs text-text-tertiary max-w-xs mt-1.5 leading-relaxed">
                        Select a position and click &quot;Run Matching&quot; to execute similarity metrics.
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
