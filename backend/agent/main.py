import os
from backend.utils import get_llm_by_provider_name
from langchain.agents import create_agent
from dotenv import load_dotenv
from backend.agent.tools.web_search import tavily_search_tool
from backend.agent.prompts.prompts import MAIN_AGENT_PROMPT
from langgraph.checkpoint.memory import InMemorySaver


load_dotenv()

llm = get_llm_by_provider_name(os.getenv("LLM_PROVIDER_NAME", ""))

checkpointer = InMemorySaver()

agent = create_agent(
    model=llm,
    tools=[
        tavily_search_tool,
    ],
    system_prompt=MAIN_AGENT_PROMPT,
    checkpointer=checkpointer,
)

# messages = [
#     {
#         "role": "user",
#         "content": "What was the price of gold on 10th Dec 2025?",
#     }
# ]
# chat_id = "main-agent-chat-001"
# print(agent.invoke({"messages": messages}, {"configurable": {"thread_id": chat_id}}))  # type: ignore

# Question: "What is the stock price of NIFTY 50 and how has it performed in the last month?",
# AIMessage(content='The current stock price of the NIFTY 50 is approximately 26,328.55 INR, with a recent increase of about 182 points (+0.70%). Over the last month, the NIFTY 50 has shown some positive movement, with a recent rally after a period of decline. The index had experienced a losing run but has since snapped that trend and moved higher. For detailed day-to-day performance and exact percentage change over the last month, specialized financial platforms or market charts would provide more precise insights.'
