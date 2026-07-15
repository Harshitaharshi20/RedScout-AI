"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Search, Brain, UserCheck, Sparkles, SlidersHorizontal, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { ScoreRing } from "@/components/shared/score-ring";
import { Badge } from "@/components/ui/badge";
import { useNotificationStore } from "@/stores/notification-store";
import { candidatesApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";

export default function CandidatesLibraryPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [search, setSearch] = useState("");
  const [candidates, setCandidates] = useState<any[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function loadCandidates() {
    setIsLoading(true);
    try {
      const res = await candidatesApi.list();
      setCandidates(res.data.data.items);
    } catch (err: any) {
      addNotification({
        type: "danger",
        title: "Load Failed",
        message: err?.response?.data?.detail || "Could not retrieve candidate library."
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
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-brand-400" />
        <p className="text-sm font-semibold text-text-secondary">Loading Candidates...</p>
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
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Candidate Library</h1>
          <p className="text-xs text-text-tertiary mt-1">Manage and audit candidate records parsed by the AI Pipeline.</p>
        </div>
      </motion.div>

      {/* Filter and Search actions */}
      <motion.div variants={fadeUp} className="flex items-center gap-3">
        <div className="relative flex-grow max-w-sm">
          <Search className="absolute left-3 top-3 w-4 h-4 text-text-tertiary" />
          <Input
            placeholder="Search candidates..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Candidates Cards Grid */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCandidates.map((cand) => {
          const profile = cand.structured_profile || {};
          const skills = profile.technical_skills || [];
          const confidence = Math.round((profile.confidence_score || 0.94) * 100);
          
          return (
            <Card key={cand.id} className="hover:border-brand-500/20 hover:shadow-glow transition-all duration-200 flex flex-col justify-between">
              <CardHeader className="pb-3 flex flex-row items-start justify-between gap-4">
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <CardTitle className="text-sm font-bold text-text-primary leading-snug truncate max-w-[150px]">
                      {cand.name}
                    </CardTitle>
                  </div>
                  <CardDescription className="line-clamp-2 text-xs">
                    {profile.candidate_summary || "Candidate parsed successfully."}
                  </CardDescription>
                </div>
                <ScoreRing score={confidence} size={48} />
              </CardHeader>
              <CardContent className="space-y-4">
                {/* Skills Preview */}
                <div className="flex flex-wrap gap-1 border-t border-border-subtle pt-3 min-h-[50px]">
                  {skills.slice(0, 5).map((s: string) => (
                    <Badge key={s} variant="brand" className="text-[9px]">{s}</Badge>
                  ))}
                  {skills.length > 5 && (
                    <span className="text-[9px] text-text-tertiary font-semibold">+{skills.length - 5} more</span>
                  )}
                </div>

                <div className="flex justify-between items-center text-[10px] text-text-tertiary">
                  <span>AI Precision Rating</span>
                  <span className="font-semibold text-text-primary">{confidence}%</span>
                </div>

                <div className="flex items-center gap-2 mt-2 pt-2 border-t border-border-subtle">
                  <Link href={`/dashboard/candidates/${cand.id}`} className="flex-grow">
                    <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-1.5">
                      <UserCheck className="w-3.5 h-3.5" />
                      <span>View Intelligence</span>
                    </Button>
                  </Link>
                </div>
              </CardContent>
            </Card>
          );
        })}

        {filteredCandidates.length === 0 && (
          <div className="col-span-full py-12 text-center border border-dashed border-border-default rounded-xl bg-bg-surface/10">
            <h3 className="text-sm font-bold text-text-primary">No Candidates Found</h3>
            <p className="text-xs text-text-tertiary mt-1">Try broadening your search term or upload new resumes to library.</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
