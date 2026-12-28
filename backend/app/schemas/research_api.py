from uuid import UUID

from pydantic import BaseModel, Field


class ResearchCreate(BaseModel):
    question: str = Field(
        min_length=10,
        max_length=2000,
        description="The research question submitted by the user",
    )


class ResearchResponse(BaseModel):
    id: UUID
    question: str
    status: str
    current_stage: str | None = None
    progress: int = 0
    report_markdown: str | None = None

    model_config = {
        "from_attributes": True
    }


class ResearchListItem(BaseModel):
    id: UUID
    question: str
    status: str
    current_stage: str | None = None
    progress: int = 0

    model_config = {
        "from_attributes": True
    }


class ResearchReportResponse(BaseModel):
    id: UUID
    question: str
    status: str
    final_report: dict | None = None
    report_markdown: str | None = None

    model_config = {
        "from_attributes": True
    }
