from fastapi import APIRouter, Depends, HTTPException
from fastapi import BackgroundTasks
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from app.database.session import get_db
from app.models.research import Research
from app.schemas.research_api import ResearchCreate, ResearchReportResponse, ResearchResponse, ResearchListItem
from app.graph.builder import research_graph
from app.services.research_runner import run_research


router = APIRouter(
    prefix="/research",
    tags=["Research"],
)
    

@router.post("/", response_model=ResearchResponse)
async def create_research(
    request: ResearchCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
):

    # 1. Create initial database record
    research = Research(
        question=request.question,
        status="processing",
    )

    db.add(research)
    await db.commit()
    await db.refresh(research)

    try:

        # 2. Execute research workflow in the background
        background_tasks.add_task(run_research, research.id)

        return ResearchResponse.model_validate(research)

    except Exception as exc:

        # 5. Record failure
        await db.rollback()

        research.status = "failed"
        research.error_message = str(exc)

        await db.commit()

        raise HTTPException(
            status_code=500,
            detail="Research generation failed. Check the research record for details.",
        ) from exc


# GET: List previous research records
@router.get("/", response_model=list[ResearchListItem])
async def list_research(
    db: AsyncSession = Depends(get_db),
):
    statement = (
        select(Research)
        .order_by(Research.created_at.desc())
    )

    result = await db.execute(statement)

    return result.scalars().all()


# GET: Retrieve one research record
@router.get("/{research_id}", response_model=ResearchResponse)
async def get_research(
    research_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    research = await db.get(Research, research_id)

    if research is None:
        raise HTTPException(
            status_code=404,
            detail="Research record not found.",
        )

    return research


# GET: Retrieve a research report
@router.get(
    "/{research_id}/report",
    response_model=ResearchReportResponse,
)
async def get_research_report(
    research_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    research = await db.get(Research, research_id)

    if research is None:
        raise HTTPException(
            status_code=404,
            detail="Research record not found.",
        )

    if research.status != "completed":
        raise HTTPException(
            status_code=409,
            detail="The research report is not available yet.",
        )

    return research


# DELETE: Delete a research record
@router.delete("/{research_id}")
async def delete_research(
    research_id: UUID,
    db: AsyncSession = Depends(get_db),
):
    research = await db.get(Research, research_id)

    if research is None:
        raise HTTPException(
            status_code=404,
            detail="Research record not found.",
        )

    await db.delete(research)
    await db.commit()

    return {
        "message": "Research record deleted successfully.",
        "id": str(research_id),
    }

