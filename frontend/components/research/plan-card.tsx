import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import type { ResearchPlan } from "@/types";

export function PlanCard({ plan }: { plan: ResearchPlan }) {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Research plan</CardTitle>
        <CardDescription>{plan.overview}</CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {plan.scope.length > 0 && (
          <div>
            <h3 className="mb-2 text-sm font-medium">Scope</h3>
            <ul className="list-disc space-y-1 pl-5 text-sm text-muted-foreground">
              {plan.scope.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}

        <div>
          <h3 className="mb-3 text-sm font-medium">Research tasks ({plan.tasks.length})</h3>
          <ol className="space-y-3">
            {plan.tasks.map((task, index) => (
              <li key={task.title} className="rounded-lg border p-4">
                <p className="font-medium">
                  <span className="mr-2 text-muted-foreground">{index + 1}.</span>
                  {task.title}
                </p>
                <p className="mt-1 text-sm text-muted-foreground">{task.objective}</p>
                {task.search_queries.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-2">
                    {task.search_queries.map((query) => (
                      <li key={query} className="rounded-full bg-muted px-2.5 py-1 text-xs text-muted-foreground">
                        {query}
                      </li>
                    ))}
                  </ul>
                )}
              </li>
            ))}
          </ol>
        </div>
      </CardContent>
    </Card>
  );
}
