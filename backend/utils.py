import os
from dotenv import load_dotenv
from pathlib import Path
import re
from typing import List, Dict, Any, Tuple
from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_groq import ChatGroq
# Load .env located in the backend folder explicitly so env vars are available
# even when the process is started from the repository root.
env_path = Path(__file__).resolve().parent / ".env"
if env_path.exists():
    load_dotenv(dotenv_path=str(env_path))
else:
    load_dotenv()


def get_llm_by_provider_name(provider_name: str, **kwargs):
    if provider_name == "azure_openai":
        from langchain_openai import AzureChatOpenAI

        return AzureChatOpenAI(api_version="2025-01-01-preview", **kwargs)
    elif provider_name == "google":
        

        return ChatGoogleGenerativeAI(
            model="gemini-2.5-flash",
            google_api_key=os.getenv("GOOGLE_API_KEY"),
            temperature=0.7,
        )
    elif provider_name == "groq":
        

        return ChatGroq(
            model="llama-3.3-70b-versatile",
            api_key=os.getenv("GROQ_API_KEY"),  # type: ignore
            **kwargs,
        )
    else:
        raise ValueError(f"Unsupported LLM provider name: {provider_name}")


def process_response(response: str) -> Tuple[str, List[Dict[str, Any]]]:
    """
    Extracts and removes all graph definitions from a response string.

    Supports LineGraph, BarGraph, and PieChart definitions.
    All detected graphs are removed from the response and returned
    as structured data.

    Parameters
    ----------
    response : str
        The input string containing zero or more graph definitions.

    Returns
    -------
    Tuple[str, List[Dict[str, Any]]]
        - Cleaned response string (with all graph tags removed)
        - List of extracted graph definitions
    """

    graphs: List[Dict[str, Any]] = []

    patterns = [
        (
            "line",
            re.compile(
                r'\[LineGraph xValues="\[(.*?)\]" yValues="\[(.*?)\]" '
                r'xLabel="(.*?)" yLabel="(.*?)" title="(.*?)" \/\]'
            ),
        ),
        (
            "bar",
            re.compile(
                r'\[BarGraph xValues="\[(.*?)\]" yValues="\[(.*?)\]" '
                r'xLabel="(.*?)" yLabel="(.*?)" title="(.*?)" \/\]'
            ),
        ),
        (
            "pie",
            re.compile(
                r'\[PieChart labels="\[(.*?)\]" values="\[(.*?)\]" title="(.*?)" \/\]'
            ),
        ),
    ]

    while True:
        match_found = False

        for graph_type, pattern in patterns:
            match = pattern.search(response)
            if not match:
                continue

            match_found = True

            if graph_type in {"line", "bar"}:
                x_values_str, y_values_str, x_label, y_label, title = match.groups()

                graphs.append(
                    {
                        "type": graph_type,
                        "xValues": [v.strip() for v in x_values_str.split(",")],
                        "yValues": [float(v) for v in y_values_str.split(",")],
                        "xLabel": x_label,
                        "yLabel": y_label,
                        "title": title,
                    }
                )

            else:  # pie chart
                labels_str, values_str, title = match.groups()

                graphs.append(
                    {
                        "type": "pie",
                        "labels": [l.strip() for l in labels_str.split(",")],
                        "values": [float(v) for v in values_str.split(",")],
                        "title": title,
                    }
                )

            # Remove the matched graph from the response
            response = response.replace(match.group(0), "", 1)
            break  # restart scanning from first pattern

        if not match_found:
            break

    return response.strip(), graphs
