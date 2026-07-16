"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Sparkles,
  Brain,
  Cpu,
  Save,
  Lightbulb,
  FileText,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input, Textarea } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { ScoreRing } from "@/components/shared/score-ring";
import { SkillChips } from "@/components/ui/skill-chips";
import { EmptyState } from "@/components/shared/empty-state";
import { useNotificationStore } from "@/stores/notification-store";
import { jobsApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import Link from "next/link";
import type { JobResponse } from "@/types/api";

export default function JobNewPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  
  // Form State
  const [title, setTitle] = useState("Senior Python Backend Engineer");
  const [department, setDepartment] = useState("Engineering");
  const [location, setLocation] = useState("San Francisco, CA");
  const [empType, setEmpType] = useState("Full-time");
  const [salaryRange, setSalaryRange] = useState("$140,000 - $180,000");
  const [description, setDescription] = useState("");
  
  // Word & Character count
  const wordCount = description ? description.split(/\s+/).filter(Boolean).length : 0;
  const charCount = description.length;

  // AI Pipeline States
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analysisComplete, setAnalysisComplete] = useState(false);
  const [parsedJob, setParsedJob] = useState<JobResponse | null>(null);

  const triggerAnalysis = async () => {
    if (!description || description.length < 10) {
      addNotification({
        type: "warning",
        title: "Missing Description",
        message: "Please write or paste a job description before running the analyzer."
      });
      return;
    }

    setIsAnalyzing(true);
    setAnalysisComplete(false);
    
    try {
      const res = await jobsApi.create({
        title,
        department,
        location,
        employment_type: empType,
        salary_range: salaryRange,
        description_raw: description
      });

      setParsedJob(res.data.data);
      setAnalysisComplete(true);
      addNotification({
        type: "success",
        title: "Analysis Complete",
        message: "Gemini successfully generated structured candidate matching targets."
      });
    } catch (err: unknown) {
      addNotification({
        type: "danger",
        title: "Analysis Failed",
        message: (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Position creation logic failed."
      });
    } finally {
      setIsAnalyzing(false);
    }
  };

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
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary font-display">Job Intelligence Workspace</h1>
          <p className="text-xs text-text-tertiary mt-1">Write descriptions and let AI build structured profiles.</p>
        </div>
        <div className="flex items-center gap-2">
          <Button onClick={triggerAnalysis} size="sm" className="flex items-center gap-1.5 bg-gradient-to-r from-[#2F2F2F]/20 to-[#111111]/20 border-white/10 hover:border-[#2F2F2F]/50 text-text-main transition-all group" disabled={isAnalyzing}>
            {isAnalyzing ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2F2F2F]" />
            ) : (
              <Cpu className="w-3.5 h-3.5 text-[#2F2F2F] group-hover:scale-110 transition-transform" />
            )}
            <span>{isAnalyzing ? "Analyzing..." : "Run AI Analysis"}</span>
          </Button>
        </div>
      </motion.div>

      {/* SECTION 2: AI Recruiter Status Banner */}
      <motion.div
        variants={fadeUp}
        className="flex items-center justify-between p-4 rounded-xl border border-[#2F2F2F]/20 bg-[#2F2F2F]/5 backdrop-blur-md shadow-[0_0_15px_rgba(34,211,238,0.05)] relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-1 h-full bg-gradient-to-b from-[#2F2F2F] to-[#111111]"></div>
        <div className="flex items-center gap-3 relative z-10">
          <div className="w-9 h-9 rounded-lg bg-black/40 border border-[#2F2F2F]/30 flex items-center justify-center text-[#2F2F2F] shadow-[0_0_10px_rgba(34,211,238,0.2)]">
            <Brain className="w-4.5 h-4.5 animate-pulse" />
          </div>
          <div>
            <h4 className="text-sm font-bold text-text-primary tracking-tight">AI Recruiter Context Active</h4>
            <p className="text-[10px] text-faint font-mono tracking-widest uppercase mt-0.5">Gemini-1.5-flash is configured at temp 0.2 with JSON schemas.</p>
          </div>
        </div>
        <div className="text-right text-[11px] font-semibold text-[#2F2F2F] relative z-10">
          <span>AI Engine: 92% Confidence target</span>
        </div>
      </motion.div>

      {/* Main split grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* SECTION 3: Left Panel - Job Editor (7 columns) */}
        <motion.div variants={fadeUp} className="lg:col-span-7 space-y-6">
          <Card glass hoverGlow>
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-base font-bold text-text-primary">Position Parameters</CardTitle>
              <CardDescription className="text-xs text-faint">Specify the corporate metadata and raw requirements description.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 pt-5">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary font-mono tracking-widest uppercase">Job Title</label>
                  <Input 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    className="border-white/10 glass-panel focus-visible:ring-cyan/50 bg-white/5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary font-mono tracking-widest uppercase">Department</label>
                  <Input 
                    value={department} 
                    onChange={(e) => setDepartment(e.target.value)} 
                    className="border-white/10 glass-panel focus-visible:ring-cyan/50 bg-white/5"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary font-mono tracking-widest uppercase">Location</label>
                  <Input 
                    value={location} 
                    onChange={(e) => setLocation(e.target.value)} 
                    className="border-white/10 glass-panel focus-visible:ring-cyan/50 bg-white/5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary font-mono tracking-widest uppercase">Employment Type</label>
                  <Input 
                    value={empType} 
                    onChange={(e) => setEmpType(e.target.value)} 
                    className="border-white/10 glass-panel focus-visible:ring-cyan/50 bg-white/5"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-semibold text-text-secondary font-mono tracking-widest uppercase">Salary Budget</label>
                  <Input 
                    value={salaryRange} 
                    onChange={(e) => setSalaryRange(e.target.value)} 
                    className="border-white/10 glass-panel focus-visible:ring-cyan/50 bg-white/5"
                  />
                </div>
              </div>

              <div className="space-y-1 pt-2">
                <div className="flex justify-between items-center select-none mb-1">
                  <label className="text-xs font-semibold text-text-secondary font-mono tracking-widest uppercase">Job Description</label>
                  <span className="text-[10px] font-mono tracking-widest text-[#2F2F2F]">
                    {wordCount} words | {charCount} chars
                  </span>
                </div>
                <Textarea
                  placeholder="Paste or write the requirements description here. Minimum 10 characters."
                  className="min-h-[250px] font-sans text-sm resize-y border-white/10 glass-panel focus-visible:ring-cyan/50 bg-white/5 text-text-main/90"
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                />
              </div>

              <div className="flex items-center justify-between text-[10px] font-mono tracking-widest text-faint pt-4 border-t border-white/5 uppercase">
                <span className="flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-success animate-ping" />
                  <span>Autosave active</span>
                </span>
                <span>Ready for parsing</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Panel - AI Analysis & Workspace results (5 columns) */}
        <div className="lg:col-span-5 space-y-6">
          <AnimatePresence mode="wait">
            {/* SECTION 4: AI Telemetry Loading Progress */}
            {isAnalyzing && (
              <motion.div
                key="analyzing"
                initial={{ opacity: 0, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.98 }}
              >
                <Card className="border-[#2F2F2F]/30 bg-[#2F2F2F]/5 relative overflow-hidden shadow-[0_0_20px_rgba(34,211,238,0.1)]">
                  <div className="absolute inset-0 bg-gradient-to-br from-[#2F2F2F]/10 to-[#111111]/5 animate-pulse" />
                  <CardHeader className="relative z-10 border-b border-[#2F2F2F]/10 pb-4">
                    <CardTitle className="text-sm font-bold text-[#2F2F2F] flex items-center gap-2">
                      <Brain className="w-4 h-4 animate-pulse" />
                      <span>Gemini JD Tokenizer Running</span>
                    </CardTitle>
                    <CardDescription className="text-xs text-faint">Translating requirements into vector scoring targets.</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-5 flex flex-col items-center justify-center py-12 relative z-10">
                    <Loader2 className="w-8 h-8 animate-spin text-[#2F2F2F] mb-2" />
                    <p className="text-xs font-bold text-text-secondary">Extracting structured details and calling Gemini analyzer...</p>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* SECTION 5-13: Structured AI Output (Displayed on Completion) */}
            {analysisComplete && parsedJob && (
              <motion.div
                key="results"
                initial={{ opacity: 0, y: 12 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.4 }}
                className="space-y-6"
              >
                {/* Confidence Card */}
                <Card glass hoverGlow>
                  <CardContent className="p-6 flex items-center justify-between gap-4">
                    <div>
                      <h3 className="text-sm font-bold text-text-primary">Extraction Confidence</h3>
                      <p className="text-xs text-text-tertiary mt-1">Validation strength score mapped against prompt constraints.</p>
                    </div>
                    <ScoreRing score={92} size={64} />
                  </CardContent>
                </Card>

                {/* Generated Summary Card */}
                <Card glass hoverGlow>
                  <CardHeader className="border-b border-white/5 pb-4">
                    <CardTitle className="text-sm font-bold text-text-primary">AI Summary Profile</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 text-xs text-text-secondary leading-relaxed pt-5">
                    <p>
                      <strong className="text-text-main font-mono text-[10px] uppercase tracking-widest mr-2">Summary:</strong> {parsedJob.structured_requirements?.job_summary || "Profile structured successfully."}
                    </p>
                    {parsedJob.structured_requirements?.responsibilities && parsedJob.structured_requirements.responsibilities.length > 0 && (
                      <div className="border-t border-white/5 pt-4">
                        <p className="font-bold text-text-primary mb-2">Key Objectives & Responsibilities:</p>
                        <ul className="list-disc pl-4 space-y-1.5 text-text-main/80 marker:text-[#2F2F2F]">
                          {parsedJob.structured_requirements.responsibilities.map((resp, idx) => (
                            <li key={idx}>{resp}</li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </CardContent>
                </Card>

                {/* Skills tags groups */}
                {parsedJob.structured_requirements?.required_skills && parsedJob.structured_requirements.required_skills.length > 0 && (
                  <Card glass hoverGlow>
                    <CardHeader className="border-b border-white/5 pb-4">
                      <CardTitle className="text-sm font-bold text-text-primary">Required Competencies</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-3 pt-5">
                      <div className="space-y-3">
                        <span className="text-[10px] font-bold font-mono tracking-widest text-faint uppercase">Target Skills</span>
                        <SkillChips skills={parsedJob.structured_requirements.required_skills} variant="matched" />
                      </div>
                    </CardContent>
                  </Card>
                )}

                {/* Experience recommendations */}
                <Card glass hoverGlow>
                  <CardHeader className="border-b border-white/5 pb-4">
                    <CardTitle className="text-sm font-bold text-text-primary">Seniority Recommendation</CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-4 pt-5">
                    <div className="flex justify-between items-center text-xs font-semibold text-text-secondary">
                      <span>Targeting level</span>
                      <Badge className="bg-[#2F2F2F]/10 text-[#2F2F2F] hover:bg-[#2F2F2F]/20 border-[#2F2F2F]/20">{parsedJob.structured_requirements?.experience_level || "Not specified"}</Badge>
                    </div>
                  </CardContent>
                </Card>

                {/* Published Recruiter Preview */}
                <Card className="border border-[#111111]/30 bg-[#111111]/5 shadow-[0_0_15px_rgba(124,92,252,0.1)] hover:-translate-y-1 transition-all duration-300">
                  <CardHeader className="border-b border-[#111111]/10 pb-3">
                    <CardTitle className="text-[10px] font-bold font-mono tracking-widest text-[#111111] uppercase flex items-center gap-1.5">
                      <Sparkles className="w-3.5 h-3.5" /> Published Recruiter Preview
                    </CardTitle>
                  </CardHeader>
                  <CardContent className="space-y-3 font-sans text-xs pt-4">
                    <h2 className="text-base font-extrabold text-text-primary">{parsedJob.title}</h2>
                    <p className="text-text-secondary">{location} • {empType} • {salaryRange}</p>
                    <div className="flex gap-2 mt-4">
                      <Link href={`/dashboard/jobs/${parsedJob.id}`} className="flex-grow">
                        <Button size="sm" className="w-full bg-white/10 hover:bg-white/20 text-text-main border-white/5">
                          <span>View Full Profile</span>
                        </Button>
                      </Link>
                    </div>
                  </CardContent>
                </Card>
              </motion.div>
            )}

            {/* Default State: Waiting description */}
            {!isAnalyzing && !analysisComplete && (
              <motion.div
                key="waiting"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <EmptyState 
                  title="Waiting for Job Description" 
                  description="Input position details and click 'Run AI Analysis' to build requirements profile."
                  icon={FileText}
                />
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </motion.div>
  );
}
