import React from "react";
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: string }) {
  const norm = status.toLowerCase();
  
  if (norm === "open" || norm === "processed" || norm === "completed") {
    return <Badge variant="success">{status}</Badge>;
  }
  if (norm === "parsing" || norm === "running" || norm === "queued" || norm === "pending") {
    return <Badge variant="brand" className="animate-pulse">{status}</Badge>;
  }
  if (norm === "failed" || norm === "closed") {
    return <Badge variant="danger">{status}</Badge>;
  }
  
  return <Badge variant="default">{status}</Badge>;
}
