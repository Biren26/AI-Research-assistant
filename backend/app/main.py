
from contextlib import asynccontextmanager

from fastapi import FastAPI, Depends, HTTPException
from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import settings
from app.database.session import engine, get_db
from app.api.routes.research import router as research_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    yield
    await engine.dispose()


app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan,
)


# Register API routes
app.include_router(research_router, prefix="/api/v1")


@app.get("/")
async def root():
    return {
        "message": "Welcome to ResearchMate AI",
        "status": "running",
    }


@app.get("/health/db")
async def database_health(
    db: AsyncSession = Depends(get_db),
):
    try:
        await db.execute(text("SELECT 1"))

        return {
            "database": "connected",
            "status": "healthy",
        }

    except Exception as e:
        raise HTTPException(
            status_code=503,
            detail="Database connection failed",
        ) from e
