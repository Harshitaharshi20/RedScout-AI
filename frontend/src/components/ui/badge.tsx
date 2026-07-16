import React from "react";
import { cn } from "@/lib/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "brand" | "success" | "warning" | "danger" | "info" | "ai" | "processing" | "draft";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const baseClasses =
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[10px] font-mono font-bold tracking-widest uppercase transition-colors select-none";

  const variantClasses = {
    default: "border-border-glass bg-white/5 text-muted",
    brand: "border-[#111111]/20 bg-[#111111]/10 text-[#111111]",
    success: "border-success/20 bg-success/10 text-success shadow-[0_0_8px_rgba(61,220,151,0.2)]",
    warning: "border-amber/20 bg-amber/10 text-amber",
    danger: "border-danger/20 bg-danger/10 text-danger shadow-[0_0_8px_rgba(244,91,105,0.2)]",
    info: "border-blue/20 bg-black/10 text-black",
    ai: "border-[#2F2F2F]/30 bg-[#2F2F2F]/10 text-[#2F2F2F] shadow-[0_0_10px_rgba(79,209,232,0.3)] animate-pulse",
    processing: "border-[#111111]/30 bg-[#111111]/10 text-[#111111] shadow-[0_0_10px_rgba(124,92,252,0.3)] animate-pulse",
    draft: "border-border-glass border-dashed bg-transparent text-faint",
  };

  return (
    <span
      className={cn(baseClasses, variantClasses[variant], className)}
      {...props}
    />
  );
}
