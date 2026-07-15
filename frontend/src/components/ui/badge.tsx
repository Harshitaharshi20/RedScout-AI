import React from "react";
import { cn } from "@/lib/cn";

export interface BadgeProps extends React.HTMLAttributes<HTMLSpanElement> {
  variant?: "default" | "brand" | "success" | "warning" | "danger" | "info" | "ai";
}

export function Badge({ className, variant = "default", ...props }: BadgeProps) {
  const baseClasses =
    "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors select-none";

  const variantClasses = {
    default: "border-border-default bg-bg-elevated text-text-secondary",
    brand: "border-brand-500/20 bg-brand-500/10 text-brand-300",
    success: "border-success/20 bg-success/10 text-success",
    warning: "border-warning/20 bg-warning/10 text-warning",
    danger: "border-danger/20 bg-danger/10 text-danger",
    info: "border-info/20 bg-info/10 text-info",
    ai: "border-accent-cyan/30 bg-accent-cyan-dim/20 text-accent-cyan shadow-[0_0_10px_rgba(34,211,238,0.15)]",
  };

  return (
    <span
      className={cn(baseClasses, variantClasses[variant], className)}
      {...props}
    />
  );
}
