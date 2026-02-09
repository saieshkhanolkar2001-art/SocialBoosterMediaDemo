"use client"

import { useState } from "react"
import Link from "next/link"
import { useRouter } from "next/navigation"
import { createAsset, AssetCreate, AssetCategory } from "@/lib/api-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function CreateAssetPage() {
  const router = useRouter()
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [formData, setFormData] = useState<AssetCreate>({
    name: "",
    symbol: "",
    quantity: 0,
    purchase_price: 0,
    current_price: 0,
    category: "stock",
  })

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name.includes("price") || name === "quantity" ? parseFloat(value) || 0 : value
    }))
  }

  const handleCategoryChange = (value: string) => {
    setFormData(prev => ({
      ...prev,
      category: value as AssetCategory
    }))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    
    // Validation
    if (!formData.name.trim()) {
      setError("Asset name is required")
      return
    }
    if (!formData.symbol.trim()) {
      setError("Symbol is required")
      return
    }
    if (formData.quantity < 0) {
      setError("Quantity must be non-negative")
      return
    }
    if (formData.purchase_price < 0 || formData.current_price < 0) {
      setError("Prices must be non-negative")
      return
    }

    try {
      setLoading(true)
      setError(null)
      await createAsset(formData)
      router.push("/assets")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create asset")
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Create New Asset</h1>
          <p className="text-gray-600">Add a new investment to your portfolio</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-50 border border-red-200 rounded-lg text-red-800">
            {error}
          </div>
        )}

        {/* Form */}
        <form onSubmit={handleSubmit} className="bg-white rounded-lg shadow p-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Asset Name */}
            <div className="md:col-span-2">
              <label htmlFor="name" className="block text-sm font-medium text-gray-900 mb-2">
                Asset Name
              </label>
              <Input
                id="name"
                name="name"
                placeholder="e.g., Apple Inc."
                value={formData.name}
                onChange={handleChange}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Full name of the asset</p>
            </div>

            {/* Symbol */}
            <div>
              <label htmlFor="symbol" className="block text-sm font-medium text-gray-900 mb-2">
                Symbol
              </label>
              <Input
                id="symbol"
                name="symbol"
                placeholder="e.g., AAPL"
                value={formData.symbol}
                onChange={handleChange}
                required
              />
              <p className="text-xs text-gray-500 mt-1">Stock/Crypto ticker symbol</p>
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-900 mb-2">
                Category
              </label>
              <Select value={formData.category} onValueChange={handleCategoryChange}>
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="stock">Stock</SelectItem>
                  <SelectItem value="crypto">Cryptocurrency</SelectItem>
                  <SelectItem value="etf">ETF</SelectItem>
                  <SelectItem value="commodity">Commodity</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-gray-500 mt-1">Type of asset</p>
            </div>

            {/* Quantity */}
            <div>
              <label htmlFor="quantity" className="block text-sm font-medium text-gray-900 mb-2">
                Quantity
              </label>
              <Input
                id="quantity"
                name="quantity"
                type="number"
                placeholder="0"
                value={formData.quantity}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Number of units</p>
            </div>

            {/* Purchase Price */}
            <div>
              <label htmlFor="purchase_price" className="block text-sm font-medium text-gray-900 mb-2">
                Purchase Price per Unit
              </label>
              <Input
                id="purchase_price"
                name="purchase_price"
                type="number"
                placeholder="0.00"
                value={formData.purchase_price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Price at purchase</p>
            </div>

            {/* Current Price */}
            <div>
              <label htmlFor="current_price" className="block text-sm font-medium text-gray-900 mb-2">
                Current Price per Unit
              </label>
              <Input
                id="current_price"
                name="current_price"
                type="number"
                placeholder="0.00"
                value={formData.current_price}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
              <p className="text-xs text-gray-500 mt-1">Current market price</p>
            </div>
          </div>

          {/* Summary */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Total Investment</p>
                <p className="text-lg font-bold text-gray-900">
                  ${(formData.quantity * formData.purchase_price).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Current Value</p>
                <p className="text-lg font-bold text-gray-900">
                  ${(formData.quantity * formData.current_price).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-8 flex gap-4">
            <Button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {loading ? "Creating..." : "Create Asset"}
            </Button>
            <Link href="/assets" className="flex-1">
              <Button
                type="button"
                variant="outline"
                disabled={loading}
                className="w-full"
              >
                Cancel
              </Button>
            </Link>
          </div>
        </form>
      </div>
    </div>
  )
}
