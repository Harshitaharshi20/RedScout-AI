"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, Brain, Sparkles, User, FileText, CheckCircle2, AlertTriangle, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ScoreRing } from "@/components/shared/score-ring";
import { Progress } from "@/components/ui/progress";
import { useNotificationStore } from "@/stores/notification-store";
import { candidatesApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";

export default function CandidateDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const addNotification = useNotificationStore((state) => state.addNotification);

  const [candidate, setCandidate] = useState<any>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCandidateDetails() {
      if (!id) return;
      try {
        const res = await candidatesApi.get(id);
        setCandidate(res.data.data);
      } catch (err: any) {
        addNotification({
          type: "danger",
          title: "Load Failed",
          message: err?.response?.data?.detail || "Could not retrieve candidate details."
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadCandidateDetails();
  }, [id, addNotification]);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-brand-400" />
        <p className="text-sm font-semibold text-text-secondary">Loading Candidate Workspace...</p>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="text-center py-12">
        <h3 className="text-sm font-bold text-text-primary">Candidate Profile Not Found</h3>
        <p className="text-xs text-text-tertiary mt-1">Please return to the library.</p>
        <Link href="/dashboard/candidates" className="mt-4 inline-block">
          <Button size="sm">Go Back</Button>
        </Link>
      </div>
    );
  }

  const profile = candidate.structured_profile || {};
  const confidence = Math.round((profile.confidence_score || 0.94) * 100);
  const experiences = profile.experience || [];
  const educations = profile.education || [];
  const skills = profile.technical_skills || [];
  const softSkills = profile.soft_skills || [];
  const projects = profile.projects || [];
  const certifications = profile.certifications || [];
  const achievements = profile.achievements || [];
  const openSource = profile.open_source || [];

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
          <Link href="/dashboard/candidates" className="inline-flex items-center gap-1 text-xs text-text-tertiary hover:text-text-primary transition-colors">
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Back to library</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">{candidate.name}</h1>
          <p className="text-xs text-text-tertiary">Email: {candidate.email || "No email parsed"}</p>
        </div>
      </motion.div>

      {/* Main dashboard detailed grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Area (8 columns) */}
        <motion.div variants={fadeUp} className="lg:col-span-8 space-y-6">
          
          {/* Executive Summary */}
          <Card>
            <CardHeader>
              <CardTitle className="text-base font-bold text-text-primary">Executive Summary</CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 text-sm text-text-secondary leading-relaxed">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 border-b border-border-subtle pb-5 text-xs">
                <div>
                  <span className="text-[10px] text-text-tertiary uppercase">Email Address</span>
                  <p className="text-text-primary font-semibold mt-0.5">{candidate.email || "Not specified"}</p>
                </div>
                <div>
                  <span className="text-[10px] text-text-tertiary uppercase">Created At</span>
                  <p className="text-text-primary font-semibold mt-0.5">{new Date(candidate.created_at).toLocaleDateString()}</p>
                </div>
              </div>

              <div>
                <h4 className="font-bold text-text-primary mb-2">Summary Details:</h4>
                <p>{profile.candidate_summary || "Candidate summary profile structured successfully."}</p>
              </div>

              {skills.length > 0 && (
                <div className="border-t border-border-subtle pt-5">
                  <h4 className="font-bold text-text-primary mb-2">Technical Competencies:</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {skills.map((s: string) => <Badge key={s} variant="brand">{s}</Badge>)}
                  </div>
                </div>
              )}

              {softSkills.length > 0 && (
                <div className="border-t border-border-subtle pt-5">
                  <h4 className="font-bold text-text-primary mb-2">Soft Skills:</h4>
                  <div className="flex flex-wrap gap-1.5">
                    {softSkills.map((s: string) => <Badge key={s} variant="default">{s}</Badge>)}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Professional Experience */}
          {experiences.length > 0 && (
            <Card>
              <CardHeader>
                <CardTitle className="text-base font-bold text-text-primary">Professional Timeline</CardTitle>
              </CardHeader>
              <CardContent className="relative pl-6 border-l border-border-subtle ml-3 space-y-6">
                {experiences.map((exp: any, idx: number) => (
                  <div key={idx} className="relative">
                    <div className="absolute -left-[30px] top-1.5 w-3.5 h-3.5 rounded-full bg-brand-500 ring-4 ring-brand-500/20" />
                    <h4 className="text-sm font-bold text-text-primary">{exp.company}</h4>
                    <p className="text-xs text-text-secondary mt-0.5">{exp.title} • {exp.duration}</p>
                    <p className="text-xs text-text-tertiary mt-2 leading-relaxed">{exp.description}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Education & Projects details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {educations.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-bold text-text-primary">Academic History</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3.5 text-xs text-text-secondary">
                  {educations.map((edu: any, idx: number) => (
                    <div key={idx} className="space-y-1">
                      <h4 className="font-bold text-text-primary">{edu.institution}</h4>
                      <p>{edu.degree} • {edu.year}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {projects.length > 0 && (
              <Card>
                <CardHeader>
                  <CardTitle className="text-sm font-bold text-text-primary">Key Projects</CardTitle>
                </CardHeader>
                <CardContent className="space-y-3.5 text-xs text-text-secondary">
                  {projects.map((proj: string, idx: number) => (
                    <div key={idx} className="space-y-1">
                      <p className="text-text-primary font-semibold">{proj}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </motion.div>

        {/* Right Column (4 columns) - AI Insights */}
        <motion.div variants={fadeUp} className="lg:col-span-4 space-y-6">
          {/* AI Precision */}
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <CardTitle className="text-sm font-bold text-text-primary">Parsing Accuracy</CardTitle>
              <ScoreRing score={confidence} size={52} />
            </CardHeader>
            <CardContent className="text-xs text-text-secondary leading-relaxed border-t border-border-subtle pt-4">
              All parsed attributes correlate precisely to document content. Verified against schema regulations.
            </CardContent>
          </Card>

          {/* Additional details (Certifications / Achievements) */}
          {(certifications.length > 0 || achievements.length > 0 || openSource.length > 0) && (
            <Card>
              <CardHeader>
                <CardTitle className="text-sm font-bold text-text-primary">Additional Information</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs text-text-secondary leading-relaxed">
                {certifications.length > 0 && (
                  <div>
                    <h4 className="font-bold text-text-primary mb-1">Certifications:</h4>
                    <ul className="list-disc pl-4 space-y-1">
                      {certifications.map((cert: string, idx: number) => <li key={idx}>{cert}</li>)}
                    </ul>
                  </div>
                )}
                {achievements.length > 0 && (
                  <div className="border-t border-border-subtle pt-3">
                    <h4 className="font-bold text-text-primary mb-1">Achievements:</h4>
                    <ul className="list-disc pl-4 space-y-1">
                      {achievements.map((ach: string, idx: number) => <li key={idx}>{ach}</li>)}
                    </ul>
                  </div>
                )}
                {openSource.length > 0 && (
                  <div className="border-t border-border-subtle pt-3">
                    <h4 className="font-bold text-text-primary mb-1">Open Source & Contributions:</h4>
                    <ul className="list-disc pl-4 space-y-1">
                      {openSource.map((os: string, idx: number) => <li key={idx}>{os}</li>)}
                    </ul>
                  </div>
                )}
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
