"use client";

import { useState } from "react";
import { Loader2 } from "lucide-react";
import { toast } from "sonner";

import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { truncate } from "@/lib/format";
import { errorMessage } from "@/services/api-client";
import { deleteResearch } from "@/services/research";
import type { ResearchListItem } from "@/types";

interface DeleteResearchDialogProps {
  item: ResearchListItem | null;
  onClose: () => void;
  onDeleted: (id: string) => void;
}

export function DeleteResearchDialog({ item, onClose, onDeleted }: DeleteResearchDialogProps) {
  const [deleting, setDeleting] = useState(false);

  const confirm = async () => {
    if (!item) return;
    setDeleting(true);

    try {
      await deleteResearch(item.id);
      toast.success("Research deleted.");
      onDeleted(item.id);
      onClose();
    } catch (error) {
      toast.error(errorMessage(error, "Could not delete this research."));
    } finally {
      setDeleting(false);
    }
  };

  return (
    <AlertDialog open={item !== null} onOpenChange={(open) => !open && !deleting && onClose()}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Delete this research?</AlertDialogTitle>
          <AlertDialogDescription>
            “{item ? truncate(item.question, 140) : ""}” and its report will be permanently deleted. This cannot be
            undone.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={deleting}>Cancel</AlertDialogCancel>
          <Button variant="destructive" onClick={confirm} disabled={deleting}>
            {deleting && <Loader2 className="animate-spin" />}
            Delete
          </Button>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
