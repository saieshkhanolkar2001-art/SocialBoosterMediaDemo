"""
Agent state definition for RAG pipeline
"""

from typing import TypedDict, List, Optional
from typing import Annotated, Sequence
from langgraph.graph.ui import AnyUIMessage, ui_message_reducer


class AgentState(TypedDict):
    """State object passed between agent nodes"""

    # User input
    question: str

    # Retrieved context from vector store
    context: List[str]

    # Generated answer
    answer: Optional[str]

    # Whether sufficient information is available
    has_sufficient_info: bool

    # Whether clarification is needed
    needs_clarification: bool

    # Clarification question (if any)
    clarification_question: Optional[str]

    # Metadata about sources used
    sources: List[dict]

    # Graphs to be plotted if any
    graphs: Optional[List[dict]]

    # Chat history for context
    # chat_history: List[dict]
