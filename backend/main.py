from typing import Union
from backend.agent.main import agent
from fastapi import FastAPI
from langchain_core.messages import HumanMessage
from typing import List, Dict, Optional, Any
from datetime import datetime
from fastapi import FastAPI, HTTPException
from pydantic import BaseModel
from backend.agent.rag.graph import rag_graph
from database.vectorstore.vectorstore import ChromaClient
from backend.agent.rag.state import AgentState
from fastapi.middleware.cors import CORSMiddleware
from contextlib import asynccontextmanager
import os
from dotenv import load_dotenv

# Import database functions
from database.mongodb.connection import get_database, connect_to_mongo, close_database_connection
from database.mongodb.utils import ChatSessionRepository, DatabaseHelper, AssetRepository, PortfolioRepository
from database.mongodb.models import ChatSessionCreate, MessageCreate, ChatSessionUpdate, AssetCreate, AssetUpdate, PortfolioCreate, PortfolioUpdate
from database.mongodb.price_update import PriceUpdateService

# Load environment variables
load_dotenv()



# Initialize ChromaDB client
chroma_client = ChromaClient()

@asynccontextmanager
async def lifespan(app: FastAPI):
    """Lifespan context manager for startup and shutdown events."""
    # Startup
    await connect_to_mongo()
    await DatabaseHelper.create_indexes()
    yield
    # Shutdown
    await close_database_connection()

app = FastAPI(
    title="Asset Manager AI Copilot",
    lifespan=lifespan
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:3000"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

API_BASE_URL = "/api/v1"


@app.get(f"{API_BASE_URL}/health")
def health():
    return {"message": "Service is up!"}


@app.get(f"{API_BASE_URL}/chat/websearch/ask")
def ask_question(question: str, chat_id: Union[str, None] = None):
    messages = [HumanMessage(content=question)]
    if chat_id is not None:
        result = agent.invoke({"messages": messages}, {"configurable": {"thread_id": chat_id}})  # type: ignore
    else:
        result = agent.invoke({"messages": messages})  # type: ignore
    return {"question": question, "answer": result["messages"][-1].content}


# Request/Response Models
class ChatRequest(BaseModel):
    question: str
    chat_id: Optional[str] = None


class ChatResponse(BaseModel):
    answer: str
    needs_clarification: bool
    sources: Optional[List[Dict]] = []
    graphs: Optional[List[Dict]] = []


class IngestRequest(BaseModel):
    documents: List[Dict[str, Any]]


class IngestResponse(BaseModel):
    message: str
    chunks_added: int


@app.post(f"{API_BASE_URL}/chat/ask", response_model=ChatResponse)
async def chat(request: ChatRequest):
    """
    Chat endpoint - processes user questions using RAG
    """
    try:
        # Prepare initial state
        initial_state: AgentState = {
            "question": request.question,
            "context": [],
            "answer": None,
            "needs_clarification": False,
            "clarification_question": None,
            "sources": [],
            "has_sufficient_info": False,
            "graphs": [],
            # "chat_history": request.chat_history
        }

        # Run the graph
        try:
            result = rag_graph.invoke(
                input=initial_state,
                config={
                    "configurable": (
                        {"thread_id": request.chat_id} if request.chat_id else {}
                    )
                },
            )
        except Exception as invoke_err:
            # Log error and return graceful fallback response so frontend doesn't get a 500/404
            print(f"RAG graph invoke error: {invoke_err}")
            return ChatResponse(
                answer="Sorry — the AI backend is unavailable. Please check LLM provider API keys and try again.",
                needs_clarification=False,
                sources=[],
                graphs=[],
            )

        answer = result.get("answer", "No answer generated")
        
        # Save messages to MongoDB if chat_id is provided
        if request.chat_id:
            try:
                # Check if session exists, if not create it
                session = await ChatSessionRepository.get_session_by_chat_id(request.chat_id)
                
                if not session:
                    # Create new session with first message as title (truncated)
                    title = request.question[:50] + "..." if len(request.question) > 50 else request.question
                    session = await ChatSessionRepository.create_session(
                        ChatSessionCreate(
                            chat_id=request.chat_id,
                            title=title
                        )
                    )
                
                # Add user message
                await ChatSessionRepository.add_message(
                    str(session.id),
                    MessageCreate(
                        role="user",
                        content=request.question
                    )
                )
                
                # Add assistant message with sources as data
                await ChatSessionRepository.add_message(
                    str(session.id),
                    MessageCreate(
                        role="assistant",
                        content=answer,
                        data={"sources": result.get("sources", [])} if result.get("sources") else None
                    )
                )
            except Exception as db_error:
                # Log the error but don't fail the request
                print(f"Error saving to MongoDB: {db_error}")

        return ChatResponse(
            answer=answer,
            needs_clarification=result.get("needs_clarification", False),
            sources=result.get("sources", []),
            graphs=result.get("graphs", []),
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post("/ingest", response_model=IngestResponse)
async def ingest_documents(request: IngestRequest):
    """
    Ingest documents into ChromaDB
    """
    try:
        # Add documents to vector store
        chunks_added = chroma_client.add_documents(request.documents)

        return IngestResponse(
            message=f"Successfully ingested {len(request.documents)} documents",
            chunks_added=chunks_added,
        )

    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Chat Session Management Endpoints

@app.post(f"{API_BASE_URL}/sessions", status_code=201)
async def create_chat_session(session_data: ChatSessionCreate):
    """Create a new chat session."""
    try:
        session = await ChatSessionRepository.create_session(session_data)
        return {
            "id": str(session.id),
            "chat_id": session.chat_id,
            "title": session.title,
            "created_at": session.created_at.isoformat(),
            "updated_at": session.updated_at.isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/sessions")
async def get_chat_sessions(limit: int = 50):
    """Get all chat sessions."""
    try:
        sessions = await ChatSessionRepository.get_all_sessions(limit=limit)
        return [
            {
                "id": str(session.id),
                "chat_id": session.chat_id,
                "title": session.title,
                "created_at": session.created_at.isoformat(),
                "updated_at": session.updated_at.isoformat(),
                "message_count": len(session.messages)
            }
            for session in sessions
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/sessions/{{session_id}}")
async def get_chat_session(session_id: str):
    """Get a specific chat session with all messages by MongoDB _id."""
    try:
        session = await ChatSessionRepository.get_session(session_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {
            "id": str(session.id),
            "chat_id": session.chat_id,
            "title": session.title,
            "created_at": session.created_at.isoformat(),
            "updated_at": session.updated_at.isoformat(),
            "messages": [
                {
                    "role": msg.role,
                    "content": msg.content,
                    "timestamp": msg.timestamp.isoformat(),
                    "data": msg.data
                }
                for msg in session.messages
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/sessions/by-chat-id/{{chat_id}}")
async def get_chat_session_by_chat_id(chat_id: str):
    """Get a specific chat session with all messages by frontend chat_id (UUID)."""
    try:
        session = await ChatSessionRepository.get_session_by_chat_id(chat_id)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {
            "id": str(session.id),
            "chat_id": session.chat_id,
            "title": session.title,
            "created_at": session.created_at.isoformat(),
            "updated_at": session.updated_at.isoformat(),
            "messages": [
                {
                    "role": msg.role,
                    "content": msg.content,
                    "timestamp": msg.timestamp.isoformat(),
                    "data": msg.data
                }
                for msg in session.messages
            ]
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.patch(f"{API_BASE_URL}/sessions/{{session_id}}")
async def update_chat_session(session_id: str, update_data: ChatSessionUpdate):
    """Update a chat session."""
    try:
        session = await ChatSessionRepository.update_session(session_id, update_data)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {
            "id": str(session.id),
            "title": session.title,
            "updated_at": session.updated_at.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete(f"{API_BASE_URL}/sessions/{{session_id}}")
async def delete_chat_session(session_id: str):
    """Delete a chat session."""
    try:
        success = await ChatSessionRepository.delete_session(session_id)
        if not success:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {"message": "Session deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post(f"{API_BASE_URL}/sessions/{{session_id}}/messages")
async def add_message_to_session(session_id: str, message_data: MessageCreate):
    """Add a message to a chat session."""
    try:
        session = await ChatSessionRepository.add_message(session_id, message_data)
        if not session:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return {
            "message": "Message added successfully",
            "session_id": str(session.id),
            "message_count": len(session.messages)
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/sessions/{{session_id}}/messages")
async def get_session_messages(session_id: str):
    """Get all messages from a chat session."""
    try:
        messages = await ChatSessionRepository.get_session_messages(session_id)
        if messages is None:
            raise HTTPException(status_code=404, detail="Session not found")
        
        return [
            {
                "role": msg.role,
                "content": msg.content,
                "timestamp": msg.timestamp.isoformat(),
                "data": msg.data
            }
            for msg in messages
        ]
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/stats")
async def get_database_stats():
    """Get database statistics."""
    try:
        stats = await DatabaseHelper.get_collection_stats()
        return stats
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Asset Management Endpoints

@app.post(f"{API_BASE_URL}/assets", status_code=201)
async def create_asset(request: AssetCreate):
    """Create a new asset."""
    try:
        asset = await AssetRepository.create_asset(request)
        return {
            "id": str(asset.id),
            "name": asset.name,
            "symbol": asset.symbol,
            "quantity": asset.quantity,
            "purchase_price": asset.purchase_price,
            "current_price": asset.current_price,
            "category": asset.category,
            "created_at": asset.created_at.isoformat(),
            "updated_at": asset.updated_at.isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/assets")
async def list_assets(skip: int = 0, limit: int = 50, category: Optional[str] = None):
    """Get all assets with optional filtering by category."""
    try:
        assets = await AssetRepository.list_assets(skip=skip, limit=limit, category=category)
        return [
            {
                "id": str(asset.id),
                "name": asset.name,
                "symbol": asset.symbol,
                "quantity": asset.quantity,
                "purchase_price": asset.purchase_price,
                "current_price": asset.current_price,
                "category": asset.category,
                "total_value": asset.quantity * asset.current_price,
                "created_at": asset.created_at.isoformat(),
                "updated_at": asset.updated_at.isoformat()
            }
            for asset in assets
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/assets/{{asset_id}}")
async def get_asset(asset_id: str):
    """Get a specific asset by ID."""
    try:
        asset = await AssetRepository.get_asset(asset_id)
        if not asset:
            raise HTTPException(status_code=404, detail="Asset not found")
        
        return {
            "id": str(asset.id),
            "name": asset.name,
            "symbol": asset.symbol,
            "quantity": asset.quantity,
            "purchase_price": asset.purchase_price,
            "current_price": asset.current_price,
            "category": asset.category,
            "total_value": asset.quantity * asset.current_price,
            "created_at": asset.created_at.isoformat(),
            "updated_at": asset.updated_at.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put(f"{API_BASE_URL}/assets/{{asset_id}}")
async def update_asset(asset_id: str, request: AssetUpdate):
    """Update an asset."""
    try:
        asset = await AssetRepository.update_asset(asset_id, request)
        if not asset:
            raise HTTPException(status_code=404, detail="Asset not found")
        
        return {
            "id": str(asset.id),
            "name": asset.name,
            "symbol": asset.symbol,
            "quantity": asset.quantity,
            "purchase_price": asset.purchase_price,
            "current_price": asset.current_price,
            "category": asset.category,
            "total_value": asset.quantity * asset.current_price,
            "created_at": asset.created_at.isoformat(),
            "updated_at": asset.updated_at.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete(f"{API_BASE_URL}/assets/{{asset_id}}")
async def delete_asset(asset_id: str):
    """Delete an asset."""
    try:
        success = await AssetRepository.delete_asset(asset_id)
        if not success:
            raise HTTPException(status_code=404, detail="Asset not found")
        
        return {"message": "Asset deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post(f"{API_BASE_URL}/assets/refresh-prices")
async def refresh_asset_prices(stock_api_key: Optional[str] = None):
    """
    Refresh current prices for all assets from third-party APIs.
    
    Uses CoinGecko for cryptocurrencies (free, no key required).
    Uses stock API if key is provided.
    
    Query Parameters:
        stock_api_key: Optional API key for stock price service (e.g., Alpha Vantage, IEX)
    """
    try:
        # Get all assets
        db = await get_database()
        assets_cursor = db.assets.find({"is_active": True})
        assets = await assets_cursor.to_list(None)
        
        if not assets:
            return {"message": "No assets to update", "updated": 0, "failed": 0}
        
        # Update prices for each asset
        updated_count = 0
        failed_count = 0
        
        for asset in assets:
            price = await PriceUpdateService.fetch_price(
                asset["symbol"],
                asset["category"],
                stock_api_key
            )
            
            if price and price > 0:
                # Update the asset with new price
                await db.assets.update_one(
                    {"_id": asset["_id"]},
                    {
                        "$set": {
                            "current_price": price,
                            "updated_at": datetime.utcnow()
                        }
                    }
                )
                updated_count += 1
            else:
                failed_count += 1
        
        return {
            "message": f"Price refresh completed",
            "updated": updated_count,
            "failed": failed_count,
            "total": len(assets),
            "timestamp": datetime.utcnow().isoformat()
        }
        
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


# Portfolio Endpoints

@app.get(f"{API_BASE_URL}/portfolio/summary")
async def get_portfolio_summary():
    """Get portfolio summary statistics."""
    try:
        summary = await AssetRepository.get_portfolio_summary()
        return summary
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.post(f"{API_BASE_URL}/portfolios", status_code=201)
async def create_portfolio(request: PortfolioCreate):
    """Create a new portfolio."""
    try:
        portfolio = await PortfolioRepository.create_portfolio(request)
        return {
            "id": str(portfolio.id),
            "name": portfolio.name,
            "description": portfolio.description,
            "asset_ids": portfolio.asset_ids,
            "total_value": portfolio.total_value,
            "created_at": portfolio.created_at.isoformat(),
            "updated_at": portfolio.updated_at.isoformat()
        }
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/portfolios")
async def list_portfolios(skip: int = 0, limit: int = 50):
    """Get all portfolios."""
    try:
        portfolios = await PortfolioRepository.list_portfolios(skip=skip, limit=limit)
        return [
            {
                "id": str(portfolio.id),
                "name": portfolio.name,
                "description": portfolio.description,
                "asset_ids": portfolio.asset_ids,
                "total_value": portfolio.total_value,
                "asset_count": len(portfolio.asset_ids),
                "created_at": portfolio.created_at.isoformat(),
                "updated_at": portfolio.updated_at.isoformat()
            }
            for portfolio in portfolios
        ]
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.get(f"{API_BASE_URL}/portfolios/{{portfolio_id}}")
async def get_portfolio(portfolio_id: str):
    """Get a specific portfolio by ID."""
    try:
        portfolio = await PortfolioRepository.get_portfolio(portfolio_id)
        if not portfolio:
            raise HTTPException(status_code=404, detail="Portfolio not found")
        
        return {
            "id": str(portfolio.id),
            "name": portfolio.name,
            "description": portfolio.description,
            "asset_ids": portfolio.asset_ids,
            "total_value": portfolio.total_value,
            "asset_count": len(portfolio.asset_ids),
            "created_at": portfolio.created_at.isoformat(),
            "updated_at": portfolio.updated_at.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.put(f"{API_BASE_URL}/portfolios/{{portfolio_id}}")
async def update_portfolio(portfolio_id: str, request: PortfolioUpdate):
    """Update a portfolio."""
    try:
        portfolio = await PortfolioRepository.update_portfolio(portfolio_id, request)
        if not portfolio:
            raise HTTPException(status_code=404, detail="Portfolio not found")
        
        return {
            "id": str(portfolio.id),
            "name": portfolio.name,
            "description": portfolio.description,
            "asset_ids": portfolio.asset_ids,
            "total_value": portfolio.total_value,
            "asset_count": len(portfolio.asset_ids),
            "created_at": portfolio.created_at.isoformat(),
            "updated_at": portfolio.updated_at.isoformat()
        }
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))


@app.delete(f"{API_BASE_URL}/portfolios/{{portfolio_id}}")
async def delete_portfolio(portfolio_id: str):
    """Delete a portfolio."""
    try:
        success = await PortfolioRepository.delete_portfolio(portfolio_id)
        if not success:
            raise HTTPException(status_code=404, detail="Portfolio not found")
        
        return {"message": "Portfolio deleted successfully"}
    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=str(e))
