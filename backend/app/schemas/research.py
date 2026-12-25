from pydantic import BaseModel, Field


class ResearchTask(BaseModel):
    title: str = Field(
        description="Title of the research subtopic"
    )

    objective: str = Field(
        description="What information should be investigated"
    )

    search_queries: list[str] = Field(
        description="Search queries for finding relevant information"
    )


class ResearchPlan(BaseModel):
    research_question: str

    overview: str

    tasks: list[ResearchTask] = Field(
        min_length=3,
        max_length=7,
        description="The research tasks required to investigate the question"
    )

    scope: list[str] = Field(
        description="Important boundaries and aspects of the research"
    )