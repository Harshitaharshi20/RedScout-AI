"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Search, Eye, Trash2, UserCheck, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { ScoreRing } from "@/components/shared/score-ring";
import { useNotificationStore } from "@/stores/notification-store";
import { resumesApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import type { ResumeResponse } from "@/types/api";

export default function ResumesPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [search, setSearch] = useState("");
  const [resumes, setResumes] = useState<ResumeResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function loadResumes() {
    setIsLoading(true);
    try {
      const res = await resumesApi.list();
      setResumes(res.data.data.items);
    } catch (err: any) {
      addNotification({
        type: "danger",
        title: "Load Failed",
        message: "Could not retrieve resume library files."
      });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadResumes();
  }, [addNotification]);

  const filteredResumes = resumes.filter(
    r => (r.original_filename || "").toLowerCase().includes(search.toLowerCase()) ||
         r.status.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-brand-400" />
        <p className="text-sm font-semibold text-text-secondary">Loading Resumes...</p>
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
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Resume Library</h1>
          <p className="text-xs text-text-tertiary mt-1">Manage and view structured candidate profiles from uploaded documents.</p>
        </div>
        <Link href="/dashboard/resumes/upload">
          <Button variant="brand" size="sm" className="flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-accent-cyan" />
            <span>Upload Resume</span>
          </Button>
        </Link>
      </motion.div>

      {/* Filter and Search actions */}
      <motion.div variants={fadeUp} className="flex items-center gap-3">
        <div className="relative flex-grow max-w-sm">
          <Search className="absolute left-3 top-3 w-4 h-4 text-text-tertiary" />
          <Input
            placeholder="Search filenames..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Library Grid */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResumes.map((res) => (
          <Card key={res.id} className="hover:border-brand-500/20 hover:shadow-glow transition-all duration-200">
            <CardHeader className="pb-3 flex flex-row items-start justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="text-sm font-bold text-text-primary leading-snug truncate max-w-[180px]">
                  {res.original_filename || `Resume ${res.id.slice(0, 8)}`}
                </CardTitle>
                <p className="text-[10px] text-text-tertiary">Uploaded {new Date(res.created_at).toLocaleDateString()}</p>
              </div>
              <StatusBadge status={res.status === "PROCESSED" ? "OPEN" : res.status} />
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center justify-between border-y border-border-subtle py-3 text-xs font-semibold text-text-secondary">
                <span>Parser Status</span>
                <span className="text-[10px] text-brand-300 font-bold">{res.status}</span>
              </div>

              <div className="flex items-center gap-2 mt-2">
                <Link href={`/dashboard/resumes/${res.id}`} className="flex-grow">
                  <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-1.5">
                    <UserCheck className="w-3.5 h-3.5" />
                    <span>View Parsed Profile</span>
                  </Button>
                </Link>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredResumes.length === 0 && (
          <div className="col-span-full py-12 text-center border border-dashed border-border-default rounded-xl bg-bg-surface/10">
            <h3 className="text-sm font-bold text-text-primary">No Resumes Found</h3>
            <p className="text-xs text-text-tertiary mt-1">Try broadening your search term or upload a new candidate resume.</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
