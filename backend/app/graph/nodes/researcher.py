from app.graph.state import ResearchState
from app.tools.web_search import tavily_search



async def researcher_node(state: ResearchState) -> dict:
    research_plan = state["research_plan"]

    if not research_plan:
        raise ValueError("Research plan is missing.")

    research_results = []

    # Process each research task
    for task in research_plan["tasks"]:

        task_title = task["title"]

        # Execute every search query for this task
        for query in task["search_queries"]:

            print(f"Searching: {query}")

            search_response = await tavily_search.ainvoke(
                {"query": query}
            )

            # TavilySearch returns {"error": ...} instead of raising on API failures
            if "error" in search_response:
                raise RuntimeError(
                    f"Tavily search failed for query '{query}': "
                    f"{search_response['error']}"
                )

            research_results.append({
                "task_title": task_title,
                "query": query,
                "results": search_response.get("results", []),
            })

    return {
        "research_results": research_results
    }
