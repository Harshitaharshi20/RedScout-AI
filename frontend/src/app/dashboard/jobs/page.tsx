"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Plus, Search, Eye, Brain, Trash2, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { StatusBadge } from "@/components/shared/status-badge";
import { useNotificationStore } from "@/stores/notification-store";
import { jobsApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import type { JobSummaryResponse } from "@/types/api";

export default function JobsListingPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [search, setSearch] = useState("");
  const [jobs, setJobs] = useState<JobSummaryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  async function loadJobs() {
    setIsLoading(true);
    try {
      const res = await jobsApi.list();
      setJobs(res.data.data.items);
    } catch (err: any) {
      addNotification({
        type: "danger",
        title: "Load Failed",
        message: err?.response?.data?.detail || "Could not load active positions."
      });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadJobs();
  }, [addNotification]);

  const handleDelete = async (id: string, title: string) => {
    try {
      await jobsApi.delete(id);
      setJobs(prev => prev.filter(j => j.id !== id));
      addNotification({
        type: "info",
        title: "Position Archived",
        message: `${title} has been moved to closed files.`
      });
    } catch (err: any) {
      addNotification({
        type: "danger",
        title: "Archiving Failed",
        message: err?.response?.data?.detail || "Could not archive position."
      });
    }
  };

  const filteredJobs = jobs.filter(
    j => j.title.toLowerCase().includes(search.toLowerCase())
  );

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-brand-400" />
        <p className="text-sm font-semibold text-text-secondary">Loading Positions...</p>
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
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Active Positions</h1>
          <p className="text-xs text-text-tertiary mt-1">Manage, analyze, and query job requirements profiles.</p>
        </div>
        <Link href="/dashboard/jobs/new">
          <Button variant="brand" size="sm" className="flex items-center gap-1.5">
            <Plus className="w-4 h-4 text-accent-cyan" />
            <span>Create New Job</span>
          </Button>
        </Link>
      </motion.div>

      {/* Filter and Search actions */}
      <motion.div variants={fadeUp} className="flex items-center gap-3">
        <div className="relative flex-grow max-w-sm">
          <Search className="absolute left-3 top-3 w-4 h-4 text-text-tertiary" />
          <Input
            placeholder="Search by title..."
            className="pl-9"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>
      </motion.div>

      {/* Positions Grid */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredJobs.map((job) => (
          <Card key={job.id} className="hover:border-brand-500/20 hover:shadow-glow transition-all duration-200">
            <CardHeader className="pb-3 flex flex-row items-start justify-between gap-4">
              <div className="space-y-1">
                <CardTitle className="text-sm font-bold text-text-primary leading-snug truncate max-w-[200px]">
                  {job.title}
                </CardTitle>
                <CardDescription>Created: {new Date(job.created_at).toLocaleDateString()}</CardDescription>
              </div>
              <StatusBadge status={job.status} />
            </CardHeader>
            <CardContent className="space-y-5">
              <div className="flex items-center gap-2 mt-2">
                <Link href={`/dashboard/jobs/${job.id}`} className="flex-grow">
                  <Button variant="outline" size="sm" className="w-full flex items-center justify-center gap-1.5">
                    <Eye className="w-3.5 h-3.5" />
                    <span>View Profile</span>
                  </Button>
                </Link>
                <Link href={`/dashboard/candidates/matching?job_id=${job.id}`} className="flex-shrink-0">
                  <Button variant="brand" size="sm" className="px-3">
                    <Brain className="w-4.5 h-4.5 text-accent-cyan" />
                  </Button>
                </Link>
                <Button
                  onClick={() => handleDelete(job.id, job.title)}
                  variant="ghost"
                  size="sm"
                  className="text-danger hover:bg-danger/10 hover:text-danger flex-shrink-0 px-3"
                >
                  <Trash2 className="w-4 h-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}

        {filteredJobs.length === 0 && (
          <div className="col-span-full py-12 text-center border border-dashed border-border-default rounded-xl bg-bg-surface/10">
            <h3 className="text-sm font-bold text-text-primary">No Positions Found</h3>
            <p className="text-xs text-text-tertiary mt-1">Try broadening your search term or create a new job profile.</p>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
}
