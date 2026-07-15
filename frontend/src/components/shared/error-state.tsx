import React from "react";
import { AlertCircle, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export function ErrorState({
  message,
  onRetry
}: {
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 rounded-xl border border-danger/10 bg-danger/5 select-none">
      <div className="w-14 h-14 rounded-full bg-danger/10 border border-danger/20 flex items-center justify-center mb-5">
        <AlertCircle className="w-6 h-6 text-danger" />
      </div>
      <h3 className="text-sm font-semibold text-text-primary">Execution Fault</h3>
      <p className="text-xs text-text-tertiary mt-2 max-w-xs leading-relaxed">{message}</p>
      {onRetry && (
        <Button onClick={onRetry} variant="outline" className="mt-5 border-danger/20 hover:bg-danger/10" size="sm">
          <RotateCcw className="w-3.5 h-3.5 mr-2" />
          <span>Retry Operation</span>
        </Button>
      )}
    </div>
  );
}
