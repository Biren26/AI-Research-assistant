import { Check, Circle, Loader2 } from "lucide-react";

import { cn } from "@/lib/utils";
import type { ResearchStatus } from "@/types";

// Progress values are written by the backend after each node completes.
const STEPS = [
  { label: "Plan", threshold: 20 },
  { label: "Research", threshold: 45 },
  { label: "Synthesize", threshold: 70 },
  { label: "Write report", threshold: 90 },
] as const;

export function WorkflowProgress({ progress, status }: { progress: number; status: ResearchStatus }) {
  const activeIndex = STEPS.findIndex((step) => progress < step.threshold);

  return (
    <ol className="grid gap-3 sm:grid-cols-4" aria-label="Workflow stages">
      {STEPS.map((step, index) => {
        const done = status === "completed" || progress >= step.threshold;
        const running = !done && status === "processing" && index === activeIndex;
        const failed = !done && status === "failed" && index === activeIndex;

        return (
          <li
            key={step.label}
            className={cn(
              "flex items-center gap-2 rounded-lg border p-3 text-sm",
              done && "border-emerald-500/30 bg-emerald-500/5",
              running && "border-primary/40 bg-primary/5",
              failed && "border-destructive/40 bg-destructive/5",
            )}
          >
            {done ? (
              <Check className="size-4 text-emerald-600 dark:text-emerald-400" aria-hidden />
            ) : running ? (
              <Loader2 className="size-4 animate-spin text-primary" aria-hidden />
            ) : (
              <Circle className={cn("size-4", failed ? "text-destructive" : "text-muted-foreground")} aria-hidden />
            )}
            <span className={cn(!done && !running && !failed && "text-muted-foreground")}>{step.label}</span>
          </li>
        );
      })}
    </ol>
  );
}
