import React from "react";
import { cn } from "@/lib/cn";

export interface InputProps
  extends React.InputHTMLAttributes<HTMLInputElement> {
  error?: boolean;
}

export const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type = "text", error, ...props }, ref) => {
    return (
      <input
        type={type}
        ref={ref}
        className={cn(
          "flex h-11 w-full rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-text-main shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] backdrop-blur-md file:border-0 file:bg-transparent file:text-sm file:font-bold placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/50 focus-visible:border-[#111111]/50 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 hover:border-white/20",
          error && "ring-2 ring-danger border-danger/50 focus-visible:ring-danger focus-visible:border-danger/50",
          className
        )}
        {...props}
      />
    );
  }
);
Input.displayName = "Input";

export interface TextareaProps
  extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  error?: boolean;
}

export const Textarea = React.forwardRef<HTMLTextAreaElement, TextareaProps>(
  ({ className, error, ...props }, ref) => {
    return (
      <textarea
        ref={ref}
        className={cn(
          "flex min-h-[80px] w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-text-main shadow-[inset_0_2px_4px_rgba(0,0,0,0.1)] backdrop-blur-md placeholder:text-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#111111]/50 focus-visible:border-[#111111]/50 disabled:cursor-not-allowed disabled:opacity-50 transition-all duration-300 hover:border-white/20",
          error && "ring-2 ring-danger border-danger/50 focus-visible:ring-danger focus-visible:border-danger/50",
          className
        )}
        {...props}
      />
    );
  }
);
Textarea.displayName = "Textarea";
