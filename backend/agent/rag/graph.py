"""
LangGraph Workflow for RAG Agent
"""

from langgraph.graph import StateGraph, END
from .state import AgentState
from .nodes import (
    filter_node,
    clarify_node,
    generate_node,
    web_search_node,
    plot_figure,
)
from langgraph.checkpoint.memory import InMemorySaver


def create_rag_graph():
    """
    Create and compile the RAG workflow graph
    """
    # Create graph
    workflow = StateGraph(AgentState)

    # Add nodes
    workflow.add_node("filter", filter_node)
    workflow.add_node("clarify", clarify_node)
    workflow.add_node("web_search", web_search_node)
    workflow.add_node("generate", generate_node)
    workflow.add_node("plot_line_graph", plot_figure)

    workflow.set_entry_point("filter")

    # Conditional routing from filter
    def route_after_filter(state):
        if not state["has_sufficient_info"]:
            return "web_search"
        elif state["needs_clarification"]:
            return "clarify"
        else:
            return "generate"

    workflow.add_conditional_edges("filter", route_after_filter)

    # Edges
    workflow.add_edge("web_search", "generate")
    workflow.add_edge("clarify", END)
    # workflow.add_edge("generate", END)

    # Testing code
    workflow.add_edge("generate", "plot_line_graph")
    # For now, we always plot after generation
    workflow.add_edge("plot_line_graph", END)

    return workflow.compile(checkpointer=InMemorySaver())


# Create the compiled graph
rag_graph = create_rag_graph()
