"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { motion } from "framer-motion";

export interface ProgressProps extends React.HTMLAttributes<HTMLDivElement> {
  value: number; // 0 to 100
  colorMapped?: boolean; // If true, matches the score gradient map
}

export function Progress({ className, value, colorMapped = true, ...props }: ProgressProps) {
  const getProgressColor = (val: number) => {
    if (!colorMapped) return "bg-brand-500 shadow-[0_0_10px_rgba(98,72,232,0.3)]";
    if (val >= 90) return "bg-gradient-to-r from-brand-500 to-accent-cyan shadow-[0_0_15px_rgba(34,211,238,0.3)]";
    if (val >= 70) return "bg-success shadow-[0_0_10px_rgba(34,197,94,0.3)]";
    if (val >= 50) return "bg-warning shadow-[0_0_10px_rgba(245,158,11,0.3)]";
    return "bg-danger shadow-[0_0_10px_rgba(239,68,68,0.3)]";
  };

  const clampedValue = Math.min(100, Math.max(0, value));

  return (
    <div
      className={cn(
        "relative h-2 w-full overflow-hidden rounded-full bg-bg-elevated border border-border-subtle",
        className
      )}
      {...props}
    >
      <motion.div
        className={cn("h-full rounded-full transition-all duration-300", getProgressColor(clampedValue))}
        initial={{ width: 0 }}
        animate={{ width: `${clampedValue}%` }}
        transition={{ duration: 0.6, ease: "easeOut" }}
      />
    </div>
  );
}
