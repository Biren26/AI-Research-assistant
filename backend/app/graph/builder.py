from langgraph.graph import StateGraph, START, END

from app.graph.state import ResearchState
from app.graph.nodes.planner import planner_node


def build_research_graph():

    # Create the graph
    graph = StateGraph(ResearchState)

    # Register the planner node
    graph.add_node("planner", planner_node)

    # Define workflow connections
    graph.add_edge(START, "planner")

    graph.add_edge("planner", END)

    # Compile the graph
    return graph.compile()


# Create the compiled graph
research_graph = build_research_graph()