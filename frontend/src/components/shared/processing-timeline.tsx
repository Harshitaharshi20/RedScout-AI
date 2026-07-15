import React from "react";
import { Check, Loader2 } from "lucide-react";
import { cn } from "@/lib/cn";

export interface TimelineStage {
  id: string;
  label: string;
  status: "pending" | "running" | "completed" | "failed";
  duration?: string;
}

export function ProcessingTimeline({ stages }: { stages: TimelineStage[] }) {
  return (
    <div className="relative flex flex-col gap-6 pl-6 border-l border-border-subtle ml-3 select-none">
      {stages.map((stage, idx) => {
        const isCompleted = stage.status === "completed";
        const isRunning = stage.status === "running";
        const isFailed = stage.status === "failed";

        return (
          <div key={stage.id} className="relative flex items-start gap-4">
            {/* Timeline node icon indicator */}
            <div
              className={cn(
                "absolute -left-[35px] flex h-6.5 w-6.5 items-center justify-center rounded-full border text-xs transition-colors",
                isCompleted && "bg-success/20 border-success text-success",
                isRunning && "bg-brand-500/20 border-brand-500 text-brand-300 animate-pulse",
                isFailed && "bg-danger/20 border-danger text-danger",
                stage.status === "pending" && "bg-bg-elevated border-border-default text-text-tertiary"
              )}
            >
              {isCompleted ? (
                <Check className="w-3.5 h-3.5" />
              ) : isRunning ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <span className="font-bold">{idx + 1}</span>
              )}
            </div>

            {/* Stage title and metadata */}
            <div className="flex-grow">
              <h4
                className={cn(
                  "text-sm font-semibold transition-colors",
                  isRunning && "text-brand-300",
                  isCompleted && "text-text-primary",
                  stage.status === "pending" && "text-text-tertiary"
                )}
              >
                {stage.label}
              </h4>
              {stage.duration && (
                <span className="text-[10px] text-text-tertiary mt-0.5 block">{stage.duration}</span>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
