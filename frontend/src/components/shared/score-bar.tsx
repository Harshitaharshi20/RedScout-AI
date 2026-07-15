"use client";

import React from "react";
import { Progress } from "@/components/ui/progress";
import { formatPercentage } from "@/lib/format";

export function ScoreBar({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1.5 w-full">
      <div className="flex justify-between items-center text-xs font-semibold text-text-secondary select-none">
        <span>{label}</span>
        <span className="text-text-primary">{formatPercentage(value)}</span>
      </div>
      <Progress value={value} />
    </div>
  );
}
