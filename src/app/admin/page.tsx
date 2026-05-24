"use client"

import { useEffect, useState } from "react"
import { getAdminStats } from "@/lib/api"
import type { AdminStats } from "@/types/api"

export default function AdminOverviewPage() {
  const [stats, setStats] = useState<AdminStats | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<string | null>(null)

  useEffect(() => {
    getAdminStats()
      .then((res) => {
        if (res.data?.stats) setStats(res.data.stats)
      })
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="p-8 text-slate-500">Loading...</div>
  if (error) return <div className="p-8 text-red-500">{error}</div>
  if (!stats) return null

  const statCards = [
    { label: "Total Users", value: stats.totalUsers },
    { label: "Total Interviews", value: stats.totalInterviews },
    { label: "Completed", value: stats.interviewsByStatus.completed },
    { label: "Failed", value: stats.interviewsByStatus.failed },
    { label: "Avg Score", value: stats.averageOverallScore !== null ? stats.averageOverallScore.toFixed(1) : "—" },
    { label: "Today", value: stats.interviewsToday },
    { label: "Last 7 Days", value: stats.interviewsThisWeek },
  ]

  return (
    <div className="p-8">
      <h1 className="text-2xl font-bold text-slate-800 mb-6">Overview</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        {statCards.map(({ label, value }) => (
          <div key={label} className="bg-white rounded-lg border border-slate-200 p-4">
            <p className="text-xs text-slate-500 uppercase tracking-wide mb-1">{label}</p>
            <p className="text-2xl font-bold text-slate-800">{value}</p>
          </div>
        ))}
      </div>

      <div className="bg-white rounded-lg border border-slate-200 overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-200">
          <h2 className="text-base font-semibold text-slate-700">Interviews by Status</h2>
        </div>
        <table className="w-full text-sm">
          <thead className="bg-slate-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-slate-500 uppercase">Status</th>
              <th className="px-6 py-3 text-right text-xs font-medium text-slate-500 uppercase">Count</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {Object.entries(stats.interviewsByStatus).map(([status, count]) => (
              <tr key={status}>
                <td className="px-6 py-3 text-slate-700 capitalize">{status.replace("_", " ")}</td>
                <td className="px-6 py-3 text-right font-medium text-slate-800">{count}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  )
}
