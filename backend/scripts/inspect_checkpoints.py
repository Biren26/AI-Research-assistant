
import asyncio
import sys
from uuid import UUID

from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

from app.database.checkpointer import get_checkpoint_db_uri
from app.graph.builder import build_research_graph


async def main(research_id: UUID):
    config = {
        "configurable": {
            "thread_id": str(research_id)
        }
    }

    async with AsyncPostgresSaver.from_conn_string(
        get_checkpoint_db_uri()
    ) as checkpointer:

        graph = build_research_graph(
            checkpointer=checkpointer
        )

        # Retrieve the latest saved graph state.
        snapshot = await graph.aget_state(config)

        print("\n========== LATEST CHECKPOINT ==========")
        print("Thread ID:", research_id)
        print("State keys:", list(snapshot.values.keys()))
        print("Next nodes:", snapshot.next)

        # Inspect checkpoint history.
        print("\n========== CHECKPOINT HISTORY ==========")

        count = 0

        async for history in graph.aget_state_history(config):
            count += 1
            print(
                f"Checkpoint {count}:",
                (history.metadata or {}).get("step"),
                (history.metadata or {}).get("source"),
            )

        print("\nTotal checkpoints:", count)


if __name__ == "__main__":
    if len(sys.argv) != 2:
        print("Usage: python -m scripts.inspect_checkpoints <research_id>")
        sys.exit(1)

    try:
        research_id = UUID(sys.argv[1])
    except ValueError:
        print(
            f"Error: '{sys.argv[1]}' is not a valid research UUID.",
            file=sys.stderr,
        )
        print("Usage: python -m scripts.inspect_checkpoints <research_id>")
        sys.exit(1)

    asyncio.run(main(research_id))
