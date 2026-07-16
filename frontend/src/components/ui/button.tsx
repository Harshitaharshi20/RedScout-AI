"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { motion, HTMLMotionProps } from "framer-motion";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "primary" | "brand" | "secondary" | "outline" | "ghost" | "destructive" | "ai";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", isLoading, children, disabled, ...props }, ref) => {
    const baseClasses =
      "inline-flex items-center justify-center rounded-xl font-semibold transition-all duration-300 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/50 disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer transform";
    
    const variantClasses = {
      default: "bg-surface hover:bg-white/5 text-text-main border border-border-glass",
      primary: "bg-gradient-to-r from-[#111111] to-[#2F2F2F] text-white shadow-[0_2px_10px_rgba(17,17,17,0.15)] border border-black/10 hover:shadow-[0_4px_16px_rgba(0,0,0,0.25)] hover:from-[#000000] hover:to-[#000000]",
      brand: "bg-gradient-to-r from-[#111111] to-[#2F2F2F] text-white shadow-[0_2px_10px_rgba(17,17,17,0.15)] border border-black/10 hover:shadow-[0_4px_16px_rgba(0,0,0,0.25)] hover:from-[#000000] hover:to-[#000000]",
      secondary: "bg-white/10 hover:bg-white/20 text-text-main backdrop-blur-md border border-white/5",
      outline: "border border-border-glass bg-transparent hover:bg-white/5 text-text-main",
      ghost: "hover:bg-white/5 text-muted hover:text-text-main border border-transparent hover:border-border-glass",
      destructive: "bg-danger hover:bg-danger/80 text-white shadow-[0_0_15px_rgba(244,91,105,0.3)] border border-danger/50",
      ai: "bg-gradient-to-r from-[#2F2F2F] to-[#000000] text-white shadow-[0_2px_10px_rgba(17,17,17,0.15)] border border-white/10 hover:shadow-[0_4px_16px_rgba(0,0,0,0.25)]",
    };

    const sizeClasses = {
      sm: "h-9 px-4 text-xs",
      md: "h-11 px-5 text-sm",
      lg: "h-14 px-8 text-base",
    };

    // A simple magnetic/press effect using Framer Motion
    const motionProps: HTMLMotionProps<"button"> = {
      whileHover: { scale: 1.02, y: -1 },
      whileTap: { scale: 0.98, y: 1 },
      transition: { type: "spring", stiffness: 400, damping: 17 }
    };

    return (
      <motion.button
        ref={ref}
        disabled={disabled || isLoading}
        className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
        {...motionProps}
        {...(props as any)}
      >
        {isLoading ? (
          <Loader2 className="w-4 h-4 mr-2 animate-spin text-current" />
        ) : null}
        {children}
      </motion.button>
    );
  }
);

Button.displayName = "Button";
