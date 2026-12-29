"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowLeft, Copy, Download, Printer } from "lucide-react";
import { toast } from "sonner";

import { Markdown } from "@/components/research/markdown";
import { SourcesCard } from "@/components/research/sources-card";
import { buttonVariants, Button } from "@/components/ui/button";
import { Card, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { slugify, downloadTextFile } from "@/lib/format";
import { errorMessage, isAbort } from "@/services/api-client";
import { getResearch, getResearchReport } from "@/services/research";
import type { Research, ResearchReport } from "@/types";

interface Loaded {
  report: ResearchReport;
  research: Research;
}

export function ReportView({ id }: { id: string }) {
  const [loaded, setLoaded] = useState<Loaded | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const controller = new AbortController();

    Promise.all([getResearchReport(id, controller.signal), getResearch(id, controller.signal)])
      .then(([report, research]) => setLoaded({ report, research }))
      .catch((err: unknown) => {
        if (!isAbort(err)) setError(errorMessage(err));
      });

    return () => controller.abort();
  }, [id]);

  const back = (
    <Link href={`/research/${id}`} className={buttonVariants({ variant: "ghost", size: "sm" })}>
      <ArrowLeft aria-hidden /> Back to research
    </Link>
  );

  if (error) {
    return (
      <div className="space-y-4">
        {back}
        <Card>
          <CardHeader>
            <CardTitle>Report unavailable</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  if (!loaded) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-8 w-1/2" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  const { report, research } = loaded;
  const markdown = report.report_markdown;
  const title = report.final_report?.title ?? report.question;

  if (!markdown) {
    return (
      <div className="space-y-4">
        {back}
        <Card>
          <CardHeader>
            <CardTitle>No report yet</CardTitle>
            <CardDescription>This research has not produced a report.</CardDescription>
          </CardHeader>
        </Card>
      </div>
    );
  }

  async function copy() {
    try {
      await navigator.clipboard.writeText(markdown ?? "");
      toast.success("Report copied to clipboard");
    } catch {
      toast.error("Could not copy the report");
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-2 print:hidden">
        {back}
        <div className="flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={copy}>
            <Copy aria-hidden /> Copy
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => downloadTextFile(`${slugify(title)}.md`, markdown)}
          >
            <Download aria-hidden /> Markdown
          </Button>
          <Button variant="outline" size="sm" onClick={() => window.print()}>
            <Printer aria-hidden /> Export PDF
          </Button>
        </div>
      </div>

      <article className="rounded-xl border bg-card p-6 sm:p-10 print:border-0 print:p-0">
        <Markdown>{markdown}</Markdown>
      </article>

      {research.sources && research.sources.length > 0 && (
        <div className="print:hidden">
          <SourcesCard sources={research.sources} />
        </div>
      )}
    </div>
  );
}
