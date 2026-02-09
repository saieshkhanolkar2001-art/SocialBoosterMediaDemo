"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { listAssets, deleteAsset, refreshAssetPrices } from "@/lib/api-types"
import { Asset } from "@/lib/api-types"
import { Button } from "@/components/ui/button"
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog"
import { useRouter } from "next/navigation"

export default function AssetsPage() {
  const [assets, setAssets] = useState<Asset[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)
  const router = useRouter()

  useEffect(() => {
    fetchAssets()
  }, [])

  const fetchAssets = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await listAssets()
      setAssets(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load assets")
    } finally {
      setLoading(false)
    }
  }

  const handleDelete = async (assetId: string) => {
    try {
      await deleteAsset(assetId)
      setAssets(assets.filter(a => a.id !== assetId))
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete asset")
    }
  }

  const handleRefreshPrices = async () => {
    try {
      setRefreshing(true)
      await refreshAssetPrices()
      await fetchAssets()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh prices")
    } finally {
      setRefreshing(false)
    }
  }

  const getTotalValue = () => {
    return assets.reduce((sum, asset) => sum + (asset.total_value || 0), 0).toFixed(2)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
        <div className="text-lg text-zinc-400">Loading assets...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-[#0a0a0a] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-white mb-2">My Assets</h1>
          <p className="text-zinc-400">Manage your investment portfolio</p>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Stats Bar */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6">
          <div className="bg-white/[0.03] border border-white/10 p-6 rounded-lg backdrop-blur-sm">
            <div className="text-sm text-zinc-400 mb-1">Total Value</div>
            <div className="text-2xl font-bold text-white">${getTotalValue()}</div>
          </div>
          <div className="bg-white/[0.03] border border-white/10 p-6 rounded-lg backdrop-blur-sm">
            <div className="text-sm text-zinc-400 mb-1">Total Assets</div>
            <div className="text-2xl font-bold text-white">{assets.length}</div>
          </div>
          <div className="bg-white/[0.03] border border-white/10 p-6 rounded-lg backdrop-blur-sm">
            <div className="text-sm text-zinc-400 mb-1">Categories</div>
            <div className="text-2xl font-bold text-white">
              {new Set(assets.map(a => a.category)).size}
            </div>
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-4 mb-6">
          <Link href="/assets/create">
            <Button className="bg-blue-600 hover:bg-blue-700 text-white">
              + New Asset
            </Button>
          </Link>
          <Button 
            onClick={handleRefreshPrices}
            disabled={refreshing}
            variant="outline"
          >
            {refreshing ? "Refreshing..." : "Refresh Prices"}
          </Button>
        </div>

        {/* Assets Table */}
        <div className="bg-white/[0.03] border border-white/10 rounded-lg overflow-hidden backdrop-blur-sm">
          {assets.length === 0 ? (
            <div className="p-8 text-center text-zinc-400">
              <p className="mb-4">No assets yet. Create your first asset to get started.</p>
              <Link href="/assets/create">
                <Button className="bg-blue-600 hover:bg-blue-700 text-white">
                  Create First Asset
                </Button>
              </Link>
            </div>
          ) : (
            <table className="w-full">
              <thead className="bg-white/[0.05] border-b border-white/10">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-white">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-white">Symbol</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-white">Category</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-white">Quantity</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-white">Current Price</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-white">Total Value</th>
                  <th className="px-6 py-3 text-center text-sm font-semibold text-white">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-white/10">
                {assets.map((asset) => (
                  <tr key={asset.id} className="hover:bg-white/[0.02] transition-colors">
                    <td className="px-6 py-4 text-sm text-white font-medium">{asset.name}</td>
                    <td className="px-6 py-4 text-sm text-zinc-400">{asset.symbol.toUpperCase()}</td>
                    <td className="px-6 py-4 text-sm text-zinc-400">
                      <span className="inline-block px-3 py-1 bg-blue-600/20 text-blue-400 rounded-full text-xs font-medium border border-blue-500/30">
                        {asset.category}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-white">{asset.quantity}</td>
                    <td className="px-6 py-4 text-sm text-right text-white">${asset.current_price.toFixed(2)}</td>
                    <td className="px-6 py-4 text-sm text-right font-semibold text-white">
                      ${(asset.total_value || 0).toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-center">
                      <div className="flex items-center justify-center gap-2">
                        <Link href={`/assets/${asset.id}`}>
                          <Button variant="outline" size="sm">
                            Edit
                          </Button>
                        </Link>
                        <AlertDialog>
                          <AlertDialogTrigger asChild>
                            <Button variant="destructive" size="sm">
                              Delete
                            </Button>
                          </AlertDialogTrigger>
                          <AlertDialogContent>
                            <AlertDialogTitle>Delete Asset</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete {asset.name}? This action cannot be undone.
                            </AlertDialogDescription>
                            <div className="flex justify-end gap-2">
                              <AlertDialogCancel>Cancel</AlertDialogCancel>
                              <AlertDialogAction
                                onClick={() => handleDelete(asset.id)}
                                className="bg-red-600 hover:bg-red-700"
                              >
                                Delete
                              </AlertDialogAction>
                            </div>
                          </AlertDialogContent>
                        </AlertDialog>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      </div>
    </div>
  )
}
