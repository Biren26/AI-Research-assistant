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


class TaskFinding(BaseModel):
    task_title: str = Field(
        description="Title of the research task"
    )

    synthesis: str = Field(
        description="A detailed synthesis of the collected information"
    )

    key_findings: list[str] = Field(
        description="Important findings from this research topic"
    )

    source_ids: list[str] = Field(
        description="IDs of sources supporting these findings"
    )


class ResearchSynthesis(BaseModel):
    overall_summary: str = Field(
        description="An overall summary of the research"
    )

    task_findings: list[TaskFinding] = Field(
        description="Synthesized findings for each research task"
    )

    cross_cutting_insights: list[str] = Field(
        description="Important insights connecting multiple research topics"
    )

    limitations: list[str] = Field(
        description="Limitations and challenges identified in the research"
    )

    conclusion: str = Field(
        description="Overall conclusion based on the collected evidence"
    )



class ReportSection(BaseModel):
    heading: str = Field(
        description="Heading of this report section"
    )

    content: str = Field(
        description="Detailed academic discussion of this section"
    )

    source_ids: list[str] = Field(
        description="Source IDs supporting this section"
    )


class ResearchReport(BaseModel):
    title: str = Field(
        description="Title of the research report"
    )

    abstract: str = Field(
        description="A concise summary of the research, approach, and findings"
    )

    introduction: str = Field(
        description="Background, context, and purpose of the research"
    )

    sections: list[ReportSection] = Field(
        description="Organized body sections of the research report"
    )

    discussion: str = Field(
        description="Discussion of broader implications and connected findings"
    )

    limitations: list[str] = Field(
        description="Limitations and challenges identified in the research"
    )

    conclusion: str = Field(
        description="Final conclusion based on the research evidence"
    )
