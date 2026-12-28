
import logging
from uuid import UUID

from app.database.session import AsyncSessionLocal
from app.models.research import Research
from app.graph.builder import research_graph

logger = logging.getLogger(__name__)

STAGE_PROGRESS = {
    "planner": ("planning", 20),
    "researcher": ("researching", 45),
    "synthesizer": ("synthesizing", 70),
    "report_generator": ("generating_report", 90),
}


async def run_research(research_id: UUID) -> None:
    async with AsyncSessionLocal() as db:
        research = await db.get(Research, research_id)

        if research is None:
            logger.error("Research record %s not found.", research_id)
            return

        try:
            research.status = "processing"
            research.current_stage = "starting"
            research.progress = 0
            await db.commit()

            initial_state = {
                "question": research.question,
                "research_plan": None,
                "research_results": None,
                "sources": None,
                "research_synthesis": None,
                "final_report": None,
                "report_markdown": None,
            }

            # Collect updates from individual LangGraph nodes.
            final_state = {}

            async for updates in research_graph.astream(
                initial_state,
                stream_mode="updates",
            ):
                for node_name, node_update in updates.items():
                    final_state.update(node_update)

                    if node_name in STAGE_PROGRESS:
                        stage, progress = STAGE_PROGRESS[node_name]

                        research.current_stage = stage
                        research.progress = progress
                        await db.commit()

            # Save the final workflow results.
            research.research_plan = final_state["research_plan"]
            research.sources = final_state["sources"]
            research.research_synthesis = final_state["research_synthesis"]
            research.final_report = final_state["final_report"]
            research.report_markdown = final_state["report_markdown"]

            research.status = "completed"
            research.current_stage = "completed"
            research.progress = 100
            research.error_message = None

            await db.commit()

        except Exception as exc:
            await db.rollback()

            logger.exception(
                "Research workflow failed for ID %s",
                research_id,
            )

            research = await db.get(Research, research_id)

            if research is not None:
                research.status = "failed"
                research.current_stage = "failed"
                research.error_message = str(exc)
                await db.commit()
