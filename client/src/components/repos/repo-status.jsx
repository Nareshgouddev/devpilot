import { CheckCircle2, CircleDashed, Loader2, TriangleAlert } from "lucide-react";

import { Badge } from "@/components/ui/badge";

const STATUS = {
  PENDING: { tone: "neutral", label: "Not indexed", Icon: CircleDashed },
  INDEXING: { tone: "accent", label: "Indexing", Icon: Loader2 },
  READY: { tone: "ok", label: "Ready", Icon: CheckCircle2 },
  FAILED: { tone: "bad", label: "Failed", Icon: TriangleAlert },
};

export function RepoStatusBadge({ status }) {
  const { tone, label, Icon } = STATUS[status] ?? STATUS.PENDING;
  return (
    <Badge tone={tone}>
      <Icon className={`size-3 ${status === "INDEXING" ? "animate-spin" : ""}`} />
      {label}
    </Badge>
  );
}
