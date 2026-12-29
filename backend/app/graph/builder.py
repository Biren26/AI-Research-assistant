from langgraph.graph import StateGraph, START, END

from app.graph.state import ResearchState
from app.graph.nodes.planner import planner_node
from app.graph.nodes.researcher import researcher_node
from app.graph.nodes.synthesizer import synthesizer_node
from app.graph.nodes.report_generator import report_generator_node


def build_research_graph(checkpointer=None):

    # Create the graph
    graph = StateGraph(ResearchState)

    # Register the planner node
    graph.add_node("planner", planner_node)
    graph.add_node("researcher", researcher_node)
    graph.add_node("synthesizer", synthesizer_node)
    graph.add_node("report_generator", report_generator_node)

    # Define workflow connections
    graph.add_edge(START, "planner")
    graph.add_edge("planner", "researcher")
    graph.add_edge("researcher", "synthesizer")
    graph.add_edge("synthesizer", "report_generator")
    graph.add_edge("report_generator", END)

    # Compile the graph
    return graph.compile(checkpointer=checkpointer)


# Create the compiled graph
research_graph = build_research_graph()