"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export function ScoreRing({
  score,
  size = 80,
  strokeWidth = 6,
  className
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, score));
  const offset = circumference - (percentage / 100) * circumference;

  const getScoreColor = (val: number) => {
    if (val >= 90) return "stroke-accent-cyan drop-shadow-[0_0_8px_rgba(34,211,238,0.4)]";
    if (val >= 70) return "stroke-success";
    if (val >= 50) return "stroke-warning";
    return "stroke-danger";
  };

  return (
    <div className={cn("relative flex items-center justify-center select-none", className)} style={{ width: size, height: size }}>
      <svg className="transform -rotate-90 w-full h-full" viewBox={`0 0 ${size} ${size}`}>
        {/* Track */}
        <circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className="stroke-border-subtle fill-none"
          strokeWidth={strokeWidth}
        />
        {/* Progress Filled */}
        <motion.circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          className={cn("fill-none transition-all duration-300", getScoreColor(percentage))}
          strokeWidth={strokeWidth}
          strokeDasharray={circumference}
          initial={{ strokeDashoffset: circumference }}
          animate={{ strokeDashoffset: offset }}
          transition={{ duration: 1.0, ease: "easeOut" }}
          strokeLinecap="round"
        />
      </svg>
      {/* Inner score label */}
      <span className="absolute text-sm font-extrabold text-text-primary tracking-tight">
        {Math.round(percentage)}%
      </span>
    </div>
  );
}
