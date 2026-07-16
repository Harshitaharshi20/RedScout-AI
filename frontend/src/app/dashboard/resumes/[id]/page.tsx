"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, Cpu, Clock, ShieldCheck, CheckCircle2, AlertTriangle, Eye, Loader2, ArrowRight, Activity } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useNotificationStore } from "@/stores/notification-store";
import { resumesApi, candidatesApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import type { ResumeResponse, ResumeStatusDetailResponse, CandidateResponse } from "@/types/api";

export default function ResumeDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const addNotification = useNotificationStore((state) => state.addNotification);

  const [statusDetail, setStatusDetail] = useState<ResumeStatusDetailResponse | null>(null);
  const [candidateId, setCandidateId] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  async function loadStatus() {
    if (!id) return;
    try {
      const res = await resumesApi.get(id);
      setStatusDetail(res.data.data);

      // If processed, find the associated candidate ID
      if (res.data.data.resume_status === "PROCESSED") {
        const candRes = await candidatesApi.list(0, 100);
        const matched = candRes.data.data.items.find((c: CandidateResponse) => c.resume_id === id);
        if (matched) {
          setCandidateId(matched.id);
        }
      }
    } catch (err: unknown) {
      addNotification({
        type: "danger",
        title: "Load Failed",
        message: (err as { response?: { data?: { detail?: string } } })?.response?.data?.detail || "Could not retrieve resume details."
      });
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadStatus();
    // Poll progress if the resume is still parsing
    const interval = setInterval(() => {
      if (statusDetail && (statusDetail.resume_status === "UPLOADED" || statusDetail.resume_status === "PARSING")) {
        loadStatus();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [id, statusDetail?.resume_status]);

  if (isLoading) {
    return (
      <div className="flex h-[50vh] w-full flex-col items-center justify-center gap-3">
        <Loader2 className="w-10 h-10 animate-spin text-[#2F2F2F]" />
        <p className="text-sm font-semibold text-text-secondary">Loading Processing Timeline...</p>
      </div>
    );
  }

  if (!statusDetail) {
    return (
      <div className="text-center py-12">
        <h3 className="text-sm font-bold text-text-primary">Resume Log Not Found</h3>
        <p className="text-xs text-text-tertiary mt-1">Please return to the library.</p>
        <Link href="/dashboard/resumes" className="mt-4 inline-block">
          <Button size="sm">Go Back</Button>
        </Link>
      </div>
    );
  }

  const isProcessed = statusDetail.resume_status === "PROCESSED";
  const isFailed = statusDetail.resume_status === "FAILED";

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
          <Link href="/dashboard/resumes" className="inline-flex items-center gap-1 text-xs text-faint hover:text-[#2F2F2F] transition-colors group">
            <ChevronLeft className="w-3.5 h-3.5 group-hover:-translate-x-1 transition-transform" />
            <span>Back to library</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary font-display">Resume Parsing Status</h1>
          <p className="text-[10px] font-mono tracking-widest text-[#2F2F2F] uppercase opacity-80">Log ID: {statusDetail.id}</p>
        </div>
        {isProcessed && candidateId && (
          <Link href={`/dashboard/candidates/${candidateId}`}>
            <Button size="sm" className="flex items-center gap-1.5 bg-gradient-to-r from-[#2F2F2F]/20 to-[#111111]/20 border-white/10 hover:border-[#2F2F2F]/50 text-text-main transition-all group">
              <Eye className="w-4 h-4 text-[#2F2F2F]" />
              <span>View Candidate Profile</span>
              <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
            </Button>
          </Link>
        )}
      </motion.div>

      {/* Main dashboard detailed grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (8 columns): Stepper and details */}
        <motion.div variants={fadeUp} className="lg:col-span-8 space-y-6">
          <Card glass hoverGlow className="border-[#2F2F2F]/20 bg-gradient-to-br from-[#2F2F2F]/5 via-bg-surface to-[#111111]/5">
            <CardHeader className="pb-4 border-b border-white/5">
              <CardTitle className="text-sm font-bold text-text-primary flex items-center gap-2">
                <Cpu className="w-5 h-5 text-[#2F2F2F] animate-pulse drop-shadow-sm" />
                <span>Document Ingestion Stepper</span>
              </CardTitle>
              <CardDescription className="text-xs text-text-tertiary mt-1">Track the live status of the AI Resume Extraction pipeline.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8 pt-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-[10px] font-mono tracking-widest uppercase font-semibold text-text-secondary">
                  <span>Pipeline Progress</span>
                  <span className="font-mono text-[#2F2F2F]">{statusDetail.progress_percentage}%</span>
                </div>
                <Progress value={statusDetail.progress_percentage} colorMapped={false} className="h-1.5 bg-white/5 [&>div]:bg-gradient-to-r [&>div]:from-[#2F2F2F] [&>div]:to-[#111111]" />
              </div>

              {/* Steps list */}
              <div className="relative pl-6 border-l-2 border-white/10 ml-3 space-y-8 text-xs text-text-secondary">
                <div className="relative">
                  <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-[3px] border-bg-surface shadow-[0_0_10px_rgba(0,0,0,0.5)] ${statusDetail.progress_percentage >= 10 ? "bg-[#2F2F2F] shadow-md" : "bg-white/10"}`} />
                  <h4 className={`font-bold ${statusDetail.progress_percentage >= 10 ? 'text-text-primary' : 'text-text-secondary'}`}>1. Document upload and ingestion</h4>
                  <p className="text-[10px] text-text-tertiary mt-1">File processed and buffered locally.</p>
                </div>
                <div className="relative">
                  <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-[3px] border-bg-surface shadow-[0_0_10px_rgba(0,0,0,0.5)] ${statusDetail.progress_percentage >= 60 ? "bg-[#2F2F2F] shadow-md" : "bg-white/10"}`} />
                  <h4 className={`font-bold ${statusDetail.progress_percentage >= 60 ? 'text-text-primary' : 'text-text-secondary'}`}>2. Text extraction and Gemini analysis</h4>
                  <p className="text-[10px] text-text-tertiary mt-1">Raw strings extracted and formatted using Google Gemini-1.5-flash.</p>
                </div>
                <div className="relative">
                  <div className={`absolute -left-[31px] top-1 w-4 h-4 rounded-full border-[3px] border-bg-surface shadow-[0_0_10px_rgba(0,0,0,0.5)] ${isProcessed ? "bg-success shadow-[0_0_15px_rgba(34,197,94,0.5)]" : isFailed ? "bg-danger" : "bg-white/10"}`} />
                  {(!isProcessed && !isFailed && statusDetail.progress_percentage >= 60) && (
                    <div className="absolute -left-[31px] top-1 w-4 h-4 rounded-full border-[3px] border-bg-surface bg-[#111111] animate-ping opacity-75" />
                  )}
                  <h4 className={`font-bold ${isProcessed ? 'text-text-primary' : 'text-text-secondary'}`}>3. Candidate profile and vector embedding generation</h4>
                  <p className="text-[10px] text-text-tertiary mt-1">Dense vector mapping matching competency vectors.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card glass hoverGlow>
            <CardHeader className="pb-3 border-b border-white/5">
              <CardTitle className="text-xs font-bold font-mono tracking-widest text-[#2F2F2F] uppercase flex items-center gap-2">
                <Activity className="w-4 h-4" />
                <span>Parser Console Logs</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="bg-black/60 rounded-xl m-4 p-5 font-mono text-[11px] text-[#2F2F2F] leading-relaxed border border-white/5 shadow-[inset_0_0_20px_rgba(0,0,0,0.5)]">
              <div>&gt; Pipeline status: <span className="font-bold text-white">{statusDetail.resume_status}</span></div>
              <div className="mt-2">&gt; Current Step telemetry: {statusDetail.current_step}</div>
              <div className="mt-2">&gt; AI Job Status: {statusDetail.ai_job_status || "PENDING"}</div>
              {(!isProcessed && !isFailed) && (
                <div className="mt-4 flex items-center gap-2 text-[#111111] animate-pulse">
                  <span className="w-2 h-4 bg-[#111111] block" /> Waiting for next tick...
                </div>
              )}
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column (4 columns): Metadata details */}
        <motion.div variants={fadeUp} className="lg:col-span-4 space-y-6">
          <Card glass hoverGlow>
            <CardHeader className="pb-3 border-b border-white/5">
              <CardTitle className="text-xs font-bold font-mono tracking-widest text-[#111111] uppercase">Processing Telemetry</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-text-secondary pt-4">
              <div className="flex justify-between items-center pb-3 border-b border-white/5">
                <span className="flex items-center gap-1.5 text-faint">
                  <Clock className="w-3.5 h-3.5" /> Created At
                </span>
                <span className="font-mono tracking-widest text-[10px] text-text-primary">{new Date(statusDetail.timestamps.created_at).toLocaleTimeString()}</span>
              </div>
              {statusDetail.timestamps.started_at && (
                <div className="flex justify-between items-center pb-3 border-b border-white/5">
                  <span className="flex items-center gap-1.5 text-faint">
                    <Clock className="w-3.5 h-3.5" /> Started At
                  </span>
                  <span className="font-mono tracking-widest text-[10px] text-text-primary">{new Date(statusDetail.timestamps.started_at).toLocaleTimeString()}</span>
                </div>
              )}
              {statusDetail.timestamps.completed_at && (
                <div className="flex justify-between items-center">
                  <span className="flex items-center gap-1.5 text-faint">
                    <Clock className="w-3.5 h-3.5" /> Completed At
                  </span>
                  <span className="font-mono tracking-widest text-[10px] text-text-primary">{new Date(statusDetail.timestamps.completed_at).toLocaleTimeString()}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {statusDetail.processing_metadata && (
            <Card glass hoverGlow>
              <CardHeader className="pb-3 border-b border-white/5">
                <CardTitle className="text-xs font-bold font-mono tracking-widest text-[#2F2F2F] uppercase">AI Model Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4 text-xs text-text-secondary pt-4">
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-faint uppercase">Model Used</span>
                  <p className="font-semibold text-text-primary mt-1 text-sm">{statusDetail.processing_metadata.ai_model_used as string}</p>
                </div>
                <div>
                  <span className="text-[10px] font-mono tracking-widest text-faint uppercase">API Latency</span>
                  <p className="font-mono tracking-widest text-[#111111] mt-1 font-bold">{Number(statusDetail.processing_metadata.latency_seconds || 0).toFixed(2)}s</p>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
