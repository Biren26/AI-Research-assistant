import Link from "next/link";
import { Search } from "lucide-react";

import { buttonVariants } from "@/components/ui/button";

export function EmptyState({ title, description }: { title: string; description: string }) {
  return (
    <div className="flex flex-col items-center gap-3 px-4 py-14 text-center">
      <span className="flex size-12 items-center justify-center rounded-full bg-muted text-muted-foreground">
        <Search className="size-5" aria-hidden />
      </span>
      <h3 className="font-medium">{title}</h3>
      <p className="max-w-sm text-sm text-muted-foreground">{description}</p>
      <Link href="/research/new" className={buttonVariants({ size: "lg" })}>
        Start new research
      </Link>
    </div>
  );
}

export function ListSkeletonRows() {
  return (
    <div className="divide-y" aria-busy="true" aria-label="Loading research">
      {[0, 1, 2].map((key) => (
        <div key={key} className="space-y-2 p-4">
          <div className="h-4 w-2/3 animate-pulse rounded bg-muted" />
          <div className="h-3 w-1/3 animate-pulse rounded bg-muted" />
        </div>
      ))}
    </div>
  );
}
