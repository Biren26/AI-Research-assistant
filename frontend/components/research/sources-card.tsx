"use client";

import { useState } from "react";
import { ExternalLink } from "lucide-react";

import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { safeHttpUrl } from "@/lib/format";
import type { ResearchSource } from "@/types";

const COLLAPSED_COUNT = 8;

export function SourcesCard({ sources }: { sources: ResearchSource[] }) {
  const [expanded, setExpanded] = useState(false);
  const visible = expanded ? sources : sources.slice(0, COLLAPSED_COUNT);

  return (
    <Card>
      <CardHeader>
        <CardTitle>Sources</CardTitle>
        <CardDescription>
          {sources.length} source{sources.length === 1 ? "" : "s"} collected and cited.
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        <ul className="space-y-2">
          {visible.map((source) => {
            const href = safeHttpUrl(source.url);

            return (
              <li key={source.source_id} className="flex items-start gap-3 text-sm">
                <span className="mt-0.5 shrink-0 rounded bg-muted px-1.5 py-0.5 text-xs font-medium tabular-nums">
                  {source.source_id}
                </span>
                {href ? (
                  <a
                    href={href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex min-w-0 items-start gap-1 break-words hover:underline"
                  >
                    <span>{source.title ?? href}</span>
                    <ExternalLink className="mt-0.5 size-3 shrink-0 text-muted-foreground" aria-hidden />
                  </a>
                ) : (
                  <span className="break-words">{source.title ?? "Untitled source"}</span>
                )}
              </li>
            );
          })}
        </ul>
        {sources.length > COLLAPSED_COUNT && (
          <Button variant="ghost" size="sm" onClick={() => setExpanded((v) => !v)}>
            {expanded ? "Show fewer" : `Show all ${sources.length}`}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
