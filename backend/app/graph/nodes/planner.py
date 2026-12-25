from langchain_openai import ChatOpenAI

from app.core.config import settings
from app.schemas.research import ResearchPlan
from app.graph.state import ResearchState
from app.graph.prompts.planner import PLANNER_SYSTEM_PROMPT


# Initialize the OpenAI model
llm = ChatOpenAI(
    model=settings.OPENAI_MODEL,
    api_key=settings.OPENAI_API_KEY,
    max_retries=2,
)

# Configure structured output
planner_llm = llm.with_structured_output(ResearchPlan)


async def planner_node(state: ResearchState) -> dict:

    question = state["question"]

    response = await planner_llm.ainvoke(
        [
            (
                "system",
                PLANNER_SYSTEM_PROMPT
            ),
            (
                "human",
                f"Create a research plan for this question:\n{question}"
            ),
        ]
    )

    return {
        "research_plan": response.model_dump()
    }