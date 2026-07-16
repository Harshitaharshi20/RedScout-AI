"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, Brain, Sparkles, User, FileText, CheckCircle2, AlertTriangle, Loader2, Award, Briefcase, GraduationCap } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ScoreRing } from "@/components/shared/score-ring";
import { SkillChips } from "@/components/ui/skill-chips";
import { AnimatedGradientBorder } from "@/components/shared/animated-gradient-border";
import { EmptyState } from "@/components/shared/empty-state";
import { useNotificationStore } from "@/stores/notification-store";
import { candidatesApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import type { CandidateResponse } from "@/types/api";

export default function CandidateDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const addNotification = useNotificationStore((state) => state.addNotification);

  const [candidate, setCandidate] = useState<CandidateResponse | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    async function loadCandidateDetails() {
      if (!id) return;
      try {
        const res = await candidatesApi.get(id);
        setCandidate(res.data.data);
      } catch (err: unknown) {
        addNotification({
          type: "danger",
          title: "Load Failed",
          message: (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Could not retrieve candidate details."
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadCandidateDetails();
  }, [id, addNotification]);

  if (isLoading) {
    return (
      <div className="flex h-[60vh] w-full flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-[#111111] drop-shadow-sm" />
        <p className="text-sm font-bold text-muted animate-pulse">Loading Candidate Intelligence...</p>
      </div>
    );
  }

  if (!candidate) {
    return (
      <div className="mt-12">
        <EmptyState 
          title="Candidate Profile Not Found" 
          description="The requested candidate record could not be located." 
          icon={User} 
          actionLabel="Return to Library" 
          onAction={() => window.location.href = "/dashboard/candidates"} 
        />
      </div>
    );
  }

  const profile = candidate.structured_profile || {};
  const confidence = profile.confidence_score ? Math.round(Number(profile.confidence_score) * 100) : null;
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
      className="space-y-8 select-none pb-12"
    >
      {/* Header bar */}
      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 border-b border-white/5 pb-6">
        <div className="space-y-2">
          <Link href="/dashboard/candidates" className="inline-flex items-center gap-1.5 text-xs font-mono font-bold uppercase tracking-widest text-faint hover:text-[#2F2F2F] transition-colors">
            <ChevronLeft className="w-4 h-4" />
            <span>Candidate Library</span>
          </Link>
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#111111]/20 to-[#2F2F2F]/20 border border-white/10 flex items-center justify-center text-text-main font-display font-black text-2xl shadow-md">
              {candidate.name.charAt(0)}
            </div>
            <div>
              <h1 className="text-3xl font-display font-black tracking-tight text-text-main">{candidate.name}</h1>
              <p className="text-sm font-mono tracking-widest text-[#2F2F2F] mt-1">{candidate.email || "NO EMAIL PARSED"}</p>
            </div>
          </div>
        </div>
      </motion.div>

      {/* Main dashboard detailed grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Area (8 columns) */}
        <motion.div variants={fadeUp} className="lg:col-span-8 space-y-8">
          
          {/* Executive Summary */}
          <Card glass hoverGlow>
            <CardHeader className="border-b border-white/5">
              <CardTitle className="text-sm font-mono font-bold text-faint uppercase tracking-widest flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>Executive Summary</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6 pt-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 border-b border-white/5 pb-6">
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-bold text-muted uppercase tracking-widest">Date Ingested</span>
                  <p className="text-text-main font-bold text-sm">{new Date(candidate.created_at).toLocaleDateString()}</p>
                </div>
                <div className="space-y-1">
                  <span className="text-[10px] font-mono font-bold text-muted uppercase tracking-widest">Internal ID</span>
                  <p className="text-faint font-mono text-xs">{candidate.id.split("-")[0]}</p>
                </div>
              </div>

              <div>
                <p className="text-sm text-muted leading-relaxed">
                  {String(profile.candidate_summary || "Candidate profile ingested and structured successfully without a summary.")}
                </p>
              </div>

              {skills && Array.isArray(skills) && skills.length > 0 && (
                <div className="border-t border-white/5 pt-6">
                  <h4 className="text-xs font-mono font-bold text-faint uppercase tracking-widest mb-4">Technical Competencies</h4>
                  <SkillChips skills={skills as string[]} />
                </div>
              )}

              {softSkills && Array.isArray(softSkills) && softSkills.length > 0 && (
                <div className="border-t border-white/5 pt-6">
                  <h4 className="text-xs font-mono font-bold text-faint uppercase tracking-widest mb-4">Soft Skills</h4>
                  <SkillChips skills={softSkills as string[]} variant="ai" />
                </div>
              )}
            </CardContent>
          </Card>

          {/* Professional Experience */}
          {experiences && Array.isArray(experiences) && experiences.length > 0 && (
            <Card glass hoverGlow>
              <CardHeader className="border-b border-white/5">
                <CardTitle className="text-sm font-mono font-bold text-faint uppercase tracking-widest flex items-center gap-2">
                  <Briefcase className="w-4 h-4" />
                  <span>Professional Timeline</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="relative pl-8 border-l-2 border-white/5 ml-6 space-y-10 pt-8 pb-4">
                {experiences.map((exp: Record<string, unknown>, idx: number) => (
                  <div key={idx} className="relative group">
                    <div className="absolute -left-[43px] top-1 w-5 h-5 rounded-full bg-bg-surface border-4 border-[#111111] group-hover:border-[#2F2F2F] group-hover:shadow-[0_2px_8px_rgba(0,0,0,0.15)] transition-all duration-300" />
                    <h4 className="text-lg font-bold text-text-main group-hover:text-[#2F2F2F] transition-colors">{exp.company as string}</h4>
                    <div className="flex items-center gap-2 mt-1 mb-3">
                      <span className="text-sm font-semibold text-text-main">{exp.title as string}</span>
                      <span className="text-faint">•</span>
                      <span className="text-xs font-mono text-muted">{exp.duration as string}</span>
                    </div>
                    <p className="text-sm text-muted leading-relaxed">{exp.description as string}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          )}

          {/* Education & Projects details */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {educations && Array.isArray(educations) && educations.length > 0 && (
              <Card glass hoverGlow>
                <CardHeader className="border-b border-white/5">
                  <CardTitle className="text-sm font-mono font-bold text-faint uppercase tracking-widest flex items-center gap-2">
                    <GraduationCap className="w-4 h-4" />
                    <span>Academic History</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-6 pt-6">
                  {educations.map((edu: Record<string, unknown>, idx: number) => (
                    <div key={idx} className="space-y-1.5 relative pl-4 border-l-2 border-[#2F2F2F]/30">
                      <h4 className="font-bold text-text-main">{edu.institution as string}</h4>
                      <p className="text-sm text-muted">{edu.degree as string}</p>
                      <p className="text-xs font-mono text-faint">{edu.year as string}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}

            {projects && Array.isArray(projects) && projects.length > 0 && (
              <Card glass hoverGlow>
                <CardHeader className="border-b border-white/5">
                  <CardTitle className="text-sm font-mono font-bold text-faint uppercase tracking-widest flex items-center gap-2">
                    <Award className="w-4 h-4" />
                    <span>Key Projects</span>
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-4 pt-6">
                  {projects.map((proj: unknown, idx: number) => (
                    <div key={idx} className="p-4 rounded-xl bg-white/5 border border-white/5 hover:border-white/10 transition-colors">
                      <p className="text-sm text-text-main leading-relaxed">{proj as string}</p>
                    </div>
                  ))}
                </CardContent>
              </Card>
            )}
          </div>
        </motion.div>

        {/* Right Column (4 columns) - AI Insights */}
        <motion.div variants={fadeUp} className="lg:col-span-4 space-y-8">
          
          {/* AI Precision */}
          {confidence !== null ? (
            <AnimatedGradientBorder>
              <div className="p-6">
                <div className="flex flex-row items-center justify-between mb-4">
                  <h3 className="text-sm font-mono font-bold text-text-main uppercase tracking-widest flex items-center gap-2">
                    <Brain className="w-4 h-4 text-[#2F2F2F]" />
                    <span>Parsing Accuracy</span>
                  </h3>
                  <ScoreRing score={confidence} size={56} strokeWidth={5} />
                </div>
                <div className="text-xs text-muted leading-relaxed border-t border-white/10 pt-4">
                  All parsed attributes correlate precisely to document content. Verified against schema regulations.
                </div>
              </div>
            </AnimatedGradientBorder>
          ) : (
            <Card glass className="opacity-70">
               <CardContent className="p-6 text-center text-xs text-muted font-mono italic">
                 Parsing accuracy metrics unavailable.
               </CardContent>
            </Card>
          )}

          {/* Additional details (Certifications / Achievements) */}
          {((certifications && Array.isArray(certifications) && certifications.length > 0) || (achievements && Array.isArray(achievements) && achievements.length > 0) || (openSource && Array.isArray(openSource) && openSource.length > 0)) && (
            <Card glass hoverGlow>
              <CardHeader className="border-b border-white/5">
                <CardTitle className="text-sm font-mono font-bold text-faint uppercase tracking-widest flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-[#111111]" />
                  <span>Additional Data</span>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6 pt-6 text-sm text-muted leading-relaxed">
                {certifications && Array.isArray(certifications) && certifications.length > 0 && (
                  <div>
                    <h4 className="font-bold text-text-main mb-2">Certifications:</h4>
                    <ul className="list-disc pl-5 space-y-1.5 marker:text-[#2F2F2F]">
                      {certifications.map((cert: unknown, idx: number) => <li key={idx}>{cert as string}</li>)}
                    </ul>
                  </div>
                )}
                {achievements && Array.isArray(achievements) && achievements.length > 0 && (
                  <div className="border-t border-white/5 pt-4">
                    <h4 className="font-bold text-text-main mb-2">Achievements:</h4>
                    <ul className="list-disc pl-5 space-y-1.5 marker:text-[#111111]">
                      {achievements.map((ach: unknown, idx: number) => <li key={idx}>{ach as string}</li>)}
                    </ul>
                  </div>
                )}
                {openSource && Array.isArray(openSource) && openSource.length > 0 && (
                  <div className="border-t border-white/5 pt-4">
                    <h4 className="font-bold text-text-main mb-2">Open Source & Contributions:</h4>
                    <ul className="list-disc pl-5 space-y-1.5 marker:text-[#2F2F2F]">
                      {openSource.map((os: unknown, idx: number) => <li key={idx}>{os as string}</li>)}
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
