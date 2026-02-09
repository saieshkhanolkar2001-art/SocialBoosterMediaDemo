from pathlib import Path

PROMPTS_DIR = Path(__file__).parent


def load_prompt(filename: str) -> str:
    """Load prompt from markdown file"""
    with open(PROMPTS_DIR / filename, "r") as f:
        return f.read()


# Load all prompts
MAIN_AGENT_PROMPT = load_prompt("main_agent_prompt.md")
FILTER_PROMPT = load_prompt("filter.md")
CLARIFICATION_PROMPT = load_prompt("clarification.md")
GENERATION_PROMPT = load_prompt("generation.md")
SUFFICIENCY_CHECK_PROMPT = load_prompt("sufficiency_check.md")
