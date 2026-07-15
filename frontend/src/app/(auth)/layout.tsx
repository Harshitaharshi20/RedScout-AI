"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import Link from "next/link";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-6 bg-bg-base aurora-bg">
      {/* Absolute Logo */}
      <div className="absolute top-8 left-8 z-10">
        <Link href="/" className="flex items-center gap-2 font-bold text-text-primary">
          <div className="w-8 h-8 rounded-lg bg-brand-500 flex items-center justify-center text-white shadow-glow">
            <Sparkles className="w-4 h-4 text-accent-cyan" />
          </div>
          <span className="text-lg tracking-tight bg-gradient-to-r from-brand-100 to-brand-400 bg-clip-text text-transparent font-extrabold">
            RedScout AI
          </span>
        </Link>
      </div>

      {/* Main card viewport wrapper */}
      <div className="w-full max-w-md z-10">
        <div className="glass-panel p-8 rounded-xl bg-bg-surface/50 border border-border-default/60">
          {children}
        </div>
      </div>
    </div>
  );
}
