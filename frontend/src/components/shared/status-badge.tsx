import React from "react";
import { Badge } from "@/components/ui/badge";

export function StatusBadge({ status }: { status: string }) {
  const norm = status.toLowerCase();
  
  if (norm === "open" || norm === "active" || norm === "completed" || norm === "matched") {
    return <Badge variant="success">{status}</Badge>;
  }
  if (norm === "parsing" || norm === "processing" || norm === "running" || norm === "queued" || norm === "pending") {
    return <Badge variant="processing">{status}</Badge>;
  }
  if (norm === "failed" || norm === "closed" || norm === "error") {
    return <Badge variant="danger">{status}</Badge>;
  }
  if (norm === "draft" || norm === "missing") {
    return <Badge variant="draft">{status}</Badge>;
  }
  if (norm === "ai generated" || norm === "ai") {
    return <Badge variant="ai">{status}</Badge>;
  }
  
  return <Badge variant="default">{status}</Badge>;
}
