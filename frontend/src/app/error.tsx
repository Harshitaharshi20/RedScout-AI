"use client";

import React from "react";
import { AlertOctagon, RotateCcw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center min-h-[400px] h-full w-full text-center p-6">
      <div className="w-16 h-16 rounded-full bg-danger/10 border border-danger/20 flex items-center justify-center mb-6">
        <AlertOctagon className="w-8 h-8 text-danger" />
      </div>
      <h2 className="text-xl font-bold text-text-primary">Workspace Exception</h2>
      <p className="text-sm text-text-secondary max-w-md mt-2 leading-relaxed">
        {error.message || "An unexpected rendering fault occurred inside this route segment."}
      </p>
      <button
        onClick={reset}
        className="mt-6 flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg bg-bg-surface hover:bg-bg-elevated border border-border-default text-text-primary transition-colors cursor-pointer"
      >
        <RotateCcw className="w-3.5 h-3.5" />
        <span>Reload Segment</span>
      </button>
    </div>
  );
}
