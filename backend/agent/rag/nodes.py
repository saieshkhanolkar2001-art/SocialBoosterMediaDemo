from typing import Dict
from dotenv import load_dotenv
import os
from backend.utils import get_llm_by_provider_name, process_response

from .state import AgentState
from backend.agent.prompts.prompts import (
    FILTER_PROMPT,
    CLARIFICATION_PROMPT,
    GENERATION_PROMPT,
    SUFFICIENCY_CHECK_PROMPT,
)
from database.vectorstore.vectorstore import ChromaClient
from langgraph.graph.ui import AnyUIMessage, ui_message_reducer, push_ui_message
from langchain.messages import AIMessage
import uuid
from backend.agent.tools.calculations import calculation_tools
from backend.agent.tools.analysis import analysis_tools

load_dotenv()

llm = get_llm_by_provider_name(os.getenv("LLM_PROVIDER_NAME", ""), temperature=0.7)
filter_llm = get_llm_by_provider_name(os.getenv("LLM_PROVIDER_NAME", ""), temperature=0.0)
chroma_client = ChromaClient()


def filter_node(state: AgentState) -> Dict:
    question = state["question"]

    results = chroma_client.query(query_text=question, n_results=3)
    context = [doc["content"] for doc in results]

    print(f"\n=== RETRIEVED DOCUMENTS ===")
    for i, doc in enumerate(context[:3], 1):
        print(f"\nDocument {i}: {doc[:200]}...")
    print(f"===========================\n")

    sufficiency_prompt = SUFFICIENCY_CHECK_PROMPT.format(
        question=question, context="\n\n".join(context)
    )

    response = filter_llm.invoke(sufficiency_prompt)
    response_text = response.content.upper()

    has_sufficient_info = "SUFFICIENT: YES" in response_text
    needs_clarification = "CLARIFICATION: YES" in response_text

    print(f"\nFILTER NODE DEBUG")
    print(f"Question: {question}")
    print(f"Retrieved {len(context)} documents")
    print(f"LLM Response: {response.content}")
    print(f"has_sufficient_info: {has_sufficient_info}")
    print(f"needs_clarification: {needs_clarification}")
    print(f"\n")

    return {
        "context": context,
        "sources": [doc["metadata"] for doc in results],
        "has_sufficient_info": has_sufficient_info,
        "needs_clarification": needs_clarification,
    }


def clarify_node(state: AgentState) -> Dict:
    question = state["question"]

    prompt = CLARIFICATION_PROMPT.format(question=question)
    response = llm.invoke(prompt)

    return {
        "clarification_question": response.content,
        "answer": response.content,
    }


def generate_node(state: AgentState) -> Dict:
    question = state["question"]
    context = state.get("context", [])

    context_text = "\n\n".join(
        [f"Document {i+1}:\n{doc}" for i, doc in enumerate(context)]
    )

    prompt = GENERATION_PROMPT.format(context=context_text, question=question)

    from langchain.agents import create_agent
    from backend.agent.tools.web_search import tavily_search_tool

    all_tools = calculation_tools + analysis_tools + [tavily_search_tool]

    generation_agent = create_agent(
        model=llm,
        tools=all_tools,
    )
    
    messages = [{"role": "user", "content": prompt}]
    response = generation_agent.invoke(
        {"messages": messages}  # pyright: ignore[reportArgumentType]
    )
    print(response)

    return {"answer": response["messages"][-1].content}


def web_search_node(state: AgentState) -> Dict:
    from backend.agent.tools.web_search import tavily_search_tool

    question = state["question"]

    results = tavily_search_tool.invoke(question)

    if isinstance(results, str):
        web_context = [results]
        sources = [{"source": "web", "url": "tavily_search"}]
    elif isinstance(results, list):
        web_context = [
            r.get("content", r) if isinstance(r, dict) else str(r) for r in results
        ]
        sources = [
            (
                {"source": "web", "url": r.get("url", "N/A")}
                if isinstance(r, dict)
                else {"source": "web", "url": "N/A"}
            )
            for r in results
        ]
    else:
        web_context = [str(results)]
        sources = [{"source": "web", "url": "N/A"}]

    return {
        "context": web_context,
        "sources": sources,
    }


def plot_figure(state: AgentState) -> Dict:
    """
    Extract any graphs from the LLM response and put them in the dedicated key in the state response.
    Remove encoded graph data from the LLM response.
    """
    answer = state["answer"]
    print("Answer", answer)
    if answer is not None:
        clean_answer, graphs = process_response(answer)
        print("Clean Answer: ", clean_answer)
        print("Graphs: ", graphs)
        return {"graphs": graphs, "answer": clean_answer}
    else:
        return {}
