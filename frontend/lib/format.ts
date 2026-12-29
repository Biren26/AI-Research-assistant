import type { ResearchStatus } from "@/types";

export function formatDate(value: string): string {
  return new Intl.DateTimeFormat(undefined, {
    year: "numeric",
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

const STAGE_LABELS: Record<string, string> = {
  starting: "Starting",
  resuming: "Resuming",
  planning: "Planning research",
  researching: "Searching sources",
  synthesizing: "Synthesizing findings",
  generating_report: "Writing report",
  completed: "Completed",
  failed: "Failed",
};

export function stageLabel(stage: string | null): string {
  if (!stage) return "Queued";
  return STAGE_LABELS[stage] ?? stage;
}

export const isActive = (status: ResearchStatus) =>
  status === "pending" || status === "processing";

export function truncate(text: string, max: number): string {
  return text.length > max ? `${text.slice(0, max - 1).trimEnd()}…` : text;
}

/** Only http(s) links are rendered as clickable source links. */
export function safeHttpUrl(value: string | null | undefined): string | null {
  if (!value) return null;

  try {
    const url = new URL(value);
    return url.protocol === "http:" || url.protocol === "https:" ? url.toString() : null;
  } catch {
    return null;
  }
}

export function downloadTextFile(filename: string, content: string, mimeType = "text/markdown") {
  const url = URL.createObjectURL(new Blob([content], { type: `${mimeType};charset=utf-8` }));
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.append(link);
  link.click();
  link.remove();
  URL.revokeObjectURL(url);
}

export function slugify(text: string): string {
  return (
    text
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 60) || "report"
  );
}
