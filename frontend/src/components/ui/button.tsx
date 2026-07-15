"use client";

import React from "react";
import { cn } from "@/lib/cn";
import { motion } from "framer-motion";
import { buttonClick } from "@/lib/motion";
import { Loader2 } from "lucide-react";

export interface ButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "default" | "brand" | "outline" | "ghost" | "destructive" | "ai";
  size?: "sm" | "md" | "lg";
  isLoading?: boolean;
}

export const Button = React.forwardRef<HTMLButtonElement, ButtonProps>(
  ({ className, variant = "default", size = "md", isLoading, children, disabled, ...props }, ref) => {
    const baseClasses =
      "inline-flex items-center justify-center rounded-lg font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-border-focus disabled:pointer-events-none disabled:opacity-50 select-none cursor-pointer";
    
    const variantClasses = {
      default: "bg-bg-elevated hover:bg-bg-overlay text-text-primary border border-border-default",
      brand: "bg-brand-500 hover:bg-brand-400 text-white shadow-glow",
      outline: "border border-border-default bg-transparent hover:bg-bg-surface text-text-primary",
      ghost: "hover:bg-bg-elevated hover:text-text-primary text-text-secondary",
      destructive: "bg-danger hover:bg-danger/80 text-white",
      ai: "bg-gradient-to-r from-brand-600 to-brand-500 text-white shadow-[0_0_15px_rgba(98,72,232,0.25)] border border-brand-400/20 hover:shadow-[0_0_20px_rgba(98,72,232,0.4)]",
    };

    const sizeClasses = {
      sm: "h-8 px-3 text-xs",
      md: "h-10 px-4 text-sm",
      lg: "h-12 px-6 text-base",
    };

    return (
      <motion.button
        ref={ref}
        disabled={disabled || isLoading}
        variants={buttonClick}
        whileHover="whileHover"
        whileTap="whileTap"
        className={cn(baseClasses, variantClasses[variant], sizeClasses[size], className)}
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
