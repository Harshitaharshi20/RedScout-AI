"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { UploadCloud, FileText, CheckCircle2, ArrowRight } from "lucide-react";
import { useRouter } from "next/navigation";
import { fadeUp, staggerContainer } from "@/lib/motion";
import { AiLoadingState } from "@/components/demo/AiLoadingState";

export default function ResumeUploadPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"upload" | "loading">("upload");

  const handleUpload = () => {
    setMode("loading");
  };

  const handleComplete = () => {
    router.push("/dashboard/candidates/matching?runAi=true&candidateId=harshita");
  };

  return (
    <motion.div
      variants={staggerContainer(0.06)}
      initial="initial"
      animate="animate"
      className="max-w-4xl mx-auto space-y-10 py-10 select-none"
    >
      <motion.div variants={fadeUp} className="text-center space-y-4">
        <h1 className="text-3xl font-display font-black tracking-tight text-text-main">
          AI Resume Ingestion
        </h1>
        <p className="text-muted max-w-xl mx-auto">
          Upload a candidate resume to begin the AI evaluation process. The system will parse, extract skills, and generate semantic embeddings.
        </p>
      </motion.div>

      <AnimatePresence mode="wait">
        {mode === "upload" && (
          <motion.div
            key="upload"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, scale: 0.98 }}
            transition={{ duration: 0.3 }}
            className="flex flex-col items-center justify-center p-16 border-2 border-dashed border-gray-300 rounded-3xl bg-gray-50 hover:bg-gray-100 hover:border-gray-400 transition-all duration-300 cursor-pointer group shadow-sm"
            onClick={handleUpload}
          >
            <div className="w-16 h-16 rounded-2xl bg-white shadow-sm border border-gray-200 flex items-center justify-center mb-6 group-hover:scale-110 group-hover:shadow-md transition-all duration-300">
              <UploadCloud className="w-8 h-8 text-blue-500" />
            </div>
            
            <h3 className="text-xl font-display font-bold text-text-main mb-2">
              Drag & Drop Resume Here
            </h3>
            <p className="text-sm text-muted mb-8">
              Supports PDF, DOCX, TXT up to 10MB
            </p>

            {/* Mock file already 'dropped' for demo purposes */}
            <div className="flex items-center gap-4 p-4 rounded-xl bg-white border border-gray-200 shadow-sm w-full max-w-md">
              <div className="w-10 h-10 rounded-lg bg-red-50 border border-red-100 flex items-center justify-center text-red-500 flex-shrink-0">
                <FileText className="w-5 h-5" />
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-bold text-text-main truncate">Harshita Sharma - Backend Engineer.pdf</p>
                <p className="text-xs text-muted">1.2 MB</p>
              </div>
              <CheckCircle2 className="w-5 h-5 text-green-500" />
            </div>

            <button
              className="mt-8 flex items-center gap-2 px-8 py-3 rounded-xl bg-[#111111] text-white font-bold text-sm hover:bg-[#2F2F2F] hover:-translate-y-[2px] transition-all duration-300 shadow-md active:scale-95"
            >
              <span>Process Resume</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          </motion.div>
        )}

        {mode === "loading" && (
          <motion.div key="loading" exit={{ opacity: 0 }} transition={{ duration: 0.3 }}>
            <AiLoadingState
              steps={[
                "Parsing Resume Document...",
                "Extracting Semantic Skills...",
                "Detecting Experience & Projects...",
                "Generating Vector Embeddings...",
                "Creating Candidate Profile..."
              ]}
              durationPerStep={600}
              onComplete={handleComplete}
            />
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
