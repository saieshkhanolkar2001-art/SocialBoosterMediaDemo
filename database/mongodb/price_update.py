"""Price update utilities for fetching current prices from third-party APIs.

This file mirrors the implementation used under `backend/database/mongodb/price_update.py`
so imports like `database.mongodb.price_update` work when the package is imported from
the project root.
"""

import httpx
from typing import Optional, Dict, Any
from datetime import datetime


class PriceUpdateService:
    """Service for updating asset prices from external APIs."""
    
    # CoinGecko API (free, no key required)
    COINGECKO_BASE_URL = "https://api.coingecko.com/api/v3"
    
    # Alpha Vantage API (requires key, limited free calls)
    # Use CoinGecko for crypto, implement Alpha Vantage for stocks if needed
    
    @staticmethod
    async def fetch_crypto_price(symbol: str) -> Optional[float]:
        """
        Fetch current price for a cryptocurrency using CoinGecko API.
        
        Args:
            symbol: Crypto symbol (e.g., 'BTC', 'ETH', 'XRP')
            
        Returns:
            Current price in USD or None if not found
        """
        try:
            # Map common symbols to CoinGecko IDs
            symbol_map = {
                "BTC": "bitcoin",
                "ETH": "ethereum",
                "XRP": "ripple",
                "ADA": "cardano",
                "SOL": "solana",
                "DOGE": "dogecoin",
                "MATIC": "matic-network",
                "LINK": "chainlink",
                "USDT": "tether",
                "USDC": "usd-coin",
            }
            
            coin_id = symbol_map.get(symbol.upper())
            if not coin_id:
                # Try to infer from symbol
                coin_id = symbol.lower()
            
            async with httpx.AsyncClient() as client:
                url = f"{PriceUpdateService.COINGECKO_BASE_URL}/simple/price"
                params = {
                    "ids": coin_id,
                    "vs_currencies": "usd",
                    "include_market_cap": "false",
                    "include_24hr_vol": "false",
                    "include_24hr_change": "false"
                }
                
                response = await client.get(url, params=params, timeout=10)
                response.raise_for_status()
                
                data = response.json()
                if coin_id in data and "usd" in data[coin_id]:
                    return float(data[coin_id]["usd"])
                
            return None
            
        except Exception as e:
            print(f"Error fetching crypto price for {symbol}: {e}")
            return None
    
    @staticmethod
    async def fetch_stock_price(symbol: str, api_key: Optional[str] = None) -> Optional[float]:
        """
        Fetch current price for a stock.
        
        For demo purposes, this returns a mock price.
        In production, integrate with Alpha Vantage, IEX Cloud, or Polygon.io
        
        Args:
            symbol: Stock symbol (e.g., 'AAPL', 'GOOGL')
            api_key: API key for the stock price service
            
        Returns:
            Current price in USD or None if not found
        """
        try:
            # For demo: use a free mock API
            # In production, replace with real API like Alpha Vantage:
            # https://www.alphavantage.co/query?function=GLOBAL_QUOTE&symbol=AAPL&apikey=YOUR_KEY
            
            async with httpx.AsyncClient() as client:
                # Using IEX Cloud free tier as fallback
                # This is a simple implementation; real production would use a more robust service
                url = f"https://cloud.iexapis.com/stable/quote/{symbol.upper()}"
                params = {"token": api_key} if api_key else {}
                
                try:
                    response = await client.get(url, params=params, timeout=10)
                    response.raise_for_status()
                    
                    data = response.json()
                    if "latestPrice" in data:
                        return float(data["latestPrice"])
                except Exception:
                    # Fallback: return None to indicate we couldn't fetch
                    pass
            
            return None
            
        except Exception as e:
            print(f"Error fetching stock price for {symbol}: {e}")
            return None
    
    @staticmethod
    async def fetch_price(symbol: str, category: str, api_key: Optional[str] = None) -> Optional[float]:
        """
        Fetch price for any asset based on category.
        
        Args:
            symbol: Asset symbol
            category: Asset category (crypto, stock, etf, commodity)
            api_key: API key if needed
            
        Returns:
            Current price or None
        """
        if category.lower() in ["crypto", "cryptocurrency"]:
            return await PriceUpdateService.fetch_crypto_price(symbol)
        elif category.lower() in ["stock", "etf"]:
            return await PriceUpdateService.fetch_stock_price(symbol, api_key)
        elif category.lower() == "commodity":
            # Implement commodity price fetching if needed
            return None
        
        return None
    
    @staticmethod
    async def update_all_asset_prices(assets: list, stock_api_key: Optional[str] = None) -> Dict[str, Any]:
        """
        Update prices for multiple assets.
        
        Args:
            assets: List of asset objects with symbol and category
            stock_api_key: API key for stock prices
            
        Returns:
            Dictionary with update statistics
        """
        updated = 0
        failed = 0
        prices = {}
        
        for asset in assets:
            price = await PriceUpdateService.fetch_price(
                asset.get("symbol"),
                asset.get("category"),
                stock_api_key
            )
            
            if price:
                prices[asset.get("_id", asset.get("symbol"))] = price
                updated += 1
            else:
                failed += 1
        
        return {
            "updated": updated,
            "failed": failed,
            "total": len(assets),
            "prices": prices,
            "timestamp": datetime.utcnow().isoformat()
        }
