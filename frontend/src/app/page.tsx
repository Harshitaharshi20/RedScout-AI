"use client";

import React from "react";
import { useRouter } from "next/navigation";
import { Sparkles, ArrowRight } from "lucide-react";
import { APP_METADATA } from "@/lib/constants";
import { Button } from "@/components/ui/button";

export default function Home() {
  const router = useRouter();

  return (
    <div className="min-h-screen flex flex-col bg-white text-[#111111] overflow-x-hidden selection:bg-black/10">
      {/* Top Header navbar */}
      <header className="h-16 w-full border-b border-gray-100 bg-white px-6 flex items-center justify-between z-50 sticky top-0">
        <div className="flex items-center gap-3 font-bold text-[#111111]">
          <div className="w-8 h-8 rounded-lg bg-[#111111] flex items-center justify-center text-white shadow-sm border border-gray-200">
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span className="text-lg font-display font-black tracking-tight text-[#111111]">
            RedScout AI
          </span>
        </div>

        <nav className="flex items-center gap-4">
          <Button
            variant="brand"
            size="sm"
            onClick={() => router.push("/dashboard")}
            className="gap-2 cursor-pointer bg-[#111111] text-white hover:bg-[#2F2F2F]"
          >
            <span>Try Live Demo</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Button>
        </nav>
      </header>

      {/* Hero section */}
      <main className="flex-grow flex flex-col items-center justify-center text-center px-6 py-32 z-10 max-w-3xl mx-auto">
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-gray-50 border border-gray-200 text-gray-600 text-xs font-mono font-bold tracking-widest mb-12 select-none">
          <Sparkles className="w-3.5 h-3.5" />
          <span>Hackathon Demo Mode · RedRob AI & Data Hackathon</span>
        </div>

        <h1 className="text-5xl md:text-7xl font-display font-black tracking-tight leading-tight text-[#111111]">
          RedScout AI
        </h1>
        
        <h2 className="text-2xl md:text-3xl font-display font-medium text-gray-500 mt-6 tracking-tight">
          The AI Recruiter That Remembers.
        </h2>

        <div className="text-lg md:text-xl text-gray-600 mt-12 space-y-3 font-medium">
          <p>One Resume.</p>
          <p>Five AI Engines.</p>
          <p>One Hiring Decision.</p>
          <p className="mt-8 text-sm font-mono uppercase tracking-widest text-gray-400">Built for India Runs Hackathon.</p>
        </div>

        <div className="flex items-center gap-4 mt-16">
          <Button
            variant="primary"
            size="lg"
            onClick={() => router.push("/dashboard")}
            className="gap-2 px-8 cursor-pointer bg-[#111111] text-white hover:bg-[#2F2F2F] shadow-sm rounded-xl"
          >
            <span>Start AI Demo</span>
            <ArrowRight className="w-4 h-4" />
          </Button>
        </div>
      </main>

      {/* Footer */}
      <footer className="h-16 w-full border-t border-gray-100 bg-white px-6 flex items-center justify-between text-xs text-gray-400 z-50 font-mono">
        <span>© 2026 {APP_METADATA.name}. All rights reserved.</span>
        <span>Version {APP_METADATA.version}</span>
      </footer>
    </div>
  );
}
