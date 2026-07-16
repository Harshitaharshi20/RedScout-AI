"use client";

import React from "react";
import { Card, CardContent } from "@/components/ui/card";
import { AnimatedCounter } from "@/components/shared/animated-counter";
import { Sparkline } from "@/components/shared/sparkline";
import { ArrowUpRight, ArrowDownRight, LucideIcon } from "lucide-react";
import { cn } from "@/lib/cn";

export interface KPICardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  trend: number; // percentage
  trendDirection: "up" | "down";
  sparklineData?: number[];
  className?: string;
}

export function KPICard({
  title,
  value,
  icon: Icon,
  trend,
  trendDirection,
  sparklineData,
  className
}: {
  title: string;
  value: number;
  icon: LucideIcon;
  trend: number;
  trendDirection: "up" | "down";
  sparklineData?: number[];
  className?: string;
}) {
  const isUp = trendDirection === "up";

  return (
    <Card glass hoverGlow className={cn("overflow-hidden select-none transition-all duration-300", className)}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <span className="text-xs font-bold text-faint uppercase tracking-widest">{title}</span>
          <div className="p-2 rounded-xl bg-white/5 border border-white/10 text-muted shadow-glow">
            <Icon className="w-5 h-5" />
          </div>
        </div>

        <div className="flex items-baseline justify-between mt-4">
          <div className="text-4xl font-display font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-br from-[#111111] via-black to-[#2F2F2F] drop-shadow-sm">
            <AnimatedCounter value={value} />
          </div>
          {sparklineData && <Sparkline data={sparklineData} />}
        </div>

        <div className="flex items-center gap-2 mt-5 text-xs font-semibold">
          <span
            className={cn(
              "flex items-center gap-0.5 px-2 py-1 rounded-lg border shadow-sm",
              isUp 
                ? "bg-success/10 text-success border-success/20" 
                : "bg-danger/10 text-danger border-danger/20"
            )}
          >
            {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            <span>{trend}%</span>
          </span>
          <span className="text-muted tracking-wide">vs previous period</span>
        </div>
      </CardContent>
    </Card>
  );
}
export default KPICard;
