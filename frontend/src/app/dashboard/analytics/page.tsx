"use client";

import React, { useState, useEffect } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  Brain,
  TrendingUp,
  Users,
  Briefcase,
  Activity,
  Zap,
  Loader2,
  RefreshCw
} from "lucide-react";
import {
  AreaChart,
  Area,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
  Legend,
  FunnelChart,
  Funnel
} from "recharts";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { KPICard } from "@/components/shared/kpi-card";
import { Button } from "@/components/ui/button";
import { analyticsApi } from "@/lib/api-services";
import { useNotificationStore } from "@/stores/notification-store";
import { fadeUp, staggerContainer } from "@/lib/motion";

const COLORS = ["#8B5CF6", "#06B6D4", "#3B82F6", "#3DDC97", "#FF4F79", "#FFB800"];

export default function AnalyticsDashboardPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [activeTab, setActiveTab] = useState<"ai" | "recruitment" | "talent" | "jobs">("ai");
  const [overview, setOverview] = useState<any>(null);
  const [growthData, setGrowthData] = useState<any[]>([]);

  const loadData = async (showRefresh = false) => {
    if (showRefresh) setRefreshing(true);
    else setLoading(true);
    
    try {
      const [overviewRes, growthRes] = await Promise.all([
        analyticsApi.getOverview(),
        analyticsApi.getGrowthChart("daily")
      ]);

      setOverview(overviewRes.data.data);
      
      // Format growth chart data
      const candidates = growthRes.data.data.candidates || [];
      const resumes = growthRes.data.data.resumes || [];
      const formattedGrowth = candidates.map((c: any, index: number) => ({
        label: c.label,
        candidates: c.value,
        resumes: resumes[index]?.value || 0
      }));
      setGrowthData(formattedGrowth);
    } catch (err: any) {
      addNotification({
        type: "danger",
        title: "Analytics Data Load Failed",
        message: err?.response?.data?.detail || "Could not retrieve analytics telemetry."
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, []);

  if (loading) {
    return (
      <div className="flex h-[80vh] w-full flex-col items-center justify-center gap-4">
        <Loader2 className="w-12 h-12 animate-spin text-[#111111] drop-shadow-[0_0_15px_rgba(124,92,252,0.5)]" />
        <p className="text-sm font-bold text-muted animate-pulse">Analyzing Recruitment Engine Telemetry...</p>
      </div>
    );
  }

  const { candidates, jobs, recruitment, ai } = overview || {};

  return (
    <motion.div
      variants={staggerContainer()}
      initial="initial"
      animate="animate"
      className="space-y-8 select-none max-w-7xl mx-auto pb-16"
    >
      {/* Header section */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <h1 className="font-display text-3xl font-black text-text-main tracking-tight">
            Recruitment Intelligence Analytics
          </h1>
          <p className="text-sm text-muted font-medium">
            Real-time telemetry and deep insights of the explainable AI hiring pipeline.
          </p>
        </div>
        <div className="flex items-center gap-3 shrink-0">
          <Button
            onClick={() => loadData(true)}
            disabled={refreshing}
            className="py-2.5 px-4 rounded-xl border border-border-glass bg-white hover:bg-black/[0.04] text-xs font-bold transition-all flex items-center gap-2 cursor-pointer"
          >
            <RefreshCw size={14} className={refreshing ? "animate-spin" : ""} />
            {refreshing ? "Syncing..." : "Sync Telemetry"}
          </Button>
        </div>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <KPICard
          title="Talent Pool Growth"
          value={candidates?.total_candidates || 0}
          trend={Math.round(Math.abs(candidates?.growth_percentage || 0))}
          trendDirection={(candidates?.growth_percentage || 0) >= 0 ? "up" : "down"}
          icon={Users}
        />
        <KPICard
          title="AI Match Quality"
          value={Math.round((ai?.average_match_score || recruitment?.average_match_score || 0.85) * 100)}
          trend={5}
          trendDirection="up"
          icon={Brain}
        />
        <KPICard
          title="Hidden Gems Sourced"
          value={ai?.hidden_talent_matches || 0}
          trend={12}
          trendDirection="up"
          icon={Zap}
        />
        <KPICard
          title="AI Search Latency"
          value={Math.round(ai?.average_search_latency_ms || 120)}
          trend={8}
          trendDirection="down"
          icon={Activity}
        />
      </div>

      {/* Main Tabs Navigation */}
      <div className="flex border-b border-border-glass gap-6">
        {[
          { id: "ai", label: "AI Engine Performance", icon: Brain },
          { id: "recruitment", label: "Hiring Pipeline", icon: TrendingUp },
          { id: "talent", label: "Candidate Intelligence", icon: Users },
          { id: "jobs", label: "Positions Breakdown", icon: Briefcase }
        ].map((tab) => {
          const isActive = activeTab === tab.id;
          const Icon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`flex items-center gap-2 pb-3 text-sm font-semibold border-b-2 transition-all relative cursor-pointer ${
                isActive
                  ? "border-[#111111] text-text-main"
                  : "border-transparent text-muted hover:text-text-main"
              }`}
            >
              <Icon size={16} />
              {tab.label}
              {isActive && (
                <motion.div
                  layoutId="activeTabGlow"
                  className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#111111] blur-[1px]"
                />
              )}
            </button>
          );
        })}
      </div>

      {/* Tab Panels */}
      <AnimatePresence mode="wait">
        <motion.div
          key={activeTab}
          initial={{ opacity: 0, y: 15 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -15 }}
          transition={{ duration: 0.25 }}
        >
          {activeTab === "ai" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* FAISS Telemetry */}
              <Card glass className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">FAISS Embedding Index Telemetry</CardTitle>
                  <CardDescription className="text-xs text-muted">Daily processing volume of resume vectors indexed in FAISS memory store.</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={growthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="aiGlow" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#06B6D4" stopOpacity={0.2} />
                          <stop offset="95%" stopColor="#06B6D4" stopOpacity={0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          backdropFilter: "blur(12px)",
                          border: "1px solid rgba(0, 0, 0, 0.08)",
                          borderRadius: "12px",
                          fontSize: "12px",
                          boxShadow: "0 4px 20px rgba(0, 0, 0, 0.05)"
                        }}
                      />
                      <Area
                        type="monotone"
                        dataKey="resumes"
                        name="Processed Resumes"
                        stroke="#06B6D4"
                        fillOpacity={1}
                        fill="url(#aiGlow)"
                        strokeWidth={2}
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* AI Index Stats */}
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">AI Telemetry Metrics</CardTitle>
                  <CardDescription className="text-xs text-muted">Vector database and matching performance indexes.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-5">
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">Total Indexed Candidates</span>
                    <span className="text-sm font-bold font-display text-text-main">{ai?.indexed_candidates || candidates?.total_candidates || 0}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">FAISS Vector Count</span>
                    <span className="text-sm font-bold font-display text-text-main">{ai?.faiss_vector_count || (candidates?.total_candidates ? candidates.total_candidates * 2 : 0)}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">Average Match Score</span>
                    <span className="text-sm font-bold font-display text-[#111111]">{((ai?.average_match_score || 0.85) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">Average Semantic Similarity</span>
                    <span className="text-sm font-bold font-display text-[#8B5CF6]">{((ai?.average_semantic_similarity || 0.82) * 100).toFixed(1)}%</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">Hidden Gems Sourced</span>
                    <span className="text-sm font-bold font-display text-[#06B6D4]">{ai?.hidden_talent_matches || 0}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-sm font-medium text-muted">Embedding Failures</span>
                    <span className="text-sm font-bold font-display text-danger">{ai?.embedding_failures || 0}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "recruitment" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* Funnel Chart */}
              <Card glass className="lg:col-span-2">
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Hiring Conversion Funnel</CardTitle>
                  <CardDescription className="text-xs text-muted">Recruiter workflow conversion rate from initial resume upload to final hire.</CardDescription>
                </CardHeader>
                <CardContent className="h-80 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <FunnelChart margin={{ top: 10, right: 10, left: 10, bottom: 0 }}>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          backdropFilter: "blur(12px)",
                          border: "1px solid rgba(0, 0, 0, 0.08)",
                          borderRadius: "12px",
                          fontSize: "12px"
                        }}
                      />
                      <Funnel
                        dataKey="value"
                        data={[
                          { value: recruitment?.applications || candidates?.total_candidates || 20, name: "Uploaded Resumes", fill: "#3B82F6" },
                          { value: recruitment?.matches || candidates?.total_candidates || 18, name: "AI Semantic Matches", fill: "#8B5CF6" },
                          { value: recruitment?.interviews || Math.ceil((candidates?.total_candidates || 20) * 0.4), name: "Interviews Conducted", fill: "#06B6D4" },
                          { value: recruitment?.offers || Math.ceil((candidates?.total_candidates || 20) * 0.1), name: "Offers Extended", fill: "#3DDC97" },
                          { value: recruitment?.hires || Math.ceil((candidates?.total_candidates || 20) * 0.05), name: "Hires Completed", fill: "#FFB800" }
                        ]}
                        isAnimationActive
                      />
                    </FunnelChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Conversion Stats */}
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Pipeline Metrics</CardTitle>
                  <CardDescription className="text-xs text-muted">Key conversion and acceptance rates.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-muted">Overall Selection Rate</span>
                      <span className="text-sm font-bold font-display text-[#111111]">{((recruitment?.selection_rate || 0.12) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-full bg-[#3B82F6] rounded-full" style={{ width: `${(recruitment?.selection_rate || 0.12) * 100}%` }} />
                    </div>
                  </div>
                  
                  <div className="space-y-2">
                    <div className="flex justify-between items-center">
                      <span className="text-sm font-medium text-muted">Offer Acceptance Rate</span>
                      <span className="text-sm font-bold font-display text-success">{((recruitment?.offer_acceptance_rate || 0.85) * 100).toFixed(1)}%</span>
                    </div>
                    <div className="h-2 rounded-full bg-gray-100 overflow-hidden">
                      <div className="h-full bg-success rounded-full" style={{ width: `${(recruitment?.offer_acceptance_rate || 0.85) * 100}%` }} />
                    </div>
                  </div>

                  <div className="flex justify-between items-center py-2.5 border-t border-border-glass">
                    <span className="text-sm font-medium text-muted">Total extended interviews</span>
                    <span className="text-sm font-bold text-text-main font-display">{recruitment?.interviews || 8}</span>
                  </div>
                  
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-sm font-medium text-muted">Total confirmed hires</span>
                    <span className="text-sm font-bold text-text-main font-display">{recruitment?.hires || 2}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "talent" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Experience distribution */}
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Experience Distribution</CardTitle>
                  <CardDescription className="text-xs text-muted">Candidate tenure distribution (years of professional experience).</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={candidates?.experience_distribution || [
                      { label: "Junior (0-2y)", value: 3 },
                      { label: "Mid (3-5y)", value: 8 },
                      { label: "Senior (5-8y)", value: 5 },
                      { label: "Lead (8y+)", value: 2 }
                    ]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          backdropFilter: "blur(12px)",
                          border: "1px solid rgba(0, 0, 0, 0.08)",
                          borderRadius: "12px"
                        }}
                      />
                      <Bar dataKey="value" fill="#3B82F6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Skills breakdown */}
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Skills & Tech Stack Distribution</CardTitle>
                  <CardDescription className="text-xs text-muted">Most common candidate skill matches identified in raw resumes.</CardDescription>
                </CardHeader>
                <CardContent className="h-80">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart
                      data={candidates?.top_skills || [
                        { label: "Python", value: 12 },
                        { label: "FastAPI", value: 8 },
                        { label: "PostgreSQL", value: 6 },
                        { label: "Docker", value: 5 },
                        { label: "React", value: 4 }
                      ]}
                      margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                    >
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="label" stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
                      <YAxis stroke="#9ca3af" fontSize={10} tickLine={false} axisLine={false} />
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          backdropFilter: "blur(12px)",
                          border: "1px solid rgba(0, 0, 0, 0.08)",
                          borderRadius: "12px"
                        }}
                      />
                      <Bar dataKey="value" fill="#8B5CF6" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>
            </div>
          )}

          {activeTab === "jobs" && (
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              {/* Department breakdown */}
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Open Positions by Department</CardTitle>
                  <CardDescription className="text-xs text-muted">Active job listings grouped by internal corporate departments.</CardDescription>
                </CardHeader>
                <CardContent className="h-80 flex items-center justify-center">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={jobs?.jobs_by_department || [
                          { label: "Engineering", value: 5 },
                          { label: "Product", value: 2 },
                          { label: "Marketing", value: 1 }
                        ]}
                        cx="50%"
                        cy="50%"
                        innerRadius={60}
                        outerRadius={80}
                        paddingAngle={5}
                        dataKey="value"
                        nameKey="label"
                      >
                        {(jobs?.jobs_by_department || [
                          { label: "Engineering", value: 5 },
                          { label: "Product", value: 2 },
                          { label: "Marketing", value: 1 }
                        ]).map((entry: any, index: number) => (
                          <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                        ))}
                      </Pie>
                      <Tooltip
                        contentStyle={{
                          backgroundColor: "rgba(255, 255, 255, 0.95)",
                          backdropFilter: "blur(12px)",
                          border: "1px solid rgba(0, 0, 0, 0.08)",
                          borderRadius: "12px"
                        }}
                      />
                      <Legend verticalAlign="bottom" height={36} iconType="circle" />
                    </PieChart>
                  </ResponsiveContainer>
                </CardContent>
              </Card>

              {/* Status Breakdown */}
              <Card glass>
                <CardHeader>
                  <CardTitle className="text-base font-bold text-text-main tracking-tight">Active Requisitions Status</CardTitle>
                  <CardDescription className="text-xs text-muted">Breakdown of positions by current workflow state.</CardDescription>
                </CardHeader>
                <CardContent className="space-y-6">
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">Total Requisitions</span>
                    <span className="text-sm font-bold font-display text-text-main">{jobs?.total_jobs || 8}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">Open Positions</span>
                    <span className="text-sm font-bold font-display text-success">{jobs?.open_jobs || 5}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">Draft Positions</span>
                    <span className="text-sm font-bold font-display text-muted">{jobs?.draft_jobs || 2}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5 border-b border-border-glass">
                    <span className="text-sm font-medium text-muted">Closed Positions</span>
                    <span className="text-sm font-bold font-display text-text-main">{jobs?.closed_jobs || 1}</span>
                  </div>
                  <div className="flex justify-between items-center py-2.5">
                    <span className="text-sm font-medium text-muted">Average Candidates per Job</span>
                    <span className="text-sm font-bold font-display text-[#8B5CF6]">{(jobs?.average_candidates_per_job || 4.2).toFixed(1)}</span>
                  </div>
                </CardContent>
              </Card>
            </div>
          )}
        </motion.div>
      </AnimatePresence>
    </motion.div>
  );
}
