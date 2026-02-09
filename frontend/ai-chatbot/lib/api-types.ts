// Type definitions for API communication between Next.js and FastAPI

export type MessageRole = "user" | "assistant"

export type ChartDataPayload = {
  title?: string
  description?: string
  chartType?: "line" | "area" | "bar" | "candlestick" | "composed" | "pie" | "radial"
  data: Array<{
    [key: string]: string | number
  }>
  xAxisKey: string
  yAxisKeys: string[]
  colors?: string[]
}

export type TableDataPayload = {
  title?: string
  description?: string
  columns: string[]
  rows: Array<{
    [key: string]: string | number | null
  }>
  highlightColumn?: string
}

export type NewsItemPayload = {
  title: string
  description?: string
  source?: string
  url?: string
  publishedAt?: string
  sentiment?: "positive" | "negative" | "neutral"
  ticker?: string
}

export type ResponseData =
  | {
      type: "text"
      payload?: never
    }
  | {
      type: "chart"
      payload: ChartDataPayload
    }
  | {
      type: "table"
      payload: TableDataPayload
    }
  | {
      type: "news"
      payload: NewsItemPayload[]
    }

export type ChatRequest = {
  message: string
  history?: Array<{
    role: MessageRole
    content: string
  }>
}

export type ChatResponse = {
  message: string
  content?: string
  data?: ResponseData
}

// Asset Management Types
export type AssetCategory = "stock" | "crypto" | "etf" | "commodity"

export type Asset = {
  id: string
  name: string
  symbol: string
  quantity: number
  purchase_price: number
  current_price: number
  category: AssetCategory
  total_value?: number
  created_at: string
  updated_at: string
}

export type AssetCreate = {
  name: string
  symbol: string
  quantity: number
  purchase_price: number
  current_price: number
  category: AssetCategory
}

export type AssetUpdate = Partial<AssetCreate>

export type Portfolio = {
  id: string
  name: string
  description?: string
  asset_ids: string[]
  total_value: number
  asset_count?: number
  created_at: string
  updated_at: string
}

export type PortfolioCreate = {
  name: string
  description?: string
  asset_ids?: string[]
}

export type PortfolioSummary = {
  total_value: number
  asset_count: number
  by_category: Record<string, number>
  top_performers: Array<{
    id: string
    name: string
    symbol: string
    value: number
    gain_loss: number
    gain_loss_pct: number
  }>
  total_assets: number
  total_invested: number
  total_current: number
  overall_gain_loss_pct: number
}

// API Client Functions
const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000"

export async function createAsset(asset: AssetCreate): Promise<Asset> {
  const response = await fetch(`${API_URL}/api/v1/assets`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(asset),
  })
  if (!response.ok) throw new Error("Failed to create asset")
  return response.json()
}

export async function listAssets(skip = 0, limit = 50, category?: string): Promise<Asset[]> {
  const params = new URLSearchParams({
    skip: skip.toString(),
    limit: limit.toString(),
  })
  if (category) params.append("category", category)

  const response = await fetch(`${API_URL}/api/v1/assets?${params}`)
  if (!response.ok) throw new Error("Failed to fetch assets")
  return response.json()
}

export async function getAsset(assetId: string): Promise<Asset> {
  const response = await fetch(`${API_URL}/api/v1/assets/${assetId}`)
  if (!response.ok) throw new Error("Failed to fetch asset")
  return response.json()
}

export async function updateAsset(assetId: string, updates: AssetUpdate): Promise<Asset> {
  const response = await fetch(`${API_URL}/api/v1/assets/${assetId}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updates),
  })
  if (!response.ok) throw new Error("Failed to update asset")
  return response.json()
}

export async function deleteAsset(assetId: string): Promise<void> {
  const response = await fetch(`${API_URL}/api/v1/assets/${assetId}`, {
    method: "DELETE",
  })
  if (!response.ok) throw new Error("Failed to delete asset")
}

export async function getPortfolioSummary(): Promise<PortfolioSummary> {
  const response = await fetch(`${API_URL}/api/v1/portfolio/summary`)
  if (!response.ok) throw new Error("Failed to fetch portfolio summary")
  return response.json()
}

export async function refreshAssetPrices(stockApiKey?: string): Promise<any> {
  const params = stockApiKey ? `?stock_api_key=${encodeURIComponent(stockApiKey)}` : ""
  const response = await fetch(`${API_URL}/api/v1/assets/refresh-prices${params}`, {
    method: "POST",
  })
  if (!response.ok) throw new Error("Failed to refresh prices")
  return response.json()
}

export async function createPortfolio(portfolio: PortfolioCreate): Promise<Portfolio> {
  const response = await fetch(`${API_URL}/api/v1/portfolios`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(portfolio),
  })
  if (!response.ok) throw new Error("Failed to create portfolio")
  return response.json()
}

export async function listPortfolios(skip = 0, limit = 50): Promise<Portfolio[]> {
  const params = new URLSearchParams({
    skip: skip.toString(),
    limit: limit.toString(),
  })

  const response = await fetch(`${API_URL}/api/v1/portfolios?${params}`)
  if (!response.ok) throw new Error("Failed to fetch portfolios")
  return response.json()
}

export async function getPortfolio(portfolioId: string): Promise<Portfolio> {
  const response = await fetch(`${API_URL}/api/v1/portfolios/${portfolioId}`)
  if (!response.ok) throw new Error("Failed to fetch portfolio")
  return response.json()
}
