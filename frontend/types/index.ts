export type ResearchStatus = "pending" | "processing" | "completed" | "failed";

export interface User {
  id: string;
  email: string;
  full_name: string;
  created_at: string;
}

export interface ResearchTask {
  title: string;
  objective: string;
  search_queries: string[];
}

export interface ResearchPlan {
  research_question: string;
  overview: string;
  tasks: ResearchTask[];
  scope: string[];
}

export interface ResearchSource {
  source_id: string;
  title: string | null;
  url: string | null;
}

export interface ResearchListItem {
  id: string;
  question: string;
  status: ResearchStatus;
  current_stage: string | null;
  progress: number;
  created_at: string;
  error_message: string | null;
}

export interface Research extends ResearchListItem {
  updated_at: string;
  research_plan: ResearchPlan | null;
  sources: ResearchSource[] | null;
  report_markdown: string | null;
}

export interface ReportSection {
  heading: string;
  content: string;
  source_ids: string[];
}

export interface FinalReport {
  title: string;
  abstract: string;
  introduction: string;
  sections: ReportSection[];
  discussion: string;
  limitations: string[];
  conclusion: string;
}

export interface ResearchReport {
  id: string;
  question: string;
  status: ResearchStatus;
  final_report: FinalReport | null;
  report_markdown: string | null;
}
