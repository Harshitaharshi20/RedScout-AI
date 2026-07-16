import React from "react";
import { cn } from "@/lib/cn";

export interface SkillChipsProps {
  skills: string[];
  variant?: "matched" | "missing" | "recommended" | "ai";
  className?: string;
}

export function SkillChips({ skills, variant = "matched", className }: SkillChipsProps) {
  if (!skills || skills.length === 0) return null;

  const variantClasses = {
    matched: "bg-success/10 text-success border-success/20",
    missing: "bg-danger/10 text-danger border-danger/20 line-through opacity-70",
    recommended: "bg-amber/10 text-amber border-amber/20",
    ai: "bg-[#2F2F2F]/10 text-[#2F2F2F] border-[#2F2F2F]/30 shadow-[0_0_8px_rgba(79,209,232,0.2)]",
  };

  return (
    <div className={cn("flex flex-wrap gap-2", className)}>
      {skills.map((skill, index) => (
        <span
          key={`${skill}-${index}`}
          className={cn(
            "inline-flex items-center rounded-lg border px-3 py-1 text-xs font-semibold transition-all duration-300 hover:-translate-y-0.5 select-none",
            variantClasses[variant]
          )}
        >
          {skill}
        </span>
      ))}
    </div>
  );
}
