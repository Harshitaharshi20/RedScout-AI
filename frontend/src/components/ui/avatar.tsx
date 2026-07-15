import React from "react";
import { cn } from "@/lib/cn";

export interface AvatarProps extends React.HTMLAttributes<HTMLDivElement> {
  src?: string;
  alt?: string;
  fallback: string;
}

export function Avatar({ className, src, alt, fallback, ...props }: AvatarProps) {
  return (
    <div
      className={cn(
        "relative flex h-10 w-10 shrink-0 overflow-hidden rounded-full border border-border-default bg-bg-elevated select-none",
        className
      )}
      {...props}
    >
      {src ? (
        <img
          src={src}
          alt={alt || "Avatar"}
          className="aspect-square h-full w-full object-cover"
          onError={(e) => {
            // Hide image on error to display fallback
            (e.target as HTMLElement).style.display = "none";
          }}
        />
      ) : null}
      <div className="flex h-full w-full items-center justify-center rounded-full bg-gradient-to-br from-brand-600/30 to-brand-500/20 text-brand-300 font-bold text-sm tracking-wider">
        {fallback}
      </div>
    </div>
  );
}
