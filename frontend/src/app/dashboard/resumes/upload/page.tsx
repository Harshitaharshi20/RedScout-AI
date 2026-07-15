"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion } from "framer-motion";
import { Upload, Loader2, FileText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/ui/card";
import { FileDropzone } from "@/components/shared/file-dropzone";
import { useNotificationStore } from "@/stores/notification-store";
import { resumesApi } from "@/lib/api-services";
import { fadeUp, staggerContainer } from "@/lib/motion";

export default function ResumeUploadPage() {
  const addNotification = useNotificationStore((state) => state.addNotification);
  const router = useRouter();
  
  // File state
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isUploading, setIsUploading] = useState(false);

  const handleFileSelect = async (file: File) => {
    setSelectedFile(file);
    setIsUploading(true);
    
    try {
      addNotification({
        type: "info",
        title: "Uploading Resume",
        message: `Uploading and processing ${file.name}...`
      });

      const res = await resumesApi.upload(file);
      const resume = res.data.data;

      addNotification({
        type: "success",
        title: "Upload Successful",
        message: "Resume loaded into parsing pipeline."
      });

      // Redirect directly to the live progress tracker page
      router.push(`/dashboard/resumes/${resume.id}`);
    } catch (err: any) {
      addNotification({
        type: "danger",
        title: "Upload Failed",
        message: err?.response?.data?.detail || "Could not upload document to backend."
      });
      setSelectedFile(null);
    } finally {
      setIsUploading(false);
    }
  };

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
          <h1 className="text-2xl font-extrabold tracking-tight text-text-primary">Resume Intelligence Workspace</h1>
          <p className="text-xs text-text-tertiary mt-1">Transform documents into structured, vector-ready candidate profiles.</p>
        </div>
      </motion.div>

      {/* Split grid layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        
        {/* Left Area (7 columns) - Dropzone / Progress */}
        <div className="lg:col-span-7 space-y-6">
          {!selectedFile && !isUploading && (
            <motion.div
              variants={fadeUp}
            >
              <FileDropzone onFileSelect={handleFileSelect} />
            </motion.div>
          )}

          {isUploading && (
            <motion.div
              variants={fadeUp}
              className="py-12 border border-dashed border-border-default bg-bg-surface/10 rounded-xl text-center flex flex-col items-center justify-center gap-4"
            >
              <Loader2 className="w-8 h-8 text-brand-400 animate-spin" />
              <h3 className="text-sm font-semibold text-text-primary">Uploading Resume Package...</h3>
              <p className="text-xs text-text-tertiary">Streaming document buffers to secure cloud space...</p>
            </motion.div>
          )}
        </div>

        {/* Right Area (5 columns) - Recruiter Insights */}
        <motion.div variants={fadeUp} className="lg:col-span-5 space-y-6">
          <Card>
            <CardHeader className="pb-3 border-b border-border-subtle">
              <CardTitle className="text-xs font-bold text-text-tertiary uppercase flex items-center gap-2">
                <FileText className="w-4 h-4" />
                <span>Resume Document Viewer</span>
              </CardTitle>
            </CardHeader>
            <CardContent className="p-6 bg-bg-surface flex items-center justify-center relative overflow-hidden select-none">
              {selectedFile ? (
                <div className="text-center space-y-2">
                  <FileText className="w-12 h-12 text-text-tertiary mx-auto" />
                  <h4 className="text-xs font-bold text-text-primary">{selectedFile.name}</h4>
                  <p className="text-[10px] text-text-tertiary">Document preview loaded successfully.</p>
                </div>
              ) : (
                <span className="text-xs text-text-tertiary italic py-12">Waiting for upload preview...</span>
              )}
            </CardContent>
          </Card>
          
          {/* AI Tips sidebar panel */}
          <Card>
            <CardHeader>
              <CardTitle className="text-xs font-bold text-text-tertiary uppercase">Recruiter Insights</CardTitle>
            </CardHeader>
            <CardContent className="text-xs text-text-secondary leading-relaxed space-y-3">
              <p>• Clean PDF formatting allows maximum Gemini token precision.</p>
              <p>• Avoid encrypted file uploads since decryptions are locked at cloud checkpoints.</p>
            </CardContent>
          </Card>
        </motion.div>
      </div>
    </motion.div>
  );
}
