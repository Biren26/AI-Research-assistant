"use client";

import Link from "next/link";
import { CheckCircle2, CircleAlert, FlaskConical, Loader2, Plus } from "lucide-react";

import { Alert } from "@/components/auth/form-alert";
import { EmptyState, ListSkeletonRows } from "@/components/research/list-states";
import { ResearchRow } from "@/components/research/research-row";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { useAuth } from "@/contexts/auth-context";
import { useResearchList } from "@/hooks/use-research";
import { isActive } from "@/lib/format";

const RECENT_LIMIT = 5;

function StatCard({
  label,
  value,
  icon: Icon,
  loading,
}: {
  label: string;
  value: number;
  icon: React.ElementType;
  loading: boolean;
}) {
  return (
    <Card size="sm">
      <CardContent className="flex items-center justify-between">
        <div>
          <p className="text-sm text-muted-foreground">{label}</p>
          <p className="mt-1 text-2xl font-semibold tabular-nums">
            {loading ? <span className="inline-block h-7 w-8 animate-pulse rounded bg-muted" /> : value}
          </p>
        </div>
        <span className="flex size-10 items-center justify-center rounded-lg bg-muted text-muted-foreground">
          <Icon className="size-5" aria-hidden />
        </span>
      </CardContent>
    </Card>
  );
}

export function DashboardView() {
  const { user } = useAuth();
  const { data, loading, error, reload } = useResearchList();

  const items = data ?? [];
  const counts = {
    total: items.length,
    completed: items.filter((i) => i.status === "completed").length,
    processing: items.filter((i) => isActive(i.status)).length,
    failed: items.filter((i) => i.status === "failed").length,
  };

  const firstName = user?.full_name.split(" ")[0];

  return (
    <div className="space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Welcome back{firstName ? `, ${firstName}` : ""}</h1>
          <p className="text-sm text-muted-foreground">Here is what is happening with your research.</p>
        </div>
        <Link href="/research/new" className={buttonVariants({ size: "lg" })}>
          <Plus /> New research
        </Link>
      </div>

      {error && (
        <div className="space-y-3">
          <Alert>{error}</Alert>
          <Button variant="outline" onClick={reload}>
            Try again
          </Button>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Total research" value={counts.total} icon={FlaskConical} loading={loading} />
        <StatCard label="Completed" value={counts.completed} icon={CheckCircle2} loading={loading} />
        <StatCard label="Processing" value={counts.processing} icon={Loader2} loading={loading} />
        <StatCard label="Failed" value={counts.failed} icon={CircleAlert} loading={loading} />
      </div>

      <Card>
        <CardHeader className="flex-row items-center justify-between">
          <CardTitle>Recent research</CardTitle>
          {items.length > RECENT_LIMIT && (
            <Link href="/research" className="text-sm font-medium text-primary hover:underline">
              View all
            </Link>
          )}
        </CardHeader>
        <CardContent className="p-0">
          {loading ? (
            <ListSkeletonRows />
          ) : items.length === 0 && !error ? (
            <EmptyState
              title="No research yet"
              description="Ask your first question and ResearchMate AI will plan, search and write a report for you."
            />
          ) : (
            <div className="divide-y">
              {items.slice(0, RECENT_LIMIT).map((item) => (
                <ResearchRow key={item.id} item={item} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
