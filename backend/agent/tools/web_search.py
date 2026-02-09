from langchain_tavily import TavilySearch
from dotenv import load_dotenv

load_dotenv()

tavily_search_tool = TavilySearch(
    max_results=5,
    topic="finance",
    # include_answer=False,
    # include_raw_content=False,
    # include_images=False,
    # include_image_descriptions=False,
    # search_depth="basic",
    # time_range="day",
    # include_domains=None,
    # exclude_domains=None
)
