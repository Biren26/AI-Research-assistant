from typing import TypedDict


class ResearchState(TypedDict):
    question: str
    research_plan: dict | None