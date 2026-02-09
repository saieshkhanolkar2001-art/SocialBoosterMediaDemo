/**
 * Adapter functions to help format data for the FastAPI backend
 * and parse responses from it.
 */

import type { Message } from "@/app/components/chat/chat-interface"
import type { ChatRequest, ChatResponse } from "@/lib/api-types"

/**
 * Convert chat messages to the format expected by FastAPI
 */
export function formatMessagesForBackend(messages: Message[]): ChatRequest["history"] {
  return messages.map((msg) => ({
    role: msg.role,
    content: msg.content,
  }))
}

/**
 * Validate the response from FastAPI
 */
export function validateBackendResponse(response: any): ChatResponse {
  if (!response || typeof response !== "object") {
    throw new Error("Invalid response format from backend")
  }

  if (!response.message && !response.content) {
    throw new Error("Response missing message content")
  }

  return {
    message: response.message || response.content,
    content: response.content || response.message,
    data: response.data || { type: "text" },
  }
}

/**
 * Example response formats your FastAPI backend can return:
 *
 * 1. Text response:
 * {
 *   "message": "Here's the analysis...",
 *   "data": { "type": "text" }
 * }
 *
 * 2. Chart response:
 * {
 *   "message": "Here's the price trend for AAPL",
 *   "data": {
 *     "type": "chart",
 *     "payload": {
 *       "title": "AAPL Stock Price",
 *       "chartType": "line",
 *       "data": [
 *         { "date": "2024-01-01", "price": 180.5, "volume": 50000000 },
 *         { "date": "2024-01-02", "price": 182.3, "volume": 45000000 }
 *       ],
 *       "xAxisKey": "date",
 *       "yAxisKeys": ["price", "volume"]
 *     }
 *   }
 * }
 *
 * 3. Table response:
 * {
 *   "message": "Here are the fundamental metrics",
 *   "data": {
 *     "type": "table",
 *     "payload": {
 *       "title": "Financial Ratios",
 *       "columns": ["Metric", "Value", "Change %"],
 *       "rows": [
 *         { "Metric": "P/E Ratio", "Value": 25.4, "Change %": 5.2 },
 *         { "Metric": "ROE", "Value": 18.5, "Change %": -2.1 }
 *       ],
 *       "highlightColumn": "Change %"
 *     }
 *   }
 * }
 *
 * 4. News response:
 * {
 *   "message": "Here are the latest news articles",
 *   "data": {
 *     "type": "news",
 *     "payload": [
 *       {
 *         "title": "Apple announces new product",
 *         "description": "Apple Inc. unveiled...",
 *         "source": "Bloomberg",
 *         "url": "https://...",
 *         "publishedAt": "2024-01-03T10:00:00Z",
 *         "sentiment": "positive",
 *         "ticker": "AAPL"
 *       }
 *     ]
 *   }
 * }
 */

/**
 * Example: Create a sample chart response (for testing)
 */
export function createSampleChartResponse(): ChatResponse {
  return {
    message:
      "Here's the technical analysis chart showing price action with key indicators. The stock shows an upward trend with the 20-day SMA providing support. Volume indicates strong buying interest.",
    data: {
      type: "chart",
      payload: {
        title: "AAPL - Technical Analysis",
        description: "Price trend with 20-day Simple Moving Average",
        chartType: "composed",
        data: [
          { date: "Jan 15", price: 185.2, volume: 52000000, sma_20: 182.5 },
          { date: "Jan 16", price: 186.8, volume: 48500000, sma_20: 183.2 },
          { date: "Jan 17", price: 184.5, volume: 51200000, sma_20: 183.8 },
          { date: "Jan 18", price: 188.9, volume: 63800000, sma_20: 184.6 },
          { date: "Jan 19", price: 191.2, volume: 58900000, sma_20: 185.4 },
          { date: "Jan 22", price: 189.7, volume: 55100000, sma_20: 186.1 },
          { date: "Jan 23", price: 192.5, volume: 61200000, sma_20: 187.0 },
          { date: "Jan 24", price: 194.1, volume: 59800000, sma_20: 188.1 },
          { date: "Jan 25", price: 193.8, volume: 54300000, sma_20: 189.0 },
          { date: "Jan 26", price: 196.3, volume: 67500000, sma_20: 190.2 },
        ],
        xAxisKey: "date",
        yAxisKeys: ["price", "sma_20"],
      },
    },
  }
}

/**
 * Example: Create a sample table response (for testing)
 */
export function createSampleTableResponse(): ChatResponse {
  return {
    message:
      "Here's the fundamental analysis showing key financial metrics. The company demonstrates strong profitability with improving margins. P/E ratio is slightly elevated but justified by growth. ROE remains healthy, indicating efficient capital utilization.",
    data: {
      type: "table",
      payload: {
        title: "TSLA - Fundamental Metrics",
        description: "Key financial ratios and performance indicators",
        columns: ["Metric", "Current", "Previous", "Change %", "Industry Avg"],
        rows: [
          { Metric: "P/E Ratio", Current: 28.4, Previous: 26.8, "Change %": 6.0, "Industry Avg": 24.2 },
          { Metric: "EPS", Current: 8.52, Previous: 7.95, "Change %": 7.2, "Industry Avg": 6.8 },
          { Metric: "ROE %", Current: 22.5, Previous: 21.8, "Change %": 3.2, "Industry Avg": 18.5 },
          { Metric: "ROA %", Current: 12.8, Previous: 12.1, "Change %": 5.8, "Industry Avg": 10.2 },
          { Metric: "Debt/Equity", Current: 1.32, Previous: 1.45, "Change %": -9.0, "Industry Avg": 1.55 },
          { Metric: "Current Ratio", Current: 1.85, Previous: 1.78, "Change %": 3.9, "Industry Avg": 1.65 },
          { Metric: "Profit Margin %", Current: 15.2, Previous: 14.1, "Change %": 7.8, "Industry Avg": 12.5 },
          { Metric: "Revenue Growth %", Current: 18.5, Previous: 16.2, "Change %": 14.2, "Industry Avg": 12.0 },
        ],
        highlightColumn: "Change %",
      },
    },
  }
}

/**
 * Example: Create a sample news response (for testing)
 */
export function createSampleNewsResponse(): ChatResponse {
  return {
    message:
      "Here are the latest news articles and market sentiment analysis. Overall sentiment is mixed with recent product launch generating positive attention, while regulatory concerns weigh on investor confidence.",
    data: {
      type: "news",
      payload: [
        {
          title: "Company Reports Record Q4 Earnings, Beats Estimates",
          description:
            "The tech giant exceeded analyst expectations with a 23% year-over-year revenue increase, driven by strong cloud and AI product adoption. Operating margins expanded to 28%, up from 25% in the prior quarter.",
          source: "Financial Times",
          url: "https://example.com/article1",
          publishedAt: new Date(Date.now() - 2 * 60 * 60 * 1000).toISOString(),
          sentiment: "positive",
          ticker: "NVDA",
        },
        {
          title: "New AI Chip Series Launched with 40% Performance Boost",
          description:
            "The company unveiled its next-generation AI processors featuring revolutionary architecture that promises significant power efficiency improvements alongside raw performance gains, positioning it ahead of competitors.",
          source: "TechCrunch",
          url: "https://example.com/article2",
          publishedAt: new Date(Date.now() - 5 * 60 * 60 * 1000).toISOString(),
          sentiment: "positive",
          ticker: "NVDA",
        },
        {
          title: "Analysts Raise Price Targets Following Strong Guidance",
          description:
            "Multiple Wall Street firms have increased their 12-month price targets, with an average target of $520, citing robust demand in data center and automotive segments. Management's forward guidance exceeded expectations.",
          source: "Reuters",
          url: "https://example.com/article3",
          publishedAt: new Date(Date.now() - 8 * 60 * 60 * 1000).toISOString(),
          sentiment: "positive",
          ticker: "NVDA",
        },
        {
          title: "Regulatory Scrutiny Intensifies Over Market Dominance",
          description:
            "Federal regulators are examining the company's market position and partnership agreements with major cloud providers. Legal experts suggest potential restrictions on certain business practices may be forthcoming.",
          source: "Bloomberg",
          url: "https://example.com/article4",
          publishedAt: new Date(Date.now() - 12 * 60 * 60 * 1000).toISOString(),
          sentiment: "negative",
          ticker: "NVDA",
        },
        {
          title: "Supply Chain Diversification Strategy Announced",
          description:
            "Management outlined plans to expand manufacturing partnerships across multiple regions to mitigate geopolitical risks. The strategy involves significant capital investment but is expected to strengthen long-term resilience.",
          source: "Wall Street Journal",
          url: "https://example.com/article5",
          publishedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString(),
          sentiment: "neutral",
          ticker: "NVDA",
        },
      ],
    },
  }
}

/**
 * Example: Create a sample pie chart response (for testing)
 */
export function createSamplePieChartResponse(): ChatResponse {
  return {
    message:
      "Here's the portfolio sector allocation showing diversification across different industries. The portfolio has a balanced mix with technology leading at 35%, followed by finance and healthcare sectors.",
    data: {
      type: "chart",
      payload: {
        title: "Portfolio Allocation by Sector",
        description: "Asset distribution across market sectors",
        chartType: "pie",
        data: [
          { sector: "Technology", allocation: 35 },
          { sector: "Finance", allocation: 25 },
          { sector: "Healthcare", allocation: 20 },
          { sector: "Energy", allocation: 12 },
          { sector: "Consumer", allocation: 8 },
        ],
        xAxisKey: "sector",
        yAxisKeys: ["allocation"],
      },
    },
  }
}

/**
 * Example: Create a sample radial chart response (for testing)
 */
export function createSampleRadialChartResponse(): ChatResponse {
  return {
    message:
      "Here's the performance comparison across different assets in your portfolio. NVDA leads with the highest returns, followed by AAPL and MSFT showing strong performance.",
    data: {
      type: "chart",
      payload: {
        title: "YTD Performance by Asset",
        description: "Year-to-date returns comparison",
        chartType: "radial",
        data: [
          { asset: "NVDA", return: 95 },
          { asset: "AAPL", return: 82 },
          { asset: "MSFT", return: 75 },
          { asset: "TSLA", return: 68 },
          { asset: "GOOGL", return: 55 },
        ],
        xAxisKey: "asset",
        yAxisKeys: ["return"],
      },
    },
  }
}

/**
 * Example: Create a sample bar chart response (for testing)
 */
export function createSampleBarChartResponse(): ChatResponse {
  return {
    message:
      "Here's a comparison of revenue growth across major tech companies. The bar chart clearly shows which companies are outperforming in terms of year-over-year revenue growth.",
    data: {
      type: "chart",
      payload: {
        title: "Revenue Growth Comparison - Tech Sector",
        description: "Year-over-year revenue growth percentage",
        chartType: "bar",
        data: [
          { company: "NVDA", growth: 56.2 },
          { company: "AMD", growth: 38.1 },
          { company: "MSFT", growth: 18.5 },
          { company: "AAPL", growth: 15.3 },
          { company: "GOOGL", growth: 12.8 },
          { company: "META", growth: 10.2 },
        ],
        xAxisKey: "company",
        yAxisKeys: ["growth"],
      },
    },
  }
}

/**
 * Example: Create a sample candlestick chart response (for testing)
 */
export function createSampleCandlestickResponse(): ChatResponse {
  return {
    message:
      "Here's the candlestick chart showing detailed price action with open, high, low, and close values. Volume bars at the bottom show trading activity. This view is essential for identifying patterns and trends.",
    data: {
      type: "chart",
      payload: {
        title: "AAPL - Candlestick Chart with Volume",
        description: "Daily OHLC data with volume indicators",
        chartType: "composed",
        data: [
          { date: "Jan 15", open: 184.5, high: 186.2, low: 183.8, close: 185.2, volume: 52000000 },
          { date: "Jan 16", open: 185.3, high: 187.5, low: 184.9, close: 186.8, volume: 48500000 },
          { date: "Jan 17", open: 186.7, high: 187.1, low: 183.2, close: 184.5, volume: 51200000 },
          { date: "Jan 18", open: 184.8, high: 189.5, low: 184.3, close: 188.9, volume: 63800000 },
          { date: "Jan 19", open: 189.2, high: 192.1, low: 188.5, close: 191.2, volume: 58900000 },
          { date: "Jan 22", open: 191.0, high: 191.8, low: 188.9, close: 189.7, volume: 55100000 },
          { date: "Jan 23", open: 189.9, high: 193.2, low: 189.3, close: 192.5, volume: 61200000 },
          { date: "Jan 24", open: 192.6, high: 194.8, low: 191.9, close: 194.1, volume: 59800000 },
        ],
        xAxisKey: "date",
        yAxisKeys: ["close", "volume"],
      },
    },
  }
}

/**
 * Example: Create a sample P/E ratio comparison response (for testing)
 */
export function createSamplePERatioResponse(): ChatResponse {
  return {
    message:
      "Here's a P/E ratio comparison across tech companies showing valuation multiples. Lower ratios may indicate undervaluation, while higher ratios suggest growth expectations or overvaluation.",
    data: {
      type: "chart",
      payload: {
        title: "P/E Ratio Comparison - Tech Giants",
        description: "Price-to-Earnings ratio comparison",
        chartType: "bar",
        data: [
          { company: "TSLA", pe_ratio: 68.5 },
          { company: "NVDA", pe_ratio: 48.2 },
          { company: "META", pe_ratio: 28.3 },
          { company: "AAPL", pe_ratio: 28.1 },
          { company: "MSFT", pe_ratio: 34.8 },
          { company: "GOOGL", pe_ratio: 24.5 },
        ],
        xAxisKey: "company",
        yAxisKeys: ["pe_ratio"],
      },
    },
  }
}

/**
 * Example backend response formats with graphs array:
 * 
 * Single Bar Graph:
 * {
 *   "answer": "Here are the current prices...",
 *   "needs_clarification": false,
 *   "sources": [{"source": "web", "url": "N/A"}],
 *   "graphs": [{
 *     "type": "bar",
 *     "xValues": ["Nifty 50", "Sensex", "Gold (per ounce)"],
 *     "yValues": [26328.55, 85762.01, 389975.45],
 *     "xLabel": "Assets",
 *     "yLabel": "Price in INR",
 *     "title": "Current Prices of Nifty, Sensex, and Gold (INR)"
 *   }]
 * }
 * 
 * Multiple Graphs:
 * {
 *   "answer": "Here's a comprehensive analysis...",
 *   "needs_clarification": false,
 *   "sources": [{"source": "web", "url": "N/A"}],
 *   "graphs": [
 *     {
 *       "type": "line",
 *       "xValues": ["Jan", "Feb", "Mar", "Apr", "May"],
 *       "yValues": [100, 120, 115, 140, 155],
 *       "xLabel": "Month",
 *       "yLabel": "Stock Price",
 *       "title": "Stock Price Trend"
 *     },
 *     {
 *       "type": "bar",
 *       "xValues": ["Q1", "Q2", "Q3", "Q4"],
 *       "yValues": [1000000, 1200000, 1150000, 1400000],
 *       "xLabel": "Quarter",
 *       "yLabel": "Revenue (USD)",
 *       "title": "Quarterly Revenue"
 *     }
 *   ]
 * }
 * 
 * Area Chart:
 * {
 *   "answer": "Market volatility analysis...",
 *   "graphs": [{
 *     "type": "area",
 *     "xValues": ["Week 1", "Week 2", "Week 3", "Week 4"],
 *     "yValues": [50000, 55000, 52000, 58000],
 *     "xLabel": "Week",
 *     "yLabel": "Trading Volume",
 *     "title": "Weekly Trading Volume"
 *   }]
 * }
 * 
 * Pie Chart:
 * {
 *   "answer": "Portfolio allocation breakdown...",
 *   "graphs": [{
 *     "type": "pie",
 *     "xValues": ["Stocks", "Bonds", "Real Estate", "Cash"],
 *     "yValues": [45, 30, 15, 10],
 *     "xLabel": "Asset Type",
 *     "yLabel": "Percentage",
 *     "title": "Portfolio Allocation"
 *   }]
 * }
 */
