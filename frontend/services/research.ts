import { apiClient } from "@/services/api-client";
import type { Research, ResearchListItem, ResearchReport } from "@/types";

export async function createResearch(question: string): Promise<Research> {
  const { data } = await apiClient.post<Research>("/research/", { question });
  return data;
}

export async function listResearch(signal?: AbortSignal): Promise<ResearchListItem[]> {
  const { data } = await apiClient.get<ResearchListItem[]>("/research/", { signal });
  return data;
}

export async function getResearch(id: string, signal?: AbortSignal): Promise<Research> {
  const { data } = await apiClient.get<Research>(`/research/${id}`, { signal });
  return data;
}

export async function getResearchReport(id: string, signal?: AbortSignal): Promise<ResearchReport> {
  const { data } = await apiClient.get<ResearchReport>(`/research/${id}/report`, { signal });
  return data;
}

export async function deleteResearch(id: string): Promise<void> {
  await apiClient.delete(`/research/${id}`);
}

export async function retryResearch(id: string): Promise<Research> {
  const { data } = await apiClient.post<Research>(`/research/${id}/retry`);
  return data;
}
