"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { useRouter, useParams } from "next/navigation"
import { getAsset, updateAsset, AssetUpdate, AssetCategory } from "@/lib/api-types"
import { Asset } from "@/lib/api-types"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select"

export default function EditAssetPage() {
  const router = useRouter()
  const params = useParams() as { id?: string } | undefined
  const assetId = params?.id ?? ""

  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [asset, setAsset] = useState<Asset | null>(null)
  const [formData, setFormData] = useState<AssetUpdate>({})

  useEffect(() => {
    fetchAsset()
  }, [assetId])

  const fetchAsset = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getAsset(assetId)
      setAsset(data)
      setFormData({
        name: data.name,
        symbol: data.symbol,
        quantity: data.quantity,
        purchase_price: data.purchase_price,
        current_price: data.current_price,
        category: data.category,
      })
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load asset")
    } finally {
      setLoading(false)
    }
  }

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: name.includes("price") || name === "quantity" ? (value === "" ? 0 : parseFloat(value)) : value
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

    if (!asset) {
      setError("Asset not loaded")
      return
    }

    if (!formData.name?.trim()) {
      setError("Asset name is required")
      return
    }
    const qty = formData.quantity ?? asset.quantity ?? 0
    const pp = formData.purchase_price ?? asset.purchase_price ?? 0
    const cp = formData.current_price ?? asset.current_price ?? 0

    if (qty < 0 || pp < 0 || cp < 0) {
      setError("Values must be non-negative")
      return
    }

    try {
      setSubmitting(true)
      setError(null)
      await updateAsset(assetId, formData)
      router.push("/assets")
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update asset")
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-gray-600">Loading asset...</div>
      </div>
    )
  }

  if (!asset) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="text-lg text-gray-600">Asset not found</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-8">
      <div className="max-w-2xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-900 mb-2">Edit Asset</h1>
          <p className="text-gray-600">Update {asset.name}</p>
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
                value={formData.name || ""}
                onChange={handleChange}
                required
              />
            </div>

            {/* Symbol (Read-only) */}
            <div>
              <label htmlFor="symbol" className="block text-sm font-medium text-gray-900 mb-2">
                Symbol
              </label>
              <Input
                id="symbol"
                name="symbol"
                value={formData.symbol || ""}
                disabled
                className="bg-gray-100"
              />
              <p className="text-xs text-gray-500 mt-1">Cannot be changed</p>
            </div>

            {/* Category */}
            <div>
              <label htmlFor="category" className="block text-sm font-medium text-gray-900 mb-2">
                Category
              </label>
              <Select value={formData.category || asset.category} onValueChange={handleCategoryChange}>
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
                value={formData.quantity || ""}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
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
                value={formData.purchase_price || ""}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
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
                value={formData.current_price || ""}
                onChange={handleChange}
                step="0.01"
                min="0"
                required
              />
            </div>
          </div>

          {/* Summary */}
          <div className="mt-8 p-4 bg-blue-50 rounded-lg border border-blue-200">
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-gray-600">Total Investment</p>
                <p className="text-lg font-bold text-gray-900">
                  ${Number((formData.quantity ?? asset.quantity ?? 0) * (formData.purchase_price ?? asset.purchase_price ?? 0)).toFixed(2)}
                </p>
              </div>
              <div>
                <p className="text-gray-600">Current Value</p>
                <p className="text-lg font-bold text-gray-900">
                  ${Number((formData.quantity ?? asset.quantity ?? 0) * (formData.current_price ?? asset.current_price ?? 0)).toFixed(2)}
                </p>
              </div>
              <div className="col-span-2">
                <p className="text-gray-600 text-xs">Gain/Loss</p>
                <p className={`text-lg font-bold ${
                  ((formData.quantity ?? asset.quantity ?? 0) * (formData.current_price ?? asset.current_price ?? 0)) -
                  ((formData.quantity ?? asset.quantity ?? 0) * (formData.purchase_price ?? asset.purchase_price ?? 0)) >= 0
                    ? "text-green-600"
                    : "text-red-600"
                }`}>
                  ${Number(
                    ((formData.quantity ?? asset.quantity ?? 0) * (formData.current_price ?? asset.current_price ?? 0)) -
                    ((formData.quantity ?? asset.quantity ?? 0) * (formData.purchase_price ?? asset.purchase_price ?? 0))
                  ).toFixed(2)}
                </p>
              </div>
            </div>
          </div>

          {/* Buttons */}
          <div className="mt-8 flex gap-4">
            <Button
              type="submit"
              disabled={submitting}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white"
            >
              {submitting ? "Saving..." : "Save Changes"}
            </Button>
            <Link href="/assets" className="flex-1">
              <Button
                type="button"
                variant="outline"
                disabled={submitting}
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
