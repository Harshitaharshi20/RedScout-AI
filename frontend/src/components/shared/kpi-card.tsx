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
  icon: any;
  trend: number;
  trendDirection: "up" | "down";
  sparklineData?: number[];
  className?: string;
}) {
  const isUp = trendDirection === "up";

  return (
    <Card className={cn("overflow-hidden select-none hover:shadow-glow transition-all duration-200", className)}>
      <CardContent className="p-6">
        <div className="flex justify-between items-start">
          <span className="text-xs font-semibold text-text-tertiary uppercase tracking-wider">{title}</span>
          <div className="p-2 rounded-lg bg-bg-elevated border border-border-subtle text-text-secondary">
            <Icon className="w-4 h-4" />
          </div>
        </div>

        <div className="flex items-baseline justify-between mt-4">
          <div className="text-3xl font-extrabold text-text-primary tracking-tight">
            <AnimatedCounter value={value} />
          </div>
          {sparklineData && <Sparkline data={sparklineData} />}
        </div>

        <div className="flex items-center gap-1.5 mt-4 text-xs font-medium">
          <span
            className={cn(
              "flex items-center gap-0.5 px-1.5 py-0.5 rounded-md",
              isUp 
                ? "bg-success/10 text-success border border-success/15" 
                : "bg-danger/10 text-danger border border-danger/15"
            )}
          >
            {isUp ? <ArrowUpRight className="w-3.5 h-3.5" /> : <ArrowDownRight className="w-3.5 h-3.5" />}
            <span>{trend}%</span>
          </span>
          <span className="text-text-tertiary">vs previous month</span>
        </div>
      </CardContent>
    </Card>
  );
}
export default KPICard;
