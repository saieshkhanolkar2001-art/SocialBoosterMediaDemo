from datetime import datetime
from typing import Optional, List, Any
from pydantic import BaseModel, Field, field_validator
from pydantic_core import core_schema
from bson import ObjectId

class PyObjectId(ObjectId):
    @classmethod
    def __get_pydantic_core_schema__(cls, source_type: Any, handler):
        return core_schema.union_schema([
            core_schema.is_instance_schema(ObjectId),
            core_schema.no_info_plain_validator_function(cls.validate),
        ])

    @classmethod
    def validate(cls, v):
        if isinstance(v, ObjectId):
            return v
        if isinstance(v, str) and ObjectId.is_valid(v):
            return ObjectId(v)
        raise ValueError("Invalid ObjectId")

    @classmethod
    def __get_pydantic_json_schema__(cls, core_schema, handler):
        return {"type": "string"}

class Message(BaseModel):
    role: str = Field(..., description="Message role: 'user' or 'assistant'")
    content: str = Field(..., description="Message content")
    timestamp: datetime = Field(default_factory=datetime.utcnow)
    data: Optional[dict] = Field(None, description="Additional data (charts, tables, etc.)")

    class Config:
        json_schema_extra = {
            "example": {
                "role": "user",
                "content": "Show me AAPL stock analysis",
                "timestamp": "2024-01-15T10:30:00Z",
                "data": None
            }
        }

class ChatSession(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    chat_id: str = Field(..., description="Unique chat ID from frontend URL (e.g., 'f3f47a76-dde2-45a2-bff1-caeb106d69bd')")
    title: str = Field(..., description="Chat session title")
    messages: List[Message] = Field(default_factory=list, description="List of messages in the session")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = Field(default=True, description="Whether the session is active")

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        json_schema_extra = {
            "example": {
                "chat_id": "f3f47a76-dde2-45a2-bff1-caeb106d69bd",
                "title": "AAPL Stock Analysis",
                "messages": [],
                "created_at": "2024-01-15T10:30:00Z",
                "updated_at": "2024-01-15T10:30:00Z",
                "is_active": True
            }
        }

class ChatSessionCreate(BaseModel):
    chat_id: str = Field(..., description="Unique chat ID from frontend (UUID format)")
    title: str = Field(..., description="Chat session title")

    class Config:
        json_schema_extra = {
            "example": {
                "chat_id": "f3f47a76-dde2-45a2-bff1-caeb106d69bd",
                "title": "AAPL Stock Analysis"
            }
        }

class ChatSessionUpdate(BaseModel):
    title: Optional[str] = Field(None, description="Updated title")
    is_active: Optional[bool] = Field(None, description="Updated active status")

class MessageCreate(BaseModel):
    role: str = Field(..., description="Message role: 'user' or 'assistant'")
    content: str = Field(..., description="Message content")
    data: Optional[dict] = Field(None, description="Additional data")

    class Config:
        json_schema_extra = {
            "example": {
                "role": "user",
                "content": "Show me AAPL stock analysis",
                "data": None
            }
        }


# Asset Models
class Asset(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    name: str = Field(..., description="Asset name (e.g., 'Apple Inc.')")
    symbol: str = Field(..., description="Stock/crypto symbol (e.g., 'AAPL')")
    quantity: int = Field(..., ge=0, description="Number of units held")
    purchase_price: float = Field(..., ge=0, description="Price at purchase")
    current_price: float = Field(..., ge=0, description="Current market price")
    category: str = Field(..., description="Category: stock, crypto, etf, commodity")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = Field(default=True, description="Whether the asset is active")

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        json_schema_extra = {
            "example": {
                "id": "507f1f77bcf86cd799439011",
                "name": "Apple Inc.",
                "symbol": "AAPL",
                "quantity": 10,
                "purchase_price": 150.25,
                "current_price": 175.50,
                "category": "stock",
                "created_at": "2024-01-15T10:30:00Z",
                "updated_at": "2024-01-15T10:30:00Z",
                "is_active": True
            }
        }


class AssetCreate(BaseModel):
    name: str = Field(..., description="Asset name")
    symbol: str = Field(..., description="Stock/crypto symbol")
    quantity: int = Field(..., ge=0, description="Number of units")
    purchase_price: float = Field(..., ge=0, description="Purchase price per unit")
    current_price: float = Field(..., ge=0, description="Current price per unit")
    category: str = Field(..., description="Category: stock, crypto, etf, commodity")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Apple Inc.",
                "symbol": "AAPL",
                "quantity": 10,
                "purchase_price": 150.25,
                "current_price": 175.50,
                "category": "stock"
            }
        }


class AssetUpdate(BaseModel):
    name: Optional[str] = Field(None, description="Updated asset name")
    quantity: Optional[int] = Field(None, ge=0, description="Updated quantity")
    purchase_price: Optional[float] = Field(None, ge=0, description="Updated purchase price")
    current_price: Optional[float] = Field(None, ge=0, description="Updated current price")
    category: Optional[str] = Field(None, description="Updated category")

    class Config:
        json_schema_extra = {
            "example": {
                "quantity": 15,
                "current_price": 180.00
            }
        }


# Portfolio Models
class Portfolio(BaseModel):
    id: Optional[PyObjectId] = Field(alias="_id", default=None)
    name: str = Field(..., description="Portfolio name")
    description: Optional[str] = Field(None, description="Portfolio description")
    asset_ids: List[str] = Field(default_factory=list, description="List of asset MongoDB IDs")
    total_value: float = Field(default=0.0, ge=0, description="Total portfolio value")
    created_at: datetime = Field(default_factory=datetime.utcnow)
    updated_at: datetime = Field(default_factory=datetime.utcnow)
    is_active: bool = Field(default=True, description="Whether the portfolio is active")

    class Config:
        populate_by_name = True
        arbitrary_types_allowed = True
        json_encoders = {ObjectId: str}
        json_schema_extra = {
            "example": {
                "id": "507f1f77bcf86cd799439012",
                "name": "Growth Portfolio",
                "description": "Long-term growth investment portfolio",
                "asset_ids": ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439013"],
                "total_value": 25000.50,
                "created_at": "2024-01-15T10:30:00Z",
                "updated_at": "2024-01-15T10:30:00Z",
                "is_active": True
            }
        }


class PortfolioCreate(BaseModel):
    name: str = Field(..., description="Portfolio name")
    description: Optional[str] = Field(None, description="Portfolio description")
    asset_ids: List[str] = Field(default_factory=list, description="Initial asset IDs")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Growth Portfolio",
                "description": "Long-term growth investment portfolio",
                "asset_ids": []
            }
        }


class PortfolioUpdate(BaseModel):
    name: Optional[str] = Field(None, description="Updated portfolio name")
    description: Optional[str] = Field(None, description="Updated description")
    asset_ids: Optional[List[str]] = Field(None, description="Updated asset IDs")

    class Config:
        json_schema_extra = {
            "example": {
                "name": "Updated Portfolio Name",
                "description": "Updated description"
            }
        }
