from fastapi import APIRouter, Depends, HTTPException
from fastapi import BackgroundTasks
from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession
from uuid import UUID
from app.core.auth import get_current_user
from app.database.session import get_db
from app.models.research import Research
from app.models.user import User
from app.schemas.research_api import ResearchCreate, ResearchReportResponse, ResearchResponse, ResearchListItem
from app.services.research_runner import run_research


router = APIRouter(
    prefix="/research",
    tags=["Research"],
)


async def get_owned_research(
    db: AsyncSession,
    research_id: UUID,
    user: User,
) -> Research:
    """Missing and foreign records both return 404 so existence isn't leaked."""
    research = await db.get(Research, research_id)

    if research is None or research.user_id != user.id:
        raise HTTPException(
            status_code=404,
            detail="Research record not found.",
        )

    return research


@router.post("/", response_model=ResearchResponse)
async def create_research(
    request: ResearchCreate,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):

    # 1. Create initial database record
    research = Research(
        user_id=user.id,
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
    user: User = Depends(get_current_user),
):
    statement = (
        select(Research)
        .where(Research.user_id == user.id)
        .order_by(Research.created_at.desc())
    )

    result = await db.execute(statement)

    return result.scalars().all()


# GET: Retrieve one research record
@router.get("/{research_id}", response_model=ResearchResponse)
async def get_research(
    research_id: UUID,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    return await get_owned_research(db, research_id, user)


# GET: Retrieve a research report
@router.get(
    "/{research_id}/report",
    response_model=ResearchReportResponse,
)
async def get_research_report(
    research_id: UUID,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    research = await get_owned_research(db, research_id, user)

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
    user: User = Depends(get_current_user),
):
    research = await get_owned_research(db, research_id, user)

    await db.delete(research)
    await db.commit()

    return {
        "message": "Research record deleted successfully.",
        "id": str(research_id),
    }


@router.post("/{research_id}/retry", response_model=ResearchResponse)
async def retry_research(
    research_id: UUID,
    background_tasks: BackgroundTasks,
    db: AsyncSession = Depends(get_db),
    user: User = Depends(get_current_user),
):
    research = await get_owned_research(db, research_id, user)

    if research.status != "failed":
        raise HTTPException(
            status_code=409,
            detail="Only failed research can be retried.",
        )

    research.status = "processing"
    research.current_stage = "resuming"
    research.error_message = None

    await db.commit()
    await db.refresh(research)

    # Resume the existing LangGraph execution.
    background_tasks.add_task(
        run_research,
        research_id,
        True,
    )

    return ResearchResponse.model_validate(research)


