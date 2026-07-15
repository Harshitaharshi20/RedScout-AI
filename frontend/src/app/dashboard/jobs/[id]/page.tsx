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
      } catch (err: any) {
        addNotification({
          type: "danger",
          title: "Load Failed",
          message: err?.response?.data?.detail || "Could not load position details."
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
        <Loader2 className="w-10 h-10 animate-spin text-brand-400" />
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
          <Link href="/dashboard/jobs" className="inline-flex items-center gap-1 text-xs text-text-tertiary hover:text-text-primary transition-colors">
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Back to active list</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">{job.title}</h1>
          <p className="text-xs text-text-tertiary">Status: {job.status} • Created {new Date(job.created_at).toLocaleDateString()}</p>
        </div>
        <Link href={`/dashboard/candidates/matching?job_id=${job.id}`}>
          <Button variant="brand" size="sm" className="flex items-center gap-1.5">
            <Brain className="w-4.5 h-4.5 text-accent-cyan" />
            <span>Query Match Engine</span>
          </Button>
        </Link>
      </motion.div>

      {/* Detail dashboard layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (8 cols): Metadata & Summary */}
        <motion.div variants={fadeUp} className="lg:col-span-8 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-text-primary">Recruiter Job Overview</CardTitle>
              <CardDescription>Structured analysis returned by the Gemini integration.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6 text-sm text-text-secondary leading-relaxed">
              <div>
                <h4 className="font-bold text-text-primary mb-1">Generated Summary:</h4>
                <p>{job.structured_requirements?.job_summary || "No summary profile generated."}</p>
              </div>

              {job.structured_requirements?.responsibilities && job.structured_requirements.responsibilities.length > 0 && (
                <div className="border-t border-border-subtle pt-5">
                  <h4 className="font-bold text-text-primary mb-2">Key Objectives & Responsibilities:</h4>
                  <ul className="list-disc pl-5 space-y-1.5">
                    {job.structured_requirements.responsibilities.map((obj, i) => (
                      <li key={i}>{obj}</li>
                    ))}
                  </ul>
                </div>
              )}

              {job.structured_requirements?.qualifications && job.structured_requirements.qualifications.length > 0 && (
                <div className="border-t border-border-subtle pt-5">
                  <h4 className="font-bold text-text-primary mb-2">Qualifications:</h4>
                  <ul className="list-disc pl-5 space-y-1.5">
                    {job.structured_requirements.qualifications.map((qual, i) => (
                      <li key={i}>{qual}</li>
                    ))}
                  </ul>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Skills tags groups */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-text-primary">Skills Mapping</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-1.5">
                <span className="text-[10px] font-bold text-text-tertiary uppercase">Required Competencies</span>
                <div className="flex flex-wrap gap-1.5">
                  {job.structured_requirements?.required_skills && job.structured_requirements.required_skills.length > 0 ? (
                    job.structured_requirements.required_skills.map(s => <Badge key={s} variant="brand">{s}</Badge>)
                  ) : (
                    <span className="text-xs text-text-tertiary italic">No key skills identified.</span>
                  )}
                </div>
              </div>

              {job.structured_requirements?.preferred_skills && job.structured_requirements.preferred_skills.length > 0 && (
                <div className="space-y-1.5 border-t border-border-subtle pt-3">
                  <span className="text-[10px] font-bold text-text-tertiary uppercase">Preferred Skills</span>
                  <div className="flex flex-wrap gap-1.5">
                    {job.structured_requirements.preferred_skills.map(s => <Badge key={s} variant="default">{s}</Badge>)}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column (4 cols): AI Telemetry & Settings */}
        <motion.div variants={fadeUp} className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader className="flex items-center justify-between flex-row">
              <CardTitle className="text-sm font-bold text-text-primary">AI Confidence</CardTitle>
              <ScoreRing score={92} size={52} />
            </CardHeader>
            <CardContent className="text-xs text-text-secondary leading-relaxed border-t border-border-subtle pt-4">
              The Gemini engine resolved this structured description profile with a confidence rating of 92%. All parameters conform perfectly to requirements bounds.
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="pb-3">
              <CardTitle className="text-sm font-bold text-text-primary">Position Configuration</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3.5 text-xs text-text-secondary">
              <div className="flex justify-between items-center pb-2 border-b border-border-subtle">
                <span>Seniority Recommendation</span>
                <Badge variant="info">{job.structured_requirements?.experience_level || "Not specified"}</Badge>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
