"use client";

import React from "react";
import { cn } from "@/lib/cn";

export function AnimatedGradientBorder({
  className,
  children
}: {
  className?: string;
  children: React.ReactNode;
}) {
  return (
    <div className={cn("relative p-[1px] overflow-hidden rounded-xl group select-none", className)}>
      {/* Gradient border backing rotating via CSS */}
      <div
        className="absolute inset-0 bg-gradient-to-r from-brand-600 via-accent-cyan to-brand-500 rounded-xl opacity-80 transition-all duration-300 group-hover:scale-105"
        style={{
          backgroundSize: "200% 200%",
          animation: "gradient-shift 4s ease infinite",
        }}
      />
      {/* Inner surface mapping design specs */}
      <div className="relative bg-bg-surface rounded-[11px] h-full w-full">
        {children}
      </div>

      <style jsx global>{`
        @keyframes gradient-shift {
          0% { background-position: 0% 50%; }
          50% { background-position: 100% 50%; }
          100% { background-position: 0% 50%; }
        }
      `}</style>
    </div>
  );
}
