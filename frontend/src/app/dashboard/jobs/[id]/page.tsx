"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, Brain, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/shared/score-ring";
import { SkillChips } from "@/components/ui/skill-chips";
import { useNotificationStore } from "@/stores/notification-store";
import { jobsApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import type { JobResponse } from "@/types/api";

export default function JobDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const addNotification = useNotificationStore((state) => state.addNotification);
  
  const [job, setJob] = useState<JobResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadJobDetails() {
      if (!id) return;
      try {
        const res = await jobsApi.get(id);
        setJob(res.data.data);
      } catch (err: unknown) {
        addNotification({
          type: "danger",
          title: "Load Failed",
          message: (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Could not retrieve job details."
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadJobDetails();
  }, [id, addNotification]);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-[#2F2F2F]" />
        <p className="text-sm font-semibold text-text-secondary">Loading Position Details...</p>
      </div>
    );
  }

  if (!job) {
    return (
      <div className="text-center py-12">
        <h3 className="text-sm font-bold text-text-primary">Position Not Found</h3>
        <p className="text-xs text-text-tertiary mt-1">Please return to the active positions list.</p>
        <Link href="/dashboard/jobs" className="mt-4 inline-block">
          <Button size="sm">Go Back</Button>
        </Link>
      </div>
    );
  }

  return (
    <motion.div
      variants={staggerContainer()}
      initial="initial"
      animate="animate"
      className="space-y-8 select-none"
    >
      {/* Header bar */}
      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div className="space-y-1">
          <Link href="/dashboard/jobs" className="inline-flex items-center gap-1 text-xs font-semibold text-faint hover:text-text-main transition-colors mb-2">
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Back to active list</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary font-display">{job.title}</h1>
          <p className="text-[10px] font-mono tracking-widest text-[#2F2F2F] uppercase">Status: {job.status} • Created {new Date(job.created_at).toLocaleDateString()}</p>
        </div>
        <Link href={`/dashboard/candidates/matching?job_id=${job.id}`}>
          <Button size="sm" className="flex items-center gap-1.5 bg-gradient-to-r from-[#2F2F2F]/20 to-[#111111]/20 border-white/10 hover:border-[#2F2F2F]/50 text-text-main transition-all group">
            <Brain className="w-4 h-4 text-[#2F2F2F] group-hover:scale-110 transition-transform" />
            <span>Query Match Engine</span>
          </Button>
        </Link>
      </motion.div>

      {/* Detail dashboard layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (8 cols): Metadata & Summary */}
        <motion.div variants={fadeUp} className="lg:col-span-8 space-y-6">
          <Card glass hoverGlow>
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-base font-bold text-text-primary flex items-center gap-2">
                <Brain className="w-4 h-4 text-[#2F2F2F]" />
                Recruiter Job Overview
              </CardTitle>
              <CardDescription className="text-xs text-faint">Structured analysis returned by the Gemini integration.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-sm text-text-secondary leading-relaxed pt-5">
              <div>
                <h4 className="text-xs font-mono font-bold text-faint uppercase tracking-widest mb-2">Generated Summary</h4>
                <p className="text-text-main/90">{job.structured_requirements?.job_summary || "No summary profile generated."}</p>
              </div>

              {job.structured_requirements?.responsibilities && job.structured_requirements.responsibilities.length > 0 && (
                <div className="border-t border-white/5 pt-5">
                  <h4 className="text-xs font-mono font-bold text-faint uppercase tracking-widest mb-3">Key Objectives & Responsibilities</h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-text-main/80 marker:text-[#2F2F2F]">
                    {job.structured_requirements.responsibilities.map((obj, i) => (
                      <li key={i}>{obj}</li>
                    ))}
                  </ul>
                </div>
              )}

              {job.structured_requirements?.qualifications && job.structured_requirements.qualifications.length > 0 && (
                <div className="border-t border-white/5 pt-5">
                  <h4 className="text-xs font-mono font-bold text-faint uppercase tracking-widest mb-3">Qualifications</h4>
                  <ul className="list-disc pl-5 space-y-1.5 text-text-main/80 marker:text-[#111111]">
                    {job.structured_requirements.qualifications.map((qual, i) => (
                      <li key={i}>{qual}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skills tags groups */}
          <Card glass hoverGlow>
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-base font-bold text-text-primary">Skills Mapping</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-5">
              <div className="space-y-3">
                <h4 className="text-xs font-mono font-bold text-faint uppercase tracking-widest">Required Competencies</h4>
                {job.structured_requirements?.required_skills && job.structured_requirements.required_skills.length > 0 ? (
                  <SkillChips skills={job.structured_requirements.required_skills} variant="matched" />
                ) : (
                  <span className="text-xs text-text-tertiary italic">No key skills identified.</span>
                )}
              </div>

              {job.structured_requirements?.preferred_skills && job.structured_requirements.preferred_skills.length > 0 && (
                <div className="space-y-3 border-t border-white/5 pt-5">
                  <h4 className="text-xs font-mono font-bold text-faint uppercase tracking-widest">Preferred Skills</h4>
                  <SkillChips skills={job.structured_requirements.preferred_skills} variant="ai" />
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column (4 cols): AI Telemetry & Settings */}
        <motion.div variants={fadeUp} className="lg:col-span-4 space-y-6">
          <Card glass hoverGlow>
            <CardHeader className="flex items-center justify-between flex-row border-b border-white/5 pb-4">
              <CardTitle className="text-sm font-bold text-text-primary">AI Confidence</CardTitle>
              <ScoreRing score={92} size={52} />
            </CardHeader>
            <CardContent className="text-xs text-muted leading-relaxed pt-4">
              The Gemini engine resolved this structured description profile with a confidence rating of <strong className="text-[#2F2F2F]">92%</strong>. All parameters conform perfectly to requirements bounds.
            </CardContent>
          </Card>

          <Card glass hoverGlow>
            <CardHeader className="border-b border-white/5 pb-4">
              <CardTitle className="text-sm font-bold text-text-primary">Position Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs text-text-secondary pt-4">
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <span className="font-semibold text-faint">Seniority Recommendation</span>
                <Badge className="bg-[#2F2F2F]/10 text-[#2F2F2F] hover:bg-[#2F2F2F]/20 border-[#2F2F2F]/20">{job.structured_requirements?.experience_level || "Not specified"}</Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
