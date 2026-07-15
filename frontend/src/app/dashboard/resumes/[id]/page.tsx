"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { ChevronLeft, Cpu, Clock, ShieldCheck, CheckCircle2, AlertTriangle, Eye, Loader2, ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { useNotificationStore } from "@/stores/notification-store";
import { resumesApi, candidatesApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";
import type { ResumeResponse } from "@/types/api";

export default function ResumeDetailPage() {
  const params = useParams();
  const id = params?.id as string;
  const router = useRouter();
  const addNotification = useNotificationStore((state) => state.addNotification);

  const [statusDetail, setStatusDetail] = useState<any>(null);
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
        const matched = candRes.data.data.items.find((c: any) => c.resume_id === id);
        if (matched) {
          setCandidateId(matched.id);
        }
      }
    } catch (err: any) {
      addNotification({
        type: "danger",
        title: "Load Failed",
        message: err?.response?.data?.detail || "Could not retrieve parsing timeline status."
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
        <Loader2 className="w-10 h-10 animate-spin text-brand-400" />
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
          <Link href="/dashboard/resumes" className="inline-flex items-center gap-1 text-xs text-text-tertiary hover:text-text-primary transition-colors">
            <ChevronLeft className="w-3.5 h-3.5" />
            <span>Back to library</span>
          </Link>
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Resume Parsing Status</h1>
          <p className="text-xs text-text-tertiary">Log ID: {statusDetail.id}</p>
        </div>
        {isProcessed && candidateId && (
          <Link href={`/dashboard/candidates/${candidateId}`}>
            <Button variant="brand" size="sm" className="flex items-center gap-1.5">
              <Eye className="w-4 h-4 text-accent-cyan" />
              <span>View Candidate Profile</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Button>
          </Link>
        )}
      </motion.div>

      {/* Main dashboard detailed grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Column (8 columns): Stepper and details */}
        <motion.div variants={fadeUp} className="lg:col-span-8 space-y-6">
          <Card className="border-accent-cyan/10 bg-gradient-to-r from-bg-surface to-brand-900/5">
            <CardHeader>
              <CardTitle className="text-base font-bold text-text-primary flex items-center gap-2">
                <Cpu className="w-5 h-5 text-accent-cyan animate-pulse" />
                <span>Document Ingestion Stepper</span>
              </CardTitle>
              <CardDescription>Track the live status of the AI Resume Extraction pipeline.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between items-center text-xs font-semibold text-text-secondary">
                  <span>Pipeline Progress</span>
                  <span>{statusDetail.progress_percentage}%</span>
                </div>
                <Progress value={statusDetail.progress_percentage} colorMapped={false} className="h-2" />
              </div>

              {/* Steps list */}
              <div className="relative pl-6 border-l border-border-subtle ml-3 space-y-6 text-xs text-text-secondary">
                <div className="relative">
                  <div className={`absolute -left-[30px] top-1.5 w-3 h-3 rounded-full ${statusDetail.progress_percentage >= 10 ? "bg-success" : "bg-bg-elevated border border-border-default"}`} />
                  <h4 className="font-bold text-text-primary">1. Document upload and ingestion</h4>
                  <p className="text-[10px] text-text-tertiary">File processed and buffered locally.</p>
                </div>
                <div className="relative">
                  <div className={`absolute -left-[30px] top-1.5 w-3 h-3 rounded-full ${statusDetail.progress_percentage >= 60 ? "bg-success" : "bg-bg-elevated border border-border-default"}`} />
                  <h4 className="font-bold text-text-primary">2. Text extraction and Gemini analysis</h4>
                  <p className="text-[10px] text-text-tertiary">Raw strings extracted and formatted using Google Gemini-1.5-flash.</p>
                </div>
                <div className="relative">
                  <div className={`absolute -left-[30px] top-1.5 w-3 h-3 rounded-full ${isProcessed ? "bg-success" : isFailed ? "bg-danger" : "bg-bg-elevated border border-border-default animate-pulse"}`} />
                  <h4 className="font-bold text-text-primary">3. Candidate profile and vector embedding generation</h4>
                  <p className="text-[10px] text-text-tertiary">Dense vector mapping matching competency vectors.</p>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-text-primary">Parser Console Logs</CardTitle>
            </CardHeader>
            <CardContent className="bg-black/30 rounded-xl p-4 font-mono text-[11px] text-success leading-relaxed">
              <div>&gt; Pipeline status: <span className="font-bold">{statusDetail.resume_status}</span></div>
              <div className="mt-1">&gt; Current Step telemetry: {statusDetail.current_step}</div>
              <div className="mt-1">&gt; AI Job Status: {statusDetail.ai_job_status || "PENDING"}</div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Right Column (4 columns): Metadata details */}
        <motion.div variants={fadeUp} className="lg:col-span-4 space-y-6">
          <Card>
            <CardHeader>
              <CardTitle className="text-sm font-bold text-text-primary">Processing Telemetry</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-xs text-text-secondary">
              <div className="flex justify-between items-center pb-2 border-b border-border-subtle">
                <span className="flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> Created At
                </span>
                <span className="font-semibold text-text-primary">{new Date(statusDetail.timestamps.created_at).toLocaleTimeString()}</span>
              </div>
              {statusDetail.timestamps.started_at && (
                <div className="flex justify-between items-center pb-2 border-b border-border-subtle">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Started At
                  </span>
                  <span className="font-semibold text-text-primary">{new Date(statusDetail.timestamps.started_at).toLocaleTimeString()}</span>
                </div>
              )}
              {statusDetail.timestamps.completed_at && (
                <div className="flex justify-between items-center pb-2 border-b border-border-subtle">
                  <span className="flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5" /> Completed At
                  </span>
                  <span className="font-semibold text-text-primary">{new Date(statusDetail.timestamps.completed_at).toLocaleTimeString()}</span>
                </div>
              )}
            </CardContent>
          </Card>

          {statusDetail.processing_metadata && (
            <Card>
              <CardHeader>
                <CardTitle className="text-xs font-bold text-text-tertiary uppercase">AI Model Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-3 text-xs text-text-secondary">
                <div>
                  <span className="text-[10px] text-text-tertiary uppercase">Model Used</span>
                  <p className="font-semibold text-text-primary mt-0.5">{statusDetail.processing_metadata.ai_model_used}</p>
                </div>
                <div>
                  <span className="text-[10px] text-text-tertiary uppercase">API Latency</span>
                  <p className="font-semibold text-text-primary mt-0.5">{statusDetail.processing_metadata.latency_seconds?.toFixed(2)}s</p>
                </div>
              </CardContent>
            </Card>
          )}
        </motion.div>
      </div>
    </motion.div>
  );
}
