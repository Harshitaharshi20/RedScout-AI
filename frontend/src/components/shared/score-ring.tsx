"use client";

import React from "react";
import { motion } from "framer-motion";
import { cn } from "@/lib/cn";

export function ScoreRing({
  score,
  size = 80,
  strokeWidth = 6,
  className,
  label
}: {
  score: number;
  size?: number;
  strokeWidth?: number;
  className?: string;
  label?: string;
}) {
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percentage = Math.min(100, Math.max(0, score));
  const offset = circumference - (percentage / 100) * circumference;

  const getScoreColor = (val: number) => {
    if (val >= 90) return "stroke-cyan drop-shadow-[0_0_10px_rgba(79,209,232,0.6)]";
    if (val >= 70) return "stroke-success drop-shadow-[0_0_8px_rgba(61,220,151,0.4)]";
    if (val >= 50) return "stroke-amber drop-shadow-[0_0_8px_rgba(245,180,77,0.4)]";
    return "stroke-danger drop-shadow-[0_0_8px_rgba(244,91,105,0.4)]";
  };

  return (
    <div className={cn("relative flex items-center justify-center select-none flex-col gap-2", className)} style={{ width: size, height: size }}>
      <div className="relative flex items-center justify-center w-full h-full">
        <svg className="transform -rotate-90 w-full h-full" viewBox={`0 0 ${size} ${size}`}>
          {/* Track */}
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            className="stroke-border-glass fill-none"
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
            transition={{ duration: 1.5, ease: "easeOut", delay: 0.2 }}
            strokeLinecap="round"
          />
        </svg>
        {/* Inner score label */}
        <span className="absolute text-xl font-display font-extrabold text-text-main tracking-tight">
          {Math.round(percentage)}
        </span>
      </div>
      {label && (
        <span className="text-[10px] uppercase font-mono font-bold tracking-widest text-faint">
          {label}
        </span>
      )}
    </div>
  );
}
