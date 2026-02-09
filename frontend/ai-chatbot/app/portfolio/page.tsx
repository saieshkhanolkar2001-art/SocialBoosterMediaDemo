"use client"

import { useState, useEffect } from "react"
import { getPortfolioSummary, refreshAssetPrices } from "@/lib/api-types"
import { PortfolioSummary } from "@/lib/api-types"
import { Button } from "@/components/ui/button"
import { BarChart, Bar, PieChart, Pie, Cell, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer } from "recharts"

export default function PortfolioDashboard() {
  const [summary, setSummary] = useState<PortfolioSummary | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)
  const [refreshing, setRefreshing] = useState(false)

  useEffect(() => {
    fetchSummary()
  }, [])

  const fetchSummary = async () => {
    try {
      setLoading(true)
      setError(null)
      const data = await getPortfolioSummary()
      setSummary(data)
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to load portfolio summary")
    } finally {
      setLoading(false)
    }
  }

  const handleRefreshPrices = async () => {
    try {
      setRefreshing(true)
      await refreshAssetPrices()
      await fetchSummary()
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to refresh prices")
    } finally {
      setRefreshing(false)
    }
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
        <div className="text-lg text-zinc-400">Loading portfolio...</div>
      </div>
    )
  }

  if (!summary) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-[#0a0a0a]">
        <div className="text-center">
          <p className="text-lg text-zinc-400 mb-4">No data available</p>
          <Button onClick={fetchSummary} className="bg-blue-600 hover:bg-blue-700 text-white">
            Try Again
          </Button>
        </div>
      </div>
    )
  }

  const categoryData = Object.entries(summary.by_category).map(([name, value]) => ({
    name,
    value,
  }))

  const topPerformersData = summary.top_performers.map(p => ({
    name: p.symbol,
    value: p.value,
  }))

  const COLORS = ["#3B82F6", "#EF4444", "#10B981", "#F59E0B", "#8B5CF6", "#EC4899"]

  return (
    <div className="min-h-screen bg-[#181a1b] py-8">
      <div className="max-w-7xl mx-auto px-4">
        {/* Header */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Portfolio Dashboard</h1>
            <p className="text-zinc-400">Overview of your investment portfolio</p>
          </div>
          <Button
            onClick={handleRefreshPrices}
            disabled={refreshing}
            variant="outline"
          >
            {refreshing ? "Refreshing..." : "Refresh Prices"}
          </Button>
        </div>

        {/* Error Message */}
        {error && (
          <div className="mb-6 p-4 bg-red-900/20 border border-red-500/50 rounded-lg text-red-400">
            {error}
          </div>
        )}

        {/* Key Metrics */}
        <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-sm text-gray-600 mb-1">Total Value</div>
            <div className="text-2xl font-bold text-gray-900">
              ${summary.total_current.toFixed(2)}
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-sm text-gray-600 mb-1">Total Invested</div>
            <div className="text-2xl font-bold text-gray-900">
              ${summary.total_invested.toFixed(2)}
            </div>
          </div>
          <div className={`bg-white p-6 rounded-lg shadow`}>
            <div className="text-sm text-gray-600 mb-1">Gain/Loss</div>
            <div className={`text-2xl font-bold ${summary.overall_gain_loss_pct >= 0 ? "text-green-600" : "text-red-600"}`}>
              {summary.overall_gain_loss_pct >= 0 ? "+" : ""}{summary.overall_gain_loss_pct.toFixed(2)}%
            </div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-sm text-gray-600 mb-1">Total Assets</div>
            <div className="text-2xl font-bold text-gray-900">{summary.total_assets}</div>
          </div>
          <div className="bg-white p-6 rounded-lg shadow">
            <div className="text-sm text-gray-600 mb-1">Categories</div>
            <div className="text-2xl font-bold text-gray-900">{Object.keys(summary.by_category).length}</div>
          </div>
        </div>

        {/* Charts */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
          {/* Asset Breakdown by Category */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Asset Breakdown by Category</h2>
            {categoryData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <PieChart>
                  <Pie
                    data={categoryData}
                    cx="50%"
                    cy="50%"
                    labelLine={false}
                    label={({ name, percent }: { name?: string; percent?: number }) => `${name} ${(Number(percent ?? 0) * 100).toFixed(0)}%`}
                    outerRadius={100}
                    fill="#8884d8"
                    dataKey="value"
                  >
                    {categoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                    ))}
                  </Pie>
                  <Tooltip formatter={(value: any) => `$${Number(value).toFixed(2)}`} />
                </PieChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                No data available
              </div>
            )}
          </div>

          {/* Top Performers */}
          <div className="bg-white p-6 rounded-lg shadow">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">Top 5 Assets by Value</h2>
            {topPerformersData.length > 0 ? (
              <ResponsiveContainer width="100%" height={300}>
                <BarChart data={topPerformersData}>
                  <CartesianGrid strokeDasharray="3 3" />
                  <XAxis dataKey="name" />
                  <YAxis />
                  <Tooltip formatter={(value: any) => `$${Number(value).toFixed(2)}`} />
                  <Bar dataKey="value" fill="#3B82F6" />
                </BarChart>
              </ResponsiveContainer>
            ) : (
              <div className="h-[300px] flex items-center justify-center text-gray-500">
                No data available
              </div>
            )}
          </div>
        </div>

        {/* Top Performers Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="p-6 border-b border-gray-200">
            <h2 className="text-lg font-semibold text-gray-900">Top Performers</h2>
          </div>
          {summary.top_performers.length > 0 ? (
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Name</th>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Symbol</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">Current Value</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">Gain/Loss</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">Return %</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {summary.top_performers.map((performer) => (
                  <tr key={performer.id} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium">{performer.name}</td>
                    <td className="px-6 py-4 text-sm text-gray-600">{performer.symbol.toUpperCase()}</td>
                    <td className="px-6 py-4 text-sm text-right text-gray-900 font-semibold">
                      ${performer.value.toFixed(2)}
                    </td>
                    <td className={`px-6 py-4 text-sm text-right font-semibold ${
                      performer.gain_loss >= 0 ? "text-green-600" : "text-red-600"
                    }`}>
                      {performer.gain_loss >= 0 ? "+" : ""}{performer.gain_loss.toFixed(2)}
                    </td>
                    <td className={`px-6 py-4 text-sm text-right font-semibold ${
                      performer.gain_loss_pct >= 0 ? "text-green-600" : "text-red-600"
                    }`}>
                      {performer.gain_loss_pct >= 0 ? "+" : ""}{performer.gain_loss_pct.toFixed(2)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div className="p-8 text-center text-gray-600">
              No performers to display. Add assets to your portfolio first.
            </div>
          )}
        </div>

        {/* Category Breakdown Table */}
        {categoryData.length > 0 && (
          <div className="bg-white rounded-lg shadow overflow-hidden mt-8">
            <div className="p-6 border-b border-gray-200">
              <h2 className="text-lg font-semibold text-gray-900">Category Breakdown</h2>
            </div>
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-sm font-semibold text-gray-900">Category</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">Value</th>
                  <th className="px-6 py-3 text-right text-sm font-semibold text-gray-900">% of Portfolio</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-200">
                {categoryData.map((item) => (
                  <tr key={item.name} className="hover:bg-gray-50 transition-colors">
                    <td className="px-6 py-4 text-sm text-gray-900 font-medium capitalize">{item.name}</td>
                    <td className="px-6 py-4 text-sm text-right text-gray-900 font-semibold">
                      ${item.value.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 text-sm text-right text-gray-900">
                      {((item.value / summary.total_current) * 100).toFixed(1)}%
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
