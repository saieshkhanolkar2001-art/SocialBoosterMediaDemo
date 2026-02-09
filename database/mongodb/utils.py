"""Database utility functions."""
from datetime import datetime
from typing import List, Optional, Dict, Any
from bson import ObjectId
from .connection import get_database
from .models import (
    ChatSession, Message, MessageCreate, ChatSessionCreate, ChatSessionUpdate,
    Asset, AssetCreate, AssetUpdate,
    Portfolio, PortfolioCreate, PortfolioUpdate
)

class ChatSessionRepository:
    """Repository for chat session operations."""
    
    @staticmethod
    async def create_session(session_data: ChatSessionCreate) -> ChatSession:
        """Create a new chat session."""
        db = await get_database()
        
        session_dict = {
            "chat_id": session_data.chat_id,
            "title": session_data.title,
            "messages": [],
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "is_active": True
        }
        
        result = await db.chat_sessions.insert_one(session_dict)
        session_dict["_id"] = result.inserted_id
        
        return ChatSession(**session_dict)
    
    @staticmethod
    async def get_session(session_id: str) -> Optional[ChatSession]:
        """Get a chat session by MongoDB _id."""
        db = await get_database()
        
        if not ObjectId.is_valid(session_id):
            return None
        
        session = await db.chat_sessions.find_one({"_id": ObjectId(session_id)})
        
        if session:
            return ChatSession(**session)
        return None
    
    @staticmethod
    async def get_session_by_chat_id(chat_id: str) -> Optional[ChatSession]:
        """Get a chat session by frontend chat_id (UUID)."""
        db = await get_database()
        
        session = await db.chat_sessions.find_one({"chat_id": chat_id, "is_active": True})
        
        if session:
            return ChatSession(**session)
        return None
    
    @staticmethod
    async def get_all_sessions(limit: int = 50) -> List[ChatSession]:
        """Get all active chat sessions."""
        db = await get_database()
        
        query = {"is_active": True}
        
        cursor = db.chat_sessions.find(query).sort("updated_at", -1).limit(limit)
        sessions = await cursor.to_list(length=limit)
        
        return [ChatSession(**session) for session in sessions]
    
    @staticmethod
    async def update_session(session_id: str, update_data: ChatSessionUpdate) -> Optional[ChatSession]:
        """Update a chat session."""
        db = await get_database()
        
        if not ObjectId.is_valid(session_id):
            return None
        
        update_dict = {k: v for k, v in update_data.model_dump(exclude_unset=True).items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        result = await db.chat_sessions.find_one_and_update(
            {"_id": ObjectId(session_id)},
            {"$set": update_dict},
            return_document=True
        )
        
        if result:
            return ChatSession(**result)
        return None
    
    @staticmethod
    async def delete_session(session_id: str) -> bool:
        """Soft delete a chat session."""
        db = await get_database()
        
        if not ObjectId.is_valid(session_id):
            return False
        
        result = await db.chat_sessions.update_one(
            {"_id": ObjectId(session_id)},
            {"$set": {"is_active": False, "updated_at": datetime.utcnow()}}
        )
        
        return result.modified_count > 0
    
    @staticmethod
    async def add_message(session_id: str, message_data: MessageCreate) -> Optional[ChatSession]:
        """Add a message to a chat session."""
        db = await get_database()
        
        if not ObjectId.is_valid(session_id):
            return None
        
        message = Message(
            role=message_data.role,
            content=message_data.content,
            data=message_data.data,
            timestamp=datetime.utcnow()
        )
        
        result = await db.chat_sessions.find_one_and_update(
            {"_id": ObjectId(session_id)},
            {
                "$push": {"messages": message.model_dump()},
                "$set": {"updated_at": datetime.utcnow()}
            },
            return_document=True
        )
        
        if result:
            return ChatSession(**result)
        return None
    
    @staticmethod
    async def get_session_messages(session_id: str) -> Optional[List[Message]]:
        """Get all messages from a chat session."""
        session = await ChatSessionRepository.get_session(session_id)
        
        if session:
            return session.messages
        return None

class DatabaseHelper:
    """General database helper functions."""
    
    @staticmethod
    async def create_indexes():
        """Create database indexes for better performance."""
        db = await get_database()
        
        # Create indexes for chat_sessions collection
        await db.chat_sessions.create_index("chat_id", unique=True)
        await db.chat_sessions.create_index("created_at")
        await db.chat_sessions.create_index("updated_at")
        await db.chat_sessions.create_index([("is_active", 1), ("updated_at", -1)])
        
        # Create indexes for assets collection
        await db.assets.create_index("symbol")
        await db.assets.create_index("category")
        await db.assets.create_index([("is_active", 1), ("created_at", -1)])
        
        # Create indexes for portfolios collection
        await db.portfolios.create_index("created_at")
        await db.portfolios.create_index([("is_active", 1), ("updated_at", -1)])
        
        print("Database indexes created successfully")
    
    @staticmethod
    async def get_collection_stats():
        """Get statistics about database collections."""
        db = await get_database()
        
        stats = {}
        for collection_name in await db.list_collection_names():
            count = await db[collection_name].count_documents({})
            stats[collection_name] = count
        
        return stats


class AssetRepository:
    """Repository for asset operations."""
    
    @staticmethod
    async def create_asset(asset_data: AssetCreate) -> Asset:
        """Create a new asset."""
        db = await get_database()
        
        asset_dict = {
            "name": asset_data.name,
            "symbol": asset_data.symbol,
            "quantity": asset_data.quantity,
            "purchase_price": asset_data.purchase_price,
            "current_price": asset_data.current_price,
            "category": asset_data.category,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "is_active": True
        }
        
        result = await db.assets.insert_one(asset_dict)
        asset_dict["_id"] = result.inserted_id
        
        return Asset(**asset_dict)
    
    @staticmethod
    async def get_asset(asset_id: str) -> Optional[Asset]:
        """Get an asset by MongoDB _id."""
        db = await get_database()
        
        if not ObjectId.is_valid(asset_id):
            return None
        
        asset = await db.assets.find_one({"_id": ObjectId(asset_id), "is_active": True})
        
        if asset:
            return Asset(**asset)
        return None
    
    @staticmethod
    async def list_assets(skip: int = 0, limit: int = 50, category: Optional[str] = None) -> List[Asset]:
        """Get all active assets with optional filtering."""
        db = await get_database()
        
        query = {"is_active": True}
        if category:
            query["category"] = category
        
        cursor = db.assets.find(query).sort("created_at", -1).skip(skip).limit(limit)
        assets = await cursor.to_list(length=limit)
        
        return [Asset(**asset) for asset in assets]
    
    @staticmethod
    async def update_asset(asset_id: str, update_data: AssetUpdate) -> Optional[Asset]:
        """Update an asset."""
        db = await get_database()
        
        if not ObjectId.is_valid(asset_id):
            return None
        
        update_dict = {k: v for k, v in update_data.model_dump(exclude_unset=True).items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        result = await db.assets.find_one_and_update(
            {"_id": ObjectId(asset_id), "is_active": True},
            {"$set": update_dict},
            return_document=True
        )
        
        if result:
            return Asset(**result)
        return None
    
    @staticmethod
    async def delete_asset(asset_id: str) -> bool:
        """Soft delete an asset."""
        db = await get_database()
        
        if not ObjectId.is_valid(asset_id):
            return False
        
        result = await db.assets.update_one(
            {"_id": ObjectId(asset_id)},
            {"$set": {"is_active": False, "updated_at": datetime.utcnow()}}
        )
        
        return result.modified_count > 0
    
    @staticmethod
    async def get_portfolio_summary() -> Dict[str, Any]:
        """Get portfolio summary statistics."""
        db = await get_database()
        
        # Get all active assets
        assets = await db.assets.find({"is_active": True}).to_list(None)
        
        if not assets:
            return {
                "total_value": 0.0,
                "asset_count": 0,
                "by_category": {},
                "top_performers": [],
                "total_assets": 0,
                "total_invested": 0.0,
                "total_current": 0.0
            }
        
        total_value = 0.0
        total_invested = 0.0
        category_breakdown = {}
        asset_performances = []
        
        for asset in assets:
            asset_total = asset["quantity"] * asset["current_price"]
            asset_invested = asset["quantity"] * asset["purchase_price"]
            gain_loss = asset_total - asset_invested
            gain_loss_pct = (gain_loss / asset_invested * 100) if asset_invested > 0 else 0
            
            total_value += asset_total
            total_invested += asset_invested
            
            # Track by category
            category = asset["category"]
            if category not in category_breakdown:
                category_breakdown[category] = 0
            category_breakdown[category] += asset_total
            
            # Track for top performers
            asset_performances.append({
                "id": str(asset["_id"]),
                "name": asset["name"],
                "symbol": asset["symbol"],
                "value": asset_total,
                "gain_loss": gain_loss,
                "gain_loss_pct": round(gain_loss_pct, 2)
            })
        
        # Sort by value and get top 5
        top_performers = sorted(asset_performances, key=lambda x: x["value"], reverse=True)[:5]
        
        return {
            "total_value": round(total_value, 2),
            "asset_count": len(assets),
            "by_category": {k: round(v, 2) for k, v in category_breakdown.items()},
            "top_performers": top_performers,
            "total_assets": len(assets),
            "total_invested": round(total_invested, 2),
            "total_current": round(total_value, 2),
            "overall_gain_loss_pct": round(((total_value - total_invested) / total_invested * 100) if total_invested > 0 else 0, 2)
        }


class PortfolioRepository:
    """Repository for portfolio operations."""
    
    @staticmethod
    async def create_portfolio(portfolio_data: PortfolioCreate) -> Portfolio:
        """Create a new portfolio."""
        db = await get_database()
        
        portfolio_dict = {
            "name": portfolio_data.name,
            "description": portfolio_data.description,
            "asset_ids": portfolio_data.asset_ids,
            "total_value": 0.0,
            "created_at": datetime.utcnow(),
            "updated_at": datetime.utcnow(),
            "is_active": True
        }
        
        result = await db.portfolios.insert_one(portfolio_dict)
        portfolio_dict["_id"] = result.inserted_id
        
        return Portfolio(**portfolio_dict)
    
    @staticmethod
    async def get_portfolio(portfolio_id: str) -> Optional[Portfolio]:
        """Get a portfolio by MongoDB _id."""
        db = await get_database()
        
        if not ObjectId.is_valid(portfolio_id):
            return None
        
        portfolio = await db.portfolios.find_one({"_id": ObjectId(portfolio_id), "is_active": True})
        
        if portfolio:
            return Portfolio(**portfolio)
        return None
    
    @staticmethod
    async def list_portfolios(skip: int = 0, limit: int = 50) -> List[Portfolio]:
        """Get all active portfolios."""
        db = await get_database()
        
        cursor = db.portfolios.find({"is_active": True}).sort("created_at", -1).skip(skip).limit(limit)
        portfolios = await cursor.to_list(length=limit)
        
        return [Portfolio(**portfolio) for portfolio in portfolios]
    
    @staticmethod
    async def update_portfolio(portfolio_id: str, update_data: PortfolioUpdate) -> Optional[Portfolio]:
        """Update a portfolio."""
        db = await get_database()
        
        if not ObjectId.is_valid(portfolio_id):
            return None
        
        update_dict = {k: v for k, v in update_data.model_dump(exclude_unset=True).items() if v is not None}
        update_dict["updated_at"] = datetime.utcnow()
        
        # Recalculate total_value if asset_ids changed
        if "asset_ids" in update_dict:
            total = await PortfolioRepository._calculate_portfolio_value(update_dict["asset_ids"])
            update_dict["total_value"] = total
        
        result = await db.portfolios.find_one_and_update(
            {"_id": ObjectId(portfolio_id), "is_active": True},
            {"$set": update_dict},
            return_document=True
        )
        
        if result:
            return Portfolio(**result)
        return None
    
    @staticmethod
    async def delete_portfolio(portfolio_id: str) -> bool:
        """Soft delete a portfolio."""
        db = await get_database()
        
        if not ObjectId.is_valid(portfolio_id):
            return False
        
        result = await db.portfolios.update_one(
            {"_id": ObjectId(portfolio_id)},
            {"$set": {"is_active": False, "updated_at": datetime.utcnow()}}
        )
        
        return result.modified_count > 0
    
    @staticmethod
    async def _calculate_portfolio_value(asset_ids: List[str]) -> float:
        """Calculate total portfolio value from asset IDs."""
        db = await get_database()
        
        total = 0.0
        for asset_id in asset_ids:
            if ObjectId.is_valid(asset_id):
                asset = await db.assets.find_one({"_id": ObjectId(asset_id), "is_active": True})
                if asset:
                    total += asset["quantity"] * asset["current_price"]
        
        return round(total, 2)
