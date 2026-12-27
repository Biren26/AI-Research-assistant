from typing import TypedDict


class ResearchState(TypedDict):
    question: str
    research_plan: dict | None
    research_results: list[dict] | None
    research_synthesis: dict | None
    sources: list[dict] | None
    final_report: dict | None
    report_markdown: str | None