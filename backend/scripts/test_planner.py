
import asyncio

from app.graph.builder import research_graph


async def main():

    question = (
        "Research the applications of Artificial Intelligence "
        "in agriculture."
    )

    initial_state = {
        "question": question,
        "research_plan": None,
        "research_results": None,
        "sources": None,
        "research_synthesis": None,
        "final_report": None,
        "report_markdown": None,
    }

    result = await research_graph.ainvoke(initial_state)

    print("\n========== RESEARCH SUMMARY ==========\n")

    print("Research question:", result["question"])
    print("Research tasks:", len(result["research_plan"]["tasks"]))
    print("Sources collected:", len(result["sources"]))

    print("\n========== FINAL REPORT ==========\n")

    print(result["report_markdown"])

    # Save report locally
    with open("research_report.md", "w", encoding="utf-8") as file:
        file.write(result["report_markdown"])

    print("\nReport saved to research_report.md")


if __name__ == "__main__":
    asyncio.run(main())
