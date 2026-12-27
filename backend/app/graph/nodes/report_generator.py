
from langchain_google_genai import ChatGoogleGenerativeAI

from app.core.config import settings
from app.graph.state import ResearchState
from app.graph.prompts.report_generator import REPORT_GENERATOR_SYSTEM_PROMPT
from app.schemas.research import ResearchReport


# Initialize Gemini
llm = ChatGoogleGenerativeAI(
    model=settings.GEMINI_MODEL,
    google_api_key=settings.GEMINI_API_KEY,
    max_retries=2,
)

# Configure structured output
report_llm = llm.with_structured_output(
    ResearchReport,
    method="json_schema",
)


async def report_generator_node(state: ResearchState) -> dict:

    research_plan = state["research_plan"]
    research_synthesis = state["research_synthesis"]
    sources = state["sources"]

    if not research_plan:
        raise ValueError("Research plan is missing.")

    if not research_synthesis:
        raise ValueError("Research synthesis is missing.")

    if not sources:
        raise ValueError("Research sources are missing.")

    # Prepare source information for the report generator
    source_information = [
        {
            "source_id": source["source_id"],
            "title": source["title"],
            "url": source["url"],
        }
        for source in sources
    ]

    report_input = {
        "research_question": research_plan["research_question"],
        "research_scope": research_plan["scope"],
        "research_synthesis": research_synthesis,
        "available_sources": source_information,
    }

    # Generate structured research report
    response = await report_llm.ainvoke(
        [
            ("system", REPORT_GENERATOR_SYSTEM_PROMPT),
            (
                "human",
                f"Generate a complete research report from this information:\n{report_input}",
            ),
        ]
    )

    report = response.model_dump()

    # Validate source IDs used by the report
    valid_source_ids = {
        source["source_id"] for source in sources
    }

    cited_source_ids = set()

    for section in report["sections"]:
        section["source_ids"] = [
            source_id
            for source_id in section["source_ids"]
            if source_id in valid_source_ids
        ]

        cited_source_ids.update(section["source_ids"])

    # Build references using original source information
    references = [
        source
        for source in sources
        if source["source_id"] in cited_source_ids
    ]

    # Assemble the Markdown report
    markdown_parts = [
        f"# {report['title']}",
        "## Abstract",
        report["abstract"],
        "## Introduction",
        report["introduction"],
    ]

    for section in report["sections"]:

        markdown_parts.append(f"## {section['heading']}")
        markdown_parts.append(section["content"])

        if section["source_ids"]:
            source_list = ", ".join(
                f"[{source_id}]"
                for source_id in section["source_ids"]
            )

            markdown_parts.append(
                f"**Sources:** {source_list}"
            )

    markdown_parts.append("## Discussion")
    markdown_parts.append(report["discussion"])

    markdown_parts.append("## Limitations")

    for limitation in report["limitations"]:
        markdown_parts.append(f"- {limitation}")

    markdown_parts.append("## Conclusion")
    markdown_parts.append(report["conclusion"])

    markdown_parts.append("## References")

    for source in references:
        markdown_parts.append(
            f"[{source['source_id']}] "
            f"{source['title']}. {source['url']}"
        )

    report_markdown = "\n\n".join(markdown_parts)

    return {
        "final_report": report,
        "report_markdown": report_markdown,
    }
