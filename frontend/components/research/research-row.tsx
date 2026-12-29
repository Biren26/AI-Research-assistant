"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { FileText, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { toast } from "sonner";

import { StatusBadge } from "@/components/research/status-badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { formatDate, isActive, stageLabel } from "@/lib/format";
import { errorMessage } from "@/services/api-client";
import { retryResearch } from "@/services/research";
import type { ResearchListItem } from "@/types";

interface ResearchRowProps {
  item: ResearchListItem;
  onDelete?: (item: ResearchListItem) => void;
}

export function ResearchRow({ item, onDelete }: ResearchRowProps) {
  const router = useRouter();
  const [retrying, setRetrying] = useState(false);

  const handleRetry = async () => {
    setRetrying(true);

    try {
      await retryResearch(item.id);
      toast.success("Research resumed.");
      router.push(`/research/${item.id}`);
    } catch (error) {
      toast.error(errorMessage(error, "Could not retry this research."));
      setRetrying(false);
    }
  };

  return (
    <div className="flex flex-col gap-3 p-4 sm:flex-row sm:items-center">
      <div className="min-w-0 flex-1 space-y-1.5">
        <Link
          href={`/research/${item.id}`}
          className="line-clamp-2 font-medium break-words hover:underline"
        >
          {item.question}
        </Link>
        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-muted-foreground">
          <StatusBadge status={item.status} />
          <span>{formatDate(item.created_at)}</span>
          {isActive(item.status) && <span>{stageLabel(item.current_stage)}</span>}
        </div>
        {isActive(item.status) && (
          <Progress value={item.progress} className="max-w-xs" aria-label="Research progress" />
        )}
      </div>

      <div className="flex shrink-0 items-center gap-2">
        {item.status === "completed" && (
          <Link
            href={`/research/${item.id}/report`}
            className={buttonVariants({ variant: "outline", size: "sm" })}
          >
            <FileText /> View report
          </Link>
        )}
        {item.status === "failed" && (
          <Button variant="outline" size="sm" onClick={handleRetry} disabled={retrying}>
            {retrying ? <Loader2 className="animate-spin" /> : <RotateCcw />} Retry
          </Button>
        )}
        {isActive(item.status) && (
          <Link href={`/research/${item.id}`} className={buttonVariants({ variant: "outline", size: "sm" })}>
            View progress
          </Link>
        )}
        {onDelete && (
          <Button
            variant="ghost"
            size="icon-sm"
            aria-label="Delete research"
            onClick={() => onDelete(item)}
          >
            <Trash2 />
          </Button>
        )}
      </div>
    </div>
  );
}
