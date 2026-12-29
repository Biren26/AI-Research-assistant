"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, FileText, RotateCw } from "lucide-react";
import { toast } from "sonner";

import { PlanCard } from "@/components/research/plan-card";
import { SourcesCard } from "@/components/research/sources-card";
import { StatusBadge } from "@/components/research/status-badge";
import { WorkflowProgress } from "@/components/research/workflow-progress";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import { useResearch } from "@/hooks/use-research";
import { formatDate, isActive, stageLabel } from "@/lib/format";
import { errorMessage } from "@/services/api-client";
import { retryResearch } from "@/services/research";

export function ResearchWorkspace({ id }: { id: string }) {
  const { data, loading, error, restart } = useResearch(id);
  const [retrying, setRetrying] = useState(false);

  async function onRetry() {
    setRetrying(true);
    try {
      await retryResearch(id);
      restart();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setRetrying(false);
    }
  }

  const back = (
    <Link href="/research" className={buttonVariants({ variant: "ghost", size: "sm" })}>
      <ArrowLeft aria-hidden /> All research
    </Link>
  );

  if (!data) {
    if (loading) {
      return (
        <div className="space-y-4">
          <Skeleton className="h-8 w-2/3" />
          <Skeleton className="h-24 w-full" />
          <Skeleton className="h-48 w-full" />
        </div>
      );
    }
    return (
      <div className="space-y-4">
        {back}
        <Card>
          <CardHeader>
            <CardTitle>Research unavailable</CardTitle>
            <CardDescription>{error ?? "This research could not be found."}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  const active = isActive(data.status);

  return (
    <div className="space-y-6">
      {back}

      <div className="space-y-2">
        <div className="flex flex-wrap items-center gap-3">
          <StatusBadge status={data.status} />
          <span className="text-sm text-muted-foreground">Started {formatDate(data.created_at)}</span>
        </div>
        <h1 className="text-2xl font-semibold tracking-tight">{data.question}</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Progress</CardTitle>
          <CardDescription>
            {active ? `${stageLabel(data.current_stage)}… this page updates automatically.` : stageLabel(data.current_stage)}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Progress value={data.progress} />
          <WorkflowProgress progress={data.progress} status={data.status} />
        </CardContent>
      </Card>

      {data.status === "failed" && (
        <Card className="border-destructive/40">
          <CardHeader>
            <CardTitle>Research failed</CardTitle>
            <CardDescription>{data.error_message ?? "An unknown error occurred."}</CardDescription>
          </CardHeader>
          <CardContent>
            <Button onClick={onRetry} disabled={retrying}>
              <RotateCw className={retrying ? "animate-spin" : undefined} aria-hidden />
              {retrying ? "Retrying…" : "Retry"}
            </Button>
          </CardContent>
        </Card>
      )}

      {data.status === "completed" && (
        <Link href={`/research/${id}/report`} className={buttonVariants()}>
          <FileText aria-hidden /> View report
        </Link>
      )}

      {data.research_plan && <PlanCard plan={data.research_plan} />}
      {data.sources && data.sources.length > 0 && <SourcesCard sources={data.sources} />}
    </div>
  );
}
