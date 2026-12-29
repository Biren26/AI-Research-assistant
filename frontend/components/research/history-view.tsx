"use client";

import { useState } from "react";
import Link from "next/link";
import { ChevronLeft, ChevronRight, Plus } from "lucide-react";

import { Alert } from "@/components/auth/form-alert";
import { DeleteResearchDialog } from "@/components/research/delete-research-dialog";
import { EmptyState, ListSkeletonRows } from "@/components/research/list-states";
import { ResearchRow } from "@/components/research/research-row";
import { Button, buttonVariants } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { useResearchList } from "@/hooks/use-research";
import type { ResearchListItem } from "@/types";

const PAGE_SIZE = 10;

export function HistoryView() {
  const { data, loading, error, reload, removeLocal } = useResearchList();
  const [page, setPage] = useState(0);
  const [pendingDelete, setPendingDelete] = useState<ResearchListItem | null>(null);

  const items = data ?? [];
  const pageCount = Math.max(1, Math.ceil(items.length / PAGE_SIZE));
  const currentPage = Math.min(page, pageCount - 1);
  const visible = items.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight">Research history</h1>
          <p className="text-sm text-muted-foreground">All of your research questions and reports.</p>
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

      <Card>
        <CardContent className="p-0">
          {loading ? (
            <ListSkeletonRows />
          ) : items.length === 0 && !error ? (
            <EmptyState
              title="Nothing here yet"
              description="Your research history will appear here once you submit a question."
            />
          ) : (
            <div className="divide-y">
              {visible.map((item) => (
                <ResearchRow key={item.id} item={item} onDelete={setPendingDelete} />
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      {items.length > PAGE_SIZE && (
        <div className="flex items-center justify-between">
          <p className="text-sm text-muted-foreground">
            Page {currentPage + 1} of {pageCount}
          </p>
          <div className="flex gap-2">
            <Button variant="outline" size="sm" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>
              <ChevronLeft /> Previous
            </Button>
            <Button
              variant="outline"
              size="sm"
              disabled={currentPage >= pageCount - 1}
              onClick={() => setPage(currentPage + 1)}
            >
              Next <ChevronRight />
            </Button>
          </div>
        </div>
      )}

      <DeleteResearchDialog
        item={pendingDelete}
        onClose={() => setPendingDelete(null)}
        onDeleted={removeLocal}
      />
    </div>
  );
}
