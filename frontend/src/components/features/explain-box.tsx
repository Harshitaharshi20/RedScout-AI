import React, { useState } from "react";
import { Sparkles, ChevronDown, ChevronUp, Copy, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/cn";
import { motion, AnimatePresence } from "framer-motion";

export interface ExplainBoxProps {
  title?: string;
  reasoning: string;
  confidence?: number;
  isLoading?: boolean;
  className?: string;
}

export function ExplainBox({
  title = "AI Analysis",
  reasoning,
  confidence,
  isLoading,
  className,
}: ExplainBoxProps) {
  const [isExpanded, setIsExpanded] = useState(true);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(reasoning);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className={cn("rounded-2xl glass-panel overflow-hidden border border-[#2F2F2F]/20", className)}>
      <div className="flex items-center justify-between p-4 bg-white/5 border-b border-white/5 cursor-pointer select-none" onClick={() => setIsExpanded(!isExpanded)}>
        <div className="flex items-center space-x-3">
          <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-[#2F2F2F]/10 border border-[#2F2F2F]/20 shadow-[0_0_10px_rgba(79,209,232,0.2)]">
            <Sparkles className="w-4 h-4 text-[#2F2F2F]" />
          </div>
          <h4 className="font-bold text-text-main tracking-tight">{title}</h4>
          {confidence !== undefined && (
            <span className="px-2 py-0.5 rounded-full bg-[#2F2F2F]/10 text-[#2F2F2F] text-[10px] font-mono font-bold tracking-widest uppercase">
              {Math.round(confidence)}% Match
            </span>
          )}
        </div>
        <div className="flex items-center space-x-2">
          {isLoading && (
            <div className="flex space-x-1 mr-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2F2F2F] animate-bounce [animation-delay:-0.3s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#2F2F2F] animate-bounce [animation-delay:-0.15s]"></span>
              <span className="w-1.5 h-1.5 rounded-full bg-[#2F2F2F] animate-bounce"></span>
            </div>
          )}
          <button
            onClick={(e) => {
              e.stopPropagation();
              handleCopy();
            }}
            className="p-1.5 rounded-md hover:bg-white/10 text-muted hover:text-text-main transition-colors focus:outline-none"
            aria-label="Copy explanation"
          >
            {copied ? <CheckCircle2 className="w-4 h-4 text-success" /> : <Copy className="w-4 h-4" />}
          </button>
          <div className="p-1.5 rounded-md hover:bg-white/10 text-muted transition-colors">
            {isExpanded ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
          </div>
        </div>
      </div>
      
      <AnimatePresence initial={false}>
        {isExpanded && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3, ease: "easeInOut" }}
            className="overflow-hidden"
          >
            <div className="p-5 text-sm text-muted leading-relaxed prose prose-invert max-w-none">
              {isLoading && !reasoning ? (
                <div className="space-y-3">
                  <div className="h-4 bg-white/5 rounded w-3/4 animate-pulse"></div>
                  <div className="h-4 bg-white/5 rounded w-full animate-pulse"></div>
                  <div className="h-4 bg-white/5 rounded w-5/6 animate-pulse"></div>
                </div>
              ) : (
                <p className="whitespace-pre-wrap">{reasoning}</p>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
