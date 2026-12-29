import { CheckCircle2, CircleAlert, Clock, Loader2 } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { cn } from "@/lib/utils";
import type { ResearchStatus } from "@/types";

const META: Record<ResearchStatus, { label: string; className: string; icon: React.ElementType }> = {
  pending: {
    label: "Queued",
    className: "bg-muted text-muted-foreground",
    icon: Clock,
  },
  processing: {
    label: "Processing",
    className: "bg-blue-500/10 text-blue-600 dark:text-blue-400",
    icon: Loader2,
  },
  completed: {
    label: "Completed",
    className: "bg-emerald-500/10 text-emerald-600 dark:text-emerald-400",
    icon: CheckCircle2,
  },
  failed: {
    label: "Failed",
    className: "bg-destructive/10 text-destructive",
    icon: CircleAlert,
  },
};

export function StatusBadge({ status }: { status: ResearchStatus }) {
  const meta = META[status] ?? META.pending;
  const Icon = meta.icon;

  return (
    <Badge variant="ghost" className={cn("gap-1.5 px-2.5", meta.className)}>
      <Icon className={cn(status === "processing" && "animate-spin")} aria-hidden />
      {meta.label}
    </Badge>
  );
}
