"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Brain, UserCheck, Sparkles, SlidersHorizontal, Loader2, AlertCircle, Users } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ScoreRing } from "@/components/shared/score-ring";
import { SkillChips } from "@/components/ui/skill-chips";
import { EmptyState } from "@/components/shared/empty-state";
import { useNotificationStore } from "@/stores/notification-store";
import { candidatesApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import type { CandidateResponse } from "@/types/api";

export default function CandidatesLibraryPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [search, setSearch] = useState("");
  const [candidates, setCandidates] = useState<CandidateResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function loadCandidates() {
    setIsLoading(true);
    try {
      const res = await candidatesApi.list();
      setCandidates(res.data.data.items);
    } catch (err: unknown) {
      addNotification({
        type: "danger",
        title: "Load Failed",
        message: (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Could not retrieve candidate library."
      });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadCandidates();
  }, [addNotification]);

  const filteredCandidates = candidates.filter(
    c => c.name.toLowerCase().includes(search.toLowerCase()) ||
         c.email?.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-[#111111] drop-shadow-sm" />
        <p className="text-sm font-bold text-muted animate-pulse">Loading Candidate Library...</p>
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
      {/* Page Header */}
      <motion.div variants={fadeUp} className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-display font-black tracking-tight text-text-main drop-shadow-md">Candidate Library</h1>
          <p className="text-sm font-semibold text-muted mt-2">Manage and audit candidate records parsed by the AI Pipeline.</p>
        </div>
      </motion.div>

      {/* Filter and Search actions */}
      <motion.div variants={fadeUp} className="flex items-center gap-3">
        <div className="relative flex-grow max-w-md">
          <Search className="absolute left-3.5 top-3 w-4 h-4 text-faint" />
          <Input
            placeholder="Search candidates..."
            className="pl-10 h-10 border-white/10 glass-panel focus-visible:ring-[#111111]/50 bg-white/5"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Candidates Cards Grid */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
        {filteredCandidates.map((cand) => {
          const profile = cand.structured_profile || {};
          const skills = profile.technical_skills || [];
          const confidence = profile.confidence_score ? Math.round(Number(profile.confidence_score) * 100) : null;
          
          return (
            <Card key={cand.id} glass hoverGlow className="flex flex-col justify-between group">
              <CardHeader className="pb-4 flex flex-row items-start justify-between gap-4 border-b border-white/5">
                <div className="flex items-center gap-4 overflow-hidden">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-[#111111]/20 to-[#2F2F2F]/20 border border-white/10 flex items-center justify-center text-text-main font-bold flex-shrink-0 group-hover:shadow-[0_2px_8px_rgba(0,0,0,0.1)] transition-all">
                    {cand.name.charAt(0)}
                  </div>
                  <div className="space-y-1">
                    <CardTitle className="text-sm font-bold text-text-main leading-snug truncate max-w-[150px]">
                      {cand.name}
                    </CardTitle>
                    <CardDescription className="text-[10px] font-mono tracking-widest text-[#2F2F2F] uppercase truncate">
                      {cand.email || "NO EMAIL PROVIDED"}
                    </CardDescription>
                  </div>
                </div>
                {confidence !== null ? (
                   <ScoreRing score={confidence} size={48} strokeWidth={4} />
                ) : (
                   <div className="w-12 h-12 flex flex-col items-center justify-center text-[10px] text-faint font-mono bg-white/5 rounded-full border border-white/10" title="Score Unavailable">N/A</div>
                )}
              </CardHeader>
              
              <CardContent className="space-y-5 pt-4">
                <p className="line-clamp-2 text-xs text-muted leading-relaxed min-h-[36px]">
                  {String(profile.candidate_summary || "Candidate profile ingested and structured successfully without summary.")}
                </p>

                {/* Skills Preview */}
                <div className="min-h-[50px]">
                  {skills && Array.isArray(skills) && skills.length > 0 ? (
                    <SkillChips skills={(skills as string[]).slice(0, 5)} />
                  ) : (
                    <span className="text-xs text-faint italic flex items-center gap-1"><AlertCircle className="w-3.5 h-3.5" /> No skills parsed</span>
                  )}
                </div>

                {confidence !== null && (
                  <div className="flex justify-between items-center text-[10px] font-mono font-bold text-faint uppercase tracking-widest border-t border-white/5 pt-4">
                    <span>AI Precision Rating</span>
                    <span className="text-[#2F2F2F]">{confidence}%</span>
                  </div>
                )}

                <div className="pt-2">
                  <Link href={`/dashboard/candidates/${cand.id}`} className="block">
                    <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-2 group-hover:border-[#111111]/50 group-hover:text-[#111111] transition-all">
                      <UserCheck className="w-4 h-4" />
                      <span>View Intelligence</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {filteredCandidates.length === 0 && (
          <div className="col-span-full">
            <EmptyState 
              title="No Candidates Found" 
              description={search ? "Try broadening your search term." : "Upload resumes to build your candidate library."}
              icon={Users}
            />
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
