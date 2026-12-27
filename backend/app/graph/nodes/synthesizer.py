
from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import settings
from app.graph.state import ResearchState
from app.graph.prompts.synthesizer import SYNTHESIZER_SYSTEM_PROMPT
from app.schemas.research import ResearchSynthesis


# Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model=settings.GEMINI_MODEL,
    google_api_key=settings.GEMINI_API_KEY,
    max_retries=2,
)

# Configure structured output
synthesizer_llm = llm.with_structured_output(
    ResearchSynthesis,
    method="json_schema",
)


async def synthesizer_node(state: ResearchState) -> dict:

    research_plan = state["research_plan"]
    research_results = state["research_results"]

    if not research_plan:
        raise ValueError("Research plan is missing.")

    if not research_results:
        raise ValueError("Research results are missing.")

    # Create a unique source collection
    sources = []
    seen_urls = set()

    for item in research_results:

        for result in item.get("results", []):

            url = result.get("url")

            if not url or url in seen_urls:
                continue

            seen_urls.add(url)

            source_id = f"S{len(sources) + 1}"

            sources.append({
                "source_id": source_id,
                "title": result.get("title", ""),
                "url": url,
                "content": result.get("content", ""),
                "score": result.get("score"),
                "task_title": item.get("task_title", ""),
                "query": item.get("query", ""),
            })

    if not sources:
        raise ValueError("No usable sources were found.")

    # Keep the model input within a reasonable size
    compact_sources = [
        {
            "source_id": source["source_id"],
            "title": source["title"],
            "url": source["url"],
            "task_title": source["task_title"],
            "content": source["content"][:2000],
        }
        for source in sources
    ]

    synthesis_input = {
        "research_question": research_plan["research_question"],
        "research_tasks": research_plan["tasks"],
        "sources": compact_sources,
    }

    response = await synthesizer_llm.ainvoke(
        [
            ("system", SYNTHESIZER_SYSTEM_PROMPT),
            (
                "human",
                f"Synthesize the following research:\n{synthesis_input}"
            ),
        ]
    )

    synthesis = response.model_dump()

    # Validate source references returned by Gemini
    valid_source_ids = {
        source["source_id"] for source in sources
    }

    for finding in synthesis["task_findings"]:
        finding["source_ids"] = [
            source_id
            for source_id in finding["source_ids"]
            if source_id in valid_source_ids
        ]

    return {
        "sources": sources,
        "research_synthesis": synthesis,
    }
