
import asyncio

from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver

from app.database.checkpointer import get_checkpoint_db_uri


async def main():
    db_uri = get_checkpoint_db_uri()

    async with AsyncPostgresSaver.from_conn_string(db_uri) as checkpointer:
        await checkpointer.setup()

    print("LangGraph checkpoint tables initialized successfully.")


if __name__ == "__main__":
    asyncio.run(main())
