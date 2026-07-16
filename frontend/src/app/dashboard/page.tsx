"use client";

import React from "react";
import { motion } from "framer-motion";
import {
  Brain, Eye, MessageSquare, Database, Users2, ArrowRight, FileUp
} from "lucide-react";
import { fadeUp, staggerContainer } from "@/lib/motion";
import Link from "next/link";

const features = [
  {
    label: "Resume Upload",
    href: "/dashboard/resumes/upload",
    icon: FileUp,
    description: "Ingest and parse raw resume packages into semantic embeddings.",
    badge: "Ingestion AI",
    status: "Ready",
  },
  {
    label: "Smart Match",
    href: "/dashboard/candidates/matching?runAi=true",
    icon: Brain,
    description: "Semantically rank candidates against your job description.",
    badge: "Vector AI",
    status: "Ready",
  },
  {
    label: "Hidden Talent Discovery",
    href: "/dashboard/hidden-talent?runAi=true",
    icon: Eye,
    description: "Uncover high-potential candidates missed by traditional ATS.",
    badge: "Discovery AI",
    status: "Ready",
  },
  {
    label: "Hiring Copilot",
    href: "/dashboard/ai-report?runAi=true",
    icon: MessageSquare,
    description: "Generate explainable hiring reports and final verdicts.",
    badge: "Copilot AI",
    status: "Ready",
  },
  {
    label: "Synapse Memory",
    href: "/dashboard/synapse-memory?runAi=true",
    icon: Database,
    description: "Persistent AI memory that evolves with every interaction.",
    badge: "Memory AI",
    status: "Ready",
  },
  {
    label: "Career Twin",
    href: "/dashboard/career-twin?runAi=true",
    icon: Users2,
    description: "Build AI-mirrored career profiles that predict future trajectory.",
    badge: "Profile AI",
    status: "Ready",
  }
];

export default function DashboardPage() {
  return (
    <motion.div
      variants={staggerContainer(0.06)}
      initial="initial"
      animate="animate"
      className="space-y-12 select-none max-w-5xl mx-auto"
    >
      <motion.div variants={fadeUp} className="mb-8">
        <h1 className="text-3xl font-display font-black text-[#111111]">
          AI Hiring Pipeline
        </h1>
        <p className="text-gray-500 mt-2">
          Follow the intelligent candidate evaluation workflow.
        </p>
      </motion.div>

      <motion.div variants={fadeUp}>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {features.map((feature, idx) => (
            <motion.div
              key={feature.label}
              variants={fadeUp}
              custom={idx}
              whileHover={{ y: -2 }}
              className="group relative flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm hover:shadow-md hover:border-gray-300 transition-all duration-200"
            >
              {/* Top row */}
              <div className="flex items-start justify-between mb-6">
                <div className="w-10 h-10 rounded-xl bg-gray-50 border border-gray-100 flex items-center justify-center text-[#111111]">
                  <feature.icon className="w-5 h-5" />
                </div>
                <span className="text-[10px] font-mono font-bold px-2.5 py-1 rounded-full border bg-green-50 text-green-700 border-green-200">
                  {feature.status}
                </span>
              </div>

              {/* Content */}
              <div className="flex-1 space-y-2 mb-8">
                <div className="flex items-center gap-2">
                  <h3 className="text-base font-bold text-[#111111] tracking-tight">{feature.label}</h3>
                </div>
                <p className="text-sm text-gray-500 leading-relaxed">{feature.description}</p>
              </div>

              {/* Footer */}
              <div className="flex items-center justify-end pt-4 border-t border-gray-100">
                <Link href={feature.href}>
                  <button className="flex items-center gap-1.5 text-xs font-bold text-[#111111] hover:text-gray-600 transition-colors group/btn">
                    <span>Run AI</span>
                    <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover/btn:translate-x-0.5" />
                  </button>
                </Link>
              </div>
            </motion.div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
}
