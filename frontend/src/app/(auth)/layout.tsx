"use client";

import React from "react";
import { Sparkles } from "lucide-react";
import Link from "next/link";
import { APP_METADATA } from "@/lib/constants";

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="min-h-screen flex flex-col justify-center items-center p-6 bg-bg-dark aurora-bg">
      {/* Absolute Logo */}
      <div className="absolute top-8 left-8 z-10">
        <Link href="/" className="flex items-center gap-2 font-bold text-text-main">
          <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-[#111111] to-black flex items-center justify-center text-white shadow-glow border border-white/10">
            <Sparkles className="w-4 h-4 text-[#2F2F2F]" />
          </div>
          <span className="text-lg tracking-tight font-display font-black text-transparent bg-clip-text bg-gradient-to-r from-[#111111] via-black to-[#2F2F2F] drop-shadow-sm">
            {APP_METADATA.name}
          </span>
        </Link>
      </div>

      {/* Main card viewport wrapper */}
      <div className="w-full max-w-md z-10 relative">
        <div className="absolute -inset-1 bg-gradient-to-r from-[#111111] to-[#2F2F2F] rounded-2xl blur opacity-20 animate-pulse"></div>
        <div className="relative glass-panel p-8 rounded-2xl border border-white/10 shadow-[0_8px_32px_rgba(0,0,0,0.4)]">
          {children}
        </div>
      </div>
    </div>
  );
}
