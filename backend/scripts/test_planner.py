import asyncio
import json

from app.graph.builder import research_graph


async def main():

    question = (
        "Research the applications of Artificial Intelligence "
        "in agriculture."
    )

    initial_state = {
        "question": question,
        "research_plan": None,
    }

    result = await research_graph.ainvoke(initial_state)

    print("\n========== RESEARCH PLAN ==========\n")

    print(
        json.dumps(
            result["research_plan"],
            indent=4,
            ensure_ascii=False,
        )
    )


if __name__ == "__main__":
    asyncio.run(main())