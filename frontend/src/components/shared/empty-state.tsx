import React from "react";
import { FolderOpen } from "lucide-react";
import { Button } from "@/components/ui/button";

export function EmptyState({
  title,
  description,
  actionLabel,
  onAction,
  icon: Icon = FolderOpen
}: {
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
  icon?: React.ElementType;
}) {
  return (
    <div className="flex flex-col items-center justify-center text-center p-12 rounded-2xl border border-dashed border-border-glass bg-white/5 select-none hover:bg-white/10 transition-colors">
      <div className="w-16 h-16 rounded-2xl glass-panel flex items-center justify-center mb-6 shadow-glow">
        <Icon className="w-8 h-8 text-faint" />
      </div>
      <h3 className="text-lg font-bold text-text-main tracking-tight">{title}</h3>
      <p className="text-sm text-muted mt-2 max-w-sm leading-relaxed">{description}</p>
      {actionLabel && onAction && (
        <Button onClick={onAction} className="mt-8" variant="secondary">
          {actionLabel}
        </Button>
      )}
    </div>
  );
}
