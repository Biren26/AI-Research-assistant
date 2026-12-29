
import logging
from uuid import UUID

from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

from app.database.session import AsyncSessionLocal
from app.database.checkpointer import get_checkpoint_db_uri
from app.models.research import Research
from app.graph.builder import build_research_graph
from app.graph.state import ResearchState

logger = logging.getLogger(__name__)

STAGE_PROGRESS = {
    "planner": ("planning", 20),
    "researcher": ("researching", 45),
    "synthesizer": ("synthesizing", 70),
    "report_generator": ("generating_report", 90),
}


async def run_research(
    research_id: UUID,
    resume: bool = False,
) -> None:

    async with AsyncSessionLocal() as db:
        research = await db.get(Research, research_id)

        if research is None:
            logger.error("Research record %s not found.", research_id)
            return

        try:
            research.status = "processing"
            research.current_stage = "resuming" if resume else "starting"
            research.error_message = None

            if not resume:
                research.progress = 0

            await db.commit()

            initial_state: ResearchState = {  # type: ignore[typeddict-item]
                "question": research.question,
                "research_plan": None,
                "research_results": None,
                "sources": None,
                "research_synthesis": None,
                "final_report": None,
                "report_markdown": None,
            }

            config = {
                "configurable": {
                    "thread_id": str(research_id)
                }
            }

            db_uri = get_checkpoint_db_uri()

            async with AsyncPostgresSaver.from_conn_string(
                db_uri
            ) as checkpointer:

                graph = build_research_graph(
                    checkpointer=checkpointer
                )

                # New execution uses initial_state.
                # Retry resumes from the existing checkpoint.
                graph_input: ResearchState | None = (
                    None if resume else initial_state
                )

                async for updates in graph.astream(
                    graph_input,
                    config=config,
                    stream_mode="updates",
                ):
                    for node_name in updates:
                        node_output = updates[node_name] or {}

                        # Persist intermediate results so the UI can show them
                        # while the workflow is still running.
                        if node_output.get("research_plan") is not None:
                            research.research_plan = node_output["research_plan"]

                        if node_output.get("sources") is not None:
                            research.sources = node_output["sources"]

                        if node_name in STAGE_PROGRESS:
                            stage, progress = STAGE_PROGRESS[node_name]

                            research.current_stage = stage
                            research.progress = progress
                            await db.commit()

                # Retrieve the complete final graph state.
                snapshot = await graph.aget_state(config)

                if not snapshot.values:
                    raise RuntimeError(
                        "No saved graph state was found."
                    )

                final_state = snapshot.values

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
