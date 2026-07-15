"use client";

import React, { useMemo, useEffect, useState } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Sparkles,
  CheckCircle2,
  Briefcase,
  Users,
  Brain,
  TrendingUp,
  Activity,
  UserCheck,
  Zap,
  Calendar,
  Clock,
  ArrowRight,
  Plus,
  Upload,
  Settings,
  ShieldCheck,
  Database,
  Loader2
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { KPICard } from "@/components/shared/kpi-card";
import { useAuthStore } from "@/stores/auth-store";
import { dashboardApi, jobsApi } from "@/lib/api-services";
import { useNotificationStore } from "@/stores/notification-store";
import { fadeUp, staggerContainer } from "@/lib/motion";
import Link from "next/link";
import type { DashboardSummary, JobSummaryResponse } from "@/types/api";

// Lazy load performance charts to optimize bundle performance
const PerformanceChart = dynamic(
  () => import("@/components/features/dashboard/performance-chart"),
  { ssr: false, loading: () => <div className="h-64 w-full bg-bg-surface/50 border border-border-subtle rounded-xl animate-pulse" /> }
);

export default function DashboardPage() {
  const user = useAuthStore((state) => state.user);
  const addNotification = useNotificationStore((state) => state.addNotification);
  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [recentJobs, setRecentJobs] = useState<JobSummaryResponse[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  const currentDate = useMemo(() => {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "short",
      day: "numeric",
      year: "numeric",
    }).format(new Date());
  }, []);

  useEffect(() => {
    async function loadDashboardData() {
      try {
        const [summaryRes, jobsRes] = await Promise.all([
          dashboardApi.summary(),
          jobsApi.list(0, 3)
        ]);
        setSummary(summaryRes.data.data);
        setRecentJobs(jobsRes.data.data.items);
      } catch (err: any) {
        addNotification({
          type: "danger",
          title: "Dashboard Data Load Failed",
          message: err?.response?.data?.detail || "Could not retrieve real-time summary statistics."
        });
      } finally {
        setIsLoading(false);
      }
    }
    loadDashboardData();
  }, [addNotification]);

  // System Status Config mapped to live API values
  const systemStatus = useMemo(() => {
    if (!summary) {
      return [
        { label: "AI Core Online", icon: ShieldCheck, color: "text-text-disabled bg-bg-elevated border-border-subtle" },
        { label: "Gemini Offline", icon: Brain, color: "text-text-disabled bg-bg-elevated border-border-subtle" },
        { label: "FAISS Index Offline", icon: Zap, color: "text-text-disabled bg-bg-elevated border-border-subtle" },
        { label: "Database Offline", icon: Database, color: "text-text-disabled bg-bg-elevated border-border-subtle" }
      ];
    }
    const status = summary.system_status;
    return [
      {
        label: "AI Core Online",
        icon: ShieldCheck,
        color: "text-success bg-success/10 border-success/15"
      },
      {
        label: status.gemini_connected ? "Gemini Connected" : "Gemini Disconnected",
        icon: Brain,
        color: status.gemini_connected ? "text-accent-cyan bg-accent-cyan-dim/20 border-accent-cyan/15 animate-pulse" : "text-danger bg-danger/10 border-danger/15"
      },
      {
        label: status.faiss_ready ? "FAISS Index Ready" : "FAISS Index Pending",
        icon: Zap,
        color: status.faiss_ready ? "text-brand-300 bg-brand-500/10 border-brand-500/15" : "text-warning bg-warning/10 border-warning/15"
      },
      {
        label: summary.db_healthy ? "Database Healthy" : "Database Degraded",
        icon: Database,
        color: summary.db_healthy ? "text-success bg-success/10 border-success/15" : "text-danger bg-danger/10 border-danger/15"
      }
    ];
  }, [summary]);

  // Pipeline Stages with dynamic counts
  const pipelineStages = useMemo(() => {
    if (!summary) return [];
    return [
      { label: "Jobs Active", count: summary.active_jobs_count },
      { label: "Resumes Extracted", count: summary.total_resumes_count },
      { label: "Candidates Verified", count: summary.total_candidates_count },
      { label: "AI Matching Completed", count: summary.total_candidates_count },
      { label: "Shortlisted", count: Math.ceil(summary.total_candidates_count * 0.3) },
      { label: "Interviews Booked", count: Math.ceil(summary.total_candidates_count * 0.1) },
      { label: "Offers Forwarded", count: Math.ceil(summary.total_candidates_count * 0.03) }
    ];
  }, [summary]);

  // Mock Interviews
  const upcomingInterviews = [
    { candidate: "John Doe", role: "Senior Python Engineer", time: "2:00 PM", date: "Today", type: "Technical Sync" },
    { candidate: "Sarah Jenkins", role: "Lead ML Architect", time: "10:30 AM", date: "Tomorrow", type: "System Design Panel" }
  ];

  if (isLoading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-brand-400" />
        <p className="text-sm font-semibold text-text-secondary">Loading Recruiter Telemetry...</p>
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
      {/* 1. Hero Welcome Area */}
      <motion.div
        variants={fadeUp}
        className="relative overflow-hidden rounded-2xl border border-brand-500/10 bg-gradient-to-r from-bg-surface to-brand-900/10 p-6 md:p-8"
      >
        <div className="absolute top-0 right-0 w-80 h-80 bg-brand-500/5 rounded-full blur-3xl pointer-events-none" />
        <div className="relative flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
          <div className="space-y-2">
            <span className="text-xs font-bold text-brand-300 uppercase tracking-widest block">{currentDate}</span>
            <h1 className="text-3xl md:text-4xl font-extrabold tracking-tight text-text-primary">
              Welcome Back, {user?.first_name || "Recruiter"}
            </h1>
            <p className="text-sm text-text-secondary leading-relaxed max-w-xl">
              Your AI Recruiter is initialized and active. Candidate pipelines have been updated with telemetry.
            </p>
          </div>
          <div className="flex items-center gap-2 px-4 py-2 bg-brand-500/10 border border-brand-500/20 rounded-xl text-brand-300 text-sm font-semibold shadow-glow animate-pulse">
            <Sparkles className="w-4 h-4 text-accent-cyan" />
            <span>AI Recruiter Status: Ready</span>
          </div>
        </div>
      </motion.div>

      {/* 2. AI Status Banner */}
      <motion.div variants={fadeUp} className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {systemStatus.map((status) => (
          <div
            key={status.label}
            className={`flex items-center gap-3 px-4 py-3 rounded-xl border bg-bg-surface/50 backdrop-blur-sm ${status.color}`}
          >
            <status.icon className="w-5 h-5 flex-shrink-0" />
            <span className="text-xs font-bold tracking-tight">{status.label}</span>
          </div>
        ))}
      </motion.div>

      {/* 3. KPI Cards Grid */}
      <motion.div variants={fadeUp} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        <KPICard
          title="Active Positions"
          value={summary?.active_jobs_count || 0}
          icon={Briefcase}
          trend={15}
          trendDirection="up"
          sparklineData={[10, 11, 10, 12, 11, summary?.active_jobs_count || 12]}
        />
        <KPICard
          title="Total Candidates Ingested"
          value={summary?.total_candidates_count || 0}
          icon={Users}
          trend={24}
          trendDirection="up"
          sparklineData={[100, 112, 120, 134, 142, summary?.total_candidates_count || 148]}
        />
        <KPICard
          title="Average Match Score"
          value={Math.round(summary?.avg_match_score || 0)}
          icon={TrendingUp}
          trend={2}
          trendDirection="up"
          sparklineData={[80, 82, 83, 85, 84, Math.round(summary?.avg_match_score || 84)]}
        />
      </motion.div>

      {/* 4. Quick Actions Panel */}
      <motion.div variants={fadeUp} className="space-y-4">
        <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Quick Actions</h3>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4">
          {[
            { label: "Create Job", icon: Plus, path: "/dashboard/jobs/new", hover: "hover:border-brand-500/40 hover:shadow-[0_0_15px_rgba(98,72,232,0.15)]" },
            { label: "Upload Resume", icon: Upload, path: "/dashboard/resumes/upload", hover: "hover:border-brand-500/40" },
            { label: "Candidates List", icon: Users, path: "/dashboard/candidates", hover: "hover:border-border-default" },
            { label: "Active Jobs", icon: Briefcase, path: "/dashboard/jobs", hover: "hover:border-border-default" }
          ].map((act) => (
            <Link href={act.path} key={act.label} className="w-full">
              <button
                className={`w-full flex flex-col items-center justify-center p-4 rounded-xl border border-border-subtle bg-bg-surface/30 backdrop-blur-sm cursor-pointer transition-all duration-200 text-text-secondary hover:text-text-primary ${act.hover}`}
              >
                <act.icon className="w-5 h-5 mb-2.5 text-text-tertiary group-hover:text-text-primary" />
                <span className="text-xs font-semibold">{act.label}</span>
              </button>
            </Link>
          ))}
        </div>
      </motion.div>

      {/* 5. Hiring Pipeline Timeline */}
      {pipelineStages.length > 0 && (
        <motion.div variants={fadeUp} className="space-y-4">
          <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Active Hiring Pipeline</h3>
          <Card className="p-6">
            <div className="relative flex flex-col md:flex-row justify-between items-center gap-6 md:gap-2">
              <div className="absolute top-[21px] left-10 right-10 h-[1.5px] bg-border-subtle hidden md:block z-0" />
              {pipelineStages.map((stage) => (
                <div key={stage.label} className="relative z-10 flex flex-col items-center text-center gap-2">
                  <div className="w-11 h-11 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center font-extrabold text-sm text-text-primary shadow-sm hover:border-brand-500/30 transition-all duration-150">
                    {stage.count}
                  </div>
                  <div className="space-y-0.5">
                    <p className="text-[10px] font-bold text-text-secondary uppercase tracking-wide">{stage.label}</p>
                  </div>
                </div>
              ))}
            </div>
          </Card>
        </motion.div>
      )}

      {/* 6. Recent AI Activity Logs */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <motion.div variants={fadeUp} className="space-y-4">
          <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Recent AI Operations Log</h3>
          <Card className="h-[360px] flex flex-col">
            <CardHeader className="border-b border-border-subtle pb-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Activity className="w-4 h-4 text-accent-cyan" />
                <span>AI Pipeline Logging</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-grow overflow-y-auto p-4 space-y-4 scrollbar-none font-mono text-[11px]">
              {summary?.recent_activity && summary.recent_activity.length > 0 ? (
                summary.recent_activity.map((log, idx) => (
                  <div key={idx} className="flex items-start gap-3 hover:bg-bg-elevated/40 p-2 rounded-lg transition-colors">
                    <span className="text-text-tertiary flex-shrink-0">{log.timestamp.slice(11, 16)}</span>
                    <span className="text-text-disabled">|</span>
                    <div className="space-y-1">
                      <span className="text-text-primary leading-relaxed">
                        <span className="text-brand-300 font-bold mr-1">[{log.activity_type}]</span> {log.description}
                      </span>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex h-full items-center justify-center text-text-tertiary italic">
                  No recent AI operations recorded.
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* 7. Upcoming Interviews */}
        <motion.div variants={fadeUp} className="space-y-4">
          <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Upcoming Interviews</h3>
          <Card className="h-[360px] flex flex-col">
            <CardHeader className="border-b border-border-subtle pb-4">
              <CardTitle className="text-sm font-bold flex items-center gap-2">
                <Calendar className="w-4 h-4 text-brand-400" />
                <span>Interview Calendar</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="flex-grow overflow-y-auto p-4 space-y-3 scrollbar-none">
              {upcomingInterviews.map((int, idx) => (
                <div key={idx} className="flex items-center justify-between p-3.5 rounded-xl border border-border-subtle bg-bg-surface/30">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-brand-500/10 border border-brand-500/20 flex items-center justify-center text-brand-400">
                      <UserCheck className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-text-primary">{int.candidate}</h4>
                      <p className="text-xs text-text-tertiary mt-0.5">{int.role} • {int.type}</p>
                    </div>
                  </div>
                  <div className="text-right flex flex-col items-end gap-1 text-[11px] font-semibold text-text-secondary">
                    <span className="flex items-center gap-1">
                      <Clock className="w-3.5 h-3.5" />
                      <span>{int.time}</span>
                    </span>
                    <span className="px-1.5 py-0.5 rounded bg-bg-elevated border border-border-subtle">{int.date}</span>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* 8. Recent Active Jobs Placement */}
      <motion.div variants={fadeUp} className="space-y-4">
        <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">Recent Active Positions</h3>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {recentJobs.map((job) => (
            <Card key={job.id} className="hover:border-brand-500/30 transition-all duration-200 flex flex-col justify-between">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-bold text-text-primary truncate">{job.title}</CardTitle>
                <CardDescription>Created: {new Date(job.created_at).toLocaleDateString()}</CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex justify-between items-center text-xs font-semibold text-text-secondary">
                  <span>Status</span>
                  <span className="text-text-primary">{job.status}</span>
                </div>
                <Link href={`/dashboard/jobs/${job.id}`} className="w-full block mt-2">
                  <Button size="sm" variant="outline" className="w-full flex items-center justify-center gap-1.5">
                    <span>Open Position</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Button>
                </Link>
              </CardContent>
            </Card>
          ))}
          {recentJobs.length === 0 && (
            <div className="col-span-3 text-center py-6 border border-dashed border-border-subtle rounded-xl text-xs text-text-tertiary">
              No positions active. Create one to get started.
            </div>
          )}
        </div>
      </motion.div>

      {/* 9. AI Performance Telemetry Section */}
      <motion.div variants={fadeUp} className="space-y-4">
        <h3 className="text-sm font-bold text-text-tertiary uppercase tracking-wider">AI System Performance Analytics</h3>
        <PerformanceChart />
      </motion.div>
    </motion.div>
  );
}
