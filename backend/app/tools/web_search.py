from dotenv import load_dotenv
from langchain_tavily import TavilySearch

# Load .env before initializing Tavily
load_dotenv()


# Initialize Tavily search
tavily_search = TavilySearch(
    max_results=3,
    topic="general",
    search_depth="basic",
)
