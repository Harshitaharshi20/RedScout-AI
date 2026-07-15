import React from "react";
import { FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-8 rounded-xl border border-dashed border-border-default bg-bg-surface/20 select-none">
      <div className="w-14 h-14 rounded-full bg-bg-elevated border border-border-subtle flex items-center justify-center mb-5">
        <FolderOpen className="w-6 h-6 text-text-tertiary" />
      </div>
      <h3 className="text-sm font-semibold text-text-primary">{title}</h3>
      <p className="text-xs text-text-tertiary mt-2 max-w-xs leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-5" size="sm">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
